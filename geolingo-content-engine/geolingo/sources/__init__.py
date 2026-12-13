from .base import ImageCandidate, ImageSource, UsageRecorder  # noqa: F401


def build_sources(names: list[str] | None = None, recorder=None):
    """Instantiate configured sources. Sources without required credentials report available()=False."""
    from ..config import get_settings
    from .kartaview import KartaViewSource
    from .mapillary import MapillarySource
    from .panoramax import PanoramaxSource
    from .wikimedia import WikimediaCommonsSource

    s = get_settings()
    all_sources = {
        "mapillary": MapillarySource(token=s.mapillary_token, recorder=recorder),
        "panoramax": PanoramaxSource(recorder=recorder),
        "kartaview": KartaViewSource(recorder=recorder),
        "wikimedia": WikimediaCommonsSource(user_agent=s.wikimedia_user_agent, recorder=recorder),
    }
    names = names or list(all_sources)
    return [all_sources[n] for n in names if n in all_sources]
