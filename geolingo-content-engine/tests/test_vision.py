import numpy as np

from conftest import make_street_image
from geolingo.vision.analyzer import Analyzer
from geolingo.vision.base import ImageContext
from geolingo.vision.priors import country_priors
from geolingo.vision.quality import OVERLAY_RE, QualityDetector, overlay_boxes
from geolingo.vision.scene import SceneDetector
from geolingo.vision.text_script import text_scripts


def test_unicode_script_classification():
    assert text_scripts("Москва") == {"Cyrl": 6}
    assert text_scripts("ถนน")["Thai"] == 3
    assert "Kore" in text_scripts("서울")
    assert "Jpan" in text_scripts("東京タワー")  # kana present => Japanese
    assert text_scripts("北京") == {"Hani": 2}
    assert text_scripts("12:30 / 45") == {}


def test_overlay_detection():
    assert OVERLAY_RE.search("N:43.0624E:141.3543")
    assert OVERLAY_RE.search("2021-09-16 19:31:50")
    assert OVERLAY_RE.search("Mio_DashCam")
    assert not OVERLAY_RE.search("THIRTY ONE")
    boxes = [{"text": "12:44:01", "box": [[0, 700], [100, 700], [100, 760], [0, 760]]},
             {"text": "BAKERY", "box": [[0, 300], [100, 300], [100, 340], [0, 340]]}]
    assert [b["text"] for b in overlay_boxes(boxes, 768)] == ["12:44:01"]


def test_quality_rejects_flat_and_blurry_images():
    flat = np.full((768, 1024, 3), 128, np.uint8)
    q = QualityDetector().detect(flat, ImageContext())[0]
    assert q.value == "poor" and "blurry" in q.evidence["reasons"]
    good = QualityDetector().detect(make_street_image(1), ImageContext())[0]
    assert good.value == "ok" and good.confidence >= 0.45


def test_scene_detector_reports_vegetation_and_sky():
    img = make_street_image(2)
    img[: 768 // 3] = (235, 180, 120)
    dets = SceneDetector().detect(img, ImageContext())
    types = {d.feature_type for d in dets}
    assert {"vegetation", "settlement"} <= types
    for d in dets:
        assert 0 <= d.confidence <= 0.75  # heuristics are capped
    green = np.zeros((600, 800, 3), np.uint8)
    green[:] = (40, 170, 50)
    veg = [d for d in SceneDetector().detect(green, ImageContext()) if d.feature_type == "vegetation"][0]
    assert veg.value == "dense"


def test_priors_are_marked_as_priors(facts):
    pri = country_priors(facts["GB"])
    side = [p for p in pri if p.feature_type == "driving_side"][0]
    assert side.value == "left" and side.kind == "prior"


def test_analyzer_without_ocr(facts):
    a = Analyzer(enable_ocr=False).analyze_array(make_street_image(3), facts["DE"])
    assert len(a.phash) == 16 and a.passes_quality
    assert any(d.kind == "prior" for d in a.detections)


def test_ocr_detects_latin_text_when_available():
    import pytest

    from geolingo.vision.text_script import TextScriptDetector, _rapidocr

    if _rapidocr() is None:
        pytest.skip("rapidocr not installed")
    img = make_street_image(4, text="MAIN STREET BAKERY")
    dets = TextScriptDetector(use_tesseract=False).detect(img, ImageContext())
    assert dets and dets[0].value == "Latn" and dets[0].confidence > 0.4


def test_clip_plugin_with_injected_backend():
    from geolingo.vision.clip_plugin import PROMPTS, ClipZeroShotDetector

    def fake(img, prompts):
        p = np.full(len(prompts), 0.1)
        p[0] = 1.0
        return p / p.sum()

    dets = ClipZeroShotDetector(backend=fake).detect(make_street_image(5), ImageContext())
    assert {d.feature_type for d in dets} <= set(PROMPTS)
    assert all(d.confidence <= 0.8 for d in dets)
