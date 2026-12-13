"""Glue between the database and the pure-Python modules (generator, curriculum, encyclopedia)."""
from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.orm import Session

from .content.curriculum import assign_lessons
from .content.generator import ContentGenerator
from .models import Country, Exercise, Feature, Lesson, Location

HUMAN_FINAL = ("approved", "rejected")


def absolutize(url: str | None) -> str | None:
    """Stored image links are relative (/media/...); prefix them with GEOLINGO_PUBLIC_BASE_URL on output."""
    from .config import get_settings

    base = get_settings().public_base_url.rstrip("/")
    if url and base and url.startswith("/"):
        return base + url
    return url


def location_dict(l: Location) -> dict:
    return {
        "id": l.id, "source": l.source, "source_image_id": l.source_image_id, "source_url": l.source_url,
        "image_url": absolutize(l.image_url), "license": l.license, "attribution": l.attribution, "lat": l.lat, "lon": l.lon,
        "coord_source": l.coord_source, "heading": l.heading,
        "captured_at": l.captured_at.isoformat() if l.captured_at else None, "is_pano": l.is_pano,
        "country_code": l.country_code, "country_confidence": l.country_confidence, "country_method": l.country_method,
        "region_code": l.region_code, "region_name": l.region_name, "landscape": l.landscape,
        "quality_score": l.quality_score, "difficulty": l.difficulty, "status": l.status, "duplicate_of": l.duplicate_of,
        "metadata": l.meta or {},
    }


def feature_dict(f: Feature) -> dict:
    return {"id": f.id, "location_id": f.location_id, "feature_type": f.feature_type, "value": f.value,
            "confidence": f.confidence, "kind": f.kind, "method": f.method, "evidence": f.evidence or {},
            "review_status": f.review_status, "reviewed_by": f.reviewed_by,
            "reviewed_at": f.reviewed_at.isoformat() if f.reviewed_at else None}


def exercise_dict(e: Exercise) -> dict:
    p = dict(e.payload)
    if p.get("media") and p["media"].get("image_url"):
        p["media"] = {**p["media"], "image_url": absolutize(p["media"]["image_url"])}
    p.update({"id": e.id, "qa_status": e.qa_status, "difficulty": e.difficulty, "level": e.level,
              "version": e.version, "updated_at": e.updated_at.isoformat() if e.updated_at else None})
    return p


def load_encyclopedia(s: Session) -> dict[str, dict]:
    return {c.code: c.data for c in s.scalars(select(Country))}


def upsert_countries(s: Session, enc: dict[str, dict]) -> int:
    for cc, e in enc.items():
        row = s.get(Country, cc) or Country(code=cc)
        row.name = e["name"]
        row.continent = e.get("continent")
        row.subregion = e.get("subregion")
        row.data = e
        s.add(row)
    s.commit()
    return len(enc)


def regenerate_content(s: Session, seed: int = 7) -> dict:
    enc = load_encyclopedia(s)
    locs = [location_dict(l) for l in s.scalars(select(Location))]
    feats: dict[str, list[dict]] = {}
    for f in s.scalars(select(Feature).where(Feature.kind == "detected")):
        feats.setdefault(f.location_id, []).append(feature_dict(f))
    gen = ContentGenerator(enc, seed=seed)
    exercises = gen.generate_all(locs, feats)
    stats = {"generated": len(exercises), "kept_human_decision": 0, "by_status": {}, "by_type": {}}
    for p in exercises:
        row = s.get(Exercise, p["id"])
        if row is not None and (row.qa_status in HUMAN_FINAL or (row.payload or {}).get("edited_by_human")):
            stats["kept_human_decision"] += 1
            continue
        row = row or Exercise(id=p["id"])
        row.type, row.skill_category = p["type"], p["skill_category"]
        row.difficulty, row.level = p["difficulty"], p["level"]
        row.country_code, row.location_id = p.get("country_code"), p.get("location_id")
        row.qa_status, row.qa_report = p["qa_status"], p["qa_report"]
        row.payload = p
        s.add(row)
    # drop machine-generated exercises that the current generator no longer produces
    new_ids = {p["id"] for p in exercises}
    stale = 0
    for row in s.scalars(select(Exercise)):
        pl = row.payload or {}
        if row.id in new_ids or row.qa_status in HUMAN_FINAL or pl.get("edited_by_human") \
                or (pl.get("evidence") or {}).get("imported"):
            continue
        s.delete(row)
        stale += 1
    stats["removed_stale"] = stale
    s.commit()
    all_ex = [exercise_dict(e) for e in s.scalars(select(Exercise))]
    for e in all_ex:
        stats["by_status"][e["qa_status"]] = stats["by_status"].get(e["qa_status"], 0) + 1
        stats["by_type"][e["type"]] = stats["by_type"].get(e["type"], 0) + 1
    lessons = assign_lessons(all_ex, enc)
    for l in lessons:
        row = s.get(Lesson, l["id"]) or Lesson(id=l["id"])
        row.level, row.position, row.title, row.status = l["level"], l["position"], l["title"]["en"], l["status"]
        row.data = l
        s.add(row)
    s.commit()
    stats["lessons_ready"] = sum(1 for l in lessons if l["status"] == "ready")
    stats["lessons_total"] = len(lessons)
    return stats
