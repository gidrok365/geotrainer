"""JSON/CSV export and seed loading (the standard way to hand content to the main app)."""
from __future__ import annotations

import csv
import io
import json
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from . import SCHEMA_VERSION, __version__
from .models import Country, Exercise, Feature, Lesson, Location
from .services import exercise_dict, feature_dict, location_dict

CSV_COLUMNS = {
    "locations": ["id", "source", "source_image_id", "country_code", "region_name", "lat", "lon", "landscape",
                  "difficulty", "quality_score", "status", "license", "attribution", "image_url", "source_url"],
    "exercises": ["id", "type", "skill_category", "level", "difficulty", "country_code", "location_id", "qa_status",
                  "prompt_en", "prompt_ru", "correct", "image_license"],
}


def _envelope(kind: str, items: list) -> dict:
    return {"schema_version": SCHEMA_VERSION, "engine_version": __version__, "kind": kind,
            "generated_at": datetime.now(timezone.utc).isoformat(), "count": len(items), "items": items}


def collect(s: Session, entity: str, statuses: list[str] | None = None) -> list[dict]:
    if entity == "countries":
        return [c.data for c in s.scalars(select(Country).order_by(Country.code))]
    if entity == "locations":
        q = select(Location).order_by(Location.id)
        if statuses:
            q = q.where(Location.status.in_(statuses))
        return [location_dict(l) for l in s.scalars(q)]
    if entity == "features":
        return [feature_dict(f) for f in s.scalars(select(Feature).order_by(Feature.id))]
    if entity == "exercises":
        q = select(Exercise).order_by(Exercise.id)
        if statuses:
            q = q.where(Exercise.qa_status.in_(statuses))
        return [exercise_dict(e) for e in s.scalars(q)]
    if entity == "lessons":
        return [l.data for l in s.scalars(select(Lesson).order_by(Lesson.position))]
    raise ValueError(entity)


def to_csv(entity: str, items: list[dict]) -> str:
    buf = io.StringIO()
    cols = CSV_COLUMNS.get(entity)
    if entity == "exercises":
        rows = []
        for e in items:
            corr = next((o["value"] for o in e.get("options", []) if o["id"] == e.get("correct_option_id")), None)
            rows.append({**e, "prompt_en": e["prompt"]["en"], "prompt_ru": e["prompt"]["ru"],
                         "correct": corr if corr is not None else json.dumps(e.get("correct_answer"))})
        items = rows
    if not cols:
        cols = sorted({k for i in items for k, v in i.items() if not isinstance(v, (dict, list))})
    w = csv.DictWriter(buf, fieldnames=cols, extrasaction="ignore")
    w.writeheader()
    for i in items:
        w.writerow({k: i.get(k) for k in cols})
    return buf.getvalue()


def export_dir(s: Session, out: Path, statuses_ex: list[str] | None = None) -> dict:
    out.mkdir(parents=True, exist_ok=True)
    counts = {}
    for entity in ("countries", "locations", "features", "exercises", "lessons"):
        items = collect(s, entity, statuses_ex if entity == "exercises" else None)
        (out / f"{entity}.json").write_text(json.dumps(_envelope(entity, items), ensure_ascii=False, indent=1),
                                            encoding="utf-8")
        if entity in CSV_COLUMNS:
            (out / f"{entity}.csv").write_text(to_csv(entity, items), encoding="utf-8")
        counts[entity] = len(items)
    return counts


def load_seed(s: Session, seed_dir: Path) -> dict:
    """Load a previously exported seed (no images or CV needed) - used by Docker quick start and tests."""
    from datetime import datetime as dt

    def items(name):
        p = seed_dir / f"{name}.json"
        return json.loads(p.read_text(encoding="utf-8"))["items"] if p.exists() else []

    counts = {}
    for c in items("countries"):
        row = s.get(Country, c["code"]) or Country(code=c["code"])
        row.name, row.continent, row.subregion, row.data = c["name"], c.get("continent"), c.get("subregion"), c
        s.add(row)
    s.flush()
    counts["countries"] = len(items("countries"))
    locs = items("locations")
    for l in locs:
        row = s.get(Location, l["id"]) or Location(id=l["id"])
        for k in ("source", "source_image_id", "source_url", "image_url", "license", "attribution", "lat", "lon",
                  "coord_source", "heading", "is_pano", "country_code", "country_confidence", "country_method",
                  "region_code", "region_name", "landscape", "quality_score", "difficulty", "status", "duplicate_of"):
            setattr(row, k, l.get(k))
        row.local_path = (l.get("metadata") or {}).get("local_path") or (
            f"{l['source']}/{l['country_code']}/{l['source_image_id']}.jpg" if l.get("country_code") else None)
        row.captured_at = dt.fromisoformat(l["captured_at"]) if l.get("captured_at") else None
        row.meta = l.get("metadata") or {}
        s.add(row)
    s.flush()
    counts["locations"] = len(locs)
    feats = items("features")
    for f in feats:
        row = s.get(Feature, f["id"]) or Feature(id=f["id"])
        for k in ("location_id", "feature_type", "value", "confidence", "kind", "method", "evidence", "review_status",
                  "reviewed_by"):
            setattr(row, k, f.get(k))
        s.add(row)
    counts["features"] = len(feats)
    exs = items("exercises")
    for e in exs:
        row = s.get(Exercise, e["id"]) or Exercise(id=e["id"])
        row.type, row.skill_category, row.difficulty, row.level = e["type"], e["skill_category"], e["difficulty"], e["level"]
        row.country_code, row.location_id, row.qa_status = e.get("country_code"), e.get("location_id"), e["qa_status"]
        row.qa_report, row.payload, row.version = e.get("qa_report") or {}, e, e.get("version") or 1
        s.add(row)
    counts["exercises"] = len(exs)
    for l in items("lessons"):
        row = s.get(Lesson, l["id"]) or Lesson(id=l["id"])
        row.level, row.position, row.title, row.status, row.data = l["level"], l["position"], l["title"]["en"], l["status"], l
        s.add(row)
    counts["lessons"] = len(items("lessons"))
    s.commit()
    if s.bind.dialect.name == "postgresql":  # keep the features id sequence ahead of loaded ids
        from sqlalchemy import text

        s.execute(text("SELECT setval(pg_get_serial_sequence('features','id'), COALESCE((SELECT MAX(id) FROM features),1))"))
        s.commit()
    return counts
