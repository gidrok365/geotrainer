import pytest
from fastapi.testclient import TestClient

from geolingo.models import Feature, Location
from geolingo.services import regenerate_content, upsert_countries

H = {"X-Admin-Token": "test-token"}


@pytest.fixture()
def client(session, encyclopedia):
    upsert_countries(session, encyclopedia)
    for i, (cc, lat, lon, region) in enumerate([("JP", 35.68, 139.69, "Tokyo"), ("JP", 34.69, 135.50, "Osaka"),
                                                ("PL", 52.23, 21.01, "Masovian"), ("KE", -1.29, 36.82, "Nairobi"),
                                                ("TH", None, None, None)] * 3):
        l = Location(id=f"loc_t{i}", source="mapillary", source_image_id=str(i), license="CC-BY-SA-4.0",
                     attribution="u / Mapillary, CC BY-SA 4.0", image_url=f"http://t/media/{i}.jpg",
                     source_url=f"https://www.mapillary.com/app/?pKey={i}", lat=lat, lon=lon,
                     coord_source="source_api" if lat else "none", country_code=cc, country_confidence=0.97,
                     country_method="point_in_polygon", region_name=region, difficulty=2 + i % 3, quality_score=0.9,
                     status="auto_checked", landscape="urban")
        l.features = [Feature(feature_type="script", value="Thai" if cc == "TH" else "Latn", confidence=0.7,
                              kind="detected", method="text_script@1", evidence={})]
        session.add(l)
    session.commit()
    regenerate_content(session)
    from geolingo.api.app import create_app

    return TestClient(create_app())


def test_health_and_countries(client):
    assert client.get("/v1/health").json()["status"] == "ok"
    cs = client.get("/v1/countries").json()
    assert any(c["code"] == "JP" and c["driving_side"] == "left" for c in cs)
    jp = client.get("/v1/countries/jp").json()
    assert jp["facts"]["scripts"][0]["script"] == "Jpan"
    assert client.get("/v1/countries/XX").status_code == 404


def test_locations_public(client):
    page = client.get("/v1/locations", params={"country": "JP"}).json()
    assert page["total"] == 6 and all(i["country_code"] == "JP" for i in page["items"])
    rnd = client.get("/v1/locations/random", params={"count": 4, "seed": 1}).json()
    assert len(rnd) == 4 and len({r["country_code"] for r in rnd}) == 4  # balanced draw
    one = client.get(f"/v1/locations/{rnd[0]['id']}").json()
    # unverified detections are not public, priors-only list is fine
    assert all(f["kind"] == "prior" or f["review_status"] == "confirmed" for f in one["features"])


def test_exercises_only_published(client):
    page = client.get("/v1/exercises", params={"limit": 500}).json()
    assert page["total"] > 0
    assert {e["qa_status"] for e in page["items"]} <= {"auto_verified", "approved"}
    ex = page["items"][0]
    assert client.get(f"/v1/exercises/{ex['id']}").json()["id"] == ex["id"]


def test_training_and_curriculum(client):
    r = client.post("/v1/training/generate", json={"country": "JP", "count": 5, "seed": 3}).json()
    assert r["count"] > 0 and all(e["country_code"] == "JP" for e in r["exercises"])
    cur = client.get("/v1/curriculum").json()
    assert len(cur["lessons"]) == 50
    lesson = client.get("/v1/lessons/lesson_01").json()
    assert "exercises" in lesson


def test_admin_requires_token(client):
    assert client.get("/admin/v1/stats").status_code == 401
    assert client.get("/admin/v1/stats", headers={"X-Admin-Token": "wrong"}).status_code == 401
    s = client.get("/admin/v1/stats", headers=H).json()
    assert s["locations"]["total"] == 15 and s["exercises"]["total"] > 0


def test_feature_review_makes_detection_public(client):
    loc = client.get("/admin/v1/locations", params={"country": "TH"}, headers=H).json()["items"][0]
    f = [x for x in loc["features"] if x["kind"] == "detected"][0]
    r = client.post(f"/admin/v1/features/{f['id']}/review", json={"action": "confirm"}, headers=H).json()
    assert r["review_status"] == "confirmed"
    pub = client.get(f"/v1/locations/{loc['id']}").json()
    assert any(x["id"] == f["id"] for x in pub["features"])


def test_exercise_review_edit_cycle(client):
    nr = client.get("/admin/v1/exercises", params={"qa_status": "needs_review"}, headers=H).json()
    assert nr["total"] > 0
    ex = nr["items"][0]
    assert client.get(f"/v1/exercises/{ex['id']}").status_code == 404  # not public yet
    ap = client.post(f"/admin/v1/exercises/{ex['id']}/review", json={"action": "approve", "note": "ok"}, headers=H).json()
    assert ap["qa_status"] == "approved"
    assert client.get(f"/v1/exercises/{ex['id']}").status_code == 200
    ed = client.patch(f"/admin/v1/exercises/{ex['id']}", json={"difficulty": 5, "explanation": {"en": "E", "ru": "Р"}},
                      headers=H).json()
    assert ed["qa_status"] == "needs_review" and ed["level"] == "expert" and ed["version"] == 2
    # human decisions survive regeneration
    client.post("/admin/v1/pipeline/generate", headers=H)
    again = client.get(f"/admin/v1/exercises/{ex['id']}", headers=H).json()
    assert again["explanation"]["en"] == "E"


def test_import_export(client):
    items = client.get("/v1/exercises", params={"limit": 2}).json()["items"]
    imp = [{**items[0], "id": "ex_imported_1"}, {"id": "ex_broken"}]
    r = client.post("/admin/v1/import", json={"kind": "exercises", "items": imp}, headers=H).json()
    assert r["imported"] == 1 and r["failed"][0]["id"] == "ex_broken"
    got = client.get("/admin/v1/exercises/ex_imported_1", headers=H).json()
    assert got["qa_status"] == "needs_review"
    bad_loc = client.post("/admin/v1/import", headers=H, json={"kind": "locations", "items": [
        {"id": "loc_x", "source": "web", "source_image_id": "1", "license": "All rights reserved"}]}).json()
    assert bad_loc["imported"] == 0
    csv = client.get("/admin/v1/export", params={"entity": "exercises", "format": "csv"}, headers=H)
    assert csv.status_code == 200 and csv.text.startswith("id,type")
    js = client.get("/admin/v1/export", params={"entity": "locations"}, headers=H).json()
    assert js["schema_version"] and js["count"] == 15


def test_licenses_costs_map(client):
    lic = client.get("/admin/v1/licenses", headers=H).json()
    assert lic["non_allowed_licenses"] == [] and lic["missing_attribution"] == 0
    costs = client.get("/admin/v1/costs", headers=H).json()
    assert costs["allow_paid_services"] is False and len(costs["projections"]["serving"]) == 3
    pts = client.get("/admin/v1/map", headers=H).json()
    assert any(p["approx"] for p in pts) and any(not p["approx"] for p in pts)


def test_openapi_lists_public_and_admin(client):
    spec = client.get("/openapi.json").json()
    assert "/v1/training/generate" in spec["paths"] and "/admin/v1/exercises/{ex_id}/review" in spec["paths"]
