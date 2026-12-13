"""Balanced sampling: decide how many locations each country gets, then pick regions and points.

Strategy ("continent-balanced, sqrt-area within continent"):
  1. The total target is split between continents by `CONTINENT_WEIGHTS` (not by imagery volume),
     so Europe/USA cannot dominate even though they have the most street-level imagery.
  2. Inside a continent each eligible country gets a share proportional to sqrt(area), clipped to
     [min_per_country, max_share * continent_total]. sqrt dampens giants (RU, US, CA, BR, AU) while
     still giving them more than micro-states.
  3. Inside a country the sampler cycles through first-level regions (Natural Earth admin-1) in random
     order, so a country's quota is spread across its regions instead of only the capital.
"""
from __future__ import annotations

import math
import random
from dataclasses import dataclass

from shapely.geometry import Point
from shapely.geometry.base import BaseGeometry

CONTINENT_WEIGHTS = {
    "Europe": 0.20, "Asia": 0.26, "Africa": 0.20, "North America": 0.13,
    "South America": 0.13, "Oceania": 0.08,
}


@dataclass
class CountryCandidate:
    code: str
    continent: str
    area_km2: float


def allocate_quotas(total: int, countries: list[CountryCandidate], *, min_per_country: int = 1,
                    max_share: float = 0.25, weights: dict[str, float] | None = None) -> dict[str, int]:
    """Largest-remainder allocation; deterministic for a given input."""
    weights = weights or CONTINENT_WEIGHTS
    by_cont: dict[str, list[CountryCandidate]] = {}
    for c in countries:
        if c.continent in weights:
            by_cont.setdefault(c.continent, []).append(c)
    active = {k: w for k, w in weights.items() if by_cont.get(k)}
    wsum = sum(active.values()) or 1.0
    cont_quota = _largest_remainder({k: total * w / wsum for k, w in active.items()}, total)

    out: dict[str, int] = {}
    for cont, q in cont_quota.items():
        cs = by_cont[cont]
        raw = {c.code: math.sqrt(max(c.area_km2 or 1.0, 1.0)) for c in cs}
        s = sum(raw.values())
        # the cap can never be below an equal split, otherwise small continents would lose quota
        cap = max(min_per_country, math.ceil(max_share * q), math.ceil(q / len(cs)))
        shares = _capped_shares(raw, q, cap, min_per_country)
        alloc = _largest_remainder(shares, q)
        out.update({k: v for k, v in alloc.items() if v > 0})
    return out


def _capped_shares(raw: dict[str, float], q: int, cap: float, floor: float) -> dict[str, float]:
    """Proportional shares with an upper cap, redistributing the excess (water-filling)."""
    fixed: dict[str, float] = {}
    free = dict(raw)
    remaining = float(q)
    for _ in range(len(raw) + 1):
        s = sum(free.values())
        if not free or s <= 0:
            break
        trial = {k: max(floor, remaining * v / s) for k, v in free.items()}
        over = {k for k, v in trial.items() if v > cap}
        if not over:
            fixed.update(trial)
            return fixed
        for k in over:
            fixed[k] = cap
            remaining -= cap
            free.pop(k)
    fixed.update({k: max(floor, 0.0) for k in free})
    return fixed


def _largest_remainder(shares: dict[str, float], total: int) -> dict[str, int]:
    base = {k: int(math.floor(v)) for k, v in shares.items()}
    rest = total - sum(base.values())
    order = sorted(shares, key=lambda k: (shares[k] - base[k], k), reverse=True)
    for k in order[: max(rest, 0)]:
        base[k] += 1
    return base


def random_point_in(geom: BaseGeometry, rng: random.Random, max_tries: int = 500) -> tuple[float, float] | None:
    """Uniform random point inside a (multi)polygon via rejection sampling. Returns (lat, lon)."""
    minx, miny, maxx, maxy = geom.bounds
    for _ in range(max_tries):
        x = rng.uniform(minx, maxx)
        y = rng.uniform(miny, maxy)
        if geom.contains(Point(x, y)):
            return (y, x)
    rp = geom.representative_point()
    return (rp.y, rp.x)


class RegionCycler:
    """Round-robin over a country's regions in shuffled order."""

    def __init__(self, regions: list[dict], rng: random.Random):
        self.regions = regions[:]
        rng.shuffle(self.regions)
        self.i = 0

    def next(self) -> dict | None:
        if not self.regions:
            return None
        r = self.regions[self.i % len(self.regions)]
        self.i += 1
        return r
