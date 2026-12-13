"""Command line interface: `geolingo <command>` (or `python -m geolingo.cli`)."""
from __future__ import annotations

import argparse
import json
import logging
import sys
from pathlib import Path

from .config import get_settings


def _ctx():
    from .geo.countries import load_country_facts
    from .geo.reverse import get_geocoder
    from .pipeline.difficulty import script_popularity

    s = get_settings()
    facts = load_country_facts(s.cache_dir)
    geo = get_geocoder(str(s.cache_dir))
    return s, facts, geo, script_popularity(facts)


def _confusables(session):
    from .services import load_encyclopedia

    return {cc: e.get("confusable_with", []) for cc, e in load_encyclopedia(session).items()}


def cmd_fetch_data(a):
    from .geo.datasets import fetch_all

    for p in fetch_all(force=a.force):
        print(p)


def cmd_init_db(a):
    from .db import init_db

    init_db()
    print("database ready")


def cmd_build_encyclopedia(a):
    from .db import init_db, session_scope
    from .encyclopedia.build import build_encyclopedia
    from .services import upsert_countries

    init_db()
    s, facts, geo, _ = _ctx()
    enc = build_encyclopedia(facts, geo)
    with session_scope() as db:
        n = upsert_countries(db, enc)
    print(f"{n} country entries")


def _analyzer(s):
    from .vision.analyzer import Analyzer

    return Analyzer(enable_ocr=s.enable_ocr, enable_clip=s.enable_clip,
                    clip_kwargs={"model_name": s.clip_model, "pretrained": s.clip_pretrained})


def cmd_import_bundle(a):
    from .db import session_scope
    from .pipeline.bundle import import_bundle

    s, facts, geo, sc = _ctx()
    done = {"n": 0}

    def progress(cc, loc):
        done["n"] += 1
        if done["n"] % 50 == 0:
            print(f"  {done['n']} processed ({cc})", flush=True)

    with session_scope() as db:
        stats = import_bundle(db, Path(a.bundle), facts_by_cc=facts, analyzer=_analyzer(s), media_dir=s.media_dir,
                              public_base_url=s.public_base_url, geocoder=geo, script_counts=sc,
                              confusables=_confusables(db), copy_images=a.copy,
                              limit_per_country=a.limit_per_country,
                              countries=a.countries.split(",") if a.countries else None, progress=progress)
    print(json.dumps(stats, indent=1))


def cmd_harvest(a):
    from .db import session_factory, session_scope
    from .pipeline.harvest import HarvestConfig, Harvester
    from .pipeline.usage import UsageMeter
    from .sources import build_sources

    s, facts, geo, sc = _ctx()
    meter = UsageMeter(session_factory(), allow_paid=s.allow_paid_services, budget_usd=s.monthly_budget_usd)
    sources = build_sources(a.sources.split(",") if a.sources else ["mapillary", "panoramax", "kartaview"], recorder=meter)
    avail = [x.name for x in sources if x.available()]
    print("sources available:", avail or "none")
    cfg = HarvestConfig(target_total=a.target, countries=a.countries.split(",") if a.countries else None,
                        prefer_pano=a.prefer_pano, seed=a.seed, max_points_per_country=a.max_probes)
    with session_scope() as db:
        h = Harvester(db, facts_by_cc=facts, geocoder=geo, sources=sources, analyzer=_analyzer(s),
                      media_dir=s.media_dir, public_base_url=s.public_base_url, script_counts=sc,
                      confusables=_confusables(db))
        if a.plan_only:
            print(json.dumps(h.plan(cfg), indent=1))
            return
        rep = h.run(cfg)
    meter.flush()
    out = Path(a.report or (s.data_dir / "harvest" / "last_report.json"))
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(rep.__dict__, indent=1, default=str))
    print(f"stored {sum(rep.stored.values())} locations; report: {out}")


def cmd_enrich(a):
    from .db import session_factory, session_scope
    from .pipeline.harvest import enrich_from_source
    from .pipeline.usage import UsageMeter
    from .sources.mapillary import MapillarySource

    s, facts, geo, _ = _ctx()
    if not s.mapillary_token:
        sys.exit("GEOLINGO_MAPILLARY_TOKEN is not set (free token: https://www.mapillary.com/dashboard/developers)")
    meter = UsageMeter(session_factory())
    with session_scope() as db:
        print(enrich_from_source(db, MapillarySource(token=s.mapillary_token, recorder=meter), geo, a.limit))
    meter.flush()


def cmd_generate(a):
    from .db import session_scope
    from .services import regenerate_content

    with session_scope() as db:
        print(json.dumps(regenerate_content(db, seed=a.seed), indent=1))


def cmd_export(a):
    from .db import session_scope
    from .exporter import export_dir

    with session_scope() as db:
        print(export_dir(db, Path(a.out), a.statuses.split(",") if a.statuses else None))


def cmd_load_seed(a):
    from .db import init_db, session_scope
    from .exporter import load_seed

    init_db()
    with session_scope() as db:
        print(load_seed(db, Path(a.dir)))


def cmd_stats(a):
    from .api.admin import compute_stats
    from .db import session_scope

    with session_scope() as db:
        print(json.dumps(compute_stats(db), indent=1))


def cmd_economics(a):
    from .economics import report

    print(report(as_markdown=a.markdown))


def cmd_serve(a):
    import uvicorn

    uvicorn.run("geolingo.api.app:app", host=a.host, port=a.port, reload=a.reload)


def main(argv=None):
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
    p = argparse.ArgumentParser(prog="geolingo")
    sub = p.add_subparsers(dest="cmd", required=True)
    x = sub.add_parser("fetch-data", help="download open datasets into data/cache")
    x.add_argument("--force", action="store_true")
    x.set_defaults(f=cmd_fetch_data)
    sub.add_parser("init-db").set_defaults(f=cmd_init_db)
    sub.add_parser("build-encyclopedia").set_defaults(f=cmd_build_encyclopedia)
    x = sub.add_parser("import-bundle", help="import the app's existing Mapillary photo bundle")
    x.add_argument("--bundle", default=str(Path(__file__).resolve().parents[2] / "public"))
    x.add_argument("--copy", action="store_true", help="copy images into media_dir")
    x.add_argument("--limit-per-country", type=int)
    x.add_argument("--countries")
    x.set_defaults(f=cmd_import_bundle)
    x = sub.add_parser("harvest", help="collect new balanced locations from open imagery APIs")
    x.add_argument("--target", type=int, default=1000)
    x.add_argument("--countries")
    x.add_argument("--sources", help="comma list: mapillary,panoramax,kartaview,wikimedia")
    x.add_argument("--prefer-pano", action="store_true")
    x.add_argument("--seed", type=int, default=42)
    x.add_argument("--max-probes", type=int, default=40)
    x.add_argument("--plan-only", action="store_true")
    x.add_argument("--report")
    x.set_defaults(f=cmd_harvest)
    x = sub.add_parser("enrich-mapillary", help="fetch coordinates for imported Mapillary images")
    x.add_argument("--limit", type=int)
    x.set_defaults(f=cmd_enrich)
    x = sub.add_parser("generate", help="(re)generate exercises and lessons")
    x.add_argument("--seed", type=int, default=7)
    x.set_defaults(f=cmd_generate)
    x = sub.add_parser("export")
    x.add_argument("--out", default="data/seed")
    x.add_argument("--statuses", help="exercise statuses to include, e.g. approved,auto_verified")
    x.set_defaults(f=cmd_export)
    x = sub.add_parser("load-seed")
    x.add_argument("--dir", default="data/seed")
    x.set_defaults(f=cmd_load_seed)
    sub.add_parser("stats").set_defaults(f=cmd_stats)
    x = sub.add_parser("economics")
    x.add_argument("--markdown", action="store_true")
    x.set_defaults(f=cmd_economics)
    x = sub.add_parser("serve")
    x.add_argument("--host", default="0.0.0.0")
    x.add_argument("--port", type=int, default=8000)
    x.add_argument("--reload", action="store_true")
    x.set_defaults(f=cmd_serve)
    a = p.parse_args(argv)
    a.f(a)


if __name__ == "__main__":
    main()
