"""Image quality gate: resolution, sharpness, exposure, contrast and overlay/watermark text.

Score in [0, 1]; images under `MIN_QUALITY` are rejected by the pipeline.
"""
from __future__ import annotations

import re

import cv2
import numpy as np

from .base import Detection, ImageContext, resize_max

V = 1
MIN_QUALITY = 0.45
# Text typical of dash-cam/OSD overlays: timestamps, speed, GPS, brand names
OVERLAY_RE = re.compile(
    r"(\d{2}[-/.:]\d{2}[-/.:]\d{2,4})|(\d{1,3}\s?km/?h)|(mph)|(GPS)|(BLACK\s?V)|(DR\d{3})|(VIOFO)|(GARMIN)|"
    r"(\d{1,2}:\d{2}:\d{2})|([NS][:\s]?\d{1,2}[.°*]\s?\d+)|([EW][:\s]?\d{1,3}[.°*]\s?\d+)|(dash\s?cam)|(HDR)",
    re.I)


def measure(img_bgr: np.ndarray) -> dict:
    h0, w0 = img_bgr.shape[:2]
    img = resize_max(img_bgr, 640)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    sharp = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    mean = float(gray.mean())
    contrast = float(gray.std())
    clipped = float(((gray < 8) | (gray > 247)).mean())
    return {"width": w0, "height": h0, "sharpness": round(sharp, 1), "brightness": round(mean, 1),
            "contrast": round(contrast, 1), "clipped": round(clipped, 3)}


def overlay_boxes(ocr_boxes: list, img_h: int) -> list:
    """OCR boxes that look like camera overlays (edge bands + overlay-like text)."""
    out = []
    for b in ocr_boxes:
        text, box = b.get("text", ""), b.get("box")
        ys = [p[1] for p in box] if box else [img_h / 2]
        at_edge = max(ys) < img_h * 0.14 or min(ys) > img_h * 0.86
        if OVERLAY_RE.search(text or "") or (at_edge and re.fullmatch(r"[\d\s:/.\-]+", text or "x")):
            out.append(b)
    return out


def score(m: dict, n_overlays: int = 0) -> tuple[float, list[str]]:
    reasons = []
    s = 1.0
    if m["width"] < 640:
        s -= 0.35
        reasons.append("low_resolution")
    if m["sharpness"] < 40:
        s -= 0.4
        reasons.append("blurry")
    elif m["sharpness"] < 100:
        s -= 0.15
        reasons.append("soft")
    if m["brightness"] < 45:
        s -= 0.35
        reasons.append("too_dark")
    elif m["brightness"] > 215:
        s -= 0.3
        reasons.append("overexposed")
    if m["contrast"] < 25:
        s -= 0.2
        reasons.append("low_contrast")
    if m["clipped"] > 0.25:
        s -= 0.15
        reasons.append("clipped")
    if n_overlays:
        s -= min(0.3, 0.12 * n_overlays)
        reasons.append("camera_overlay_text")
    return round(max(0.0, s), 3), reasons


class QualityDetector:
    name = "quality"
    version = V

    def detect(self, img_bgr: np.ndarray, ctx: ImageContext) -> list[Detection]:
        m = measure(img_bgr)
        ov = overlay_boxes(ctx.ocr_boxes, img_bgr.shape[0])
        sc, reasons = score(m, len(ov))
        return [Detection("image_quality", "ok" if sc >= MIN_QUALITY else "poor", sc, f"quality@{V}",
                          evidence={"measurements": m, "reasons": reasons, "overlay_texts": [b["text"] for b in ov]})]
