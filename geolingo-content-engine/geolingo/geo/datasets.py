"""Open datasets used by the engine. All are free for commercial use (see LICENSES.md)."""
from __future__ import annotations

import json
from pathlib import Path

import httpx

from ..config import get_settings

DATASETS: dict[str, dict] = {
    "restcountries": {
        "url": "https://gitlab.com/restcountries/restcountries/-/raw/master/src/main/resources/countriesV3.1.json",
        "file": "restcountries_v31.json",
        "license": "MPL-2.0 (REST Countries project)",
        "homepage": "https://gitlab.com/restcountries/restcountries",
    },
    "mledoze": {
        "url": "https://raw.githubusercontent.com/mledoze/countries/master/countries.json",
        "file": "countries.json",
        "license": "ODbL-1.0",
        "homepage": "https://github.com/mledoze/countries",
    },
    "driving_side_samayo": {
        "url": "https://raw.githubusercontent.com/samayo/country-json/master/src/country-by-driving-side.json",
        "file": "driving_side_samayo.json",
        "license": "MIT",
        "homepage": "https://github.com/samayo/country-json",
    },
    "cldr_territory_info": {
        "url": "https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/territoryInfo.json",
        "file": "territoryInfo.json",
        "license": "Unicode-3.0",
        "homepage": "https://github.com/unicode-org/cldr-json",
    },
    "cldr_likely_subtags": {
        "url": "https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/likelySubtags.json",
        "file": "likelySubtags.json",
        "license": "Unicode-3.0",
        "homepage": "https://github.com/unicode-org/cldr-json",
    },
    "ne_admin0": {
        "url": "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson",
        "file": "ne_admin0.geojson",
        "license": "Public domain (Natural Earth)",
        "homepage": "https://www.naturalearthdata.com/",
    },
    "ne_admin1": {
        "url": "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson",
        "file": "ne_admin1.geojson",
        "license": "Public domain (Natural Earth)",
        "homepage": "https://www.naturalearthdata.com/",
    },
}


def path_of(name: str, cache_dir: Path | None = None) -> Path:
    return (cache_dir or get_settings().cache_dir) / DATASETS[name]["file"]


def fetch_all(cache_dir: Path | None = None, force: bool = False, names: list[str] | None = None) -> list[Path]:
    cache_dir = cache_dir or get_settings().cache_dir
    cache_dir.mkdir(parents=True, exist_ok=True)
    out = []
    with httpx.Client(timeout=120, follow_redirects=True) as client:
        for name in names or list(DATASETS):
            p = path_of(name, cache_dir)
            if p.exists() and not force:
                out.append(p)
                continue
            r = client.get(DATASETS[name]["url"])
            r.raise_for_status()
            tmp = p.with_suffix(p.suffix + ".part")
            tmp.write_bytes(r.content)
            tmp.replace(p)
            out.append(p)
    return out


def load_json(name: str, cache_dir: Path | None = None):
    p = path_of(name, cache_dir)
    if not p.exists():
        raise FileNotFoundError(f"{p} missing - run `geolingo fetch-data` first")
    return json.loads(p.read_text(encoding="utf-8"))
