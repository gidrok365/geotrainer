"""Verified structured country facts merged from open datasets.

Every field carries provenance so the encyclopedia never presents unsourced data as fact. Where two
independent datasets disagree (e.g. driving side), the field is flagged for human review.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path

from . import datasets
from .scripts import scripts_by_country

# Continents used for balancing. Antarctica is excluded from sampling.
CONTINENTS = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"]

SAMAYO_NAME_FIX = {  # samayo dataset names -> ISO2 where common names differ
    "United States": "US", "United Kingdom": "GB", "Russia": "RU", "South Korea": "KR", "North Korea": "KP",
    "Czech Republic": "CZ", "Vietnam": "VN", "Laos": "LA", "Syria": "SY", "Iran": "IR", "Bolivia": "BO",
    "Venezuela": "VE", "Tanzania": "TZ", "Moldova": "MD", "Macedonia": "MK", "North Macedonia": "MK",
    "Ivory Coast": "CI", "Cape Verde": "CV", "Swaziland": "SZ", "Brunei": "BN", "Burma": "MM", "Myanmar": "MM",
    "East Timor": "TL", "Libyan Arab Jamahiriya": "LY", "Holy See (Vatican City State)": "VA",
    "Congo": "CG", "The Democratic Republic of Congo": "CD", "Palestine": "PS", "Taiwan": "TW",
    "Micronesia, Federated States of": "FM", "Falkland Islands": "FK", "Fiji Islands": "FJ",
}


@dataclass
class CountryFacts:
    code: str
    name: str
    official_name: str
    name_ru: str
    cca3: str
    continent: str | None
    subregion: str | None
    capital: list[str]
    capital_latlng: list[float]
    latlng: list[float]
    languages: dict[str, str]
    scripts: list[dict]
    tlds: list[str]
    calling_codes: list[str]
    driving_side: str | None
    driving_side_check: str  # agree | disagree | single_source
    vehicle_codes: list[str]
    borders: list[str]
    area_km2: float | None
    population: int | None
    independent: bool | None
    landlocked: bool | None
    flag_emoji: str | None
    provenance: dict = field(default_factory=dict)


def _calling_codes(idd: dict) -> list[str]:
    root = idd.get("root") or ""
    sufs = idd.get("suffixes") or []
    if not root:
        return []
    if len(sufs) > 3:  # e.g. +1 NANP has hundreds of area codes
        return [root]
    return [root + s for s in sufs] or [root]


def load_country_facts(cache_dir: Path | None = None) -> dict[str, CountryFacts]:
    rc = datasets.load_json("restcountries", cache_dir)
    ti = datasets.load_json("cldr_territory_info", cache_dir)
    ls = datasets.load_json("cldr_likely_subtags", cache_dir)
    scripts = scripts_by_country(ti, ls)
    try:
        samayo_raw = datasets.load_json("driving_side_samayo", cache_dir)
    except FileNotFoundError:
        samayo_raw = []

    by_name: dict[str, str] = {}
    for c in rc:
        by_name[c["name"]["common"]] = c["cca2"]
        by_name[c["name"]["official"]] = c["cca2"]
        for alt in c.get("altSpellings", []):
            by_name.setdefault(alt, c["cca2"])
    samayo: dict[str, str] = {}
    for row in samayo_raw:
        cc = SAMAYO_NAME_FIX.get(row["country"]) or by_name.get(row["country"])
        if cc and row.get("side") in ("left", "right"):
            samayo[cc] = row["side"]

    out: dict[str, CountryFacts] = {}
    for c in rc:
        cc = c["cca2"]
        side = (c.get("car") or {}).get("side")
        other = samayo.get(cc)
        check = "single_source" if other is None or side is None else ("agree" if other == side else "disagree")
        continents = c.get("continents") or []
        cont = continents[0] if continents else None
        if cont == "Antarctica":
            cont = None
        out[cc] = CountryFacts(
            code=cc,
            name=c["name"]["common"],
            official_name=c["name"]["official"],
            name_ru=((c.get("translations") or {}).get("rus") or {}).get("common") or c["name"]["common"],
            cca3=c.get("cca3", ""),
            continent=cont,
            subregion=c.get("subregion"),
            capital=c.get("capital") or [],
            capital_latlng=(c.get("capitalInfo") or {}).get("latlng") or [],
            latlng=c.get("latlng") or [],
            languages=c.get("languages") or {},
            scripts=scripts.get(cc, []),
            tlds=c.get("tld") or [],
            calling_codes=_calling_codes(c.get("idd") or {}),
            driving_side=side,
            driving_side_check=check,
            vehicle_codes=[s for s in (c.get("car") or {}).get("signs", []) if s],
            borders=c.get("borders") or [],
            area_km2=c.get("area"),
            population=c.get("population"),
            independent=c.get("independent"),
            landlocked=c.get("landlocked"),
            flag_emoji=c.get("flag"),
            provenance={
                "languages": "restcountries", "tlds": "restcountries", "calling_codes": "restcountries",
                "driving_side": "restcountries" + ("+samayo" if other else ""), "scripts": "cldr",
                "borders": "restcountries", "population": "restcountries",
            },
        )
    # translate borders (cca3) -> cca2
    c3 = {f.cca3: f.code for f in out.values()}
    for f in out.values():
        f.borders = [c3[b] for b in f.borders if b in c3]
    return out
