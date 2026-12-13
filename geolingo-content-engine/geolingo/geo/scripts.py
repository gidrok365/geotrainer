"""Writing systems per country, derived from Unicode CLDR (territoryInfo + likelySubtags)."""
from __future__ import annotations

# ISO 15924 code -> English name. Only scripts that appear as an official/de-facto script somewhere.
SCRIPT_NAMES: dict[str, str] = {
    "Latn": "Latin", "Cyrl": "Cyrillic", "Grek": "Greek", "Arab": "Arabic", "Hebr": "Hebrew",
    "Hans": "Chinese (Simplified)", "Hant": "Chinese (Traditional)", "Jpan": "Japanese (Kanji + Kana)",
    "Kore": "Korean (Hangul)", "Thai": "Thai", "Laoo": "Lao", "Khmr": "Khmer", "Mymr": "Burmese (Myanmar)",
    "Deva": "Devanagari", "Beng": "Bengali", "Guru": "Gurmukhi", "Gujr": "Gujarati", "Orya": "Odia",
    "Taml": "Tamil", "Telu": "Telugu", "Knda": "Kannada", "Mlym": "Malayalam", "Sinh": "Sinhala",
    "Tibt": "Tibetan", "Geor": "Georgian", "Armn": "Armenian", "Ethi": "Ge'ez (Ethiopic)",
    "Thaa": "Thaana", "Mong": "Mongolian (traditional)", "Tfng": "Tifinagh", "Cher": "Cherokee",
    "Cans": "Canadian Syllabics", "Olck": "Ol Chiki", "Vaii": "Vai", "Nkoo": "N'Ko", "Syrc": "Syriac",
    "Hang": "Korean (Hangul)", "Hira": "Hiragana", "Kana": "Katakana", "Bopo": "Bopomofo",
}

# Tesseract "script/*" traineddata names for the scripts we can OCR locally.
TESSERACT_SCRIPTS: dict[str, str] = {
    "Latn": "Latin", "Cyrl": "Cyrillic", "Grek": "Greek", "Arab": "Arabic", "Hebr": "Hebrew",
    "Hans": "HanS", "Hant": "HanT", "Jpan": "Japanese", "Kore": "Hangul", "Thai": "Thai", "Laoo": "Lao",
    "Khmr": "Khmer", "Deva": "Devanagari", "Beng": "Bengali", "Guru": "Gurmukhi", "Gujr": "Gujarati",
    "Taml": "Tamil", "Telu": "Telugu", "Knda": "Kannada", "Mlym": "Malayalam", "Sinh": "Sinhala",
    "Geor": "Georgian", "Armn": "Armenian", "Ethi": "Ethiopic",
}

OFFICIAL = {"official", "de_facto_official"}


def _script_for(lang: str, cc: str, likely: dict[str, str]) -> str | None:
    if "_" in lang:  # e.g. sr_Latn
        tail = lang.split("_", 1)[1]
        if len(tail) == 4:
            return tail
        lang = lang.split("_", 1)[0]
    for key in (f"{lang}-{cc}", lang):
        v = likely.get(key)
        if v:
            parts = v.split("-")
            if len(parts) >= 2 and len(parts[1]) == 4:
                return parts[1]
    return None


def scripts_by_country(territory_info: dict, likely_subtags: dict, min_regional_pct: float = 10.0) -> dict[str, list[dict]]:
    """Return {CC: [{"script": "Cyrl", "name": "Cyrillic", "languages": ["ru"], "status": "official"}...]}.

    Official and de-facto official languages count; regional-official languages count when spoken by
    at least `min_regional_pct` % of the population. Ordered by total population share.
    """
    ti = territory_info["supplemental"]["territoryInfo"]
    likely = likely_subtags["supplemental"]["likelySubtags"]
    out: dict[str, list[dict]] = {}
    for cc, info in ti.items():
        if len(cc) != 2 or not cc.isalpha():
            continue
        acc: dict[str, dict] = {}
        for lang, li in (info.get("languagePopulation") or {}).items():
            status = li.get("_officialStatus")
            pct = float(li.get("_populationPercent", 0) or 0)
            if status in OFFICIAL or (status == "official_regional" and pct >= min_regional_pct):
                sc = _script_for(lang, cc, likely)
                if not sc:
                    continue
                if sc == "Hang":
                    sc = "Kore"
                e = acc.setdefault(sc, {"script": sc, "name": SCRIPT_NAMES.get(sc, sc), "languages": [],
                                        "status": "official" if status in OFFICIAL else "regional", "pct": 0.0})
                e["languages"].append(lang)
                e["pct"] = max(e["pct"], pct)
                if status in OFFICIAL:
                    e["status"] = "official"
        out[cc] = sorted(acc.values(), key=lambda e: (e["status"] != "official", -e["pct"]))
    return out
