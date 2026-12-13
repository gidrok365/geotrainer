"""Public read API (v1) consumed by the main GeoLingo app. Read-only, cacheable, no auth."""
from __future__ import annotations

import random

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .. import SCHEMA_VERSION, __version__
from ..content.curriculum import load_curriculum, training_session
from ..db import get_session
from ..models import Country, Exercise, Feature, Lesson, Location
from ..services import exercise_dict, feature_dict, location_dict
from .schemas import Exercise as ExerciseOut
from .schemas import LocationOut, Page, TrainingRequest, TrainingResponse

router = APIRouter(prefix="/v1", tags=["public"])
PUBLISHED = ("approved", "auto_verified")
LOC_PUBLISHED = ("approved", "auto_checked")


@router.get("/health")
def health(db: Session = Depends(get_session)):
    db.execute(select(1))
    return {"status": "ok", "engine_version": __version__, "schema_version": SCHEMA_VERSION}


@router.get("/countries")
def list_countries(continent: str | None = None, db: Session = Depends(get_session)):
    q = select(Country).order_by(Country.code)
    if continent:
        q = q.where(Country.continent == continent)
    return [{"code": c.code, "name": c.name, "names": c.data.get("names"), "continent": c.continent,
             "subregion": c.subregion, "flag_emoji": c.data.get("flag_emoji"),
             "driving_side": c.data["facts"].get("driving_side"),
             "scripts": [s["script"] for s in c.data["facts"].get("scripts", [])],
             "editorial_status": c.data.get("editorial_status")} for c in db.scalars(q)]


@router.get("/countries/{code}")
def get_country(code: str, db: Session = Depends(get_session)):
    c = db.get(Country, code.upper())
    if not c:
        raise HTTPException(404, "country not found")
    return c.data


def _loc_query(country, difficulty, landscape, has_coords, pano):
    q = select(Location).where(Location.status.in_(LOC_PUBLISHED), Location.duplicate_of.is_(None))
    if country:
        q = q.where(Location.country_code == country.upper())
    if difficulty:
        q = q.where(Location.difficulty == difficulty)
    if landscape:
        q = q.where(Location.landscape == landscape)
    if has_coords is not None:
        q = q.where(Location.lat.isnot(None) if has_coords else Location.lat.is_(None))
    if pano is not None:
        q = q.where(Location.is_pano.is_(pano))
    return q


@router.get("/locations", response_model=Page)
def list_locations(country: str | None = None, difficulty: int | None = Query(None, ge=1, le=5),
                   landscape: str | None = None, has_coords: bool | None = None, pano: bool | None = None,
                   limit: int = Query(50, le=500), offset: int = 0, db: Session = Depends(get_session)):
    q = _loc_query(country, difficulty, landscape, has_coords, pano)
    total = db.scalar(select(func.count()).select_from(q.subquery()))
    items = [location_dict(l) for l in db.scalars(q.order_by(Location.id).limit(limit).offset(offset))]
    return {"total": total, "limit": limit, "offset": offset, "items": items}


@router.get("/locations/random", response_model=list[LocationOut])
def random_locations(count: int = Query(5, ge=1, le=50), country: str | None = None,
                     difficulty: int | None = Query(None, ge=1, le=5), balanced: bool = True,
                     seed: int | None = None, db: Session = Depends(get_session)):
    """Random playable locations. With balanced=true, countries are drawn uniformly first, then a
    location inside the country, so countries with many photos do not dominate."""
    rng = random.Random(seed)
    q = _loc_query(country, difficulty, None, None, None)
    rows = db.execute(q.with_only_columns(Location.id, Location.country_code)).all()
    if not rows:
        return []
    by_cc: dict[str, list[str]] = {}
    for lid, cc in rows:
        by_cc.setdefault(cc, []).append(lid)
    picked: list[str] = []
    if balanced and not country:
        ccs = list(by_cc)
        rng.shuffle(ccs)
        while len(picked) < count and any(by_cc.values()):
            for cc in ccs:
                if by_cc[cc] and len(picked) < count:
                    picked.append(by_cc[cc].pop(rng.randrange(len(by_cc[cc]))))
    else:
        ids = [r[0] for r in rows]
        picked = rng.sample(ids, min(count, len(ids)))
    locs = {l.id: l for l in db.scalars(select(Location).where(Location.id.in_(picked)))}
    return [location_dict(locs[i]) for i in picked]


@router.get("/locations/{loc_id}", response_model=LocationOut)
def get_location(loc_id: str, db: Session = Depends(get_session)):
    l = db.get(Location, loc_id)
    if not l or l.status not in LOC_PUBLISHED:
        raise HTTPException(404, "location not found")
    d = location_dict(l)
    # only confirmed detections and priors are public; unverified detections stay admin-only
    d["features"] = [feature_dict(f) for f in l.features if f.kind == "prior" or f.review_status == "confirmed"]
    return d


@router.get("/exercises", response_model=Page)
def list_exercises(type: str | None = None, country: str | None = None, skill_category: str | None = None,
                   level: str | None = None, difficulty: int | None = Query(None, ge=1, le=5),
                   limit: int = Query(50, le=500), offset: int = 0, db: Session = Depends(get_session)):
    q = select(Exercise).where(Exercise.qa_status.in_(PUBLISHED))
    for col, v in ((Exercise.type, type), (Exercise.country_code, country and country.upper()),
                   (Exercise.skill_category, skill_category), (Exercise.level, level), (Exercise.difficulty, difficulty)):
        if v:
            q = q.where(col == v)
    total = db.scalar(select(func.count()).select_from(q.subquery()))
    items = [exercise_dict(e) for e in db.scalars(q.order_by(Exercise.id).limit(limit).offset(offset))]
    return {"total": total, "limit": limit, "offset": offset, "items": items}


@router.get("/exercises/{ex_id}", response_model=ExerciseOut)
def get_exercise(ex_id: str, db: Session = Depends(get_session)):
    e = db.get(Exercise, ex_id)
    if not e or e.qa_status not in PUBLISHED:
        raise HTTPException(404, "exercise not found")
    return exercise_dict(e)


@router.get("/curriculum")
def curriculum(db: Session = Depends(get_session)):
    cur = load_curriculum()
    lessons = {l.id: l for l in db.scalars(select(Lesson))}
    out = []
    for l in cur["lessons"]:
        row = lessons.get(l["id"])
        d = row.data if row else {**l, "exercise_ids": [], "exercise_count": 0}
        out.append({k: d.get(k) for k in ("id", "level", "position", "title", "skill_category", "objectives", "status",
                                          "exercise_count", "target_exercises")})
    return {"levels": cur["levels"], "targets": cur["targets"], "lessons": out}


@router.get("/lessons/{lesson_id}")
def get_lesson(lesson_id: str, db: Session = Depends(get_session)):
    row = db.get(Lesson, lesson_id)
    if not row:
        raise HTTPException(404, "lesson not found")
    ids = row.data.get("exercise_ids", [])
    exs = {e.id: e for e in db.scalars(select(Exercise).where(Exercise.id.in_(ids), Exercise.qa_status.in_(PUBLISHED)))}
    return {**row.data, "exercises": [exercise_dict(exs[i]) for i in ids if i in exs]}


@router.post("/training/generate", response_model=TrainingResponse)
def generate_training(req: TrainingRequest, db: Session = Depends(get_session)):
    statuses = PUBLISHED + (("needs_review",) if req.include_unreviewed else ())
    q = select(Exercise).where(Exercise.qa_status.in_(statuses))
    if req.country:
        q = q.where(Exercise.country_code == req.country.upper())
    pool = [exercise_dict(e) for e in db.scalars(q)]
    exs = training_session(pool, country=req.country and req.country.upper(), skill=req.skill_category,
                           difficulty=req.difficulty, level=req.level, types=req.types, count=req.count, seed=req.seed)
    return {"count": len(exs), "filters": req.model_dump(exclude_none=True), "exercises": exs}
