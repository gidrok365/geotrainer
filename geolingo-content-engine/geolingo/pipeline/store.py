"""Persist an analysed image as a Location + Features."""
from __future__ import annotations

from sqlalchemy.orm import Session

from ..models import Feature, Location
from ..sources.base import ImageCandidate
from ..vision.analyzer import Analysis
from .common import location_id
from .difficulty import location_difficulty


def best(dets, ftype, kind="detected"):
    xs = [d for d in dets if d.feature_type == ftype and d.kind == kind]
    return max(xs, key=lambda d: d.confidence) if xs else None


def save_location(s: Session, cand: ImageCandidate, *, country_code: str | None, country_confidence: float | None,
                  country_method: str, region_code: str | None, region_name: str | None, analysis: Analysis,
                  facts=None, script_counts=None, n_confusables: int = 0, local_path: str | None = None,
                  image_url: str | None = None, coord_source: str | None = None, extra_meta: dict | None = None,
                  duplicate_of: str | None = None) -> Location:
    lid = location_id(cand.source, cand.source_image_id)
    dets = analysis.detections
    settlement = best(dets, "settlement")
    script = best(dets, "script")
    primary = facts.scripts[0]["script"] if facts is not None and facts.scripts else None
    diff, why = location_difficulty(
        primary_script=primary, script_counts=script_counts or {}, detected_script=script.value if script else None,
        detected_conf=script.confidence if script else 0.0, settlement=settlement.value if settlement else None,
        n_confusables=n_confusables, quality=analysis.quality_score)

    loc = s.get(Location, lid) or Location(id=lid, source=cand.source, source_image_id=cand.source_image_id)
    loc.source_url = cand.source_url
    loc.image_url = image_url or cand.thumb_url
    loc.local_path = local_path
    loc.license = cand.license
    loc.attribution = cand.attribution
    loc.lat, loc.lon = cand.lat, cand.lon
    loc.coord_source = coord_source or ("source_api" if cand.lat is not None else "none")
    loc.heading = cand.heading
    loc.captured_at = cand.captured_at
    loc.is_pano = cand.is_pano
    loc.country_code = country_code
    loc.country_confidence = country_confidence
    loc.country_method = country_method
    loc.region_code, loc.region_name = region_code, region_name
    loc.landscape = settlement.value if settlement else "unknown"
    loc.quality_score = analysis.quality_score
    loc.difficulty = diff
    loc.phash = analysis.phash
    loc.duplicate_of = duplicate_of
    if duplicate_of:
        loc.status = "rejected"
    elif not analysis.passes_quality:
        loc.status = "rejected"
    elif loc.status not in ("approved", "rejected"):
        loc.status = "auto_checked"
    meta = dict(loc.meta or {})
    meta.update(extra_meta or {})
    meta.update({"quality_reasons": analysis.quality_reasons, "difficulty_factors": why,
                 "width": analysis.width, "height": analysis.height, **cand.extra})
    loc.meta = meta
    # replace machine features, keep human-made/confirmed ones
    keep = [f for f in loc.features if f.kind == "manual" or f.review_status != "unverified"]
    keep_keys = {(f.feature_type, f.value) for f in keep}
    loc.features = keep + [
        Feature(feature_type=d.feature_type, value=d.value, confidence=d.confidence, kind=d.kind,
                method=d.method, evidence=d.evidence)
        for d in dets if (d.feature_type, d.value) not in keep_keys
    ]
    s.add(loc)
    return loc
