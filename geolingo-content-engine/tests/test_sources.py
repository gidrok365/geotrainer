import httpx

from geolingo.sources.mapillary import MapillarySource
from geolingo.sources.panoramax import PanoramaxSource
from geolingo.sources.wikimedia import WikimediaCommonsSource


def client(handler):
    return httpx.Client(transport=httpx.MockTransport(handler))


def test_mapillary_parsing_and_auth_header():
    seen = {}

    def h(req):
        seen["auth"] = req.headers.get("authorization")
        seen["bbox"] = req.url.params.get("bbox")
        return httpx.Response(200, json={"data": [{
            "id": "123", "computed_geometry": {"type": "Point", "coordinates": [139.7, 35.6]}, "is_pano": True,
            "captured_at": 1600000000000, "compass_angle": 90, "thumb_2048_url": "https://img/123.jpg",
            "creator": {"username": "alice"}, "sequence": "seqA"}]})

    usage = []
    src = MapillarySource(token="MLY|x", client=client(h), recorder=lambda *a: usage.append(a))
    res = src.search(35.6, 139.7, radius_m=500)
    assert seen["auth"] == "OAuth MLY|x" and seen["bbox"]
    c = res[0]
    assert (c.lat, c.lon, c.is_pano) == (35.6, 139.7, True)
    assert c.license == "CC-BY-SA-4.0" and "alice" in c.attribution
    assert c.source_url.endswith("pKey=123") and c.extra["sequence"] == "seqA"
    assert usage and usage[0][0] == "mapillary"


def test_mapillary_unavailable_without_token():
    assert not MapillarySource(token=None).available()


def test_panoramax_filters_non_free_licenses():
    def h(req):
        return httpx.Response(200, json={"features": [
            {"id": "a", "geometry": {"coordinates": [2.35, 48.85]}, "collection": "c",
             "properties": {"datetime": "2023-05-01T10:00:00Z", "license": "CC-BY-SA-4.0",
                            "pers:interior_orientation": {"field_of_view": 360}},
             "assets": {"sd": {"href": "https://p/a.jpg"}}, "providers": [{"name": "bob"}]},
            {"id": "b", "geometry": {"coordinates": [2.35, 48.85]}, "properties": {"license": "proprietary"},
             "assets": {"sd": {"href": "https://p/b.jpg"}}}]})

    res = PanoramaxSource(client=client(h)).search(48.85, 2.35)
    assert [c.source_image_id for c in res] == ["a"]
    assert res[0].is_pano is True and "bob" in res[0].attribution


def test_wikimedia_keeps_only_free_licenses():
    def h(req):
        assert req.url.params["generator"] == "categorymembers"
        mk = lambda pid, lic: {"pageid": pid, "title": f"File:{pid}.jpg", "imageinfo": [{
            "thumburl": f"https://u/{pid}.jpg", "descriptionurl": f"https://c/{pid}", "width": 10, "height": 10,
            "extmetadata": {"LicenseShortName": {"value": lic}, "Artist": {"value": "<a>Carol</a>"}}}]}
        return httpx.Response(200, json={"query": {"pages": {"1": mk(1, "CC BY-SA 4.0"), "2": mk(2, "Fair use")}}})

    res = WikimediaCommonsSource(user_agent="test", client=client(h)).category("Category:Bollards in Poland")
    assert [c.source_image_id for c in res] == ["1"]
    assert "Carol" in res[0].attribution and res[0].license == "CC BY-SA 4.0"
