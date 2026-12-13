from geolingo.content.curriculum import assign_lessons, load_curriculum, matches, training_session
from geolingo.content.generator import ContentGenerator
from geolingo.content.qa import check_exercise


def loc(i, cc, conf=0.95, **kw):
    d = {"id": f"loc_{cc}_{i}", "country_code": cc, "country_confidence": conf, "country_method": "point_in_polygon",
         "status": "auto_checked", "image_url": f"http://x/media/{cc}{i}.jpg", "source_url": "https://www.mapillary.com/app/?pKey=1",
         "source": "mapillary", "license": "CC-BY-SA-4.0", "attribution": "user / Mapillary, CC BY-SA 4.0",
         "difficulty": 3, "quality_score": 0.9, "lat": None, "lon": None, "coord_source": "none", "region_name": None}
    d.update(kw)
    return d


def test_encyclopedia_entry_structure(encyclopedia):
    pl = encyclopedia["PL"]
    assert pl["facts"]["status"] == "verified"
    assert pl["names"]["ru"] == "Польша"
    assert pl["distinctive_letters"] and pl["distinctive_letters"][0]["status"] == "editorial_draft"
    assert {c["code"] for c in pl["confusable_with"]} & {"CZ", "SK"}
    assert all(s["url"] or s["type"] == "dataset" for s in pl["sources"])
    assert encyclopedia["JP"]["regions"]["count"] >= 40


def test_curated_how_to_tell_is_attached(encyclopedia):
    ke = {c["code"]: c for c in encyclopedia["KE"]["confusable_with"]}
    assert "how_to_tell" in ke["UG"]


def test_guess_country_from_verified_location(encyclopedia):
    g = ContentGenerator(encyclopedia)
    ex = g.guess_country(loc(1, "JP"))
    assert ex["qa_status"] == "auto_verified", ex["qa_report"]
    assert len(ex["options"]) == 4
    correct = next(o for o in ex["options"] if o["id"] == ex["correct_option_id"])
    assert correct["value"] == "JP"
    assert "left" in ex["explanation"]["en"]
    assert ex["image_license"] == "CC-BY-SA-4.0" and ex["media"]["attribution"]
    assert ex["prompt"]["ru"] and ex["explanation"]["ru"]


def test_low_confidence_country_needs_review(encyclopedia):
    ex = ContentGenerator(encyclopedia).guess_country(loc(2, "MX", conf=0.75))
    assert ex["qa_status"] == "needs_review"


def test_editorial_clue_exercises_need_review(encyclopedia):
    g = ContentGenerator(encyclopedia)
    ex = g.clue_country("DE", "signs", "sign_country")
    assert ex and ex["qa_status"] == "needs_review"
    b = g.clue_country("DE", "bollards", "bollard_country")
    assert b and b["type"] == "bollard_country"


def test_compare_countries_uses_verified_facts(encyclopedia):
    exs = ContentGenerator(encyclopedia).compare_countries("KE", "UG") + ContentGenerator(encyclopedia).compare_countries("RS", "MK")
    assert exs
    assert all(e["qa_status"] == "auto_verified" for e in exs)
    gb_fr = ContentGenerator(encyclopedia).compare_countries("FR", "GB")
    side = [e for e in gb_fr if "driving_side" in e["tags"]][0]
    corr = next(o for o in side["options"] if o["id"] == side["correct_option_id"])
    assert corr["value"] == "GB"


def test_place_on_map_and_region(encyclopedia):
    g = ContentGenerator(encyclopedia)
    l = loc(3, "JP", lat=35.68, lon=139.69, coord_source="source_api", region_name="Tokyo")
    pm = g.place_on_map_location(l)
    assert pm["answer_format"] == "map_point" and pm["qa_status"] == "auto_verified"
    gr = g.guess_region(l)
    assert gr["correct_answer"]["region_level"] == "admin1"
    assert gr["qa_status"] == "auto_verified"
    gr2 = g.guess_region(loc(4, "JP"))
    assert gr2["correct_answer"]["region_level"] == "world_subregion"
    cap = g.place_on_map_capital("PL")
    assert cap["qa_status"] == "auto_verified"


def test_image_script_exercise_requires_confirmation(encyclopedia):
    g = ContentGenerator(encyclopedia)
    f = {"id": 1, "feature_type": "script", "value": "Thai", "confidence": 0.8, "review_status": "unverified",
         "evidence": {"samples": [{"text": "ถนน"}]}}
    assert g.identify_script_image(loc(5, "TH"), f)["qa_status"] == "needs_review"
    f["review_status"] = "confirmed"
    assert g.identify_script_image(loc(5, "TH"), f)["qa_status"] == "auto_verified"


def test_find_clue_skips_contradicting_detection(encyclopedia):
    g = ContentGenerator(encyclopedia)
    f = [{"id": 1, "feature_type": "script", "value": "Cyrl", "confidence": 0.9, "review_status": "unverified"}]
    assert g.find_clue(loc(6, "JP"), f) is None


def test_choose_explanation(encyclopedia):
    ex = ContentGenerator(encyclopedia).choose_explanation(loc(7, "JP"))  # JP vs KR differ in driving side
    assert ContentGenerator(encyclopedia).choose_explanation(loc(7, "KE")) is None  # no verified difference to KE neighbours
    assert ex and ex["qa_status"] == "auto_verified"
    assert ex["correct_answer"]["statement"] == "good"


def test_qa_catches_broken_exercises(encyclopedia):
    ex = ContentGenerator(encyclopedia).guess_country(loc(8, "PL"))
    bad = {**ex, "correct_option_id": "z"}
    status, rep = check_exercise(bad)
    assert status == "rejected" and "correct_option_missing" in rep["errors"]
    bad2 = {**ex, "media": {**ex["media"], "license": "All rights reserved"}}
    assert check_exercise(bad2)[0] == "rejected"


def test_generate_all_is_deterministic_and_balanced(encyclopedia):
    locs = [loc(i, cc) for cc in ("JP", "PL", "KE", "BR") for i in range(20)]
    a = ContentGenerator(encyclopedia).generate_all(locs, {})
    b = ContentGenerator(encyclopedia).generate_all(locs, {})
    assert [e["id"] for e in a] == [e["id"] for e in b]
    types = {e["type"] for e in a}
    assert {"guess_country", "compare_countries", "identify_script", "place_on_map", "choose_explanation"} <= types
    per_cc_photo = {}
    for e in a:
        if e.get("location_id"):
            per_cc_photo.setdefault(e["country_code"], set()).add(e["location_id"])
    assert max(len(v) for v in per_cc_photo.values()) <= 12


def test_curriculum_has_50_lessons_and_selectors(encyclopedia):
    cur = load_curriculum()
    assert len(cur["lessons"]) == 50
    assert {l["level"] for l in cur["lessons"]} == {"beginner", "intermediate", "advanced", "expert"}
    assert sum(1 for l in cur["lessons"] if l["status"] == "ready") == 20
    locs = [loc(i, cc) for cc in ("JP", "PL", "KE", "BR", "RS", "TH") for i in range(10)]
    exs = ContentGenerator(encyclopedia).generate_all(locs, {})
    lessons = assign_lessons(exs, encyclopedia)
    assert len(lessons) == 50
    first = lessons[0]
    assert first["exercise_ids"]
    assert matches({"type": "guess_country", "country_code": "JP", "tags": [], "difficulty": 2},
                   {"types": ["guess_country"], "continents": ["Asia"]}, encyclopedia)


def test_training_session_filters(encyclopedia):
    locs = [loc(i, cc) for cc in ("JP", "PL") for i in range(10)]
    exs = ContentGenerator(encyclopedia).generate_all(locs, {})
    s = training_session(exs, country="JP", count=5, seed=1)
    assert s and all(e["country_code"] == "JP" for e in s)
    photos = [e["location_id"] for e in s if e.get("location_id")]
    assert len(photos) == len(set(photos))
    assert [e["difficulty"] for e in s] == sorted(e["difficulty"] for e in s)
