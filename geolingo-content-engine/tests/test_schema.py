import json
from pathlib import Path

import jsonschema
import pytest

from geolingo.content.generator import ContentGenerator
from test_content import loc

SCHEMA = json.loads((Path(__file__).resolve().parents[1] / "CONTENT_SCHEMA.json").read_text())


def validator(defn):
    return jsonschema.Draft202012Validator({"$defs": SCHEMA["$defs"], "$ref": f"#/$defs/{defn}"})


def test_generated_exercises_match_content_schema(encyclopedia):
    locs = [loc(i, cc, lat=35.0 + i / 100, lon=139.0, coord_source="source_api", region_name="Tokyo")
            for cc in ("JP",) for i in range(6)] + [loc(i, cc) for cc in ("PL", "KE", "TH") for i in range(6)]
    exs = ContentGenerator(encyclopedia).generate_all(locs, {})
    v = validator("Exercise")
    errors = [(e["id"], err.message) for e in exs for err in v.iter_errors(e)]
    assert not errors, errors[:5]
    assert len({e["type"] for e in exs}) >= 8


def test_country_entries_match_schema(encyclopedia):
    v = validator("CountryEntry")
    for cc in ("JP", "PL", "KE"):
        errs = list(v.iter_errors(encyclopedia[cc]))
        assert not errs, errs[:3]


@pytest.mark.parametrize("fname", ["exercises", "locations", "countries", "lessons"])
def test_committed_seed_matches_schema(fname):
    p = Path(__file__).resolve().parents[1] / "data" / "seed" / f"{fname}.json"
    if not p.exists():
        pytest.skip("seed not generated")
    env = json.loads(p.read_text())
    validator("Envelope").validate(env)
    item_def = {"exercises": "Exercise", "locations": "Location", "countries": "CountryEntry", "lessons": "Lesson"}[fname]
    v = validator(item_def)
    bad = [i.get("id") or i.get("code") for i in env["items"][:2000] if list(v.iter_errors(i))]
    assert not bad, bad[:5]
