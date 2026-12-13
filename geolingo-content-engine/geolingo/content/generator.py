"""Exercise generator: turns real locations + verified facts (+ editorial clues) into exercises.

Ten exercise types (see CONTENT_SCHEMA.json `type`):
  guess_country, guess_region, identify_script, sign_country, bollard_country, find_clue,
  compare_countries, architecture_country, place_on_map, choose_explanation

Rules that keep content honest:
  * the correct answer always comes from source metadata (location country/coords) or verified
    datasets; image detections are only used when a reviewer confirmed them OR the exercise is
    routed to needs_review
  * editorial clues (plates/signs/bollards/architecture prose) make an exercise `needs_review`
  * every exercise lists its sources and the image license/attribution
"""
from __future__ import annotations

import hashlib
import random
from typing import Iterable

from .. import SCHEMA_VERSION
from ..pipeline.difficulty import LEVELS
from .i18n import SIDE_EN, SIDE_RU, SUBREGION_RU, bi, script_name
from .qa import check_exercise

OPTION_IDS = "abcd"
SKILL = {
    "guess_country": "country_recognition", "guess_region": "regional_knowledge", "identify_script": "scripts_languages",
    "sign_country": "road_signs", "bollard_country": "road_furniture", "find_clue": "clue_spotting",
    "compare_countries": "country_comparison", "architecture_country": "architecture", "place_on_map": "map_skills",
    "choose_explanation": "reasoning",
}
POPULAR = set("US GB FR DE ES IT JP CN RU BR CA AU IN MX".split())


def ex_id(*parts) -> str:
    return "ex_" + hashlib.sha1("|".join(map(str, parts)).encode()).hexdigest()[:16]


def clamp(d: float) -> int:
    return int(max(1, min(5, round(d))))


class ContentGenerator:
    def __init__(self, encyclopedia: dict[str, dict], seed: int = 7):
        self.enc = encyclopedia
        self.seed = seed
        self.independent = [cc for cc, e in encyclopedia.items() if e.get("independent")]

    # ---------- helpers ----------
    def rng(self, *key) -> random.Random:
        return random.Random(f"{self.seed}|" + "|".join(map(str, key)))

    def name(self, cc: str, lang: str) -> str:
        e = self.enc[cc]
        return (e.get("names") or {}).get(lang) or e["name"]

    def country_sources(self, cc: str, kinds=("dataset",)) -> list[dict]:
        return [s for s in self.enc[cc].get("sources", []) if s["type"] in kinds]

    def distractor_countries(self, cc: str, n: int, rng: random.Random, exclude: Iterable[str] = ()) -> list[str]:
        ex = set(exclude) | {cc}
        e = self.enc[cc]
        pool = [c["code"] for c in e.get("confusable_with", []) if c["code"] in self.enc and c["code"] not in ex]
        out = pool[:n]
        if len(out) < n:
            same = [k for k in self.independent if k not in ex and k not in out and self.enc[k].get("subregion") == e.get("subregion")]
            rng.shuffle(same)
            out += same[: n - len(out)]
        if len(out) < n:
            cont = [k for k in self.independent if k not in ex and k not in out and self.enc[k].get("continent") == e.get("continent")]
            rng.shuffle(cont)
            out += cont[: n - len(out)]
        return out[:n]

    def clue_distractors(self, cc: str, n: int, rng: random.Random) -> list[str]:
        """For single-clue questions the clue may also be true for look-alike countries (e.g. yellow
        diamond signs in AU and NZ). Distractors are therefore taken from the same continent but
        never from neighbours, look-alikes or countries that share the same curated clue text."""
        e = self.enc[cc]
        banned = {cc, *e["facts"].get("borders", []), *(c["code"] for c in e.get("confusable_with", []))}
        same_clue = {k for k, x in self.enc.items() if any(
            (x.get("visual_clues") or {}).get(f, {}).get("text") == v.get("text")
            for f, v in (e.get("visual_clues") or {}).items())}
        pool = [k for k in self.independent if k not in banned and k not in same_clue
                and self.enc[k].get("continent") == e.get("continent")
                and (self.enc[k]["facts"].get("population") or 0) > 1_000_000]
        rng.shuffle(pool)
        if len(pool) < n:  # small continents (Oceania): complete with other continents
            extra = [k for k in self.independent if k not in banned and k not in same_clue and k not in pool
                     and (self.enc[k]["facts"].get("population") or 0) > 1_000_000]
            rng.shuffle(extra)
            pool += extra[: n - len(pool)]
        return pool[:n]

    def options(self, correct: tuple[str, dict], wrong: list[tuple[str, dict]], rng: random.Random):
        items = [correct] + wrong
        rng.shuffle(items)
        opts = [{"id": OPTION_IDS[i], "value": v, "label": lab} for i, (v, lab) in enumerate(items)]
        cid = next(o["id"] for o in opts if o["value"] == correct[0])
        return opts, cid, [o["id"] for o in opts if o["id"] != cid]

    @staticmethod
    def media(loc: dict) -> dict:
        return {"kind": "photo", "location_id": loc["id"], "image_url": loc.get("image_url"),
                "source_url": loc.get("source_url"), "source": loc.get("source"),
                "license": loc.get("license"), "attribution": loc.get("attribution"),
                "is_pano": loc.get("is_pano")}

    def finalize(self, p: dict) -> dict:
        p.setdefault("schema_version", SCHEMA_VERSION)
        p.setdefault("skill_category", SKILL[p["type"]])
        p["level"] = LEVELS[p["difficulty"]]
        p["image_license"] = (p.get("media") or {}).get("license")
        status, report = check_exercise(p)
        p["qa_status"] = status
        p["qa_report"] = report
        return p

    def obscurity(self, cc: str) -> float:
        e = self.enc[cc]
        pop = (e.get("facts") or {}).get("population") or 0
        if cc in POPULAR:
            return -0.5
        if pop < 1_000_000:
            return 1.0
        if pop < 10_000_000:
            return 0.5
        return 0.0

    def verified_clues(self, cc: str) -> tuple[list[str], list[str], list[str]]:
        """Short explanation sentences (en, ru) from verified facts + the fact keys used."""
        f = self.enc[cc]["facts"]
        en, ru, used = [], [], []
        if f.get("driving_side") and f.get("driving_side_check") != "disagree":
            en.append(f"Traffic drives on the {f['driving_side']} ({SIDE_EN[f['driving_side']]} traffic).")
            ru.append(f"Движение {SIDE_RU[f['driving_side']]}.")
            used.append("driving_side")
        scripts = [s for s in f.get("scripts", []) if s["status"] == "official"]
        if scripts:
            en.append("Official writing: " + ", ".join(script_name(s["script"], "en") for s in scripts) + ".")
            ru.append("Официальная письменность: " + ", ".join(script_name(s["script"], "ru") for s in scripts) + ".")
            used.append("scripts")
        langs = [l["name"] for l in f.get("languages", [])][:3]
        if langs:
            en.append("Languages: " + ", ".join(langs) + ".")
            ru.append("Языки: " + ", ".join(langs) + ".")
            used.append("languages")
        return en, ru, used

    def tips(self, cc: str) -> list[dict]:
        e = self.enc[cc]
        out = [{"text": t, "status": "editorial_draft"} for t in e.get("key_clues", [])]
        return out

    # ---------- 1. guess_country ----------
    def guess_country(self, loc: dict) -> dict | None:
        cc = loc.get("country_code")
        if not cc or cc not in self.enc:
            return None
        rng = self.rng("gc", loc["id"])
        wrong = self.distractor_countries(cc, 3, rng)
        if len(wrong) < 3:
            return None
        opts, cid, did = self.options((cc, bi(self.name(cc, "en"), self.name(cc, "ru"))),
                                      [(w, bi(self.name(w, "en"), self.name(w, "ru"))) for w in wrong], rng)
        en, ru, used = self.verified_clues(cc)
        verified = (loc.get("country_confidence") or 0) >= 0.9
        diff = clamp((loc.get("difficulty") or 3) + 0.0)
        return self.finalize({
            "id": ex_id("guess_country", loc["id"]), "type": "guess_country", "difficulty": diff,
            "country_code": cc, "location_id": loc["id"],
            "prompt": bi("In which country was this photo taken?", "В какой стране сделано это фото?"),
            "media": self.media(loc), "answer_format": "single_choice", "options": opts,
            "correct_option_id": cid, "distractor_option_ids": did,
            "correct_answer": {"country_code": cc},
            "explanation": bi(f"This photo is from {self.name(cc, 'en')}. " + " ".join(en),
                              f"Это фото из страны {self.name(cc, 'ru')}. " + " ".join(ru)),
            "tips": self.tips(cc),
            "sources": [{"title": "Image location from source metadata", "url": loc.get("source_url"), "type": "image_source",
                         "license": loc.get("license")}] + self.country_sources(cc),
            "evidence": {"verification": "verified" if verified else "unverified", "facts_used": used,
                         "country_method": loc.get("country_method"), "country_confidence": loc.get("country_confidence")},
            "tags": [cc, self.enc[cc].get("continent") or ""],
        })

    # ---------- 2. guess_region ----------
    def guess_region(self, loc: dict) -> dict | None:
        cc = loc.get("country_code")
        if not cc or cc not in self.enc:
            return None
        rng = self.rng("gr", loc["id"])
        if loc.get("region_name"):
            names = [n for n in self.enc[cc]["regions"]["names"] if n != loc["region_name"]]
            if len(names) < 3:
                return None
            rng.shuffle(names)
            correct = (loc["region_name"], bi(loc["region_name"], loc["region_name"]))
            wrong = [(n, bi(n, n)) for n in names[:3]]
            level, en_q, ru_q = "admin1", "In which region of {c} was this photo taken?", "В каком регионе страны {c} сделано фото?"
            en_q, ru_q = en_q.format(c=self.name(cc, "en")), ru_q.format(c=self.name(cc, "ru"))
            expl = bi(f"The photo's coordinates fall inside {loc['region_name']} ({self.name(cc, 'en')}).",
                      f"Координаты фото находятся в регионе {loc['region_name']} ({self.name(cc, 'ru')}).")
            verified = loc.get("coord_source") == "source_api" and (loc.get("country_confidence") or 0) >= 0.9
            diff = clamp((loc.get("difficulty") or 3) + 1)
            src = [{"title": "Natural Earth admin-1 boundaries", "url": "https://www.naturalearthdata.com/",
                    "type": "dataset", "license": "Public domain"}]
        else:
            sub = self.enc[cc].get("subregion")
            if not sub:
                return None
            subs = sorted({e.get("subregion") for e in self.enc.values() if e.get("subregion") and e.get("subregion") != sub})
            rng.shuffle(subs)
            correct = (sub, bi(sub, SUBREGION_RU.get(sub, sub)))
            wrong = [(x, bi(x, SUBREGION_RU.get(x, x))) for x in subs[:3]]
            level = "world_subregion"
            en_q, ru_q = "In which part of the world was this photo taken?", "В какой части света сделано это фото?"
            expl = bi(f"The photo is from {self.name(cc, 'en')}, which belongs to {sub}.",
                      f"Фото из страны {self.name(cc, 'ru')}, она относится к региону «{SUBREGION_RU.get(sub, sub)}».")
            verified = (loc.get("country_confidence") or 0) >= 0.9
            diff = clamp((loc.get("difficulty") or 3) - 1)
            src = self.country_sources(cc)
        opts, cid, did = self.options(correct, wrong, rng)
        return self.finalize({
            "id": ex_id("guess_region", loc["id"], level), "type": "guess_region", "difficulty": diff, "country_code": cc,
            "location_id": loc["id"], "prompt": bi(en_q, ru_q), "media": self.media(loc), "answer_format": "single_choice",
            "options": opts, "correct_option_id": cid, "distractor_option_ids": did,
            "correct_answer": {"region": correct[0], "region_level": level}, "explanation": expl,
            "sources": [{"title": "Image location from source metadata", "url": loc.get("source_url"), "type": "image_source",
                         "license": loc.get("license")}] + src,
            "evidence": {"verification": "verified" if verified else "unverified", "region_level": level},
            "tags": [cc, level],
        })

    # ---------- 3. identify_script ----------
    def identify_script_fact(self, cc: str) -> dict | None:
        e = self.enc[cc]
        scripts = [s for s in e["facts"].get("scripts", []) if s["status"] == "official"]
        if len(scripts) != 1:
            return None  # avoid ambiguous multi-script countries in fact questions
        sc = scripts[0]["script"]
        rng = self.rng("is", cc)
        pool = ["Latn", "Cyrl", "Arab", "Grek", "Hebr", "Thai", "Kore", "Jpan", "Hans", "Deva", "Geor", "Armn", "Ethi", "Beng"]
        wrong = [x for x in pool if x != sc]
        rng.shuffle(wrong)
        if sc == "Latn":  # make Latin questions less trivial: always include Cyrillic as a distractor
            wrong = ["Cyrl"] + [w for w in wrong if w != "Cyrl"]
        opts, cid, did = self.options((sc, bi(script_name(sc, "en"), script_name(sc, "ru"))),
                                      [(w, bi(script_name(w, "en"), script_name(w, "ru"))) for w in wrong[:3]], rng)
        langs = ", ".join(scripts[0]["languages"])
        diff = clamp(1.5 + self.obscurity(cc) + (1 if sc in ("Latn", "Cyrl", "Arab") else 0))
        return self.finalize({
            "id": ex_id("identify_script", "fact", cc), "type": "identify_script", "difficulty": diff, "country_code": cc,
            "prompt": bi(f"Which writing system will you see on road signs in {self.name(cc, 'en')}?",
                         f"Какую письменность вы увидите на дорожных знаках в стране {self.name(cc, 'ru')}?"),
            "media": None, "answer_format": "single_choice", "options": opts, "correct_option_id": cid,
            "distractor_option_ids": did, "correct_answer": {"script": sc},
            "explanation": bi(f"The official language(s) of {self.name(cc, 'en')} ({langs}) are written in {script_name(sc, 'en')}.",
                              f"Официальный язык страны {self.name(cc, 'ru')} ({langs}) записывается письменностью: {script_name(sc, 'ru')}."),
            "sources": [s for s in e["sources"] if "CLDR" in s["title"]],
            "evidence": {"verification": "verified", "facts_used": ["scripts"]}, "tags": [cc, sc],
        })

    def identify_script_image(self, loc: dict, feature: dict) -> dict | None:
        cc = loc.get("country_code")
        sc = feature["value"]
        if sc == "Hani":
            sc = {"TW": "Hant", "HK": "Hant", "MO": "Hant"}.get(cc, "Hans")
        rng = self.rng("isi", loc["id"])
        pool = ["Latn", "Cyrl", "Arab", "Grek", "Thai", "Kore", "Jpan", "Hans", "Deva", "Hebr", "Geor"]
        wrong = [x for x in pool if x != sc and not (sc in ("Hans", "Hant") and x in ("Hans", "Hant"))]
        rng.shuffle(wrong)
        opts, cid, did = self.options((sc, bi(script_name(sc, "en"), script_name(sc, "ru"))),
                                      [(w, bi(script_name(w, "en"), script_name(w, "ru"))) for w in wrong[:3]], rng)
        confirmed = feature.get("review_status") == "confirmed"
        samples = [x["text"] for x in (feature.get("evidence") or {}).get("samples", [])][:3]
        return self.finalize({
            "id": ex_id("identify_script", "image", loc["id"]), "type": "identify_script",
            "difficulty": clamp((loc.get("difficulty") or 3) - 1), "country_code": cc, "location_id": loc["id"],
            "prompt": bi("Which writing system appears on the signs in this photo?",
                         "Какая письменность видна на вывесках на этом фото?"),
            "media": self.media(loc), "answer_format": "single_choice", "options": opts, "correct_option_id": cid,
            "distractor_option_ids": did, "correct_answer": {"script": sc},
            "explanation": bi(f"The text in the photo is written in {script_name(sc, 'en')}.",
                              f"Текст на фото написан письменностью: {script_name(sc, 'ru')}."),
            "sources": [{"title": "Image", "url": loc.get("source_url"), "type": "image_source", "license": loc.get("license")}],
            "evidence": {"verification": "verified" if confirmed else "unverified", "feature_id": feature.get("id"),
                         "detector_confidence": feature.get("confidence"), "ocr_samples": samples},
            "tags": [cc, sc, "ocr"],
        })

    def identify_letters(self, cc: str) -> dict | None:
        e = self.enc[cc]
        if not e.get("distinctive_letters"):
            return None
        d = e["distinctive_letters"][0]
        rng = self.rng("il", cc)
        wrong = self.distractor_countries(cc, 3, rng)
        if len(wrong) < 3:
            return None
        opts, cid, did = self.options((cc, bi(self.name(cc, "en"), self.name(cc, "ru"))),
                                      [(w, bi(self.name(w, "en"), self.name(w, "ru"))) for w in wrong], rng)
        return self.finalize({
            "id": ex_id("identify_script", "letters", cc), "type": "identify_script",
            "difficulty": clamp(3 + self.obscurity(cc)), "country_code": cc,
            "prompt": bi(f"You see the letters «{d['letters']}» on a sign. Which country is most likely?",
                         f"На вывеске буквы «{d['letters']}». Какая страна наиболее вероятна?"),
            "media": None, "answer_format": "single_choice", "options": opts, "correct_option_id": cid,
            "distractor_option_ids": did, "correct_answer": {"country_code": cc},
            "explanation": bi(f"{d['language']}: {d['tip']}", f"{d['language']}: {d['tip']}"),
            "sources": [s for s in e["sources"] if s["type"] == "research"][:1],
            "evidence": {"verification": "unverified", "editorial": "distinctive_letters"}, "tags": [cc, "letters"],
        })

    # ---------- 4/5/8. clue-based (signs, bollards, architecture) ----------
    def clue_country(self, cc: str, field: str, etype: str) -> dict | None:
        e = self.enc[cc]
        clue = (e.get("visual_clues") or {}).get(field)
        if not clue:
            return None
        rng = self.rng(etype, cc, field)
        wrong = self.clue_distractors(cc, 3, rng)
        if len(wrong) < 3:
            return None
        opts, cid, did = self.options((cc, bi(self.name(cc, "en"), self.name(cc, "ru"))),
                                      [(w, bi(self.name(w, "en"), self.name(w, "ru"))) for w in wrong], rng)
        label = {"signs": ("road signs", "дорожные знаки"), "bollards": ("roadside posts (bollards)", "придорожные столбики"),
                 "architecture": ("architecture", "архитектура"), "plates": ("licence plates", "номерные знаки"),
                 "road_markings": ("road markings", "дорожная разметка"), "poles": ("utility poles", "столбы")}[field]
        return self.finalize({
            "id": ex_id(etype, cc, field), "type": etype,
            "difficulty": clamp(3 + self.obscurity(cc) + (0.5 if clue.get("confidence") == "medium" else 0)),
            "country_code": cc,
            "prompt": bi(f"Clue ({label[0]}): “{clue['text']}” Which country matches?",
                         f"Подсказка ({label[1]}): «{clue.get('text_ru') or clue['text']}» Какой стране это соответствует?"),
            "media": None, "answer_format": "single_choice", "options": opts, "correct_option_id": cid,
            "distractor_option_ids": did, "correct_answer": {"country_code": cc},
            "explanation": bi(f"{self.name(cc, 'en')}: {clue['text']}",
                              f"{self.name(cc, 'ru')}: {clue.get('text_ru') or '[EN, нужен перевод] ' + clue['text']}"),
            "sources": [s for s in e["sources"] if s["type"] == "research"][:2],
            "evidence": {"verification": "unverified", "editorial": field, "clue_confidence": clue.get("confidence"),
                         "needs_translation": not clue.get("text_ru")},
            "tags": [cc, field],
        })

    # ---------- 6. find_clue ----------
    def find_clue(self, loc: dict, features: list[dict]) -> dict | None:
        cc = loc.get("country_code")
        script = [f for f in features if f["feature_type"] == "script" and f["confidence"] >= 0.55]
        if not script or not cc:
            return None
        sc = script[0]["value"]
        expected = {s["script"] for s in self.enc[cc]["facts"].get("scripts", [])}
        if sc not in expected and not (sc == "Hani" and expected & {"Hans", "Hant"}):
            return None  # detection disagrees with the country: skip rather than teach something wrong
        rng = self.rng("fc", loc["id"])
        correct = ("visible_text", bi(f"Text written in {script_name(sc, 'en')}", f"Надписи: {script_name(sc, 'ru')}"))
        wrong = [("snow", bi("Snow on the ground", "Снег на земле")),
                 ("desert", bi("Desert sand dunes", "Песчаные дюны")),
                 ("palms", bi("Rows of coconut palms on a beach", "Ряды кокосовых пальм на пляже"))]
        opts, cid, did = self.options(correct, wrong, rng)
        return self.finalize({
            "id": ex_id("find_clue", loc["id"]), "type": "find_clue", "difficulty": clamp(loc.get("difficulty") or 3),
            "country_code": cc, "location_id": loc["id"],
            "prompt": bi("Which clue visible in this photo helps narrow down the country?",
                         "Какая подсказка на этом фото помогает определить страну?"),
            "media": self.media(loc), "answer_format": "single_choice", "options": opts, "correct_option_id": cid,
            "distractor_option_ids": did, "correct_answer": {"clue": "visible_text", "script": sc},
            "explanation": bi(f"The signs use {script_name(sc, 'en')}, which fits {self.name(cc, 'en')}.",
                              f"Надписи сделаны письменностью «{script_name(sc, 'ru')}», что соответствует стране {self.name(cc, 'ru')}."),
            "sources": [{"title": "Image", "url": loc.get("source_url"), "type": "image_source", "license": loc.get("license")}],
            "evidence": {"verification": "verified" if script[0].get("review_status") == "confirmed" else "unverified",
                         "feature_id": script[0].get("id"), "note": "distractor clues must be checked against the photo"},
            "tags": [cc, "clue"],
        })

    # ---------- 7. compare_countries ----------
    def compare_countries(self, a: str, b: str) -> list[dict]:
        ea, eb = self.enc[a], self.enc[b]
        fa, fb = ea["facts"], eb["facts"]
        out = []
        rng = self.rng("cmp", a, b)
        how = next((c.get("how_to_tell") for c in ea.get("confusable_with", []) if c["code"] == b), None)
        base = {"type": "compare_countries", "media": None, "answer_format": "single_choice",
                "sources": self.country_sources(a)[:1] + self.country_sources(b)[:1]}
        if fa.get("driving_side") and fb.get("driving_side") and fa["driving_side"] != fb["driving_side"] \
                and "disagree" not in (fa["driving_side_check"], fb["driving_side_check"]):
            left = a if fa["driving_side"] == "left" else b
            right = b if left == a else a
            opts, cid, did = self.options((left, bi(self.name(left, "en"), self.name(left, "ru"))),
                                          [(right, bi(self.name(right, "en"), self.name(right, "ru")))], rng)
            out.append(self.finalize({**base,
                "id": ex_id("compare", a, b, "side"), "difficulty": clamp(2 + self.obscurity(a) / 2 + self.obscurity(b) / 2),
                "country_code": left,
                "prompt": bi(f"{self.name(a, 'en')} or {self.name(b, 'en')}: which one drives on the left?",
                             f"{self.name(a, 'ru')} или {self.name(b, 'ru')}: где левостороннее движение?"),
                "options": opts, "correct_option_id": cid, "distractor_option_ids": did,
                "correct_answer": {"country_code": left},
                "explanation": bi(f"{self.name(left, 'en')} drives on the left, {self.name(right, 'en')} on the right." + (f" Tip: {how}" if how else ""),
                                  f"В стране {self.name(left, 'ru')} левостороннее движение, в стране {self.name(right, 'ru')} — правостороннее."),
                "evidence": {"verification": "verified", "facts_used": ["driving_side"]}, "tags": [a, b, "driving_side"]}))
        sa = {s["script"] for s in fa.get("scripts", []) if s["status"] == "official"}
        sb = {s["script"] for s in fb.get("scripts", []) if s["status"] == "official"}
        if len(sa) == 1 and sb and not (sa & sb):
            sc = next(iter(sa))
            opts, cid, did = self.options((a, bi(self.name(a, "en"), self.name(a, "ru"))),
                                          [(b, bi(self.name(b, "en"), self.name(b, "ru")))], rng)
            out.append(self.finalize({**base,
                "id": ex_id("compare", a, b, "script"), "difficulty": clamp(2 + self.obscurity(a) / 2 + self.obscurity(b) / 2),
                "country_code": a,
                "prompt": bi(f"Signs written in {script_name(sc, 'en')}: {self.name(a, 'en')} or {self.name(b, 'en')}?",
                             f"Надписи — {script_name(sc, 'ru')}. Это {self.name(a, 'ru')} или {self.name(b, 'ru')}?"),
                "options": opts, "correct_option_id": cid, "distractor_option_ids": did,
                "correct_answer": {"country_code": a},
                "explanation": bi(f"{self.name(a, 'en')} officially uses {script_name(sc, 'en')}; {self.name(b, 'en')} uses "
                                  + ", ".join(script_name(x, 'en') for x in sorted(sb)) + "." + (f" Tip: {how}" if how else ""),
                                  f"В стране {self.name(a, 'ru')} официально используется {script_name(sc, 'ru')}; в стране {self.name(b, 'ru')} — "
                                  + ", ".join(script_name(x, 'ru') for x in sorted(sb)) + "."),
                "evidence": {"verification": "verified", "facts_used": ["scripts"]}, "tags": [a, b, "scripts"]}))
        ta, tb = [t for t in fa.get("tlds", []) if t.isascii()], [t for t in fb.get("tlds", []) if t.isascii()]
        if ta and tb and ta[0] != tb[0]:
            opts, cid, did = self.options((ta[0], bi(ta[0], ta[0])), [(tb[0], bi(tb[0], tb[0]))], rng)
            out.append(self.finalize({**base,
                "id": ex_id("compare", a, b, "tld"), "difficulty": clamp(3 + self.obscurity(a) / 2),
                "country_code": a,
                "prompt": bi(f"A billboard shows a website. Which domain belongs to {self.name(a, 'en')} (not {self.name(b, 'en')})?",
                             f"На рекламе адрес сайта. Какой домен принадлежит стране {self.name(a, 'ru')} (а не {self.name(b, 'ru')})?"),
                "options": opts, "correct_option_id": cid, "distractor_option_ids": did,
                "correct_answer": {"tld": ta[0]},
                "explanation": bi(f"{self.name(a, 'en')}: {ta[0]}, {self.name(b, 'en')}: {tb[0]}.",
                                  f"{self.name(a, 'ru')}: {ta[0]}, {self.name(b, 'ru')}: {tb[0]}."),
                "evidence": {"verification": "verified", "facts_used": ["tlds"]}, "tags": [a, b, "tld"]}))
        return out

    # ---------- 9. place_on_map ----------
    def place_on_map_location(self, loc: dict) -> dict | None:
        if loc.get("lat") is None or not loc.get("country_code"):
            return None
        cc = loc["country_code"]
        d = clamp((loc.get("difficulty") or 3) + 1)
        return self.finalize({
            "id": ex_id("place_on_map", loc["id"]), "type": "place_on_map", "difficulty": d, "country_code": cc,
            "location_id": loc["id"], "prompt": bi("Where was this photo taken? Place a pin on the map.",
                                                  "Где сделано это фото? Поставьте точку на карте."),
            "media": self.media(loc), "answer_format": "map_point",
            "correct_answer": {"lat": loc["lat"], "lon": loc["lon"], "country_code": cc,
                               "scoring": {"full_km": 25, "zero_km": 2500 if d >= 4 else 4000, "curve": "exponential"}},
            "explanation": bi(f"The photo was taken in {loc.get('region_name') or ''} {self.name(cc, 'en')}.".replace("  ", " "),
                              f"Фото сделано: {self.name(cc, 'ru')} {loc.get('region_name') or ''}.".strip()),
            "sources": [{"title": "Image coordinates from source metadata", "url": loc.get("source_url"),
                         "type": "image_source", "license": loc.get("license")}],
            "evidence": {"verification": "verified" if loc.get("coord_source") == "source_api" else "unverified"},
            "tags": [cc, "map"],
        })

    def place_on_map_capital(self, cc: str) -> dict | None:
        e = self.enc[cc]
        ll = e.get("capital_latlng") or []
        if len(ll) != 2 or not e.get("capital"):
            return None
        cap = e["capital"][0]
        return self.finalize({
            "id": ex_id("place_on_map", "capital", cc), "type": "place_on_map", "difficulty": clamp(2 + self.obscurity(cc) * 2),
            "country_code": cc,
            "prompt": bi(f"Place {cap}, the capital of {self.name(cc, 'en')}, on the map.",
                         f"Отметьте на карте столицу страны {self.name(cc, 'ru')} — {cap}."),
            "media": None, "answer_format": "map_point",
            "correct_answer": {"lat": ll[0], "lon": ll[1], "country_code": cc,
                               "scoring": {"full_km": 50, "zero_km": 3000, "curve": "exponential"}},
            "explanation": bi(f"{cap} is at {ll[0]:.2f}, {ll[1]:.2f}.", f"{cap}: {ll[0]:.2f}, {ll[1]:.2f}."),
            "sources": self.country_sources(cc)[:1],
            "evidence": {"verification": "verified", "facts_used": ["capital_latlng"]}, "tags": [cc, "capital"],
        })

    # ---------- 10. choose_explanation ----------
    def choose_explanation(self, loc: dict) -> dict | None:
        cc = loc.get("country_code")
        if not cc or cc not in self.enc:
            return None
        f = self.enc[cc]["facts"]
        rng = self.rng("ce", loc["id"])
        for other in [c["code"] for c in self.enc[cc].get("confusable_with", [])]:
            fo = self.enc[other]["facts"]
            stmt = None
            if f.get("driving_side") and fo.get("driving_side") and f["driving_side"] != fo["driving_side"] \
                    and "disagree" not in (f["driving_side_check"], fo["driving_side_check"]):
                stmt = ("driving_side",
                        bi(f"Cars drive on the {f['driving_side']} here; in {self.name(other, 'en')} they drive on the {fo['driving_side']}.",
                           f"Здесь {SIDE_RU[f['driving_side']]} движение, а в стране {self.name(other, 'ru')} — {SIDE_RU[fo['driving_side']]}."),
                        bi(f"Cars drive on the {fo['driving_side']} here, exactly like in {self.name(other, 'en')}.",
                           f"Здесь {SIDE_RU[fo['driving_side']]} движение, как и в стране {self.name(other, 'ru')}."))
            else:
                sa = [s["script"] for s in f.get("scripts", []) if s["status"] == "official"]
                sb = [s["script"] for s in fo.get("scripts", []) if s["status"] == "official"]
                if sa and sb and len(sa) == 1 and sa[0] not in sb:
                    stmt = ("scripts",
                            bi(f"Signs here would be in {script_name(sa[0], 'en')}, not {script_name(sb[0], 'en')} as in {self.name(other, 'en')}.",
                               f"Надписи здесь — {script_name(sa[0], 'ru')}, а не {script_name(sb[0], 'ru')}, как в стране {self.name(other, 'ru')}."),
                            bi(f"Signs here would be in {script_name(sb[0], 'en')}, the same as in {self.name(other, 'en')}.",
                               f"Надписи здесь — {script_name(sb[0], 'ru')}, как и в стране {self.name(other, 'ru')}."))
            if stmt:
                key, good, bad = stmt
                filler = (bi(f"{self.name(other, 'en')} has no paved roads, so it cannot be there.",
                             f"В стране {self.name(other, 'ru')} нет асфальтированных дорог, значит это не она."),
                          bi("The sun is always in the north everywhere on Earth, so the country cannot be told.",
                             "Солнце везде на Земле всегда на севере, поэтому страну определить нельзя."))
                opts, cid, did = self.options(("good", good), [("bad", bad), ("f1", filler[0]), ("f2", filler[1])], rng)
                return self.finalize({
                    "id": ex_id("choose_explanation", loc["id"]), "type": "choose_explanation",
                    "difficulty": clamp((loc.get("difficulty") or 3) + 0.5), "country_code": cc, "location_id": loc["id"],
                    "prompt": bi(f"This photo is from {self.name(cc, 'en')}, not {self.name(other, 'en')}. Which explanation is correct?",
                                 f"Это фото из страны {self.name(cc, 'ru')}, а не {self.name(other, 'ru')}. Какое объяснение верное?"),
                    "media": self.media(loc), "answer_format": "single_choice", "options": opts, "correct_option_id": cid,
                    "distractor_option_ids": did, "correct_answer": {"statement": "good", "fact": key, "versus": other},
                    "explanation": good,
                    "sources": [{"title": "Image location from source metadata", "url": loc.get("source_url"),
                                 "type": "image_source", "license": loc.get("license")}] + self.country_sources(cc)[:1],
                    "evidence": {"verification": "verified" if (loc.get("country_confidence") or 0) >= 0.9 else "unverified",
                                 "facts_used": [key]},
                    "tags": [cc, other, key],
                })
        return None

    # ---------- orchestration ----------
    def generate_all(self, locations: list[dict], features_by_loc: dict[str, list[dict]],
                     max_per_country_image: int = 12) -> list[dict]:
        out: list[dict] = []
        per_cc: dict[str, int] = {}
        usable = [l for l in locations if l.get("status") in ("auto_checked", "approved") and not l.get("duplicate_of")]
        usable.sort(key=lambda l: (l["country_code"] or "", -(l.get("quality_score") or 0), l["id"]))
        for loc in usable:
            cc = loc["country_code"]
            if per_cc.get(cc, 0) >= max_per_country_image:
                continue
            per_cc[cc] = per_cc.get(cc, 0) + 1
            n = per_cc[cc]
            feats = features_by_loc.get(loc["id"], [])
            # rotate exercise types over a country's photos to avoid repeating the same picture
            if n % 3 == 1:
                ex = self.guess_country(loc)
            elif n % 3 == 2:
                ex = self.choose_explanation(loc) or self.guess_country(loc)
            else:
                ex = self.guess_region(loc) or self.guess_country(loc)
            if ex:
                out.append(ex)
            pm = self.place_on_map_location(loc)
            if pm:
                out.append(pm)
            sc = [f for f in feats if f["feature_type"] == "script" and f["confidence"] >= 0.6]
            if sc:
                expected = {s["script"] for s in self.enc[cc]["facts"].get("scripts", [])}
                v = sc[0]["value"]
                if v in expected or (v == "Hani" and expected & {"Hans", "Hant"}):
                    out.append(self.identify_script_image(loc, sc[0]))
                fc = self.find_clue(loc, feats)
                if fc:
                    out.append(fc)
        for cc in sorted(self.independent):
            for ex in (self.identify_script_fact(cc), self.place_on_map_capital(cc), self.identify_letters(cc),
                       self.clue_country(cc, "signs", "sign_country"), self.clue_country(cc, "bollards", "bollard_country"),
                       self.clue_country(cc, "architecture", "architecture_country")):
                if ex:
                    out.append(ex)
        seen_pairs = set()
        for cc in sorted(self.independent):
            for c in self.enc[cc].get("confusable_with", [])[:3]:
                pair = tuple(sorted((cc, c["code"])))
                if pair in seen_pairs or c["code"] not in self.enc:
                    continue
                seen_pairs.add(pair)
                out.extend(self.compare_countries(*pair))
        uniq = {}
        for e in out:
            uniq[e["id"]] = e
        return list(uniq.values())
