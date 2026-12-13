"""Writing-system detection from text visible in the image, fully local:

  1. RapidOCR (PP-OCR models on ONNX Runtime, Apache-2.0) finds text boxes (+ reads Latin/Chinese).
  2. Each crop is re-read by Tesseract (Apache-2.0) with script models (Latin, Cyrillic, Greek,
     Arabic, Hebrew, Thai, Hangul, Japanese, Devanagari, Georgian, ...).
  3. Characters are classified by Unicode block; scores are weighted by OCR confidence and length.

Output: a "script" detection with confidence, plus the raw OCR boxes (reused by the quality gate to
spot dash-cam overlays). Camera-overlay text is excluded from script voting.
"""
from __future__ import annotations

import logging
import unicodedata
from collections import defaultdict
from functools import lru_cache

import numpy as np

from .base import Detection, ImageContext
from .quality import overlay_boxes

log = logging.getLogger(__name__)
V = 1
METHOD = f"text_script@{V}"

UNICODE_PREFIX = [
    ("LATIN", "Latn"), ("CYRILLIC", "Cyrl"), ("GREEK", "Grek"), ("ARABIC", "Arab"), ("HEBREW", "Hebr"),
    ("THAI", "Thai"), ("LAO", "Laoo"), ("KHMER", "Khmr"), ("MYANMAR", "Mymr"), ("HANGUL", "Kore"),
    ("HIRAGANA", "Jpan"), ("KATAKANA", "Jpan"), ("CJK UNIFIED", "Hani"), ("CJK COMPATIBILITY", "Hani"),
    ("DEVANAGARI", "Deva"), ("BENGALI", "Beng"), ("GURMUKHI", "Guru"), ("GUJARATI", "Gujr"), ("TAMIL", "Taml"),
    ("TELUGU", "Telu"), ("KANNADA", "Knda"), ("MALAYALAM", "Mlym"), ("SINHALA", "Sinh"), ("GEORGIAN", "Geor"),
    ("ARMENIAN", "Armn"), ("ETHIOPIC", "Ethi"), ("TIBETAN", "Tibt"), ("THAANA", "Thaa"),
]
TESS_LANGS = ("script/Latin+script/Cyrillic+script/Greek+script/Arabic+script/Hebrew+script/Thai+"
              "script/Hangul+script/Japanese+script/Devanagari+script/Georgian+script/Armenian")


def char_script(ch: str) -> str | None:
    if not ch.isalpha():
        return None
    try:
        name = unicodedata.name(ch)
    except ValueError:
        return None
    for prefix, code in UNICODE_PREFIX:
        if name.startswith(prefix):
            return code
    return None


def text_scripts(text: str) -> dict[str, int]:
    counts: dict[str, int] = defaultdict(int)
    for ch in text or "":
        sc = char_script(ch)
        if sc:
            counts[sc] += 1
    # Kana present => Japanese; Han only => Chinese (Japanese kanji alone are ambiguous)
    if counts.get("Jpan") and counts.get("Hani"):
        counts["Jpan"] += counts.pop("Hani")
    return dict(counts)


@lru_cache(maxsize=1)
def _rapidocr():
    try:
        from rapidocr_onnxruntime import RapidOCR

        return RapidOCR()
    except Exception as e:  # pragma: no cover - optional dependency
        log.warning("RapidOCR unavailable: %s", e)
        return None


@lru_cache(maxsize=1)
def _installed_tess_langs() -> frozenset[str]:
    import subprocess

    try:
        out = subprocess.run(["tesseract", "--list-langs"], capture_output=True, text=True, timeout=20).stdout
    except (OSError, subprocess.SubprocessError):
        return frozenset()
    return frozenset(l.strip() for l in out.splitlines()[1:] if l.strip())


def _tesseract_ok() -> bool:
    return bool(_tess_langs())


@lru_cache(maxsize=1)
def _tess_langs() -> str:
    langs = _installed_tess_langs()
    wanted = [x.split("/")[1] for x in TESS_LANGS.split("+")]
    picked = []
    for w in wanted:
        if w in langs:
            picked.append(w)
        elif f"script/{w}" in langs:
            picked.append(f"script/{w}")
    return "+".join(picked) if len(picked) >= 2 else ""


def run_ocr(img_bgr: np.ndarray) -> list[dict]:
    eng = _rapidocr()
    if eng is None:
        return []
    res, _ = eng(img_bgr)
    out = []
    for box, text, conf in res or []:
        out.append({"box": [[float(x), float(y)] for x, y in box], "text": text, "conf": float(conf)})
    return out


def _crop(img_bgr: np.ndarray, box: list, target_h: int = 40) -> np.ndarray | None:
    import cv2

    xs, ys = [p[0] for p in box], [p[1] for p in box]
    h, w = img_bgr.shape[:2]
    pad = 4
    x0, x1 = max(int(min(xs)) - pad, 0), min(int(max(xs)) + pad, w)
    y0, y1 = max(int(min(ys)) - pad, 0), min(int(max(ys)) + pad, h)
    if x1 - x0 < 8 or y1 - y0 < 8:
        return None
    crop = img_bgr[y0:y1, x0:x1]
    scale = target_h / (y1 - y0)
    crop = cv2.resize(crop, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC if scale > 1 else cv2.INTER_AREA)
    if crop.shape[1] > 1400:
        crop = crop[:, :1400]
    return cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)


def tesseract_lines(img_bgr: np.ndarray, boxes: list, timeout: int = 10, max_calls: int = 4) -> list[tuple[str, float]]:
    """Re-read text boxes with Tesseract's multi-script models (single-line mode, one call per box).

    Note: stacking crops into one image and using block modes was tried and reads far worse.
    OMP_THREAD_LIMIT=1 avoids thread oversubscription when several workers run in parallel.
    """
    import os

    import pytesseract

    os.environ.setdefault("OMP_THREAD_LIMIT", "1")
    out = []
    for b in boxes[:max_calls]:
        c = _crop(img_bgr, b["box"], target_h=48)
        if c is None:
            continue
        try:
            data = pytesseract.image_to_data(c, lang=_tess_langs(), config="--psm 7",
                                             output_type=pytesseract.Output.DICT, timeout=timeout)
        except RuntimeError:  # timeout
            continue
        words, confs = [], []
        for t, cf in zip(data["text"], data["conf"]):
            try:
                cf = float(cf)
            except ValueError:
                continue
            if t.strip() and cf >= 0:
                words.append(t)
                confs.append(cf / 100.0)
        if words:
            out.append((" ".join(words), sum(confs) / len(confs)))
    return out


class TextScriptDetector:
    name = "text_script"
    version = V

    def __init__(self, use_tesseract: bool = True, max_boxes: int = 5):
        self.use_tesseract = use_tesseract
        self.max_boxes = max_boxes

    def detect(self, img_bgr: np.ndarray, ctx: ImageContext) -> list[Detection]:
        boxes = run_ocr(img_bgr)
        ctx.ocr_boxes = boxes
        overlays = {id(b) for b in overlay_boxes(boxes, img_bgr.shape[0])}
        votes: dict[str, float] = defaultdict(float)
        samples: list[dict] = []
        # digits/punctuation are script-neutral: only boxes with >=2 letters are worth re-reading
        cand = [b for b in boxes if id(b) not in overlays and sum(ch.isalpha() for ch in b["text"]) >= 2]
        cand.sort(key=lambda b: -(max(p[0] for p in b["box"]) - min(p[0] for p in b["box"])))
        cand = cand[: self.max_boxes]
        readings = [(b["text"], b["conf"], "rapidocr") for b in cand]
        # RapidOCR's recogniser reads Latin/Chinese reliably; other scripts come out as low-confidence
        # Latin garbage. Only those boxes are re-read by Tesseract's multi-script models.
        doubtful = [b for b in cand if b["conf"] < 0.9 and not text_scripts(b["text"]).get("Hani")]
        if self.use_tesseract and doubtful and _tesseract_ok():
            try:
                readings += [(t, c, "tesseract") for t, c in tesseract_lines(img_bgr, doubtful)]
            except Exception as e:  # pragma: no cover
                log.debug("tesseract failed: %s", e)
        for text, conf, engine in readings:
            sc = text_scripts(text)
            n = sum(sc.values())
            if n < 2 or conf < 0.5:
                continue
            for code, k in sc.items():
                # RapidOCR's recogniser only knows Latin + Chinese: when Tesseract sees another
                # script in the same box, RapidOCR's Latin guess is likely a misread.
                weight = 0.6 if engine == "rapidocr" and code == "Latn" else 1.0
                votes[code] += conf * min(k, 12) * weight
            samples.append({"text": text[:60], "engine": engine, "conf": round(conf, 2), "scripts": sc})
        if not votes:
            return []
        total = sum(votes.values())
        best, v = max(votes.items(), key=lambda kv: kv[1])
        share = v / total
        # Few characters => low confidence; plenty of agreeing text => up to 0.9
        strength = min(1.0, v / 15.0)
        conf = 0.25 + 0.65 * share * strength
        return [Detection("script", best, conf, METHOD, evidence={
            "votes": {k: round(x, 2) for k, x in votes.items()}, "samples": samples[:8],
            "n_boxes": len(boxes), "n_overlay_boxes": len(overlays)})]
