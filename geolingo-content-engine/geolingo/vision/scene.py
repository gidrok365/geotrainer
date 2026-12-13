"""Classical (model-free) scene measurements with OpenCV/NumPy: sky, vegetation, snow, aridity,
skyline relief, urban density and road surface.

These run on any CPU in ~20 ms per image and cost nothing. They are deliberately conservative:
confidence is capped (<=0.75) because colour heuristics can be fooled (white walls vs snow, brown
facades vs dry soil). They are good for pre-sorting and difficulty estimation, not for facts.
"""
from __future__ import annotations

import cv2
import numpy as np

from .base import Detection, ImageContext, resize_max

V = 1
METHOD = f"scene_heuristics@{V}"


def sky_mask(hsv: np.ndarray, bgr: np.ndarray) -> np.ndarray:
    h, w = hsv.shape[:2]
    H, S, Vv = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    b, g, r = bgr[..., 0].astype(int), bgr[..., 1].astype(int), bgr[..., 2].astype(int)
    blue_sky = (b > r + 10) & (b >= g - 5) & (Vv > 110) & (H >= 85) & (H <= 130)
    overcast = (S < 35) & (Vv > 175)
    cand = (blue_sky | overcast).astype(np.uint8)
    cand[int(h * 0.75):, :] = 0  # sky never in the bottom quarter of a street photo
    n, labels = cv2.connectedComponents(cand, connectivity=4)
    top_labels = set(np.unique(labels[0, :])) - {0}
    if not top_labels:
        return np.zeros((h, w), bool)
    return np.isin(labels, list(top_labels))


def skyline(mask: np.ndarray) -> np.ndarray:
    """Row index of the lowest sky pixel connected to the top, per column (0 where no sky)."""
    h, w = mask.shape
    rows = np.where(mask.any(axis=0), h - 1 - np.argmax(mask[::-1, :], axis=0), 0)
    return rows


def measure(img_bgr: np.ndarray) -> dict:
    img = resize_max(img_bgr, 640)
    h, w = img.shape[:2]
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    sky = sky_mask(hsv, img)
    ground = ~sky
    total = h * w
    gcount = max(int(ground.sum()), 1)

    f = img.astype(np.float32) + 1.0
    s = f.sum(axis=2)
    bn, gn, rn = f[..., 0] / s, f[..., 1] / s, f[..., 2] / s
    exg = 2 * gn - rn - bn
    Hh, S, Vv = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    veg = (exg > 0.06) & (Vv > 35) & ground
    lower = np.zeros_like(ground)
    lower[int(h * 0.45):, :] = True
    snow = (S < 25) & (Vv > 200) & ground & lower
    arid = (Hh >= 6) & (Hh <= 24) & (S >= 45) & (S <= 170) & (Vv > 80) & ground & lower

    line = skyline(sky)
    cols_with_sky = (line > 0)
    relief = 0.0
    if cols_with_sky.mean() > 0.6:
        sm = np.convolve(line.astype(np.float64), np.ones(9) / 9, mode="same")
        relief = float(np.std(sm[cols_with_sky]) / h)

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(gray, 80, 180)
    edge_density = float((edges[ground] > 0).mean()) if gcount else 0.0
    lines = cv2.HoughLinesP(edges, 1, np.pi / 180, threshold=60, minLineLength=int(h * 0.12), maxLineGap=4)
    vertical = 0
    if lines is not None:
        for x1, y1, x2, y2 in np.asarray(lines).reshape(-1, 4):
            if abs(x2 - x1) <= 0.08 * abs(y2 - y1):
                vertical += 1

    # road patch: bottom-centre
    rp = img[int(h * 0.78):int(h * 0.97), int(w * 0.3):int(w * 0.7)]
    rhsv = cv2.cvtColor(rp, cv2.COLOR_BGR2HSV)
    road = {
        "sat": float(rhsv[..., 1].mean()), "val": float(rhsv[..., 2].mean()),
        "hue": float(np.median(rhsv[..., 0])),
        "texture": float(cv2.Laplacian(cv2.cvtColor(rp, cv2.COLOR_BGR2GRAY), cv2.CV_64F).std()),
    }
    return {
        "sky_fraction": round(float(sky.sum()) / total, 3),
        "vegetation_fraction": round(float(veg.sum()) / gcount, 3),
        "snow_fraction": round(float(snow.sum()) / gcount, 3),
        "arid_fraction": round(float(arid.sum()) / gcount, 3),
        "skyline_relief": round(relief, 4),
        "edge_density": round(edge_density, 4),
        "vertical_lines": int(vertical),
        "road": {k: round(v, 2) for k, v in road.items()},
    }


class SceneDetector:
    name = "scene"
    version = V

    def detect(self, img_bgr: np.ndarray, ctx: ImageContext) -> list[Detection]:
        m = measure(img_bgr)
        out: list[Detection] = []
        ev = {"measurements": m}
        vf = m["vegetation_fraction"]
        if vf >= 0.45:
            out.append(Detection("vegetation", "dense", min(0.75, 0.45 + vf / 2), METHOD, evidence=ev))
        elif vf >= 0.15:
            out.append(Detection("vegetation", "moderate", 0.55, METHOD, evidence=ev))
        else:
            out.append(Detection("vegetation", "sparse", min(0.7, 0.5 + (0.15 - vf)), METHOD, evidence=ev))

        if m["snow_fraction"] >= 0.25 and vf < 0.2:
            out.append(Detection("climate", "snow_cover", min(0.65, 0.3 + m["snow_fraction"]), METHOD, evidence=ev))
        if m["arid_fraction"] >= 0.3 and vf < 0.1:
            out.append(Detection("climate", "arid", min(0.6, 0.25 + m["arid_fraction"]), METHOD, evidence=ev))
        elif vf >= 0.55 and m["snow_fraction"] < 0.05:
            out.append(Detection("climate", "humid_green", 0.45, METHOD, evidence=ev))

        if m["skyline_relief"] >= 0.07 and m["vertical_lines"] < 6:
            out.append(Detection("terrain", "hilly_or_mountainous", min(0.6, 0.3 + m["skyline_relief"] * 3), METHOD, evidence=ev))
        elif m["sky_fraction"] >= 0.25 and m["skyline_relief"] < 0.02 and m["vertical_lines"] < 4:
            out.append(Detection("terrain", "flat", 0.45, METHOD, evidence=ev))

        # urbanity score in [0,1]
        u = 0.0
        u += min(m["vertical_lines"] / 25.0, 1.0) * 0.45
        u += min(m["edge_density"] / 0.12, 1.0) * 0.3
        u += (1.0 - min(vf / 0.5, 1.0)) * 0.25
        if u >= 0.6:
            out.append(Detection("settlement", "urban", min(0.75, 0.4 + (u - 0.6)), METHOD, evidence={"score": round(u, 3)}))
        elif u <= 0.35:
            out.append(Detection("settlement", "rural", min(0.75, 0.4 + (0.35 - u)), METHOD, evidence={"score": round(u, 3)}))
        else:
            out.append(Detection("settlement", "suburban", 0.4, METHOD, evidence={"score": round(u, 3)}))

        r = m["road"]
        if r["sat"] < 30 and r["texture"] < 25:
            out.append(Detection("road_surface", "paved", 0.5, METHOD, evidence={"road": r}))
        elif 6 <= r["hue"] <= 24 and r["sat"] >= 40:
            out.append(Detection("road_surface", "unpaved", 0.45, METHOD, evidence={"road": r}))
        return out
