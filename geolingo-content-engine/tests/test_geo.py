from geolingo.geo.sampling import CountryCandidate, allocate_quotas, random_point_in
from geolingo.geo.scripts import scripts_by_country


def test_country_facts_are_merged_with_provenance(facts):
    jp = facts["JP"]
    assert jp.driving_side == "left" and jp.driving_side_check == "agree"
    assert jp.scripts[0]["script"] == "Jpan"
    assert ".jp" in jp.tlds and jp.calling_codes == ["+81"]
    assert facts["PL"].name_ru == "Польша"
    assert set(facts["PL"].borders) >= {"DE", "CZ", "SK"}


def test_scripts_from_cldr(facts):
    assert [s["script"] for s in facts["RS"].scripts][:2] == ["Cyrl", "Latn"]
    assert facts["KR"].scripts[0]["script"] == "Kore"
    assert facts["TH"].scripts[0]["script"] == "Thai"
    assert facts["UA"].scripts[0]["script"] == "Cyrl"


def test_scripts_function_handles_explicit_script_suffix():
    ti = {"supplemental": {"territoryInfo": {"XX": {"languagePopulation": {
        "sr_Latn": {"_populationPercent": "50", "_officialStatus": "official"},
        "fr": {"_populationPercent": "5", "_officialStatus": "official_regional"}}}}}}
    ls = {"supplemental": {"likelySubtags": {"fr": "fr-Latn-FR"}}}
    out = scripts_by_country(ti, ls)
    assert [s["script"] for s in out["XX"]] == ["Latn"]  # fr regional below 10 % is ignored


def test_reverse_geocoding(geocoder):
    m = geocoder.lookup(35.6895, 139.6917)
    assert m.country_code == "JP" and m.region_name == "Tokyo"
    assert m.country_confidence >= 0.9
    assert geocoder.lookup(0.0, 0.0).country_code is None  # Gulf of Guinea
    pl = geocoder.lookup(52.2297, 21.0122)
    assert pl.country_code == "PL" and pl.region_code


def test_border_distance_lowers_confidence(geocoder):
    near = geocoder.lookup(32.53, -117.03)  # Tijuana, a couple of km from the US border
    assert near.country_code == "MX"
    assert near.border_distance_km is not None and near.border_distance_km < 10
    assert near.country_confidence < 0.99


def test_quota_allocation_is_balanced(facts):
    cands = [CountryCandidate(f.code, f.continent, f.area_km2 or 1) for f in facts.values() if f.independent and f.continent]
    q = allocate_quotas(1000, cands)
    assert sum(q.values()) == 1000
    by_cont = {}
    for cc, n in q.items():
        by_cont[facts[cc].continent] = by_cont.get(facts[cc].continent, 0) + n
    # Europe must not dominate even though it has the most countries in the fixture
    assert by_cont["Europe"] <= 0.25 * 1000
    assert max(q.values()) <= 0.3 * max(by_cont.values()) + 1
    assert all(n >= 1 for n in q.values())


def test_random_point_inside_region(geocoder):
    import random

    reg = geocoder.regions_of("JP")[0]
    geom = geocoder.region_geom(reg["idx"])
    lat, lon = random_point_in(geom, random.Random(1))
    assert geocoder.lookup(lat, lon).country_code == "JP"
