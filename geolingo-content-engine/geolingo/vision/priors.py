"""Country-level priors: what a location in country X is *expected* to show (driving side, scripts).

These come from verified datasets (REST Countries, CLDR), not from pixels, and are stored with
kind="prior" so they are never confused with something actually seen in the image.
"""
from __future__ import annotations

from .base import Detection

V = 1


def country_priors(facts) -> list[Detection]:
    if facts is None:
        return []
    out = []
    if facts.driving_side:
        conf = {"agree": 0.98, "single_source": 0.9, "disagree": 0.5}[facts.driving_side_check]
        out.append(Detection("driving_side", facts.driving_side, conf, f"country_prior@{V}", kind="prior",
                             evidence={"source": facts.provenance.get("driving_side"), "check": facts.driving_side_check}))
    for i, sc in enumerate(facts.scripts[:3]):
        conf = 0.9 if sc["status"] == "official" and i == 0 else 0.6
        out.append(Detection("expected_script", sc["script"], conf, f"country_prior@{V}", kind="prior",
                             evidence={"source": "cldr", "languages": sc["languages"]}))
    return out
