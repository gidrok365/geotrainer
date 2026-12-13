"""RU/EN labels for generated content (the main app is bilingual)."""
from __future__ import annotations

SCRIPT_RU = {
    "Latn": "латиница", "Cyrl": "кириллица", "Grek": "греческий алфавит", "Arab": "арабское письмо",
    "Hebr": "иврит (еврейское письмо)", "Hans": "китайские иероглифы (упрощённые)", "Hant": "китайские иероглифы (традиционные)",
    "Hani": "китайские иероглифы", "Jpan": "японское письмо (кандзи + кана)", "Kore": "корейский хангыль", "Thai": "тайское письмо",
    "Laoo": "лаосское письмо", "Khmr": "кхмерское письмо", "Mymr": "бирманское письмо", "Deva": "деванагари",
    "Beng": "бенгальское письмо", "Guru": "гурмукхи", "Gujr": "гуджарати", "Orya": "ория", "Taml": "тамильское письмо",
    "Telu": "телугу", "Knda": "каннада", "Mlym": "малаялам", "Sinh": "сингальское письмо", "Tibt": "тибетское письмо",
    "Geor": "грузинское письмо", "Armn": "армянское письмо", "Ethi": "эфиопское письмо (геэз)", "Thaa": "тана",
    "Mong": "старомонгольское письмо", "Tfng": "тифинаг",
}
SCRIPT_EN = {"Hani": "Chinese characters"}

SUBREGION_RU = {
    "Northern Europe": "Северная Европа", "Western Europe": "Западная Европа", "Southern Europe": "Южная Европа",
    "Eastern Europe": "Восточная Европа", "Central Europe": "Центральная Европа", "Southeast Europe": "Юго-Восточная Европа",
    "Eastern Asia": "Восточная Азия", "South-Eastern Asia": "Юго-Восточная Азия", "Southern Asia": "Южная Азия",
    "Central Asia": "Центральная Азия", "Western Asia": "Западная Азия", "Northern Africa": "Северная Африка",
    "Western Africa": "Западная Африка", "Eastern Africa": "Восточная Африка", "Middle Africa": "Центральная Африка",
    "Southern Africa": "Южная Африка (регион)", "North America": "Северная Америка", "Central America": "Центральная Америка",
    "Caribbean": "Карибский бассейн", "South America": "Южная Америка", "Australia and New Zealand": "Австралия и Новая Зеландия",
    "Melanesia": "Меланезия", "Micronesia": "Микронезия", "Polynesia": "Полинезия",
}
SIDE_RU = {"left": "левостороннее", "right": "правостороннее"}
SIDE_EN = {"left": "left-hand", "right": "right-hand"}


def script_name(code: str, lang: str, names: dict | None = None) -> str:
    if lang == "ru":
        return SCRIPT_RU.get(code, code)
    from ..geo.scripts import SCRIPT_NAMES

    return SCRIPT_EN.get(code) or SCRIPT_NAMES.get(code, code)


def bi(en: str, ru: str) -> dict:
    return {"en": en, "ru": ru}
