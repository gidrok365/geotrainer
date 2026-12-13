"""Builds the structured geographic encyclopedia (one entry per country/territory).

Layers, each with explicit provenance:
  * facts      - verified open datasets (REST Countries, CLDR, Natural Earth) -> status "verified"
  * letters    - distinctive letters of official languages (editorial, linguistically stable)
  * clues      - visual clues written for GeoLingo (plates, signs, bollards, ...) -> "editorial_draft"
  * confusable - computed from data (shared subregion/border/side/script/language) + curated pairs
"""
from __future__ import annotations

import json
from pathlib import Path
from urllib.parse import quote

from ..geo.countries import CountryFacts
from ..geo.datasets import DATASETS

CURATED_PATH = Path(__file__).with_name("curated_clues.json")
CLUE_FIELDS = ["plates", "road_markings", "signs", "bollards", "poles", "architecture", "nature"]
# ISO 639-3 (REST Countries) -> keys used in curated distinctive_letters
LANG3_TO_2 = {"pol": "pl", "ces": "cs", "slk": "sk", "ron": "ro", "hun": "hu", "tur": "tr", "lit": "lt", "lav": "lv",
              "spa": "es", "por": "pt", "deu": "de", "swe": "sv", "dan": "da", "nor": "da", "nno": "da", "nob": "da",
              "isl": "is", "vie": "vi", "ukr": "uk", "bel": "be", "srp": "sr", "mkd": "mk", "bul": "bg", "rus": "ru",
              "kaz": "kk", "mon": "mn"}
THE = {"US", "GB", "NL", "PH", "CZ", "AE", "BS", "GM", "CD", "CG", "CF", "DO", "MV", "SC", "VA", "KY", "FK"}
WIKI_TITLE = {"US": "United States", "GB": "United Kingdom", "CZ": "Czech Republic", "KR": "South Korea",
              "KP": "North Korea", "CD": "Democratic Republic of the Congo", "CG": "Republic of the Congo",
              "CI": "Ivory Coast", "MK": "North Macedonia", "TW": "Taiwan", "PS": "State of Palestine"}


def load_curated() -> dict:
    return json.loads(CURATED_PATH.read_text(encoding="utf-8"))


def _wiki(title: str) -> str:
    return "https://en.wikipedia.org/wiki/" + quote(title.replace(" ", "_"))


def research_sources(f: CountryFacts) -> list[dict]:
    title = WIKI_TITLE.get(f.code, f.name)
    plates_title = f"Vehicle registration plates of {'the ' if f.code in THE else ''}{title}"
    return [
        {"title": f"Wikipedia: {title}", "url": _wiki(title), "type": "research", "license": "CC BY-SA 4.0"},
        {"title": f"Wikipedia: {plates_title}", "url": _wiki(plates_title), "type": "research", "license": "CC BY-SA 4.0"},
        {"title": "Wikidata search", "url": f"https://www.wikidata.org/w/index.php?search={quote(title)}",
         "type": "research", "license": "CC0"},
    ]


def confusables(facts: dict[str, CountryFacts], curated_pairs: list, top: int = 5) -> dict[str, list[dict]]:
    out: dict[str, list[dict]] = {}
    curated: dict[tuple[str, str], str] = {}
    for a, b, why in curated_pairs:
        curated[(a, b)] = why
        curated[(b, a)] = why
    for a in facts.values():
        if not a.independent and a.code not in {"TW", "HK", "PR"}:
            continue
        cands = []
        for b in facts.values():
            if b.code == a.code or not (b.independent or b.code in {"TW", "HK", "PR"}):
                continue
            score, reasons = 0.0, []
            if a.subregion and a.subregion == b.subregion:
                score += 2
                reasons.append("same_subregion")
            if b.code in a.borders:
                score += 1.5
                reasons.append("shared_border")
            if a.driving_side and a.driving_side == b.driving_side:
                score += 1
                reasons.append("same_driving_side")
            sa = {s["script"] for s in a.scripts if s["status"] == "official"}
            sb = {s["script"] for s in b.scripts if s["status"] == "official"}
            if sa and sa == sb:
                score += 2
                reasons.append("same_script")
            if set(a.languages) & set(b.languages):
                score += 2
                reasons.append("shared_language")
            if (a.code, b.code) in curated:
                score += 3
                reasons.append("curated")
            # look-alikes must also be geographically plausible (same subregion, neighbour or curated)
            near = {"same_subregion", "shared_border", "curated"} & set(reasons)
            if score >= 5 and near:
                item = {"code": b.code, "score": score, "reasons": reasons}
                if (a.code, b.code) in curated:
                    item["how_to_tell"] = curated[(a.code, b.code)]
                cands.append(item)
        cands.sort(key=lambda x: (-x["score"], x["code"]))
        out[a.code] = cands[:top]
    return out


def build_entry(f: CountryFacts, curated: dict, conf: list[dict], regions: list[dict]) -> dict:
    cur = curated.get("countries", {}).get(f.code, {})
    letters = []
    for l3 in f.languages:
        k = LANG3_TO_2.get(l3)
        if k and k in curated.get("distinctive_letters", {}):
            d = curated["distinctive_letters"][k]
            letters.append({"language": f.languages[l3], **d, "status": "editorial_draft"})
    clues = {}
    for fld in CLUE_FIELDS:
        if fld in cur:
            clues[fld] = {**cur[fld], "status": "editorial_draft"}
    entry = {
        "code": f.code,
        "name": f.name,
        "names": {"en": f.name, "ru": f.name_ru},
        "official_name": f.official_name,
        "flag_emoji": f.flag_emoji,
        "continent": f.continent,
        "subregion": f.subregion,
        "capital": f.capital,
        "capital_latlng": f.capital_latlng,
        "latlng": f.latlng,
        "independent": f.independent,
        "facts": {
            "languages": [{"code": k, "name": v} for k, v in f.languages.items()],
            "scripts": [{k: s[k] for k in ("script", "name", "languages", "status")} for s in f.scripts],
            "tlds": f.tlds,
            "calling_codes": f.calling_codes,
            "driving_side": f.driving_side,
            "driving_side_check": f.driving_side_check,
            "vehicle_codes": f.vehicle_codes,
            "borders": f.borders,
            "area_km2": f.area_km2,
            "population": f.population,
            "landlocked": f.landlocked,
            "status": "verified" if f.driving_side_check != "disagree" else "needs_review",
            "provenance": f.provenance,
        },
        "distinctive_letters": letters,
        "visual_clues": clues,
        "key_clues": cur.get("key_clues", []),
        "regions": {
            "count": len(regions),
            "type": regions[0]["type"] if regions else None,
            "names": sorted({r["name"] for r in regions if r.get("name")}),
            "source": "Natural Earth admin-1",
        },
        "regional_differences": cur.get("regional", []),
        "confusable_with": conf,
        "sources": [
            {"title": "REST Countries", "url": DATASETS["restcountries"]["homepage"], "type": "dataset",
             "license": DATASETS["restcountries"]["license"]},
            {"title": "Unicode CLDR territoryInfo", "url": DATASETS["cldr_territory_info"]["homepage"],
             "type": "dataset", "license": "Unicode-3.0"},
            {"title": "Natural Earth", "url": DATASETS["ne_admin1"]["homepage"], "type": "dataset",
             "license": "Public domain"},
            *research_sources(f),
        ],
        "editorial_status": "editorial_draft" if (clues or letters) else "facts_only",
    }
    return entry


def build_encyclopedia(facts: dict[str, CountryFacts], geocoder=None) -> dict[str, dict]:
    curated = load_curated()
    conf = confusables(facts, curated.get("confusable_pairs", []))
    out = {}
    for cc, f in sorted(facts.items()):
        regions = geocoder.regions_of(cc) if geocoder is not None else []
        out[cc] = build_entry(f, curated, conf.get(cc, []), regions)
    return out
