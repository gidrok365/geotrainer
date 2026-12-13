"""Automatic location harvesting pipeline.

    country (balanced quota) -> region (round-robin over admin-1) -> random point in region
      -> query open imagery sources around the point (radius grows on misses)
      -> filter (coords, age, panorama preference, one image per capture sequence, not yet stored)
      -> offline reverse geocoding (must fall inside the target country)
      -> download thumbnail -> local CV analysis -> quality gate -> duplicate filter -> difficulty
      -> store location + features (status auto_checked / rejected)

Scales linearly: a run is resumable (already-stored images are skipped, quotas count what exists),
and countries can be harvested in parallel processes with --countries.
"""
from __future__ import annotations

import logging
import random
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path

import httpx
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..geo.sampling import CountryCandidate, RegionCycler, allocate_quotas, random_point_in
from ..models import Location
from ..sources.base import ImageCandidate
from ..vision.analyzer import Analyzer
from .common import location_id
from .dedupe import DuplicateIndex
from .store import save_location

log = logging.getLogger(__name__)
RADII_M = [1500, 5000, 15000]


@dataclass
class HarvestConfig:
    target_total: int = 1000
    countries: list[str] | None = None  # restrict to these ISO2 codes
    min_year: int = 2015
    prefer_pano: bool = False
    max_points_per_country: int = 40  # give up on a country after this many empty probes
    per_point: int = 2  # images kept per probe point (spreads coverage)
    seed: int = 42
    download: bool = True


@dataclass
class HarvestReport:
    started_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    quotas: dict = field(default_factory=dict)
    stored: dict = field(default_factory=dict)
    rejected: dict = field(default_factory=dict)
    no_coverage: list = field(default_factory=list)
    probes: int = 0
    api_calls: int = 0
    finished_at: str | None = None


def _download(client: httpx.Client, url: str, dst: Path) -> bool:
    try:
        r = client.get(url, timeout=60)
        r.raise_for_status()
        if len(r.content) < 15_000:
            return False
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_bytes(r.content)
        return True
    except httpx.HTTPError as e:
        log.debug("download failed %s: %s", url, e)
        return False


class Harvester:
    def __init__(self, session: Session, *, facts_by_cc: dict, geocoder, sources: list, analyzer: Analyzer,
                 media_dir: Path, public_base_url: str, script_counts=None, confusables: dict | None = None,
                 http: httpx.Client | None = None):
        self.s = session
        self.facts = facts_by_cc
        self.geo = geocoder
        self.sources = [x for x in sources if x.available()]
        self.analyzer = analyzer
        self.media_dir = media_dir
        self.base_url = public_base_url.rstrip("/")
        self.script_counts = script_counts
        self.confusables = confusables or {}
        self.http = http or httpx.Client(follow_redirects=True, headers={"User-Agent": "GeoLingoContentEngine/0.1"})

    def plan(self, cfg: HarvestConfig) -> dict[str, int]:
        cands = [CountryCandidate(f.code, f.continent, f.area_km2 or 1.0) for f in self.facts.values()
                 if f.continent and (f.independent or (cfg.countries and f.code in cfg.countries))]
        if cfg.countries:
            cands = [c for c in cands if c.code in cfg.countries]
        quotas = allocate_quotas(cfg.target_total, cands)
        have = dict(self.s.execute(select(Location.country_code, func.count()).where(
            Location.status.in_(["auto_checked", "approved"])).group_by(Location.country_code)).all())
        return {cc: max(q - have.get(cc, 0), 0) for cc, q in quotas.items()}

    def run(self, cfg: HarvestConfig) -> HarvestReport:
        if not self.sources:
            raise RuntimeError("no imagery source available (set GEOLINGO_MAPILLARY_TOKEN or enable a keyless source)")
        rng = random.Random(cfg.seed)
        need = self.plan(cfg)
        rep = HarvestReport(quotas=dict(need))
        dup = DuplicateIndex().load(self.s)
        min_dt = datetime(cfg.min_year, 1, 1, tzinfo=timezone.utc)
        order = sorted(need, key=lambda c: (-need[c], c))
        for cc in order:
            if need[cc] <= 0:
                continue
            got = self._harvest_country(cc, need[cc], cfg, rng, dup, min_dt, rep)
            rep.stored[cc] = got
            if got == 0:
                rep.no_coverage.append(cc)
            self.s.commit()
        rep.finished_at = datetime.now(timezone.utc).isoformat()
        return rep

    def _harvest_country(self, cc, need, cfg, rng, dup, min_dt, rep) -> int:
        facts = self.facts.get(cc)
        regions = self.geo.regions_of(cc)
        cycler = RegionCycler(regions, rng) if regions else None
        country_geoms = self.geo.by_cc.get(cc, [])
        if not regions and not country_geoms:
            return 0
        got, empty, probes = 0, 0, 0
        seen_seq: set = set()
        while got < need and empty < cfg.max_points_per_country:
            probes += 1
            rep.probes += 1
            if cycler:
                reg = cycler.next()
                geom = self.geo.region_geom(reg["idx"])
            else:
                geom = rng.choice(country_geoms)
            pt = random_point_in(geom, rng)
            if pt is None:
                empty += 1
                continue
            cands = self._probe(pt, cfg, rep)
            kept_here = 0
            for c in cands:
                if kept_here >= cfg.per_point or got >= need:
                    break
                ok = self._consider(c, cc, facts, cfg, dup, min_dt, seen_seq, rep)
                if ok:
                    got += 1
                    kept_here += 1
            empty = 0 if kept_here else empty + 1
        return got

    def _probe(self, pt, cfg, rep) -> list[ImageCandidate]:
        lat, lon = pt
        for radius in RADII_M:
            res: list[ImageCandidate] = []
            for src in self.sources:
                try:
                    kw = {"panos_only": True} if (cfg.prefer_pano and src.name == "mapillary") else {}
                    res.extend(src.search(lat, lon, radius_m=radius, limit=50, **kw))
                    rep.api_calls += 1
                except Exception as e:  # one failing source must not stop the run
                    log.warning("%s search failed: %s", src.name, e)
            if res:
                random.Random(f"{lat}{lon}").shuffle(res)
                if cfg.prefer_pano:
                    res.sort(key=lambda c: not c.is_pano)
                return res
        return []

    def _consider(self, c: ImageCandidate, cc, facts, cfg, dup, min_dt, seen_seq, rep) -> bool:
        if c.lat is None or c.lon is None or not c.thumb_url:
            return False
        if c.captured_at and c.captured_at < min_dt:
            return False
        seq = c.extra.get("sequence")
        if seq and seq in seen_seq:
            return False
        lid = location_id(c.source, c.source_image_id)
        if self.s.get(Location, lid) is not None:
            return False
        m = self.geo.lookup(c.lat, c.lon)
        if m.country_code != cc:
            return False
        rel = f"{c.source}/{cc}/{c.source_image_id}.jpg"
        path = self.media_dir / rel
        if cfg.download and not path.exists() and not _download(self.http, c.thumb_url, path):
            return False
        try:
            analysis = self.analyzer.analyze_file(path, facts)
        except ValueError:
            return False
        hit = dup.find(analysis.phash, c.lat, c.lon, cc, seq)
        loc = save_location(
            self.s, c, country_code=cc, country_confidence=m.country_confidence, country_method=m.method,
            region_code=m.region_code, region_name=m.region_name, analysis=analysis, facts=facts,
            script_counts=self.script_counts, n_confusables=len(self.confusables.get(cc, [])), local_path=rel,
            image_url=f"/media/{rel}", coord_source="source_api",
            extra_meta={"border_distance_km": m.border_distance_km, "harvested_at": time.time()},
            duplicate_of=hit[0] if hit else None,
        )
        if loc.status == "rejected":
            rep.rejected[cc] = rep.rejected.get(cc, 0) + 1
            return False
        if seq:
            seen_seq.add(seq)
        dup.add(loc.id, analysis.phash, c.lat, c.lon, cc, seq)
        return True


def enrich_from_source(s: Session, source, geocoder, limit: int | None = None) -> dict:
    """Fill coordinates/region for locations imported without them (e.g. the app bundle) via the
    source API (Mapillary `GET /{image_id}`), then re-check the country by point-in-polygon."""
    q = select(Location).where(Location.source == source.name, Location.lat.is_(None))
    stats = {"enriched": 0, "country_changed": 0, "failed": 0}
    for loc in s.scalars(q.limit(limit) if limit else q):
        try:
            c = source.get(loc.source_image_id)
        except Exception as e:
            log.warning("enrich %s failed: %s", loc.id, e)
            stats["failed"] += 1
            continue
        if c.lat is None:
            stats["failed"] += 1
            continue
        m = geocoder.lookup(c.lat, c.lon)
        loc.lat, loc.lon, loc.heading, loc.captured_at, loc.is_pano = c.lat, c.lon, c.heading, c.captured_at, c.is_pano
        loc.coord_source = "source_api"
        meta = dict(loc.meta or {})
        meta["sampling_country"] = loc.country_code
        if m.country_code and m.country_code != loc.country_code:
            stats["country_changed"] += 1
            meta["country_changed_by_enrichment"] = True
            loc.status = "candidate"  # needs re-review
        loc.country_code = m.country_code or loc.country_code
        loc.country_confidence = m.country_confidence
        loc.country_method = m.method
        loc.region_code, loc.region_name = m.region_code, m.region_name
        meta["border_distance_km"] = m.border_distance_km
        loc.meta = meta
        stats["enriched"] += 1
        if stats["enriched"] % 100 == 0:
            s.commit()
    s.commit()
    return stats
