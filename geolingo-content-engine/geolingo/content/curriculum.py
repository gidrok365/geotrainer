"""Curriculum: 50 lessons in 4 levels; lessons select exercises by declarative selectors."""
from __future__ import annotations

import json
import random
from pathlib import Path

CURRICULUM_PATH = Path(__file__).with_name("curriculum.json")
PUBLISHABLE = ("approved", "auto_verified")


def load_curriculum() -> dict:
    return json.loads(CURRICULUM_PATH.read_text(encoding="utf-8"))


def matches(ex: dict, sel: dict, encyclopedia: dict) -> bool:
    if sel.get("types") and ex["type"] not in sel["types"]:
        return False
    if sel.get("skill_category") and ex.get("skill_category") != sel["skill_category"]:
        return False
    cc = ex.get("country_code")
    if sel.get("countries") and cc not in sel["countries"]:
        return False
    if sel.get("continents"):
        if not cc or (encyclopedia.get(cc) or {}).get("continent") not in sel["continents"]:
            return False
    tags = set(ex.get("tags") or [])
    if sel.get("tags") and not set(sel["tags"]) <= tags:
        return False
    if sel.get("tags_any") and not (set(sel["tags_any"]) & tags):
        return False
    if sel.get("difficulty"):
        lo, hi = sel["difficulty"]
        if not lo <= ex["difficulty"] <= hi:
            return False
    if sel.get("pano_only") and not (ex.get("media") or {}).get("is_pano"):
        return False
    return True


def assign_lessons(exercises: list[dict], encyclopedia: dict, statuses=PUBLISHABLE, seed: int = 11) -> list[dict]:
    """Fill each lesson with up to `target_exercises` matching publishable exercises.

    Exercises are spread so the same exercise is used by at most one lesson where possible, and
    lessons prefer variety of countries.
    """
    cur = load_curriculum()
    used: set[str] = set()
    out = []
    for lesson in cur["lessons"]:
        pool = [e for e in exercises if e["qa_status"] in statuses and matches(e, lesson["selector"], encyclopedia)]
        rng = random.Random(f"{seed}|{lesson['id']}")
        rng.shuffle(pool)
        pool.sort(key=lambda e: (e["id"] in used, e["difficulty"]))
        picked, seen_cc = [], {}
        for e in pool:
            if len(picked) >= lesson["target_exercises"]:
                break
            if seen_cc.get(e.get("country_code"), 0) >= 3:
                continue
            picked.append(e)
            seen_cc[e.get("country_code")] = seen_cc.get(e.get("country_code"), 0) + 1
        for e in picked:
            used.add(e["id"])
        status = lesson["status"]
        if status == "ready" and len(picked) < min(8, lesson["target_exercises"]):
            status = "draft"  # not enough verified content yet
        out.append({**lesson, "exercise_ids": [e["id"] for e in picked], "status": status,
                    "exercise_count": len(picked)})
    return out


def training_session(exercises: list[dict], *, country: str | None = None, skill: str | None = None,
                     difficulty: int | None = None, level: str | None = None, types: list[str] | None = None,
                     count: int = 10, seed: int | None = None, encyclopedia: dict | None = None) -> list[dict]:
    rng = random.Random(seed)
    pool = []
    for e in exercises:
        if country and e.get("country_code") != country:
            continue
        if skill and e.get("skill_category") != skill:
            continue
        if difficulty and abs(e["difficulty"] - difficulty) > 1:
            continue
        if level and e.get("level") != level:
            continue
        if types and e["type"] not in types:
            continue
        pool.append(e)
    rng.shuffle(pool)
    # avoid two exercises on the same photo in one session; ramp difficulty
    out, photos = [], set()
    for e in pool:
        lid = e.get("location_id")
        if lid and lid in photos:
            continue
        out.append(e)
        if lid:
            photos.add(lid)
        if len(out) >= count:
            break
    out.sort(key=lambda e: e["difficulty"])
    return out
