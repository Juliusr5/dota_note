#!/usr/bin/env python3
"""Naikkan versi di semua tempat. Jalankan sebelum commit tiap ada perubahan:  python3 tools/release.py"""
import datetime, pathlib, re

R = pathlib.Path(__file__).resolve().parent.parent
f = R / "js/version.js"
n = int(re.search(r"n: (\d+)", f.read_text("utf-8"))[1]) + 1 if f.exists() else 3
now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).strftime("%Y-%m-%d %H:%M")
f.write_text(f"window.VERSION = {{n: {n}, at: '{now} WIB'}};\n", "utf-8")
sw = R / "sw.js"
sw.write_text(re.sub(r"const V = '\d+'", f"const V = '{n}'", sw.read_text("utf-8")), "utf-8")
ix = R / "index.html"
ix.write_text(re.sub(r'((?:src|href)="(?:js|css)/[\w.]+?)(?:\?v=\d+)?"', rf'\1?v={n}"', ix.read_text("utf-8")), "utf-8")
print("versi", n, now)
