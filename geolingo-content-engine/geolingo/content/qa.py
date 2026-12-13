"""Automatic quality assurance for generated exercises.

Statuses:
  draft          - generated, not yet checked
  needs_review   - structurally valid, but relies on editorial clues or unconfirmed image detections
  auto_verified  - structurally valid AND every fact used comes from a verified dataset/source metadata
  approved       - a human reviewer approved it (only via the admin API)
  rejected       - failed checks or rejected by a reviewer

The public API serves approved + auto_verified by default; needs_review is admin-only.
"""
from __future__ import annotations

FREE_IMAGE_LICENSES = ("CC-BY-SA-4.0", "CC-BY-4.0", "CC0-1.0", "etalab-2.0", "PD", "CC BY", "CC BY-SA", "CC0", "Public domain")


def check_exercise(p: dict) -> tuple[str, dict]:
    errors, warnings = [], []
    for k in ("id", "type", "prompt", "explanation", "sources", "difficulty", "level", "skill_category"):
        if not p.get(k):
            errors.append(f"missing:{k}")
    for lang in ("en", "ru"):
        if not (p.get("prompt") or {}).get(lang):
            errors.append(f"missing_prompt_{lang}")
        if not (p.get("explanation") or {}).get(lang):
            errors.append(f"missing_explanation_{lang}")
    if p.get("answer_format") == "single_choice":
        opts = p.get("options") or []
        ids = [o["id"] for o in opts]
        vals = [o.get("value") for o in opts]
        if len(opts) < 2:
            errors.append("too_few_options")
        if len(set(ids)) != len(ids) or len(set(map(str, vals))) != len(vals):
            errors.append("duplicate_options")
        if p.get("correct_option_id") not in ids:
            errors.append("correct_option_missing")
        if p.get("correct_option_id") in (p.get("distractor_option_ids") or []):
            errors.append("correct_is_distractor")
    elif p.get("answer_format") == "map_point":
        ca = p.get("correct_answer") or {}
        if not (-90 <= ca.get("lat", 999) <= 90 and -180 <= ca.get("lon", 999) <= 180):
            errors.append("bad_coordinates")
    else:
        errors.append("unknown_answer_format")
    media = p.get("media")
    if media:
        if not media.get("image_url"):
            errors.append("media_without_url")
        lic = media.get("license") or ""
        if not any(lic.startswith(x) for x in FREE_IMAGE_LICENSES):
            errors.append(f"license_not_allowed:{lic}")
        if not media.get("attribution"):
            errors.append("missing_attribution")
    if not 1 <= int(p.get("difficulty") or 0) <= 5:
        errors.append("bad_difficulty")

    ev = p.get("evidence") or {}
    verified = ev.get("verification") == "verified"
    if not verified:
        warnings.append("uses_unverified_or_editorial_content")
    if errors:
        status = "rejected"
    elif verified:
        status = "auto_verified"
    else:
        status = "needs_review"
    return status, {"errors": errors, "warnings": warnings, "checks_version": 1}
