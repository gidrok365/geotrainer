"""Difficulty model (1 = beginner ... 5 = expert). Transparent and explainable on purpose.

Signals:
  * how many countries share the location's main script (Thai/Hangul/Georgian => easy, Latin => hard)
  * whether readable text was actually detected in the image
  * settlement type (rural scenes have fewer clues)
  * how many plausible look-alike countries exist (encyclopedia `confusable_with`)
  * image quality
"""
from __future__ import annotations

from collections import Counter

LEVELS = {1: "beginner", 2: "beginner", 3: "intermediate", 4: "advanced", 5: "expert"}


def script_popularity(facts_by_cc: dict) -> Counter:
    c = Counter()
    for f in facts_by_cc.values():
        if f.scripts and f.independent:
            c[f.scripts[0]["script"]] += 1
    return c


def location_difficulty(*, primary_script: str | None, script_counts: Counter, detected_script: str | None,
                        detected_conf: float, settlement: str | None, n_confusables: int,
                        quality: float | None) -> tuple[int, dict]:
    score = 3.0
    why = {}
    n = script_counts.get(primary_script, 0) if primary_script else 0
    if primary_script:
        if n <= 2:
            score -= 1.5
        elif n <= 8:
            score -= 0.75
        elif primary_script == "Latn":
            score += 0.5
        why["script_shared_by"] = n
    if detected_script and detected_conf >= 0.5:
        score -= 0.5
        why["visible_text"] = True
    else:
        score += 0.5
        why["visible_text"] = False
    if settlement == "rural":
        score += 0.5
    elif settlement == "urban":
        score -= 0.25
    why["settlement"] = settlement
    if n_confusables >= 4:
        score += 0.5
    why["confusables"] = n_confusables
    if quality is not None and quality < 0.6:
        score += 0.25
    d = int(max(1, min(5, round(score))))
    return d, why
