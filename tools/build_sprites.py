#!/usr/bin/env python3
"""Gabungkan potret hero & ikon item dari CDN Dota jadi dua gambar.  pip install pillow"""
import io, json, pathlib, re, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
CDN = "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/"
data = json.loads((ROOT / "js/data.js").read_text("utf-8").removeprefix("window.DATA=").rstrip(";\n"))


def used_items():
    """Hanya item yang disebut di kode, supaya gambarnya kecil."""
    src = (ROOT / "js/knowledge.js").read_text("utf-8") + (ROOT / "js/engine.js").read_text("utf-8")
    return sorted(set(re.findall(r"[a-z0-9_]+", src)) & set(data["items"]))


def grab(url):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            return Image.open(io.BytesIO(r.read())).convert("RGB")
    except Exception as e:
        print("lewat", url.rsplit("/", 1)[1], e)


def sheet(kind, keys, size, cols):
    with ThreadPoolExecutor(8) as ex:
        ims = list(ex.map(lambda k: grab(f"{CDN}{kind}/{k}.png"), keys))
    good = [(k, i) for k, i in zip(keys, ims) if i]
    rows, (w, h) = -(-len(good) // cols), size
    out = Image.new("RGB", (cols * w, rows * h))
    for n, (_, im) in enumerate(good):
        r = max(w / im.width, h / im.height)
        im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
        x, y = (im.width - w) // 2, (im.height - h) // 2
        out.paste(im.crop((x, y, x + w, y + h)), (n % cols * w, n // cols * h))
    f = f"assets/{kind}.jpg"
    out.save(ROOT / f, quality=84, optimize=True, progressive=True)
    print(f, len(good), (ROOT / f).stat().st_size // 1024, "KB")
    return {"url": f, "cols": cols, "rows": rows, "pos": {k: n for n, (k, _) in enumerate(good)}}


spr = {"hero": sheet("heroes", list(data["heroes"]), (128, 128), 12), "item": sheet("items", used_items(), (88, 64), 12)}
(ROOT / "js/sprites.js").write_text("window.SPR=" + json.dumps(spr, separators=(",", ":")) + ";\n", "utf-8")
