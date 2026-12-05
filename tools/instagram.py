"""
Hämtar Instagram-bilder via ett Behold JSON-flöde och sparar dem lokalt.

- Läser flödets adress från miljövariabeln BEHOLD_FEED_URL eller filen tools/behold-feed-url.txt
- Laddar ner bilderna till images/ig-<id>.<ext> (tar bort gamla ig-bilder som inte längre finns i flödet)
- Skriver gallery-instagram.js som bildspelet läser

Körs automatiskt av GitHub (se .github/workflows/deploy.yml) men kan också köras för hand:
    python tools/instagram.py
Bara Pythons standardbibliotek används.
"""
import json
import os
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "images"
OUT_JS = ROOT / "gallery-instagram.js"
URL_FILE = ROOT / "tools" / "behold-feed-url.txt"
MAX_POSTS = 12
UA = {"User-Agent": "hairbypeltokorpi-gallery/1.0"}


def feed_url():
    url = os.environ.get("BEHOLD_FEED_URL", "").strip()
    if not url and URL_FILE.exists():
        url = URL_FILE.read_text(encoding="utf-8").strip()
    return url


def load_feed(source):
    if source.startswith("http"):
        with urllib.request.urlopen(urllib.request.Request(source, headers=UA), timeout=30) as r:
            return json.load(r)
    return json.loads(Path(source).read_text(encoding="utf-8"))  # lokal fil (för test)


def posts_from(feed):
    # Behold har både ett äldre format (lista) och ett nyare ({"posts": [...]})
    if isinstance(feed, list):
        return feed
    return feed.get("posts") or feed.get("data") or []


def pick_image(post):
    """Väljer en lagom stor bild-URL för inlägget (album -> första bilden, video -> omslagsbild)."""
    if (post.get("mediaType") or "").upper() == "CAROUSEL_ALBUM" and post.get("children"):
        first = post["children"][0]
        return pick_image({**first, "mediaType": first.get("mediaType", "IMAGE")})
    sizes = post.get("sizes") or {}
    for key in ("medium", "large", "full", "small"):
        url = (sizes.get(key) or {}).get("mediaUrl")
        if url:
            return url
    if (post.get("mediaType") or "").upper() == "VIDEO":
        return post.get("thumbnailUrl")
    return post.get("mediaUrl") or post.get("thumbnailUrl")


def clean_caption(text, limit=120):
    """Kort, ren text för alt-attributet: utan hashtags/omnämnanden, första meningen/raden."""
    text = re.sub(r"[#@][\wåäöÅÄÖ.]+", "", text or "")
    text = text.strip().split("\n")[0].strip()
    text = re.sub(r"\s+", " ", text)
    return text if len(text) <= limit else text[: limit - 1].rsplit(" ", 1)[0] + "…"


def download(url, target_stem):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        ctype = r.headers.get("Content-Type", "")
        data = r.read()
    ext = ".webp" if "webp" in ctype else ".png" if "png" in ctype else ".jpg"
    path = IMAGES / f"{target_stem}{ext}"
    if not path.exists() or path.read_bytes() != data:
        path.write_bytes(data)
    return path


def main():
    source = sys.argv[1] if len(sys.argv) > 1 else feed_url()
    if not source:
        print("Ingen Behold-länk angiven ännu – hoppar över (bildspelet använder gallery.js).")
        return 0

    try:
        posts = posts_from(load_feed(source))
    except Exception as e:  # nätverksfel: behåll befintliga bilder
        print(f"Kunde inte hämta flödet ({e}) – behåller befintliga bilder.")
        return 0

    IMAGES.mkdir(exist_ok=True)
    items, kept = [], set()
    for post in posts:
        if len(items) >= MAX_POSTS:
            break
        url = pick_image(post)
        if not url:
            continue  # t.ex. upphovsrättsflaggad media utan bild
        pid = re.sub(r"\W", "", str(post.get("id", len(items))))
        try:
            path = download(url, f"ig-{pid}")
        except Exception as e:
            print(f"Hoppar över {pid}: {e}")
            continue
        kept.add(path.name)
        caption = post.get("prunedCaption") or post.get("caption") or ""
        items.append({
            "src": f"images/{path.name}",
            "alt": post.get("altText") or clean_caption(caption) or "Bild från @hairbypeltokorpi på Instagram",
            "href": post.get("permalink", ""),
        })

    if not items:
        print("Flödet innehöll inga bilder – behåller befintliga.")
        return 0

    for old in IMAGES.glob("ig-*"):
        if old.name not in kept:
            old.unlink()

    OUT_JS.write_text(
        "// Skapas automatiskt av tools/instagram.py – ändra inte för hand.\n"
        "window.SALON_GALLERY_INSTAGRAM = "
        + json.dumps(items, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
    )
    print(f"Klart: {len(items)} bilder från Instagram.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
