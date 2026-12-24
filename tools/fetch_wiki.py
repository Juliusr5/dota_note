#!/usr/bin/env python3
"""Ambil daftar counter alami per hero dari Dota 2 Wiki (CC BY-SA) ke js/wiki.js.
Yang disimpan hanya nama hero & item per bagian, bukan teksnya. Teks mentah: argumen pertama (opsional)."""
import json, pathlib, re, sys, time, urllib.parse, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
D = json.loads((ROOT / "js/data.js").read_text("utf-8").removeprefix("window.DATA=").rstrip(";\n"))
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
HERO = {norm(h["n"]): k for k, h in D["heroes"].items()} | {"outworlddevourer": "obsidian_destroyer", "bexbogg": "bex", "bexandbogg": "bex"}
ITEM = {}
for k, v in D["items"].items():
    ITEM.setdefault(norm(v["n"]), k)
KIT = {}   # ability yang masih ada di patch sekarang; klaim wiki soal ability lama dibuang
_base = "https://raw.githubusercontent.com/odota/dotaconstants/master/build/"
_ab, _ha = (json.load(urllib.request.urlopen(_base + f + ".json", timeout=60)) for f in ("abilities", "hero_abilities"))
for k in D["heroes"]:
    KIT[k] = {norm(_ab[a]["dname"]): _ab[a]["dname"] for a in _ha["npc_dota_hero_" + k]["abilities"] if isinstance(_ab.get(a, {}).get("dname"), str)}


def moves(text, owner):
    """(ability yang masih ada, jumlah ability yang disebut) milik owner di teks ini"""
    said = [norm(a) for a, h in re.findall(r"\{\{A\|([^|}]+)\|([^|}]+)", text) if HERO.get(norm(h)) == owner]
    return list(dict.fromkeys(KIT[owner][a] for a in said if a in KIT[owner])), len(said)


title = {k: h["n"] + "/Counters" for k, h in D["heroes"].items()}
raw, back = {}, {v: k for k, v in title.items()}
names = list(title.values())
for i in range(0, len(names), 20):
    q = urllib.parse.urlencode({"action": "query", "prop": "revisions", "rvprop": "content|timestamp", "rvslots": "main",
                                "redirects": 1, "format": "json", "formatversion": 2, "titles": "|".join(names[i:i + 20])})
    req = urllib.request.Request("https://dota2.fandom.com/api.php?" + q, headers={"User-Agent": "Mozilla/5.0"})
    d = json.load(urllib.request.urlopen(req, timeout=60))["query"]
    red = {r["to"]: r["from"] for r in d.get("redirects", [])}
    for p in d["pages"]:
        t = red.get(p["title"], p["title"])
        if "revisions" in p:
            r = p["revisions"][0]
            raw[back[t]] = (r["timestamp"][:10], r["slots"]["main"]["content"])
        else:
            print("tidak ada halaman:", t)
    time.sleep(1)
if len(sys.argv) > 1:
    pathlib.Path(sys.argv[1]).write_text(json.dumps(raw, ensure_ascii=False), "utf-8")
out, stale = {}, 0
for k, (ts, txt) in raw.items():
    o = {"at": ts, "bad": [], "badItem": [], "good": [], "pal": []}
    for head, body in re.findall(r"^==\s*([^=].*?)\s*==\s*$(.*?)(?=^==[^=]|\Z)", txt, re.S | re.M):
        sec = "bad" if head.lower().startswith("bad") else "good" if head.lower().startswith("good") else "pal" if "work" in head.lower() else None
        if not sec:
            continue
        part = re.split(r"\{\{hero label\|([^|}]+)[^\n]*", body, flags=re.I)
        for n, text in zip(part[1::2], part[2::2]):
            h = HERO.get(norm(n))
            text = re.split(r"^\s*(?:===|'\'\')", text, flags=re.M)[0]
            if not h or h == k or any(x[0] == h for x in o[sec]):
                continue
            win, lose = (h, k) if sec == "bad" else (k, h)
            (mine, n1), (his, n2) = moves(text, win), moves(text, lose)
            if n1 + n2 and not mine and not his:
                stale += 1
                continue
            o[sec].append([h] if sec == "pal" else [h, (mine or [""])[0], (his or [""])[0]])
        if sec == "bad":
            # baris item: poin yang diawali {{I|...}} / [[Item]] di bagian Others/Items
            for line in body.splitlines():
                m = re.match(r"\*+\s*'*\{\{(?:I|item(?: label)?)\|([^|}]+)", line, re.I) or re.match(r"\{\{item label\|([^|}]+)", line, re.I)
                it = m and ITEM.get(norm(m[1]))
                if it and it not in o["badItem"]:
                    o["badItem"].append(it)
    out[k] = o
(ROOT / "js/wiki.js").write_text("window.WIKI=" + json.dumps(out, separators=(",", ":")).replace("},\"", "},\n\"") + ";\n", "utf-8")
print("dibuang karena ability sudah tidak ada:", stale)
print(len(out), "hero;", sum(len(o["bad"]) for o in out.values()), "counter;", sum(len(o["badItem"]) for o in out.values()), "item")
