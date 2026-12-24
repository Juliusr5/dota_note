{
const {H, picks, build, share, threat, cost} = window.Engine, D = window.DATA, KB = window.KB, SPR = window.SPR;
const $ = s => document.querySelector(s), POS = ['Carry', 'Mid', 'Offlane', 'Soft sup', 'Hard sup'], KEY = 'racik-draft-3', FRESH = 90 * 60e3;
const wide = matchMedia('(min-width:900px)');
const EMPTY = () => ({ally: Array(5).fill(null), enemy: Array(5).fill(null), ban: [], me: null});   // me: posisi kamu, null = belum dipilih
let S = EMPTY(), tab = 'draft', view = 0, slot = ['ally', 0], auto = false, q = '', fpos = 0, many = 10, past = [];

const clean = s => {
  const ok = k => H[k] ? k : null, five = a => Array.from({length: 5}, (_, i) => ok(a?.[i]));
  return {ally: five(s?.ally), enemy: five(s?.enemy), ban: (s?.ban || []).filter(ok), me: [0, 1, 2, 3, 4].includes(s?.me) ? s.me : null};
};
try { const v = JSON.parse(localStorage.getItem(KEY)); if (v) S = Date.now() - v.at < FRESH ? clean(v) : {...EMPTY(), me: clean(v).me};   // draft match lama tidak dibawa, posisi tetap diingat
  else { const o = JSON.parse(localStorage.getItem('racik-draft-2')); if (o && Date.now() - o.at < FRESH) S = {...clean(o), me: null}; }   // versi lama menebak posisimu, jangan dibawa
  localStorage.removeItem('racik-draft-1'); localStorage.removeItem('racik-draft-2'); } catch {}
const home = () => S.me ?? Math.max(0, S.ally.findIndex(Boolean));
view = home();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({...S, at: Date.now()})); } catch {} };
const change = fn => { past.push(JSON.stringify(S)); if (past.length > 40) past.shift(); const m = S.me; fn(); save(); if (S.me !== m || (S.me == null && !S.ally[view])) view = home(); draw(); };

/* ---- potongan tampilan ---- */
// Dua gambar besar (hero & item) dimuat sekali ke memori lalu dipakai semua ikon lewat variabel CSS.
// Tanpa ini iPhone mengambil ulang gambarnya tiap layar berganti dan semua logo sempat hilang.
const art = async (name, o) => {
  let u = new URL(o.url, location.href).href;
  try { const r = await fetch(u); if (r.ok) u = URL.createObjectURL(await r.blob()); } catch {}
  const im = new Image(); im.src = u;
  try { await im.decode(); } catch { u = new URL(o.url, location.href).href; im.src = u; }   // blob ditolak: pakai alamat aslinya
  im.alt = ''; im.className = 'keep'; document.body.append(im);   // tetap terpasang supaya hasil decode tidak dibuang
  document.documentElement.style.setProperty(name, `url("${u}")`);
};
art('--heroes', SPR.hero); art('--items', SPR.item);
const sprite = (o, k) => { const n = o?.pos[k]; if (n == null) return '';
  const x = n % o.cols, y = Math.floor(n / o.cols);
  return `background-size:${o.cols * 100}% ${o.rows * 100}%;background-position:${o.cols > 1 ? x / (o.cols - 1) * 100 : 0}% ${o.rows > 1 ? y / (o.rows - 1) * 100 : 0}%`; };
const ini = n => n.split(/[\s-]+/).filter(w => /^[A-Z]/.test(w)).map(w => w[0]).join('').slice(0, 3);
const face = k => { if (!k) return '<span class="face"></span>'; const s = sprite(SPR.hero, k); return `<span class="face ${SPR.hero.cols === 16 && SPR.hero.rows === 16 ? 'px' : ''}">${s ? `<i style="${s}"></i>` : `<b>${ini(H[k].n)}</b>`}</span>`; };
const icon = (id, c = '') => { const s = sprite(SPR.item, id); return `<span class="itm ${s ? 'has' : ''} ${c}" aria-hidden="true" style="${s}">${s ? '' : ini(D.items[id].n)}</span>`; };
const nm = id => D.items[id].n;
const minis = a => `<div class="mini">${a.map(h => h.h || h).map(h => `<button data-hero="${h.k}">${face(h.k)}${h.n}</button>`).join('')}</div>`;
const cap = t => t ? t[0].toUpperCase() + t.slice(1) : '';
// Beberapa teratas dengan alasannya, sisanya wajah saja
const ranked = a => a.length ? `<ul>${a.slice(0, 5).map(x => `<li class="rk"><button data-hero="${x.h.k}" aria-label="Detail ${x.h.n}">${face(x.h.k)}</button><div><b>${x.h.n}</b><br><span class="small dim">${cap(x.why) || 'Unggul di matchup ini'}</span></div></li>`).join('')}</ul>${a.length > 5 ? minis(a.slice(5, 15)) : ''}` : '<p class="dim small">Tidak ada yang menonjol.</p>';
const svg = {draft: '<path d="M4 5h6v14H4zM14 5h6v14h-6z"/>', pick: '<circle cx="12" cy="12" r="8"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>', item: '<path d="M5 9h14l1 11H4zM8 9V7a4 4 0 0 1 8 0v2"/>', foe: '<path d="M4 4l11 11M20 4L9 15M6 13l5 5M18 13l-5 5M7 17l-3 3M17 17l3 3"/>'};

function drawTabs() {
  $('#tabs').innerHTML = [['draft', 'Draft'], ['pick', 'Pick hero'], ['item', 'Build item'], ['foe', 'Musuh']].map(([k, t]) =>
    `<button data-tab="${k}" class="${tab === k ? 'on' : ''}" ${tab === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${svg[k]}</svg>${t}</button>`).join('');
  for (const v of document.querySelectorAll('.view')) v.classList.toggle('on', v.id === 'v-' + tab);
}
function drawDraft() {
  const side = t => S[t].map((k, i) => `<button class="slot ${k ? '' : 'empty'} ${t === 'ally' && i === S.me ? 'me' : ''}" data-slot="${t},${i}" aria-label="${t === 'ally' ? POS[i] : 'Musuh ' + (i + 1)}: ${k ? H[k].n : 'kosong'}">
    ${face(k)}<span class="nm">${k ? H[k].n : 'Pilih'}</span>${t === 'ally' ? `<span class="po">${i === S.me ? 'Kamu' : POS[i]}</span>` : ''}</button>`).join('');
  const n = S.enemy.filter(Boolean).length, mine = S.me != null && S.ally[S.me], any = [...S.ally, ...S.enemy, ...S.ban].some(Boolean);
  $('#v-draft').innerHTML = `<div class="board">
    <div class="side ally"><header><div><h1>Racik Draft</h1><p class="small ver">Versi ${VERSION.n} · patch ${D.patch}</p></div>${any ? '<button class="txt" data-act="reset">Kosongkan</button>' : ''}</header><div class="five">${side('ally')}</div></div>
    <div class="side enemy"><header><h2>Tim musuh</h2><span class="small">${n}/5 terisi</span></header><div class="five">${side('enemy')}</div></div></div>
    <div class="block">
      <h3>Kamu main posisi apa?</h3><p class="dim small">${S.me == null ? 'Belum dipilih. Boleh dilewati kalau cuma mau lihat draft.' : 'Ketuk lagi untuk membatalkan.'}</p><div class="seg">${POS.map((p, i) => `<button data-me="${i}" class="${S.me === i ? 'on' : ''}" aria-pressed="${S.me === i}">${p}</button>`).join('')}</div>
      ${any ? `<button class="go" data-home="1" data-tab="${mine ? 'item' : 'pick'}">${mine ? 'Lihat build ' + H[mine].n : S.me == null ? 'Lihat saran hero' : 'Cari hero ' + POS[S.me] + ' terbaik'}</button>` : '<button class="go" data-slot="enemy,0">Mulai isi hero musuh</button>'}
      <div class="acts"><button data-act="undo" ${past.length ? '' : 'disabled'}>Urungkan</button><button data-act="swap">Tukar tim</button><button data-act="copy">Salin</button></div></div>
    <div class="block"><h3>Kena ban</h3><div class="bans">${S.ban.map(k => `<button data-unban="${k}" aria-label="Hapus ban ${H[k].n}">${face(k)}</button>`).join('')}<button class="add" data-slot="ban,0">Tambah ban</button></div></div>
    ${read()}
    <div class="block"><h3>Versi ${VERSION.n}</h3><p class="dim small">Dibuat ${VERSION.at}</p><button class="more" style="width:100%;margin:10px 0 0" data-act="update">Cek versi terbaru</button></div>
    <p class="block dim small">Counter hero dan item sebagian dirangkum dari <a href="https://dota2.fandom.com" target="_blank" rel="noopener">Dota 2 Wiki</a> (CC BY-SA). Data hero dan item dari OpenDota. Bukan produk resmi Valve.</p>`;
}
function read() {
  const f = S.enemy.filter(Boolean).map(k => H[k]); if (!f.length) return '';
  const w = t => f.filter(h => h.tag.includes(t)).map(h => h.n).join(', ');
  const r = [['inv', 'Invis', 'siapkan Sentry dan Dust'], ['eva', 'Evasion', 'core fisik perlu Monkey King Bar'], ['pas', 'Pasif kuat', 'butuh break'], ['heal', 'Heal besar', 'butuh anti-heal'], ['bkb', 'Tembus BKB', 'BKB saja tidak cukup'], ['ill', 'Ilusi', 'butuh AoE'], ['late', 'Late game', 'main cepat']].filter(x => w(x[0]));
  return `<div class="block"><h3>Yang perlu diwaspadai</h3><ul class="sum">${r.map(x => `<li><b>${x[1]}</b><span>${w(x[0])}<br><span class="dim">${x[2]}</span></span></li>`).join('')}</ul></div>`;
}
const why = x => `${x.plus.slice(0, 4).map(t => `<li>${cap(t)}</li>`).join('')}${x.minus.slice(0, 2).map(t => `<li class="bad">${cap(t)}</li>`).join('')}`;
function drawPick() {
  const n = S.enemy.concat(S.ally).filter(Boolean).length, r = picks(S, view + 1), hi = Math.max(r[0]?.s || 1, 6);
  $('#v-pick').innerHTML = `<div class="top"><h1>Pick hero</h1><p>Untuk posisi ${POS[view]}${S.ally[view] ? `, pengganti ${H[S.ally[view]].n}` : ''}</p>
    <div class="seg">${POS.map((p, i) => `<button data-view="${i}" class="${view === i ? 'on' : ''}" aria-pressed="${view === i}">${p}</button>`).join('')}</div></div>
    ${n ? r.slice(0, many).map(x => `<article class="pk"><button class="h" data-hero="${x.h.k}" aria-label="Detail ${x.h.n}">${face(x.h.k)}</button>
      <div class="nm"><button data-hero="${x.h.k}">${x.h.n}</button><div class="bar" role="img" aria-label="Kecocokan ${Math.round(Math.max(0, x.s / hi) * 100)} dari 100"><i style="width:${Math.max(3, x.s / hi * 100)}%"></i></div></div>
      <button class="add" data-take="${x.h.k}">Pilih</button><ul>${why(x) || '<li class="dim">Netral untuk draft ini</li>'}</ul></article>`).join('') + (many < r.length ? '<button class="more" data-act="more">Tampilkan lebih banyak</button>' : '')
    : '<p class="none">Isi minimal satu hero di tab Draft. Sarannya langsung muncul di sini.</p>'}`;
}
const list = a => a.map(nm).join(' dan ');
const slotNote = r => [r.from?.length && `<span class="sl">${list(r.from)} melebur ke item ini</span>`, r.eat && '<span class="sl">Slot penuh: jadikan Aghanim\'s Blessing, efeknya permanen dan slotnya kosong</span>',
  r.swap && `<span class="sl out">Pilih salah satu: ini atau ${nm(r.swap)}, fungsinya mirip</span>`,
  r.sell?.length && `<span class="sl out">Slot penuh: jual ${list(r.sell)}</span>`].filter(Boolean).join('');
const inventory = b => { const g = b.bag, cells = [...g.end, ...g.small].slice(0, 6);
  return `<section class="phase"><header><h2>6 slot akhirmu</h2><span class="dim small">Target late game</span></header><ul class="inv">${Array.from({length: 6}, (_, i) => cells[i] ? `<li>${icon(cells[i])}<span>${nm(cells[i])}</span></li>` : '<li><span class="itm"></span><span class="dim">Bebas</span></li>').join('')}</ul>
    <p class="small" style="margin-top:12px">${g.shoe ? `Sepatu <b>tidak dijual</b>, ${nm(g.shoe)} tetap makan 1 slot.` : `${nm(g.sold)} dijual <b>paling akhir</b>, baru setelah 6 item besar siap dibeli. Sebelum itu tetap dipakai.`}${g.eaten ? " Aghanim's Scepter dimakan jadi Blessing, jadi tidak makan slot." : ''}</p></section>`; };
const line = (r, big) => `<li class="it">${icon(r.id, big ? 'big' : '')}<div><strong>${nm(r.id)}</strong><span class="${r.draft ? 'good' : 'dim'} small">${cap(r.why) || 'Build inti hero'}</span>${slotNote(r)}</div><span class="g">${cost(r.id) || 'Gratis'}</span></li>`;
function drawItem() {
  const b = build(S, view + 1), chips = `<div class="chips">${S.ally.map((k, i) => `<button data-view="${i}" class="slot ${k ? '' : 'empty'} ${i === view ? 'act' : ''}" aria-pressed="${i === view}">${face(k)}<span class="po">${i === S.me ? 'Kamu' : POS[i]}</span></button>`).join('')}</div>`;
  let h = `<div class="top"><h1>${b ? 'Build ' + b.h.n : 'Build item'}</h1><p>${b ? 'Rencana dari menit 0. Tulisan hijau: dipilih karena draft ini.' : 'Pilih teman yang mau dilihat build-nya.'}</p>${chips}</div>`;
  if (!b) h += `<p class="none">Slot ${POS[view]} masih kosong.</p><div class="pad"><button class="go" data-tab="pick">Cari hero ${POS[view]}</button></div>`;
  else {
    h += inventory(b) + b.phases.map(([t, m, r], i) => `<section class="phase"><header><h2>${t}</h2><span class="dim small">${m}</span></header>
      ${i > 1 ? `<ul>${r.map(x => line(x, true)).join('')}</ul>` : `<ul class="start">${r.map(x => `<li>${icon(x.id)}<span>${nm(x.id)}${x.q > 1 ? ' ×' + x.q : ''}</span></li>`).join('')}</ul>${r.filter(x => x.why).map(x => `<p class="small good" style="margin-top:10px">${nm(x.id)}: ${x.why}.</p>`).join('')}${r.filter(x => x.sell).map(x => `<p class="small" style="margin-top:8px"><b>${nm(x.id)}</b>${slotNote(x)}</p>`).join('')}`}</section>`).join('');
    if (b.vs.length) h += `<section class="phase"><h2>Khusus lawan tiap musuh</h2><p class="dim small" style="margin-top:6px">Item yang cocok untuk ${b.h.n} sebagai ${POS[view]}. Bertanda hijau sudah masuk build.</p>${b.vs.map(v => `<div class="vs"><button data-hero="${v.e.k}" aria-label="Detail ${v.e.n}">${face(v.e.k)}</button><div><h3>${v.e.n}</h3><ul>${v.list.map(x => `<li>${icon(x.id)}<span><b class="${x.inPlan ? 'good' : ''}">${nm(x.id)}</b><br><span class="small dim">${x.why[0].toUpperCase() + x.why.slice(1)}</span></span></li>`).join('')}</ul></div></div>`).join('')}</section>`;
    if (b.tips.length) h += `<section class="phase"><h2 style="margin-bottom:10px">Ingat di game ini</h2><ul class="note">${b.tips.map(t => `<li>${t}</li>`).join('')}</ul></section>`;
    if (b.alt.length) h += `<section class="phase"><header><h2>Kalau perlu ganti</h2><span class="dim small">Situasional</span></header><p class="dim small">Gantikan item yang belum dibeli, bukan ditambah ke 6 slot.</p><ul>${b.alt.map(x => line(x)).join('')}</ul></section>`;
  }
  const t = share(S);
  if (t.length) h += `<section class="phase"><h2 style="margin-bottom:8px">Pembagian item tim</h2><p class="dim small">Sudah dibagi supaya tidak ada yang beli dobel percuma.</p><ul>${t.map(o => `<li class="it">${icon(o.id)}<div><strong>${nm(o.id)}</strong><span class="small">${o.h.map(x => x.n).join(' dan ')}</span></div></li>`).join('')}</ul></section>`;
  $('#v-item').innerHTML = h;
}
const tags = h => h.tag.map(t => KB.label[t]).filter(Boolean).join(' · ');
const buyer = {R: 'core', M: 'core', G: 'core', C: 'caster', T: 'offlane', S: 'support'};
const antis = t => `<ul>${t.items.map(x => `<li class="it">${icon(x.id)}<div><strong>${nm(x.id)}</strong><span class="small dim">${x.why[0].toUpperCase() + x.why.slice(1)}. Dibeli ${[...new Set([...x.u].map(c => buyer[c]))].join('/')}</span></div></li>`).join('')}</ul>`;
function drawFoe() {
  const f = S.enemy.filter(Boolean);
  $('#v-foe').innerHTML = `<div class="top red"><h1>Kenali musuh</h1><p>Item yang menangkal, dan hero yang ditakuti.</p></div>` + (f.length ? f.map(k => { const t = threat(H[k]);
    return `<article class="foe"><header>${`<button data-hero="${k}" aria-label="Detail ${H[k].n}">${face(k)}</button>`}<div><h2>${H[k].n}</h2><p class="small dim">${tags(H[k])}</p></div></header>
      <p class="lab">Item penangkal</p>${antis(t)}<p class="lab">Hero yang ditakuti</p>${ranked(t.weak)}</article>`; }).join('') : '<p class="none">Belum ada musuh. Isi dulu di tab Draft.</p>');
}
function draw() { drawTabs(); drawDraft(); drawPick(); drawItem(); drawFoe(); }

/* ---- sheet ---- */
let opener = null;
const open = el => { if (el.hidden) opener = document.activeElement; el.hidden = false; $('#app').inert = true; };
const close = () => { for (const s of [$('#detail'), $('#picker')]) if (!s.hidden) { s.hidden = true; break; }
  if ($('#picker').hidden && $('#detail').hidden) { $('#app').inert = false; if (opener?.isConnected) opener.focus({preventScroll: true}); } };
function drawPicker(full) {
  const [t, i] = slot, el = $('#picker');
  if (full || !el.firstChild) {
    el.innerHTML = `<div class="hd"><div class="rowx"><h2 id="pt"></h2><button class="txt" data-act="close">Selesai</button></div><div class="strip"></div>
      <input id="q" type="search" placeholder="Cari hero, misal PA atau Jugg" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="Cari hero"><div class="pos"></div></div><div class="sc"><div class="own"></div><div class="grid"></div></div>`;
    $('#q').value = q;
    $('#q').oninput = e => { q = e.target.value; grid(); el.querySelector('.sc').scrollTop = 0; };
    $('#q').onkeydown = e => { if (e.key === 'Enter') { const b = el.querySelector('.grid button:not(:disabled)'); if (q && b) b.click(); else e.target.blur(); } };
  }
  el.querySelector('.hd').className = 'hd ' + t;
  $('#pt').textContent = t === 'ban' ? 'Ban hero' : t === 'ally' ? auto ? 'Teman berikutnya' : i === S.me ? `Hero kamu: ${POS[i]}` : `Teman: ${POS[i]}` : auto ? 'Musuh berikutnya' : `Musuh ${i + 1}`;
  el.querySelector('.strip').innerHTML = ['ally', 'enemy'].flatMap(a => S[a].map((k, n) => `<button data-slot="${a},${n}" class="${a === t && n === i && !(auto && t === 'ally') ? 'on' : ''}" aria-label="${a === 'ally' ? POS[n] : 'Musuh ' + (n + 1)}: ${k ? H[k].n : 'kosong'}">${k ? face(k) : '<span class="face e"></span>'}</button>`)).join('');
  el.querySelector('.pos').innerHTML = ['Semua', 'Carry', 'Mid', 'Off', 'Sup 4', 'Sup 5'].map((p, n) => `<button data-fpos="${n}" class="${fpos === n ? 'on' : ''}" aria-pressed="${fpos === n}">${p}</button>`).join('');
  const cur = t === 'ally' && S.ally[i];
  el.querySelector('.own').innerHTML = cur ? `<div class="note"><div class="rowx"><h3>${H[cur].n}</h3><button class="txt ${S.me === i ? 'isme' : ''}" data-act="mine" aria-pressed="${S.me === i}">${S.me === i ? 'Ini aku ✓' : 'Ini aku'}</button></div>
    <p class="small dim">Pindahkan ke posisi</p><div class="seg" style="margin:0">${POS.map((p, n) => `<button data-move="${n}" class="${n === i ? 'on' : ''}" aria-pressed="${n === i}">${p}</button>`).join('')}</div></div><p class="lab" style="margin-bottom:10px">Atau ganti hero</p>` : '';
  grid();
}
function grid() {
  const used = new Set([...S.ally, ...S.enemy, ...S.ban]), w = q.toLowerCase().replace(/[^a-z0-9]/g, ''), cur = S[slot[0]][slot[1]];
  const nrm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const rate = h => { if (!w) return 1; const n = nrm(h.n), al = [ini(h.n), ...h.al].map(nrm); return al.includes(w) ? 4 : n.startsWith(w) ? 3 : h.n.toLowerCase().split(/[\s-]+/).some(x => x.startsWith(w)) ? 2 : n.includes(w) || al.some(a => a.includes(w)) ? 1 : 0; };
  const r = Object.values(H).filter(h => w || !fpos || h.pos.includes(fpos)).map(h => [rate(h), h]).filter(x => x[0]).sort((a, b) => b[0] - a[0] || a[1].n.localeCompare(b[1].n));
  $('#picker .grid').innerHTML = (cur && slot[0] !== 'ban' && !w ? '<button data-act="clear"><span class="face"><b>×</b></span>Kosongkan slot</button>' : '') + r.map(([, h]) => `<button data-choose="${h.k}" ${used.has(h.k) ? 'disabled' : ''}>${face(h.k)}${h.n}</button>`).join('') || '<p class="dim">Hero tidak ketemu.</p>';
}
// Taruh teman di posisi yang wajar untuk hero itu, bukan asal slot pertama. Slot "Kamu" tidak pernah diisi otomatis.
function spot(k, i) {
  const open = n => !S.ally[n] && n !== S.me, want = H[k].pos.map(p => p - 1);
  if (!auto && (S.ally[i] || i === S.me || want.includes(i))) return i;
  return want.find(open) ?? (open(i) ? i : [4, 3, 2, 1, 0].find(open) ?? i);
}
const nextEmpty = t => S[t].findIndex((k, n) => !k && !(t === 'ally' && n === S.me));
function choose(k) {
  const [t, i] = slot, at = t === 'ally' ? spot(k, i) : i;
  change(() => { if (t === 'ban') S.ban.push(k); else S[t][at] = k; });
  if (t === 'ally' && at !== i && !auto) toast(`${H[k].n} ditaruh di ${POS[at]}`);
  q = ''; $('#q').value = '';
  if (t !== 'ban') {
    const o = t === 'ally' ? 'enemy' : 'ally', to = nextEmpty(t) >= 0 ? t : nextEmpty(o) >= 0 ? o : null;
    if (!to) { close(); return toast(S.me != null && !S.ally[S.me] ? 'Tinggal hero kamu' : 'Draft lengkap'); }
    slot = [to, nextEmpty(to)]; auto = true;
  }
  drawPicker(); $('#picker .sc').scrollTop = 0;
}
// Pindah posisi: tukar isi dua slot, tanda "Kamu" ikut heronya
function move(to) {
  const i = slot[1];
  change(() => { [S.ally[i], S.ally[to]] = [S.ally[to], S.ally[i]]; if (S.me === i) S.me = to; else if (S.me === to) S.me = i; });
  slot = ['ally', to]; drawPicker();
}
function detail(k) {
  const h = H[k], t = threat(h), el = $('#detail');
  el.innerHTML = `<div class="hd"><div class="rowx"><h2>${h.n}</h2><button class="txt" data-act="close">Tutup</button></div><p class="small dim" style="margin-top:4px">${h.pos.map(p => POS[p - 1]).join(', ')}. ${tags(h)}</p></div>
    <div class="sc"><h3>Build standar</h3><ul>${h.core.map(id => `<li class="it">${icon(id)}<strong>${nm(id)}</strong><span class="g">${cost(id)}</span></li>`).join('')}</ul>
    <p class="lab">Lemah melawan</p>${ranked(t.weak)}<p class="lab">Kuat melawan</p>${ranked(t.strong)}<p class="lab">Cocok bareng</p>${minis(t.pal)}<p class="lab">Item penangkalnya</p>${antis(t)}</div>`;
  open(el);
}
let tt; const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 1800); };
const go = t => { if (tab === t) $('#v-' + t).scrollTo({top: 0, behavior: 'smooth'}); tab = t; drawTabs(); };
async function copy() {
  const n = a => a.filter(Boolean).map(k => H[k].n).join(', ') || '-';
  const txt = [`Teman: ${n(S.ally)}`, `Musuh: ${n(S.enemy)}`, ...S.ally.map((k, i) => { const b = build(S, i + 1); return b && `\n${b.h.n} (${POS[i]})\n` + b.phases.map(p => `${p[0]}: ${p[2].map(x => nm(x.id) + (x.q > 1 ? ' x' + x.q : '')).join(', ')}`).join('\n'); }).filter(Boolean)].join('\n');
  try { await navigator.clipboard.writeText(txt); toast('Draft dan build tersalin'); } catch { toast('Browser menolak menyalin'); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.home) { view = home(); drawPick(); drawItem(); }
  if (d.tab) go(d.tab);
  else if (d.slot) { const [t, i] = d.slot.split(','); slot = [t, +i]; auto = false; const was = $('#picker').hidden; if (was) { q = ''; fpos = 0; } open($('#picker')); drawPicker(was); if (was || t !== 'ban') $('#picker .sc').scrollTop = 0; }
  else if (d.choose) choose(d.choose);
  else if (d.me) { change(() => S.me = S.me === +d.me ? null : +d.me); view = home(); many = 10; draw(); }
  else if (d.move) move(+d.move);
  else if (d.act === 'mine') { change(() => S.me = S.me === slot[1] ? null : slot[1]); view = home(); many = 10; draw(); drawPicker(); }
  else if (d.view) { view = +d.view; many = 10; drawPick(); drawItem(); }
  else if (d.fpos) { fpos = +d.fpos; drawPicker(); $('#picker .sc').scrollTop = 0; }
  else if (d.hero) { detail(d.hero); $('#detail .sc').scrollTop = 0; }
  else if (d.unban) change(() => S.ban = S.ban.filter(k => k !== d.unban));
  else if (d.take) { change(() => S.ally[view] = d.take); toast(H[d.take].n + ' jadi ' + POS[view]); $('#v-item').scrollTop = 0; go('item'); }
  else if (d.act === 'close') close();
  else if (d.act === 'more') { many += 15; drawPick(); }
  else if (d.act === 'copy') copy();
  else if (d.act === 'update') update();
  else if (d.act === 'clear') { change(() => S[slot[0]][slot[1]] = null); drawPicker(); }
  else if (d.act === 'undo') { const v = past.pop(); if (v) { S = clean(JSON.parse(v)); save(); view = home(); draw(); } }
  else if (d.act === 'swap') change(() => [S.ally, S.enemy] = [S.enemy, S.ally]);
  else if (d.act === 'reset') { change(() => { S.ally = Array(5).fill(null); S.enemy = Array(5).fill(null); S.ban = []; }); $('#v-draft').scrollTop = 0; toast('Draft dikosongkan. Urungkan kalau salah pencet'); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
const land = () => { if (wide.matches && tab === 'draft') { tab = S.me != null && S.ally[S.me] ? 'item' : 'pick'; drawTabs(); } };
wide.addEventListener('change', land);

const hot = window.claude?.hot;
hot?.snapshot?.(() => ({S, tab, view}));
const start = d => { if (d?.S) { S = clean(d.S); tab = d.tab || tab; view = d.view | 0; } draw(); land(); };
hot?.ready ? hot.ready(start) : start(hot?.data);
const hosted = location.protocol.startsWith('http') && window.top === window && !window.claude;
let reg;
if ('serviceWorker' in navigator && hosted) {
  navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).then(r => { reg = r; r.update().catch(() => {}); }).catch(() => {});
  // iPhone membekukan app di latar belakang, jadi cek lagi tiap kali app dibuka kembali
  document.addEventListener('visibilitychange', () => { if (!document.hidden) reg?.update().catch(() => {}); });
}
async function update() {
  if (!hosted) return toast('Versi ' + VERSION.n);
  try {
    const t = await (await fetch('js/version.js?t=' + Date.now(), {cache: 'no-store'})).text(), n = +t.match(/n: (\d+)/)[1];
    if (n === VERSION.n) return toast(`Sudah terbaru, versi ${n}`);
    toast(`Memuat versi ${n}`);
    await reg?.update().catch(() => {});
    setTimeout(() => location.replace(location.pathname + '?v=' + n), 1200);
  } catch { toast('Tidak ada sinyal, coba lagi'); }
}
}
