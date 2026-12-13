"""Runs all enabled detectors on one image and returns a single analysis record."""
from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path

import cv2
import imagehash
import numpy as np
from PIL import Image

from .base import Detection, ImageContext
from .priors import country_priors
from .quality import MIN_QUALITY, QualityDetector
from .scene import SceneDetector

ANALYZER_VERSION = 1


@dataclass
class Analysis:
    quality_score: float
    quality_reasons: list[str]
    phash: str
    detections: list[Detection] = field(default_factory=list)
    width: int = 0
    height: int = 0

    @property
    def passes_quality(self) -> bool:
        return self.quality_score >= MIN_QUALITY


class Analyzer:
    def __init__(self, enable_ocr: bool = True, enable_clip: bool = False, clip_kwargs: dict | None = None):
        self.detectors = []
        if enable_ocr:
            from .text_script import TextScriptDetector

            self.detectors.append(TextScriptDetector())  # must run first: fills ctx.ocr_boxes
        self.detectors.append(SceneDetector())
        if enable_clip:
            from .clip_plugin import ClipZeroShotDetector

            self.detectors.append(ClipZeroShotDetector(**(clip_kwargs or {})))
        self.quality = QualityDetector()

    def analyze_array(self, img_bgr: np.ndarray, country_facts=None) -> Analysis:
        ctx = ImageContext(country_code=getattr(country_facts, "code", None))
        dets: list[Detection] = []
        for d in self.detectors:
            dets.extend(d.detect(img_bgr, ctx))
        q = self.quality.detect(img_bgr, ctx)[0]
        dets.append(q)
        dets.extend(country_priors(country_facts))
        ph = str(imagehash.phash(Image.fromarray(cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB))))
        h, w = img_bgr.shape[:2]
        return Analysis(q.confidence, q.evidence["reasons"], ph, dets, w, h)

    def analyze_file(self, path: str | Path, country_facts=None) -> Analysis:
        img = cv2.imread(str(path))
        if img is None:
            raise ValueError(f"cannot decode image {path}")
        return self.analyze_array(img, country_facts)
