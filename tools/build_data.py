#!/usr/bin/env python3
"""Tarik data hero & item resmi (odota/dotaconstants) lalu tulis js/data.js.
Jalankan lagi tiap ada patch:  python3 tools/build_data.py"""
import json, pathlib, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://raw.githubusercontent.com/odota/dotaconstants/master/build/"
NAMES = {"ringmaster": "Ringmaster", "bex": "Bex & Bogg", "obsidian_destroyer": "Outworld Destroyer"}
ALIAS = {"skeleton_king": ["wk"], "nevermore": ["sf"], "bex": ["bogg", "bb"], "largo": ["frog"],
         "life_stealer": ["ls", "naix"], "queenofpain": ["qop"], "furion": ["np"], "antimage": ["am"]}


def get(name):
    with urllib.request.urlopen(BASE + name + ".json", timeout=60) as r:
        return json.load(r)


heroes, items, patches = get("heroes"), get("items"), get("patch")
H = {}
for h in heroes.values():
    k = h["name"].removeprefix("npc_dota_hero_")
    H[k] = {"id": h["id"], "n": NAMES.get(k, h["localized_name"]), "a": h["primary_attr"],
            "melee": h["attack_type"] == "Melee",
            "al": sorted(set(h.get("aliases") or []) | set(ALIAS.get(k, [])) | {k})}
I = {k: {"n": v["dname"], "c": v["cost"] or 0} | ({"p": [c for c in v["components"] if c]} if v.get("components") else {}) for k, v in items.items()
     if v.get("dname") and v.get("cost") is not None and not k.startswith("recipe")}
out = {"patch": patches[-1]["name"], "heroes": dict(sorted(H.items(), key=lambda t: t[1]["n"])), "items": I}
text = json.dumps(out, ensure_ascii=False, separators=(",", ":")).replace("},", "},\n")
(ROOT / "js/data.js").write_text("window.DATA=" + text + ";\n", encoding="utf-8")
print(out["patch"], len(H), "hero,", len(I), "item")
