import hashlib

import cv2
import httpx
from sqlalchemy import func, select

from conftest import make_street_image
from geolingo.models import ApiUsage, Location
from geolingo.pipeline.dedupe import DuplicateIndex, haversine_m
from geolingo.pipeline.difficulty import location_difficulty, script_popularity
from geolingo.pipeline.harvest import HarvestConfig, Harvester
from geolingo.pipeline.usage import BudgetExceeded, UsageMeter
from geolingo.services import upsert_countries
from geolingo.sources.base import ImageCandidate
from geolingo.vision.analyzer import Analyzer


class FakeSource:
    """Behaves like an imagery API: a few images around every probe point, some reused (duplicates)."""

    name = "mapillary"
    license = "CC-BY-SA-4.0"
    requires_key = False

    def __init__(self, recorder=None):
        self.calls = 0
        self.recorder = recorder

    def available(self):
        return True

    def search(self, lat, lon, radius_m=1000, limit=50, **kw):
        self.calls += 1
        if self.recorder:
            self.recorder(self.name, "images:bbox", True)
        out = []
        for k in range(3):
            iid = hashlib.md5(f"{lat:.4f}{lon:.4f}{k}".encode()).hexdigest()[:12]
            seed = 999 if k == 2 else int(iid, 16) % 10_000  # every 3rd image is the same picture
            out.append(ImageCandidate(source=self.name, source_image_id=iid, lat=lat + 0.0005 * k, lon=lon,
                                      thumb_url=f"http://img/{seed}.jpg", license="CC-BY-SA-4.0",
                                      attribution="tester / Mapillary, CC BY-SA 4.0", is_pano=k == 0,
                                      source_url=f"https://www.mapillary.com/app/?pKey={iid}",
                                      extra={"sequence": f"seq-{iid}"}))
        return out


def image_client():
    def h(req):
        seed = int(req.url.path.strip("/").split(".")[0])
        ok, buf = cv2.imencode(".jpg", make_street_image(seed))
        return httpx.Response(200, content=buf.tobytes())

    return httpx.Client(transport=httpx.MockTransport(h))


def test_harvest_end_to_end(session, facts, geocoder, encyclopedia, tmp_path):
    upsert_countries(session, encyclopedia)
    meter = UsageMeter(lambda: session)
    src = FakeSource(recorder=meter)
    h = Harvester(session, facts_by_cc=facts, geocoder=geocoder, sources=[src], analyzer=Analyzer(enable_ocr=False),
                  media_dir=tmp_path, public_base_url="http://test", script_counts=script_popularity(facts),
                  http=image_client())
    cfg = HarvestConfig(target_total=40, countries=["JP", "PL", "KE"], max_points_per_country=15)
    plan = h.plan(cfg)
    assert set(plan) == {"JP", "PL", "KE"} and sum(plan.values()) == 40
    rep = h.run(cfg)
    meter.flush()
    stored = session.scalars(select(Location).where(Location.status == "auto_checked")).all()
    assert len(stored) == sum(rep.stored.values()) > 0
    for l in stored:
        assert geocoder.lookup(l.lat, l.lon).country_code == l.country_code  # point-in-polygon verified
        assert l.region_name and l.difficulty in range(1, 6) and l.phash
        assert (tmp_path / l.local_path).exists()
        assert any(f.kind == "prior" for f in l.features)
    # duplicates (same picture at several points) were detected and kept out
    assert session.scalar(select(func.count()).select_from(Location).where(Location.duplicate_of.isnot(None))) > 0
    assert session.scalar(select(func.count()).select_from(ApiUsage)) == src.calls
    # resumable: a second run has nothing left to do for satisfied countries
    plan2 = h.plan(cfg)
    assert sum(plan2.values()) <= sum(plan.values()) - len(stored)


def test_duplicate_index():
    idx = DuplicateIndex()
    idx.add("a", "ffffffff00000000", 50.0, 20.0, "PL")
    assert idx.find("ffffffff00000001", None, None, "PL") == ("a", "phash")
    assert idx.find("0000000000000000", 50.0001, 20.0, "PL") == ("a", "proximity")
    assert idx.find("0000000000000000", 51.0, 20.0, "PL") is None
    assert idx.find("ffffffff00000001", None, None, "CZ") is None
    assert 10 < haversine_m(50, 20, 50.0001, 20) < 12


def test_difficulty_model(facts):
    sc = script_popularity(facts)
    easy, _ = location_difficulty(primary_script="Thai", script_counts=sc, detected_script="Thai", detected_conf=0.8,
                                  settlement="urban", n_confusables=1, quality=0.9)
    hard, why = location_difficulty(primary_script="Latn", script_counts=sc, detected_script=None, detected_conf=0,
                                    settlement="rural", n_confusables=5, quality=0.5)
    assert easy <= 2 and hard >= 4 and why["visible_text"] is False


def test_paid_provider_is_refused_without_permission():
    import geolingo.pipeline.usage as u

    u.PRICES["paidmaps"] = 0.01
    try:
        m = UsageMeter(lambda: None, allow_paid=False)
        try:
            m("paidmaps", "x", True)
            assert False, "should refuse"
        except BudgetExceeded:
            pass
        try:
            UsageMeter(lambda: None)("unknown-provider", "x", True)
            assert False
        except BudgetExceeded:
            pass
    finally:
        u.PRICES.pop("paidmaps")


def test_bundle_country_confidence(geocoder):
    from geolingo.pipeline.bundle import country_confidence_from_points

    c, ev = country_confidence_from_points([(35.6895, 139.6917), (34.69, 135.50)], "JP", geocoder)
    assert c == 0.95
    c2, ev2 = country_confidence_from_points([(32.5149, -117.0382)], "MX", geocoder)
    assert c2 == 0.75 and ev2["reason"] == "sampling_point_near_border"
