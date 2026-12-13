"""Write the current database statistics into README.md between the STATS markers."""
from __future__ import annotations

import re
from pathlib import Path

from geolingo.api.admin import compute_stats
from geolingo.db import session_scope

README = Path(__file__).resolve().parent.parent / "README.md"


def main():
    with session_scope() as db:
        s = compute_stats(db)
    L, E = s["locations"], s["exercises"]
    pub = E["by_status"].get("auto_verified", 0) + E["by_status"].get("approved", 0)
    lines = [
        "<!-- STATS:BEGIN -->",
        f"_Снимок от {s['generated_at'][:10]}._",
        "",
        f"* Энциклопедия: **{s['countries_in_encyclopedia']}** стран и территорий (факты проверены по 2 источникам, "
        f"для 38 стран есть редакционные визуальные подсказки).",
        f"* Локации: **{L['total']}** реальных фото Mapillary (CC BY-SA 4.0): "
        + ", ".join(f"{k} {v}" for k, v in sorted(L["by_status"].items())) + f"; стран: {len(L['by_country'])}.",
        "  По континентам: " + ", ".join(f"{k} {v}" for k, v in sorted(L["by_continent"].items(), key=lambda kv: -kv[1]))
        + f". Максимальная доля одной страны: {round(L['max_country_share'] * 100, 1)} %.",
        f"* Автоматические признаки: " + ", ".join(f"{k} {v}" for k, v in sorted(s["features"]["by_type"].items())) + ".",
        f"* Упражнения: **{E['total']}**; публикуемых (`auto_verified`): **{pub}**; на ревью: "
        f"{E['by_status'].get('needs_review', 0)}; отклонено QA: {E['by_status'].get('rejected', 0)}.",
        "  По типам: " + ", ".join(f"{k} {v}" for k, v in sorted(E["by_type"].items())) + ".",
        f"* Уроки: " + ", ".join(f"{k} {v}" for k, v in sorted(s["lessons"].items())) + " (из 50).",
        "<!-- STATS:END -->",
    ]
    text = README.read_text(encoding="utf-8")
    block = "\n".join(lines)
    if "<!-- STATS:BEGIN -->" in text:
        text = re.sub(r"<!-- STATS:BEGIN -->.*<!-- STATS:END -->", block, text, flags=re.S)
    else:
        text = text.replace("Состояние базы описано в разделе «Наполнение» ниже. Его генерирует `scripts/fill_readme_stats.py`.",
                            block + "\n\n(обновляется `python scripts/fill_readme_stats.py`)")
    README.write_text(text, encoding="utf-8")
    print(block)


if __name__ == "__main__":
    main()
