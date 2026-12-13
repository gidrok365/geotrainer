"""Detector interface. Every detection carries a confidence in [0, 1] and the method that produced it.

Detections are *hypotheses*: they are stored with review_status="unverified" and are never shown to
learners as facts until a reviewer confirms them (see content.qa).
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Protocol

import numpy as np


@dataclass
class Detection:
    feature_type: str
    value: str
    confidence: float
    method: str
    kind: str = "detected"  # detected | prior
    evidence: dict = field(default_factory=dict)

    def __post_init__(self):
        self.confidence = float(max(0.0, min(1.0, round(self.confidence, 3))))


@dataclass
class ImageContext:
    """Information available to detectors besides pixels (e.g. country known from coordinates)."""

    country_code: str | None = None
    ocr_boxes: list = field(default_factory=list)  # filled by the OCR step, reused by quality


class Detector(Protocol):
    name: str
    version: int

    def detect(self, img_bgr: np.ndarray, ctx: ImageContext) -> list[Detection]: ...


def resize_max(img: np.ndarray, width: int = 640) -> np.ndarray:
    import cv2

    h, w = img.shape[:2]
    if w <= width:
        return img
    return cv2.resize(img, (width, int(h * width / w)), interpolation=cv2.INTER_AREA)
