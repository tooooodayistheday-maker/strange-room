"""Export public room metadata only; never export puzzle answers."""
import datetime as dt
import json
import re
import subprocess
from pathlib import Path
from urllib.parse import urljoin
from bs4 import BeautifulSoup
BASE = "https://room.tooooodayistheday.com/"

def build(root):
    root = Path(root)
    folder = root / "api/v1"
    old_path = folder / "rooms.json"
    old = {r["id"]: r for r in json.loads(old_path.read_text("utf-8"))["data"]} if old_path.exists() else {}
    clock = dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).isoformat(timespec="seconds")
    rows = []
    soup = BeautifulSoup((root / "index.html").read_text("utf-8"), "html.parser")
    for card in soup.select(".room-card"):
        link = card.select_one("a.room-link")
        match = re.fullmatch(r"level-(\d{3})\.html", link.get("href", ""))
        if not match:
            continue
        ident = match[1]
        page = root / link["href"]
        if not page.exists():
            raise ValueError(f"Missing level {ident}")
        meta = card.select_one(".room-meta span")
        category = meta.get_text(" ", strip=True) if meta else "房間探索"
        image = card.select_one("img")
        history = subprocess.run(["git", "-C", str(root), "log", "--follow", "--format=%aI", "--", page.name], capture_output=True, text=True, check=True).stdout.splitlines()
        published = old.get(ident, {}).get("published_date") or (history[-1][:10] if history else clock[:10])
        source = page.read_text("utf-8")
        snow = "winter/" in source
        is_3d = snow or "room-3d.mjs" in source
        row = dict(id=ident, number=int(ident), title=card.select_one("h2").get_text(" ", strip=True),
                   summary=card.select_one("p").get_text(" ", strip=True), category=category,
                   game_type="hidden_objects_3d" if is_3d else "spot_difference",
                   target_count=6 if snow else 5, time_limit_seconds=60, max_mistakes=5,
                   thumbnail_url=urljoin(BASE, image["src"]) if image else "",
                   url=urljoin(BASE, page.name), published_date=published)
        previous = old.get(ident)
        row["updated_at"] = previous["updated_at"] if previous and {k:v for k,v in previous.items() if k != "updated_at"} == row else clock
        rows.append(row)
    rows.sort(key=lambda r:r["number"], reverse=True)
    if not rows:
        raise ValueError("No public rooms found")
    def write(relative, value):
        p = folder / relative
        p.parent.mkdir(parents=True, exist_ok=True)
        text = json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
        if not p.exists() or p.read_text("utf-8") != text:
            p.write_text(text, "utf-8")
    write("rooms.json", dict(data=rows, next_cursor=None, total=len(rows)))
    for row in rows:
        write("rooms/" + row["id"] + ".json", row)
    write("rooms/latest.json", rows[0])
    categories = sorted({r["category"] for r in rows})
    write("categories.json", dict(data=[dict(id=c,title=c,count=sum(r["category"]==c for r in rows)) for c in categories], next_cursor=None,total=len(categories)))
    return rows

if __name__ == "__main__":
    print(f"Exported {len(build(Path(__file__).resolve().parent))} public rooms")
