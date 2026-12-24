# Racik Draft Dota 2

Web app (utama untuk iPhone) buat counter pick hero dan rencana build item, menimbang hero teman, hero musuh, dan role.

- **Draft**: isi 5 teman, 5 musuh, ban, dan posisi kamu.
- **Pick hero**: peringkat hero per posisi beserta alasannya.
- **Build item**: starting item, fase lane, core, late game, dan item khusus lawan tiap musuh.
- **Musuh**: item penangkal dan hero yang ditakuti.

Tidak ada proses build. Buka `index.html`, atau jalankan `python3 -m http.server`.

## Pasang di iPhone
Hosting lewat HTTPS (misalnya GitHub Pages: Settings → Pages → pilih branch), buka di Safari, lalu Share → Add to Home Screen. Setelah dibuka sekali, bisa dipakai offline.

## Sumber aturan
| File | Isi |
|---|---|
| `js/natural.js` | Counter alami hero + alasannya (tulisan tangan, bobot tertinggi) |
| `js/duel.js` | Item khusus per hero musuh, siapa yang beli, dan kenapa (tulisan tangan) |
| `js/knowledge.js` | Posisi, sifat, dan build inti tiap hero, plus aturan umum (tulisan tangan) |
| `js/wiki.js` | Daftar counter dari [Dota 2 Wiki](https://dota2.fandom.com), CC BY-SA |
| `js/data.js`, `js/stats.js`, `js/sprites.js` | Data hero/item, statistik matchup OpenDota, gambar |

## Update saat ada patch
```
python3 tools/build_data.py      # hero, item, harga
python3 tools/build_sprites.py   # gambar (butuh pillow)
python3 tools/fetch_wiki.py      # counter wiki, ability lama dibuang
python3 tools/fetch_stats.py     # statistik, sekitar 3 menit
python3 tools/release.py         # naikkan versi, wajib tiap perubahan
node tools/check.js              # cek semua data dan aturan
```
Hero baru perlu ditambah sendiri di `knowledge.js` dan `duel.js`; `check.js` akan memberi tahu kalau ada yang kurang.

Gambar dan nama Dota 2 milik Valve. Ini proyek penggemar, bukan produk resmi.
