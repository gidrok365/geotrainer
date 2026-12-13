"""Offline reverse geocoding (country + first-level region) on Natural Earth polygons with Shapely.

No external API calls: 100k lookups cost nothing and take seconds.
"""
from __future__ import annotations

import json
import math
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from shapely import STRtree
from shapely.geometry import Point, shape
from shapely.geometry.base import BaseGeometry

from . import datasets

KM_PER_DEG = 111.32


@dataclass
class GeoMatch:
    country_code: str | None
    region_code: str | None
    region_name: str | None
    border_distance_km: float | None
    method: str = "point_in_polygon"

    @property
    def country_confidence(self) -> float:
        """Polygon generalisation (1:10m) is roughly ±1 km; trust drops close to a border."""
        if self.country_code is None:
            return 0.0
        d = self.border_distance_km
        if d is None:  # no foreign territory within ~50 km
            return 0.99
        if d >= 5:
            return 0.99
        if d >= 1:
            return 0.9
        return 0.6


def _iso2(props: dict) -> str | None:
    for k in ("ISO_A2_EH", "ISO_A2", "WB_A2"):
        v = props.get(k)
        if v and v not in ("-99", "-1") and len(v) == 2:
            return v
    return None


class _Index:
    def __init__(self, geoms: list[BaseGeometry], props: list[dict]):
        self.geoms = geoms
        self.props = props
        self.tree = STRtree(geoms)

    def find(self, pt: Point) -> int | None:
        for i in self.tree.query(pt, predicate="intersects"):
            return int(i)
        return None


class ReverseGeocoder:
    def __init__(self, admin0_path: Path, admin1_path: Path | None = None):
        a0 = json.loads(Path(admin0_path).read_text(encoding="utf-8"))
        g, p = [], []
        for f in a0["features"]:
            cc = _iso2(f["properties"])
            if not cc or not f.get("geometry"):
                continue
            g.append(shape(f["geometry"]))
            p.append({"cc": cc, "name": f["properties"].get("NAME")})
        self.countries = _Index(g, p)
        self.by_cc: dict[str, list[BaseGeometry]] = {}
        for geom, pr in zip(g, p):
            self.by_cc.setdefault(pr["cc"], []).append(geom)
        self.regions = None
        self.regions_by_cc: dict[str, list[int]] = {}
        if admin1_path and Path(admin1_path).exists():
            a1 = json.loads(Path(admin1_path).read_text(encoding="utf-8"))
            g, p = [], []
            for f in a1["features"]:
                pr = f["properties"]
                if not f.get("geometry"):
                    continue
                g.append(shape(f["geometry"]))
                p.append({"cc": pr.get("iso_a2"), "code": pr.get("iso_3166_2"),
                          "name": pr.get("name_en") or pr.get("name"), "type": pr.get("type_en")})
            self.regions = _Index(g, p)
            for i, pr in enumerate(p):
                self.regions_by_cc.setdefault(pr["cc"], []).append(i)

    def lookup(self, lat: float, lon: float) -> GeoMatch:
        pt = Point(lon, lat)
        i = self.countries.find(pt)
        if i is None:
            return GeoMatch(None, None, None, None)
        cc = self.countries.props[i]["cc"]
        geom = self.countries.geoms[i]
        # distance to the nearest *foreign* territory (coastlines do not lower confidence)
        d_km = None
        near = self.countries.tree.query(pt.buffer(0.5))
        dists = [self.countries.geoms[int(k)].distance(pt) for k in near
                 if self.countries.props[int(k)]["cc"] != cc]
        if dists:
            d_km = round(min(dists) * KM_PER_DEG * max(math.cos(math.radians(lat)), 0.3), 2)
        region_code = region_name = None
        if self.regions is not None:
            j = self.regions.find(pt)
            if j is not None and self.regions.props[j]["cc"] == cc:
                region_code = self.regions.props[j]["code"]
                region_name = self.regions.props[j]["name"]
        return GeoMatch(cc, region_code, region_name, d_km)

    def regions_of(self, cc: str) -> list[dict]:
        if self.regions is None:
            return []
        return [dict(self.regions.props[i], idx=i) for i in self.regions_by_cc.get(cc, [])]

    def region_geom(self, idx: int) -> BaseGeometry:
        assert self.regions is not None
        return self.regions.geoms[idx]


@lru_cache
def get_geocoder(cache_dir: str | None = None) -> ReverseGeocoder:
    cd = Path(cache_dir) if cache_dir else None
    return ReverseGeocoder(datasets.path_of("ne_admin0", cd), datasets.path_of("ne_admin1", cd))
