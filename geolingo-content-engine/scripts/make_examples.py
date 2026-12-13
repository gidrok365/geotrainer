"""Regenerate openapi.json and examples/*.json from the running database (real data, no mocks).

    python scripts/make_examples.py
"""
from __future__ import annotations

import json
import os
from pathlib import Path

from fastapi.testclient import TestClient

from geolingo.api.app import create_app
from geolingo.config import get_settings

ROOT = Path(__file__).resolve().parent.parent
EX = ROOT / "examples"


def trim(obj, n=2):
    if isinstance(obj, dict) and "items" in obj and isinstance(obj["items"], list):
        return {**obj, "items": obj["items"][:n]}
    if isinstance(obj, list):
        return obj[:n]
    return obj


def main():
    EX.mkdir(exist_ok=True)
    c = TestClient(create_app())
    H = {"X-Admin-Token": get_settings().admin_token}
    spec = c.get("/openapi.json").json()
    (ROOT / "openapi.json").write_text(json.dumps(spec, indent=1, ensure_ascii=False))
    by_type = {}
    for status in ("auto_verified", "needs_review"):  # one example per type, published ones first
        off = 0
        while True:
            page = c.get("/admin/v1/exercises", params={"qa_status": status, "limit": 500, "offset": off}, headers=H).json()
            for e in page["items"]:
                by_type.setdefault(e["type"], e)
            off += 500
            if off >= page["total"]:
                break
    calls = {
        "GET_v1_health": ("GET", "/v1/health", None, None),
        "GET_v1_countries_JP": ("GET", "/v1/countries/JP", None, None),
        "GET_v1_locations_random": ("GET", "/v1/locations/random?count=3&seed=1", None, None),
        "GET_v1_locations_page": ("GET", "/v1/locations?country=KE&limit=2", None, None),
        "GET_v1_exercises_guess_country": ("GET", "/v1/exercises?type=guess_country&limit=1", None, None),
        "POST_v1_training_generate": ("POST", "/v1/training/generate", {"country": "JP", "count": 3, "seed": 42}, None),
        "GET_v1_curriculum": ("GET", "/v1/curriculum", None, None),
        "GET_v1_lessons_lesson_01": ("GET", "/v1/lessons/lesson_01", None, None),
        "GET_admin_v1_stats": ("GET", "/admin/v1/stats", None, H),
        "GET_admin_v1_licenses": ("GET", "/admin/v1/licenses", None, H),
        "GET_admin_v1_costs": ("GET", "/admin/v1/costs", None, H),
    }
    for name, (method, url, body, headers) in calls.items():
        r = c.request(method, url, json=body, headers=headers or {})
        data = r.json()
        if name == "GET_v1_lessons_lesson_01":
            data = {**data, "exercises": data.get("exercises", [])[:2]}
        if name == "GET_v1_curriculum":
            data = {**data, "lessons": data["lessons"][:3]}
        if name == "POST_v1_training_generate":
            data = {**data, "exercises": data["exercises"][:2]}
        out = {"request": {"method": method, "url": url, **({"json": body} if body else {}),
                           **({"headers": {"X-Admin-Token": "<token>"}} if headers else {})},
               "status": r.status_code, "response": trim(data)}
        (EX / f"{name}.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
    for t, e in sorted(by_type.items()):
        (EX / f"exercise_{t}.json").write_text(json.dumps(e, indent=1, ensure_ascii=False))
    print("examples:", len(list(EX.glob('*.json'))), "| exercise types with examples:", sorted(by_type))


if __name__ == "__main__":
    main()
