#!/usr/bin/env python3
"""Ambil statistik matchup hero dari OpenDota ke js/stats.js (sekitar 3 menit, batas 60 request/menit)."""
import datetime, json, pathlib, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((ROOT / "js/data.js").read_text("utf-8").removeprefix("window.DATA=").rstrip(";\n"))
m = {}
for k, h in data["heroes"].items():
    for tries in range(5):
        try:
            req = urllib.request.Request(f"https://api.opendota.com/api/heroes/{h['id']}/matchups", headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=60) as r:
                m[h["id"]] = {x["hero_id"]: [x["games_played"], x["wins"]] for x in json.load(r) if x["games_played"] >= 20}
            break
        except Exception as e:
            print(k, e); time.sleep(15)
    else:
        raise SystemExit("gagal di " + k + ", stats.js tidak diubah")
    time.sleep(1.1)
out = {"at": datetime.date.today().isoformat(), "m": m}
(ROOT / "js/stats.js").write_text("window.STATS=" + json.dumps(out, separators=(",", ":")) + ";\n", "utf-8")
print(len(m), "hero,", sum(len(v) for v in m.values()), "pasangan")
