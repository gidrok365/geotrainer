from geolingo.economics import acquisition, report, scenarios, serving


def test_acquisition_scales_linearly_and_is_free():
    a, b = acquisition(1000), acquisition(100_000)
    assert a["api_cost_usd"] == 0 and b["api_cost_usd"] == 0
    assert abs(b["image_storage_gb"] / a["image_storage_gb"] - 100) < 5  # values are rounded to 0.01 GB


def test_serving_scenarios():
    s = [serving(n) for n in (1000, 10_000, 100_000)]
    assert s[0]["traffic_gb_month"] < s[1]["traffic_gb_month"] < s[2]["traffic_gb_month"]
    assert all(x["total_usd_month"] >= 0 for x in s)
    assert "| Locations |" in report(as_markdown=True)
    assert len(scenarios()["acquisition"]) == 3
