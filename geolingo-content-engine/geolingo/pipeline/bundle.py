"""Import the photo bundle that already ships with the GeoTrainer/GeoLingo app (read-only).

Format (public/photos.json): {"countries": {"JP": [{"f": "photos/JP/<id>.jpg", "id": "<mapillary id>", "u": "<user>"}]}}
Photos were fetched from Mapillary (CC BY-SA 4.0) inside a bbox around city points; the file does not
contain coordinates. Therefore:
  * country is known from the sampling bbox  -> country_method="sampling_bbox"
  * confidence is lowered for countries whose sampling points lie near a land border
  * coordinates/region stay empty until `geolingo enrich-mapillary` fetches them with a token
"""
from __future__ import annotations

import ast
import json
import logging
import shutil
from pathlib import Path

from sqlalchemy.orm import Session

from ..sources.base import ImageCandidate
from ..vision.analyzer import Analyzer
from .common import location_id
from .dedupe import DuplicateIndex
from .store import save_location

log = logging.getLogger(__name__)
JITTER_KM = 10.0  # fetch_mapillary.py: bbox ±0.01° plus jitter up to ±0.08°  => up to ~10 km


def read_sampling_points(script: Path) -> dict[str, list[tuple[float, float]]]:
    """Parse the POINTS dict from tools/fetch_mapillary.py without executing it."""
    if not script.exists():
        return {}
    tree = ast.parse(script.read_text(encoding="utf-8"))
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign) and any(getattr(t, "id", None) == "POINTS" for t in node.targets):
            return ast.literal_eval(node.value)
    return {}


def country_confidence_from_points(points: list[tuple[float, float]], cc: str, geocoder) -> tuple[float, dict]:
    """Every sampling point must be inside `cc`; confidence drops if any point is near a border."""
    if not points or geocoder is None:
        return 0.85, {"reason": "no_sampling_points"}
    min_km = None
    for lat, lon in points:
        m = geocoder.lookup(lat, lon)
        if m.country_code != cc:
            return 0.5, {"reason": "sampling_point_outside_country", "point": [lat, lon]}
        if m.border_distance_km is not None:
            min_km = m.border_distance_km if min_km is None else min(min_km, m.border_distance_km)
    if min_km is not None and min_km < JITTER_KM * 1.5:
        return 0.75, {"reason": "sampling_point_near_border", "min_border_km": min_km}
    return 0.95, {"min_border_km": min_km}


def import_bundle(s: Session, bundle_dir: Path, *, facts_by_cc: dict, analyzer: Analyzer, media_dir: Path,
                  public_base_url: str, geocoder=None, script_counts=None, confusables: dict | None = None,
                  copy_images: bool = False, limit_per_country: int | None = None, countries: list[str] | None = None,
                  progress=None) -> dict:
    data = json.loads((bundle_dir / "photos.json").read_text(encoding="utf-8"))
    points = read_sampling_points(bundle_dir.parent / "tools" / "fetch_mapillary.py")
    dup = DuplicateIndex().load(s)
    stats = {"imported": 0, "rejected_quality": 0, "duplicates": 0, "missing_file": 0, "by_country": {}}
    for cc, items in sorted(data.get("countries", {}).items()):
        if countries and cc not in countries:
            continue
        facts = facts_by_cc.get(cc)
        if facts is None:
            log.warning("unknown country %s in bundle", cc)
            continue
        conf, conf_ev = country_confidence_from_points(points.get(cc, []), cc, geocoder)
        n = 0
        for it in items[: limit_per_country or None]:
            src = bundle_dir / it["f"]
            if not src.exists():
                stats["missing_file"] += 1
                continue
            rel = f"mapillary/{cc}/{it['id']}.jpg"
            if copy_images:
                dst = media_dir / rel
                dst.parent.mkdir(parents=True, exist_ok=True)
                if not dst.exists():
                    shutil.copy2(src, dst)
            cand = ImageCandidate(
                source="mapillary", source_image_id=str(it["id"]),
                source_url=f"https://www.mapillary.com/app/?pKey={it['id']}", license="CC-BY-SA-4.0",
                attribution=f"{it.get('u') or 'Mapillary contributor'} / Mapillary, CC BY-SA 4.0",
            )
            analysis = analyzer.analyze_file(src, facts)
            hit = dup.find(analysis.phash, None, None, cc)
            loc = save_location(
                s, cand, country_code=cc, country_confidence=conf, country_method="sampling_bbox",
                region_code=None, region_name=None, analysis=analysis, facts=facts, script_counts=script_counts,
                n_confusables=len((confusables or {}).get(cc, [])), local_path=rel,
                image_url=f"/media/{rel}", coord_source="none",
                extra_meta={"import": "geotrainer_bundle", "country_evidence": conf_ev, "bundle_file": it["f"]},
                duplicate_of=hit[0] if hit else None,
            )
            if hit:
                stats["duplicates"] += 1
            elif loc.status == "rejected":
                stats["rejected_quality"] += 1
            else:
                dup.add(loc.id, analysis.phash, None, None, cc)
                stats["imported"] += 1
                n += 1
            if progress:
                progress(cc, loc)
        stats["by_country"][cc] = n
        s.commit()
    return stats


__all__ = ["import_bundle", "location_id", "read_sampling_points"]
