"""Cost model for content acquisition and serving. All assumptions are explicit and editable.

Prices are public list prices that change over time - verify before budgeting. Nothing here is
called or billed automatically; the engine itself uses only free APIs.
"""
from __future__ import annotations

ASSUMPTIONS = {
    # measured on the 1,109 real Mapillary photos in this repository (see ECONOMICS.md)
    "avg_image_kb": 93,
    "cpu_seconds_per_image": 1.2,  # OCR (RapidOCR+Tesseract) + scene + quality on 1 vCPU
    "search_calls_per_stored_location": 4,  # incl. empty probes and radius retries
    "exercises_per_location": 1.6,
    "review_seconds_per_exercise": 12,  # human approval of needs_review items in the admin UI
    "share_needing_review": 0.35,
    # serving
    "sessions_per_active_user_per_day": 1,
    "photos_per_session": 12,
    "json_kb_per_session": 60,
    "api_requests_per_session": 25,
    # prices (USD) - verify!
    "vps_month_usd": 6.0,  # small 2 vCPU VPS, ~20 TB traffic included at many EU hosts
    "r2_storage_gb_month_usd": 0.015,  # Cloudflare R2, egress free
    "r2_class_b_per_million_usd": 0.36,  # reads; first 10M/month free
    "r2_free_class_b_millions": 10,
    "r2_free_storage_gb": 10,
}

SOURCE_PRICES = {
    "Mapillary Graph API": "free (token, rate-limited)",
    "Panoramax API": "free, no key",
    "KartaView API": "free, no key",
    "Wikimedia Commons API": "free, no key (User-Agent required)",
    "Natural Earth / REST Countries / CLDR": "free downloads",
    "Local CV (OpenCV, RapidOCR, Tesseract, optional OpenCLIP)": "free, runs on own CPU",
    "Google Street View": "not used (terms forbid storing imagery)",
}


def acquisition(n_locations: int, a: dict = ASSUMPTIONS) -> dict:
    storage_gb = n_locations * a["avg_image_kb"] / 1024 / 1024
    cpu_h = n_locations * a["cpu_seconds_per_image"] / 3600
    calls = n_locations * a["search_calls_per_stored_location"]
    exercises = n_locations * a["exercises_per_location"]
    review_h = exercises * a["share_needing_review"] * a["review_seconds_per_exercise"] / 3600
    r2 = max(0.0, storage_gb - a["r2_free_storage_gb"]) * a["r2_storage_gb_month_usd"]
    return {
        "locations": n_locations,
        "api_calls": int(calls),
        "api_cost_usd": 0.0,
        "image_storage_gb": round(storage_gb, 2),
        "storage_cost_usd_month_r2": round(r2, 2),
        "cpu_hours": round(cpu_h, 1),
        "compute_cost_usd": 0.0 if cpu_h < 200 else round(a["vps_month_usd"] * cpu_h / (2 * 24 * 30), 2),
        "exercises": int(exercises),
        "human_review_hours": round(review_h, 1),
        "llm_cost_usd": 0.0,
    }


def serving(active_users: int, a: dict = ASSUMPTIONS) -> dict:
    sessions_m = active_users * a["sessions_per_active_user_per_day"] * 30
    traffic_gb = sessions_m * (a["photos_per_session"] * a["avg_image_kb"] + a["json_kb_per_session"]) / 1024 / 1024
    reqs_m = sessions_m * a["api_requests_per_session"]
    img_reads_m = sessions_m * a["photos_per_session"] / 1e6
    r2_reads = max(0.0, img_reads_m - a["r2_free_class_b_millions"]) * a["r2_class_b_per_million_usd"]
    rps = reqs_m / (30 * 86400)
    # conservative: a second node (redundancy + headroom) once average load passes 10 rps
    vps = a["vps_month_usd"] * (1 if rps < 10 else 2 if rps < 100 else 4)
    images_on_vps = traffic_gb < 15000
    return {
        "active_users": active_users,
        "traffic_gb_month": round(traffic_gb, 1),
        "api_requests_month": int(reqs_m),
        "avg_requests_per_second": round(rps, 2),
        "peak_rps_estimate": round(rps * 6, 1),
        "vps_cost_usd_month": vps,
        "image_delivery": "from VPS (traffic included)" if images_on_vps else "Cloudflare R2 (free egress)",
        "r2_cost_usd_month": 0.0 if images_on_vps else round(r2_reads, 2),
        "total_usd_month": round(vps + (0.0 if images_on_vps else r2_reads), 2),
    }


def scenarios() -> dict:
    return {
        "assumptions": ASSUMPTIONS,
        "sources": SOURCE_PRICES,
        "acquisition": [acquisition(n) for n in (1_000, 10_000, 100_000)],
        "serving": [serving(n) for n in (1_000, 10_000, 100_000)],
    }


def report(as_markdown: bool = False) -> str:
    sc = scenarios()
    if not as_markdown:
        import json

        return json.dumps(sc, indent=1)
    lines = ["| Locations | API calls | API $ | Images GB | R2 $/mo | CPU h | Exercises | Review h | LLM $ |",
             "|---:|---:|---:|---:|---:|---:|---:|---:|---:|"]
    for r in sc["acquisition"]:
        lines.append(f"| {r['locations']:,} | {r['api_calls']:,} | {r['api_cost_usd']:.0f} | {r['image_storage_gb']} | "
                     f"{r['storage_cost_usd_month_r2']} | {r['cpu_hours']} | {r['exercises']:,} | {r['human_review_hours']} | 0 |")
    lines += ["", "| Active users | Traffic GB/mo | Requests/mo | avg rps | VPS $/mo | Images | Total $/mo |",
              "|---:|---:|---:|---:|---:|---|---:|"]
    for r in sc["serving"]:
        lines.append(f"| {r['active_users']:,} | {r['traffic_gb_month']:,} | {r['api_requests_month']:,} | "
                     f"{r['avg_requests_per_second']} | {r['vps_cost_usd_month']} | {r['image_delivery']} | {r['total_usd_month']} |")
    return "\n".join(lines)
