"""Admin API for the content management UI. Protected by the X-Admin-Token header."""
from __future__ import annotations

import hmac
from collections import Counter
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Header, HTTPException, Query
from fastapi.responses import JSONResponse, PlainTextResponse
from sqlalchemy import case, func, select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..content.qa import FREE_IMAGE_LICENSES, check_exercise
from ..db import get_session
from ..economics import scenarios
from ..exporter import _envelope, collect, to_csv
from ..models import ApiUsage, Country, Exercise, Feature, Lesson, Location, ReviewLog
from ..services import exercise_dict, feature_dict, location_dict, regenerate_content
from .schemas import BulkImport, ExercisePatch, LocationPatch, ReviewAction


def require_admin(x_admin_token: str | None = Header(None)):
    expected = get_settings().admin_token
    if not x_admin_token or not hmac.compare_digest(x_admin_token, expected):
        raise HTTPException(401, "invalid or missing X-Admin-Token")


router = APIRouter(prefix="/admin/v1", tags=["admin"], dependencies=[Depends(require_admin)])


def _log(db: Session, etype: str, eid: str, action: str, note: str | None, actor: str = "admin"):
    db.add(ReviewLog(entity_type=etype, entity_id=eid, action=action, note=note, actor=actor))


def compute_stats(db: Session) -> dict:
    def grouped(col, model, *where):
        q = select(col, func.count()).select_from(model)
        for w in where:
            q = q.where(w)
        return {str(k): v for k, v in db.execute(q.group_by(col)).all()}

    loc_by_cc = grouped(Location.country_code, Location, Location.status.in_(["auto_checked", "approved"]))
    enc = {c.code: c.continent for c in db.scalars(select(Country))}
    by_cont = Counter()
    for cc, n in loc_by_cc.items():
        by_cont[enc.get(cc) or "unknown"] += n
    total_ok = sum(loc_by_cc.values()) or 1
    return {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "countries_in_encyclopedia": db.scalar(select(func.count()).select_from(Country)),
        "locations": {
            "total": db.scalar(select(func.count()).select_from(Location)),
            "by_status": grouped(Location.status, Location),
            "by_source": grouped(Location.source, Location),
            "with_coordinates": db.scalar(select(func.count()).select_from(Location).where(Location.lat.isnot(None))),
            "panoramas": db.scalar(select(func.count()).select_from(Location).where(Location.is_pano.is_(True))),
            "by_country": dict(sorted(loc_by_cc.items(), key=lambda kv: -kv[1])),
            "by_continent": dict(by_cont),
            "max_country_share": round(max(loc_by_cc.values() or [0]) / total_ok, 3),
            "by_difficulty": grouped(Location.difficulty, Location),
            "by_landscape": grouped(Location.landscape, Location),
        },
        "features": {
            "by_type": grouped(Feature.feature_type, Feature, Feature.kind == "detected"),
            "by_review_status": grouped(Feature.review_status, Feature, Feature.kind == "detected"),
        },
        "exercises": {
            "total": db.scalar(select(func.count()).select_from(Exercise)),
            "by_status": grouped(Exercise.qa_status, Exercise),
            "by_type": grouped(Exercise.type, Exercise),
            "by_level": grouped(Exercise.level, Exercise),
            "by_skill": grouped(Exercise.skill_category, Exercise),
        },
        "lessons": grouped(Lesson.status, Lesson),
    }


@router.get("/stats")
def stats(db: Session = Depends(get_session)):
    return compute_stats(db)


@router.get("/map")
def map_points(country: str | None = None, status: str | None = None, db: Session = Depends(get_session)):
    """Points for the admin map. Locations without coordinates are placed at the country centre and
    flagged approx=true (they come from the app bundle and await enrichment)."""
    cents = {c.code: c.data.get("latlng") for c in db.scalars(select(Country))}
    q = select(Location.id, Location.lat, Location.lon, Location.country_code, Location.status, Location.difficulty)
    if country:
        q = q.where(Location.country_code == country.upper())
    if status:
        q = q.where(Location.status == status)
    out = []
    for lid, lat, lon, cc, st, d in db.execute(q):
        approx = lat is None
        if approx:
            ll = cents.get(cc) or [None, None]
            lat, lon = (ll + [None, None])[:2]
        if lat is None:
            continue
        out.append({"id": lid, "lat": lat, "lon": lon, "country_code": cc, "status": st, "difficulty": d, "approx": approx})
    return out


@router.get("/locations")
def admin_locations(country: str | None = None, status: str | None = None, unverified_features: bool | None = None,
                    limit: int = Query(50, le=500), offset: int = 0, db: Session = Depends(get_session)):
    q = select(Location)
    if country:
        q = q.where(Location.country_code == country.upper())
    if status:
        q = q.where(Location.status == status)
    if unverified_features:
        q = q.where(Location.id.in_(select(Feature.location_id).where(Feature.kind == "detected",
                                                                       Feature.review_status == "unverified")))
    total = db.scalar(select(func.count()).select_from(q.subquery()))
    rows = db.scalars(q.order_by(Location.country_code, Location.id).limit(limit).offset(offset)).all()
    items = []
    for l in rows:
        d = location_dict(l)
        d["features"] = [feature_dict(f) for f in l.features]
        items.append(d)
    return {"total": total, "limit": limit, "offset": offset, "items": items}


@router.get("/locations/{loc_id}")
def admin_location(loc_id: str, db: Session = Depends(get_session)):
    l = db.get(Location, loc_id)
    if not l:
        raise HTTPException(404)
    d = location_dict(l)
    d["features"] = [feature_dict(f) for f in l.features]
    d["exercises"] = [e.id for e in db.scalars(select(Exercise).where(Exercise.location_id == loc_id))]
    return d


@router.patch("/locations/{loc_id}")
def patch_location(loc_id: str, patch: LocationPatch, db: Session = Depends(get_session)):
    l = db.get(Location, loc_id)
    if not l:
        raise HTTPException(404)
    changes = patch.model_dump(exclude_none=True)
    for k, v in changes.items():
        setattr(l, k, v)
    if "country_code" in changes:
        l.country_method, l.country_confidence = "manual", 1.0
    _log(db, "location", loc_id, "edit", str(changes))
    db.commit()
    return location_dict(l)


@router.post("/locations/{loc_id}/review")
def review_location(loc_id: str, body: ReviewAction, db: Session = Depends(get_session)):
    l = db.get(Location, loc_id)
    if not l:
        raise HTTPException(404)
    l.status = {"approve": "approved", "confirm": "approved", "reject": "rejected", "needs_review": "candidate"}[body.action]
    _log(db, "location", loc_id, body.action, body.note, body.actor)
    db.commit()
    return location_dict(l)


@router.post("/features/{feature_id}/review")
def review_feature(feature_id: int, body: ReviewAction, db: Session = Depends(get_session)):
    f = db.get(Feature, feature_id)
    if not f:
        raise HTTPException(404)
    f.review_status = {"approve": "confirmed", "confirm": "confirmed", "reject": "rejected",
                       "needs_review": "unverified"}[body.action]
    f.reviewed_by, f.reviewed_at = body.actor, datetime.now(timezone.utc)
    _log(db, "feature", str(feature_id), body.action, body.note, body.actor)
    db.commit()
    return feature_dict(f)


@router.get("/exercises")
def admin_exercises(qa_status: str | None = None, type: str | None = None, country: str | None = None,
                    limit: int = Query(50, le=500), offset: int = 0, db: Session = Depends(get_session)):
    q = select(Exercise)
    for col, v in ((Exercise.qa_status, qa_status), (Exercise.type, type), (Exercise.country_code, country and country.upper())):
        if v:
            q = q.where(col == v)
    total = db.scalar(select(func.count()).select_from(q.subquery()))
    items = [exercise_dict(e) for e in db.scalars(q.order_by(Exercise.id).limit(limit).offset(offset))]
    return {"total": total, "limit": limit, "offset": offset, "items": items}


@router.get("/exercises/{ex_id}")
def admin_exercise(ex_id: str, db: Session = Depends(get_session)):
    e = db.get(Exercise, ex_id)
    if not e:
        raise HTTPException(404)
    return exercise_dict(e)


@router.patch("/exercises/{ex_id}")
def patch_exercise(ex_id: str, patch: ExercisePatch, db: Session = Depends(get_session)):
    e = db.get(Exercise, ex_id)
    if not e:
        raise HTTPException(404)
    p = dict(e.payload)
    changes = patch.model_dump(exclude_none=True, exclude={"note"})
    p.update(changes)
    p["edited_by_human"] = True
    status, report = check_exercise(p)
    if report["errors"]:
        raise HTTPException(422, {"qa_errors": report["errors"]})
    if "difficulty" in changes:
        e.difficulty = changes["difficulty"]
        from ..pipeline.difficulty import LEVELS

        e.level = p["level"] = LEVELS[e.difficulty]
    e.payload, e.qa_report = p, report
    e.qa_status = "needs_review"  # an edit always needs a fresh approval
    p["qa_status"] = e.qa_status
    e.version += 1
    _log(db, "exercise", ex_id, "edit", patch.note)
    db.commit()
    return exercise_dict(e)


@router.post("/exercises/{ex_id}/review")
def review_exercise(ex_id: str, body: ReviewAction, db: Session = Depends(get_session)):
    e = db.get(Exercise, ex_id)
    if not e:
        raise HTTPException(404)
    if body.action in ("approve", "confirm") and (e.qa_report or {}).get("errors"):
        raise HTTPException(422, "exercise has QA errors and cannot be approved")
    e.qa_status = {"approve": "approved", "confirm": "approved", "reject": "rejected", "needs_review": "needs_review"}[body.action]
    p = dict(e.payload)
    p["qa_status"] = e.qa_status
    p.setdefault("review", {})
    p["review"] = {"by": body.actor, "at": datetime.now(timezone.utc).isoformat(), "note": body.note}
    e.payload = p
    _log(db, "exercise", ex_id, body.action, body.note, body.actor)
    db.commit()
    return exercise_dict(e)


@router.post("/import")
def bulk_import(body: BulkImport, db: Session = Depends(get_session)):
    """Bulk import. Imported content never becomes public directly: exercises land in needs_review
    (or rejected if QA fails), locations as candidate."""
    ok, failed = 0, []
    if body.kind == "exercises":
        for p in body.items:
            p = {**p, "evidence": {**(p.get("evidence") or {}), "verification": "unverified", "imported": True}}
            status, report = check_exercise(p)
            if report["errors"]:
                failed.append({"id": p.get("id"), "errors": report["errors"]})
                continue
            row = db.get(Exercise, p["id"]) or Exercise(id=p["id"])
            row.type, row.skill_category, row.difficulty = p["type"], p["skill_category"], int(p["difficulty"])
            row.level, row.country_code, row.location_id = p["level"], p.get("country_code"), p.get("location_id")
            row.qa_status, row.qa_report, row.payload = "needs_review", report, {**p, "qa_status": "needs_review"}
            db.add(row)
            ok += 1
    else:
        for d in body.items:
            need = ("id", "source", "source_image_id", "license")
            if not all(d.get(k) for k in need):
                failed.append({"id": d.get("id"), "errors": ["missing required fields " + ",".join(need)]})
                continue
            if not any(str(d["license"]).startswith(x) for x in FREE_IMAGE_LICENSES):
                failed.append({"id": d["id"], "errors": [f"license_not_allowed:{d['license']}"]})
                continue
            row = db.get(Location, d["id"]) or Location(id=d["id"])
            for k in ("source", "source_image_id", "source_url", "image_url", "license", "attribution", "lat", "lon",
                      "country_code", "region_name", "landscape", "difficulty"):
                if k in d:
                    setattr(row, k, d[k])
            row.status = "candidate"
            row.coord_source = "import" if d.get("lat") is not None else "none"
            db.add(row)
            ok += 1
    _log(db, body.kind, "bulk", "import", f"ok={ok} failed={len(failed)}")
    db.commit()
    return {"imported": ok, "failed": failed}


@router.get("/export")
def export(entity: str = Query("exercises", pattern="^(countries|locations|features|exercises|lessons)$"),
           format: str = Query("json", pattern="^(json|csv)$"), statuses: str | None = None,
           db: Session = Depends(get_session)):
    items = collect(db, entity, statuses.split(",") if statuses else None)
    fname = f"geolingo_{entity}.{format}"
    headers = {"Content-Disposition": f'attachment; filename="{fname}"'}
    if format == "csv":
        return PlainTextResponse(to_csv(entity, items), media_type="text/csv", headers=headers)
    return JSONResponse(_envelope(entity, items), headers=headers)


@router.get("/licenses")
def licenses(db: Session = Depends(get_session)):
    rows = db.execute(select(Location.source, Location.license, func.count()).group_by(Location.source, Location.license)).all()
    missing_attr = db.scalar(select(func.count()).select_from(Location).where(
        (Location.attribution.is_(None)) | (Location.attribution == "")))
    bad = [r for r in rows if not any(str(r[1]).startswith(x) for x in FREE_IMAGE_LICENSES)]
    return {
        "by_source_license": [{"source": s, "license": l, "count": n} for s, l, n in rows],
        "missing_attribution": missing_attr,
        "non_allowed_licenses": [{"source": s, "license": l, "count": n} for s, l, n in bad],
        "allowed_licenses": list(FREE_IMAGE_LICENSES),
        "obligations": {
            "CC-BY-SA-4.0": "Show author + 'Mapillary/KartaView, CC BY-SA 4.0' with a link next to the image; "
                            "modified images (crops, blur) must stay CC BY-SA.",
            "etalab-2.0": "Attribute the producer (Panoramax instance).",
            "CC0-1.0": "No obligation (attribution appreciated).",
        },
    }


@router.get("/costs")
def costs(db: Session = Depends(get_session)):
    failed = func.sum(case((ApiUsage.ok.is_(False), 1), else_=0))
    rows = db.execute(select(ApiUsage.provider, func.count(), func.sum(ApiUsage.cost_usd), failed)
                      .group_by(ApiUsage.provider)).all()
    s = get_settings()
    return {
        "allow_paid_services": s.allow_paid_services,
        "monthly_budget_usd": s.monthly_budget_usd,
        "usage": [{"provider": p, "calls": n, "cost_usd": round(c or 0, 4), "failed": int(f or 0)} for p, n, c, f in rows],
        "total_cost_usd": round(sum((r[2] or 0) for r in rows), 4),
        "projections": scenarios(),
    }


@router.post("/pipeline/generate")
def run_generate(db: Session = Depends(get_session)):
    return regenerate_content(db)


@router.put("/countries/{code}/clues")
def update_clues(code: str, body: dict, db: Session = Depends(get_session)):
    """Edit editorial clues of a country, e.g. {"bollards": {"text": "...", "confidence": "high"}}."""
    c = db.get(Country, code.upper())
    if not c:
        raise HTTPException(404)
    data = dict(c.data)
    clues = dict(data.get("visual_clues") or {})
    for k, v in body.items():
        if k not in ("plates", "road_markings", "signs", "bollards", "poles", "architecture", "nature"):
            raise HTTPException(422, f"unknown clue field {k}")
        clues[k] = {"text": v["text"], "confidence": v.get("confidence", "medium"),
                    "status": v.get("status", "editorial_draft")}
    data["visual_clues"] = clues
    c.data = data
    _log(db, "country", c.code, "edit_clues", str(list(body)))
    db.commit()
    return data
