"""Optional zero-shot classifier with OpenCLIP (code MIT; LAION-2B weights MIT).

Not installed by default (needs torch, ~200 MB CPU wheel + ~600 MB weights). Enable with
`pip install .[clip]` and GEOLINGO_ENABLE_CLIP=true. Runs ~0.3 s/image on CPU.

Do NOT use StreetCLIP / PIGEON weights for commercial products: they are CC BY-NC.
"""
from __future__ import annotations

import logging
from functools import lru_cache

import numpy as np

from .base import Detection, ImageContext

log = logging.getLogger(__name__)
V = 1

PROMPTS: dict[str, dict[str, str]] = {
    "settlement": {
        "urban": "a street photo in a dense city centre",
        "suburban": "a street photo in a suburban residential area",
        "rural": "a street photo of a rural road in the countryside",
    },
    "road_surface": {
        "paved": "a road with asphalt pavement",
        "unpaved": "an unpaved dirt or gravel road",
        "cobblestone": "a cobblestone street",
    },
    "terrain": {
        "flat": "flat landscape with a flat horizon",
        "hilly_or_mountainous": "hills or mountains in the background",
    },
    "vegetation_type": {
        "tropical": "tropical vegetation with palm trees",
        "coniferous": "a coniferous forest with pine or spruce trees",
        "deciduous": "deciduous trees and green fields",
        "desert": "a desert with sparse dry vegetation",
        "savanna": "savanna with dry grass and scattered trees",
    },
    "architecture": {
        "soviet_blocks": "soviet-style concrete apartment blocks",
        "east_asian": "east asian city buildings with dense signage",
        "colonial": "colonial architecture with colourful facades",
        "western_suburban": "detached houses with lawns",
        "mediterranean": "mediterranean houses with terracotta roofs",
    },
}


class ClipZeroShotDetector:
    name = "clip_zeroshot"

    def __init__(self, model_name: str = "ViT-B-32", pretrained: str = "laion2b_s34b_b79k", backend=None):
        """`backend` may be injected (tests): callable(img_rgb, prompts) -> np.ndarray of probabilities."""
        self.model_name, self.pretrained = model_name, pretrained
        self.version = f"{V}:{model_name}:{pretrained}"
        self._backend = backend

    def _load(self):
        if self._backend is not None:
            return self._backend
        self._backend = _openclip_backend(self.model_name, self.pretrained)
        return self._backend

    def detect(self, img_bgr: np.ndarray, ctx: ImageContext) -> list[Detection]:
        backend = self._load()
        if backend is None:
            return []
        rgb = img_bgr[..., ::-1]
        out = []
        for ftype, labels in PROMPTS.items():
            keys = list(labels)
            probs = np.asarray(backend(rgb, [labels[k] for k in keys]), dtype=float)
            i = int(probs.argmax())
            # zero-shot CLIP is over-confident; temper and cap
            conf = float(min(0.8, probs[i] * 0.9))
            if conf >= 0.35:
                out.append(Detection(ftype, keys[i], conf, f"clip_zeroshot@{self.version}",
                                     evidence={"probs": {k: round(float(p), 3) for k, p in zip(keys, probs)}}))
        return out


@lru_cache(maxsize=2)
def _openclip_backend(model_name: str, pretrained: str):
    try:
        import open_clip
        import torch
        from PIL import Image
    except ImportError:
        log.warning("open_clip/torch not installed - CLIP detector disabled")
        return None
    model, _, preprocess = open_clip.create_model_and_transforms(model_name, pretrained=pretrained)
    tok = open_clip.get_tokenizer(model_name)
    model.eval()
    cache: dict[tuple, "torch.Tensor"] = {}

    def run(img_rgb: np.ndarray, prompts: list[str]) -> np.ndarray:
        key = tuple(prompts)
        with torch.no_grad():
            if key not in cache:
                t = model.encode_text(tok(prompts))
                cache[key] = t / t.norm(dim=-1, keepdim=True)
            im = preprocess(Image.fromarray(np.ascontiguousarray(img_rgb))).unsqueeze(0)
            f = model.encode_image(im)
            f = f / f.norm(dim=-1, keepdim=True)
            return (100.0 * f @ cache[key].T).softmax(dim=-1)[0].numpy()

    return run
