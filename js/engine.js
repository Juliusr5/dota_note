/* Mesin rekomendasi. Tidak menyentuh DOM, jadi bisa dites lewat node tools/check.js */
window.Engine = (() => {
  const D = window.DATA, KB = window.KB, H = {};
  const item = a => KB.alias[a] || a;
  KB.lines.trim().split('\n').forEach(l => {
    const [k, pos, tag, core, weak, pal] = l.split('|');
    H[k] = {k, ...D.heroes[k], pos: pos.split(',').map(Number), tag: tag.split(' '),
      core: core.split(' ').map(item), weak: weak.split(' '), pal: (pal || '').split(' ').filter(Boolean)};
  });
  /* Bukti counter dikumpulkan dari tiga sumber: natural.js (paling kuat), wiki.js, dan daftar 'lemah' di knowledge.js.
     Kalau sumber saling bertentangan, buktinya saling mengurangi. */
  const W = window.WIKI || {}, ev = {}, why0 = {};
  const vote = (win, lose, n, txt) => { if (!H[win] || !H[lose]) return; const k = win + '>' + lose; ev[k] = (ev[k] || 0) + n; if (txt && !why0[k]) why0[k] = txt; };
  for (const v in KB.nat) for (const c in KB.nat[v]) vote(c, v, 2, KB.nat[v][c]);
  for (const h of Object.values(H)) h.weak.forEach(c => vote(c, h.k, 1));
  for (const v in W) {
    const t = (mine, his) => mine && his ? `${mine} menangkal ${his}` : mine ? `lewat ${mine}` : his ? `jawaban untuk ${his}` : '';
    W[v].bad.forEach(([c, a, b]) => vote(c, v, 1, t(a, b)));
    W[v].good.forEach(([l, a, b]) => vote(v, l, 1, t(a, b)));
  }
  const beats = (a, b) => Math.min(3.6, Math.max(0, (ev[a.k + '>' + b.k] || 0) - (ev[b.k + '>' + a.k] || 0)) * 1.1);
  const because = (a, b) => why0[a.k + '>' + b.k] || '';
  const foesOf = h => Object.values(H).map(c => ({h: c, v: beats(c, h), why: because(c, h)})).filter(x => x.v >= 1.1)
    .sort((a, b) => b.v - a.v || !!KB.nat[h.k]?.[b.h.k] - !!KB.nat[h.k]?.[a.h.k]);
  const preyOf = h => Object.values(H).map(c => ({h: c, v: beats(h, c), why: because(h, c)})).filter(x => x.v >= 1.1).sort((a, b) => b.v - a.v);
  const duo = (a, b) => (a.pal.includes(b.k) || b.pal.includes(a.k) ? 1 : 0) + (W[a.k]?.pal.some(x => x[0] === b.k) || W[b.k]?.pal.some(x => x[0] === a.k) ? .8 : 0);
  const has = (h, t) => h.tag.includes(t);
  const names = a => a.map(h => h.n).join(', ');
  const cost = k => D.items[k]?.c || 0;
  const list = ks => ks.filter(Boolean).map(k => H[k]);

  /* ---- Pick hero ---- */
  // Statistik opsional (js/stats.js): m[a][b] = [main, menang] untuk hero a melawan b
  function edge(a, b) {
    const m = window.STATS?.m[a.id]?.[b.id];
    if (!m || m[0] < 20) return 0;
    const wr = id => { const t = Object.values(window.STATS.m[id] || {}).reduce((s, x) => [s[0] + x[0], s[1] + x[1]], [0, 0]); return t[0] ? t[1] / t[0] : .5; };
    const expect = .5 + (wr(a.id) - wr(b.id)) / 2;
    return ((m[1] + 200 * expect) / (m[0] + 200) - expect) * 100;   // diredam 200 match supaya sampel kecil tidak menipu
  }
  function picks(draft, pos) {
    const foes = list(draft.enemy), pals = list(draft.ally.filter((k, i) => i !== pos - 1));
    const used = new Set([...draft.ally, ...draft.enemy, ...draft.ban].filter(Boolean));
    const need = [];
    if (pals.length >= 2) {
      const any = t => pals.some(h => has(h, t));
      if (!any('init')) need.push(['init', 1, 'tim belum punya inisiator']);
      if (!any('T')) need.push(['T', .9, 'tim belum punya frontliner']);
      if (pals.filter(h => has(h, 'lock')).length < 2) need.push(['lock', .8, 'tim kurang disable']);
      if (!any('push')) need.push(['push', .5, 'tim belum punya pendorong tower']);
      if (!any('ph')) need.push(['ph', 1, 'semua damage tim magic, butuh fisik']);
      if (!any('mg') && !any('pu')) need.push(['mg', 1, 'semua damage tim fisik, butuh magic']);
    }
    return Object.values(H).filter(c => !used.has(c.k) && c.pos.includes(pos)).map(c => {
      let s = 0; const plus = [], minus = [];
      const add = (w, txt) => { s += w; (w > 0 ? plus : minus).push([Math.abs(w), txt]); };
      for (const e of foes) {
        const up = beats(c, e), down = beats(e, c);
        if (up) add(up, because(c, e) ? `lawan ${e.n}: ${because(c, e)}` : `kuat lawan ${e.n}`);
        if (down) add(-down, because(e, c) ? `lemah ke ${e.n}: ${because(e, c)}` : `lemah ke ${e.n}`);
      }
      for (const e of foes) { const d = edge(c, e); if (Math.abs(d) >= 2) add(Math.max(-1.5, Math.min(1.5, d * .4)), `data match: ${d > 0 ? '+' : ''}${d.toFixed(1)}% lawan ${e.n}`); }
      const rule = (rs, them, cap) => {
        const by = {};
        for (const [a, b, w, txt] of rs) {
          if (!has(c, a)) continue;
          const hit = them.filter(h => has(h, b)); if (!hit.length) continue;
          const v = w * (1 + .5 * (hit.length - 1));
          by[a] = Math.max(by[a] || 0, v);
          if (by[a] === v) by[a + '#'] = txt.replace('{x}', names(hit));
        }
        const top = Object.keys(by).filter(k => !k.endsWith('#')).sort((x, y) => by[y] - by[x]).slice(0, cap);
        top.forEach((k, i) => add(by[k] * (i ? .7 : 1), by[k + '#']));
      };
      rule(KB.vs, foes, 4); rule(KB.syn, pals, 2);
      // aturan yang sama dibalik: apa yang musuh lakukan ke kandidat
      let risk = 0; const who = new Set();
      for (const e of foes) for (const [a, b, w] of KB.vs) if (w >= 1.3 && has(e, a) && has(c, b)) { risk += w * .35; who.add(e); }
      if (risk) add(-Math.min(risk, 3), 'gaya mainnya dipersulit ' + names([...who]));
      const mate = pals.filter(p => duo(p, c));
      if (mate.length) add(1.1 * mate.reduce((t, p) => t + duo(p, c), 0), 'kombo dengan ' + names(mate));
      for (const [t, w, txt] of need) if (has(c, t)) add(w, txt);
      s += c.pos[0] === pos ? .8 : 0;
      const z = a => a.sort((x, y) => y[0] - x[0]).map(x => x[1]);
      return {h: c, s, plus: z(plus), minus: z(minus)};
    }).sort((a, b) => b.s - a.s);
  }

  /* ---- Item ---- */
  function role(h, pos) {
    const r = new Set();
    if (pos >= 4) { r.add('S'); if (has(h, 'T')) r.add('T'); return r; }
    // Offlane baru dihitung tanker kalau heronya memang tanker/inisiator, bukan carry yang dimainkan di offlane
    if (pos === 3 && (has(h, 'T') || !(has(h, 'R') || has(h, 'C')))) r.add('T');
    if (has(h, 'R')) r.add('R'); else if (has(h, 'C')) r.add('C');
    if (!r.size) r.add(has(h, 'mg') ? 'C' : 'T');
    return r;
  }
  const avoid = (h, k) => (KB.avoid[h.k] || '').split(' ').includes(k);
  function fits(it, h, pos) {
    if (avoid(h, it.k)) return false;
    const only = KB.only[it.k]; if (only && !only.split(' ').includes(h.k)) return false;
    if (it.k === 'bm' && pos === 1 && !has(h, 'T')) return false;
    const r = role(h, pos), u = it.u, range = u.includes('M') ? h.melee : u.includes('G') ? !h.melee : true;
    return [...u].some(x => r.has(x) && (x === 'R' ? range : true)) || (u.includes('G') && !u.includes('R') && r.has('R') && !h.melee);
  }
  function heat(it, foes) {
    let s = 0; const who = [];
    for (const e of foes) {
      let v = 0;
      for (const t in it.vs) if (has(e, t)) v += it.vs[t];
      if (it.ex?.split(' ').includes(e.k)) v += 1.5;
      v = Math.min(v, 3.2); s += v; if (v >= .9) who.push([v, e]);
    }
    return {s, who: who.sort((a, b) => b[0] - a[0]).map(x => x[1])};
  }
  // Ilmu per hero (js/duel.js): item yang memang dibeli khusus lawan e, disaring sesuai hero & role pembeli
  // Musuh yang satu spell targetnya memang menentukan nasib, jadi layak dilawan Linken
  const KEYSPELL = new Set('doom_bringer batrider legion_commander beastmaster bane pudge lion shadow_shaman primal_beast necrolyte huskar razor winter_wyvern grimstroke spirit_breaker bloodseeker marci tiny night_stalker'.split(' '));
  function duel(h, pos, e) {
    const r = role(h, pos);
    return (KB.duel[e.k] || []).map(([k, u, why], n) => ({k, id: item(k), u, why, e, w: (k === 'bkb' ? .7 : k === 'linken' && !KEYSPELL.has(e.k) ? .6 : n ? Math.max(.8, 1.8 - n * .15) : 2.6) + (W[e.k]?.badItem.includes(item(k)) ? .3 : 0)})).filter(x => {
      const only = KB.only[x.k]; if (only && !only.split(' ').includes(h.k)) return false;
      if (avoid(h, x.k) || (x.k === 'bm' && pos === 1 && !has(h, 'T'))) return false;
      const any = [...x.u].some(c => c === 'M' ? r.has('R') && h.melee : c === 'G' ? r.has('R') && !h.melee : r.has(c));
      return any && !(x.k === 'pike' && h.melee);
    });
  }
  // Musuh belum lengkap: ambang ikut turun supaya tetap ada saran
  const bar = (it, n) => it.min * Math.max(.45, n / 5);
  function teamItems(draft) {
    const foes = list(draft.enemy), out = {}, load = {};
    KB.items.filter(i => i.team).map(i => ({i, ...heat(i, foes)})).filter(x => foes.length && x.s >= bar(x.i, foes.length) && x.who.length)
      .sort((a, b) => b.s / b.i.min - a.s / a.i.min).forEach(x => {
        const id = item(x.i.k);
        const c = draft.ally.map((k, n) => k && {h: H[k], pos: n + 1}).filter(o => o && fits(x.i, o.h, o.pos) && o.pos >= 3)
          .map(o => ({...o, v: (o.h.core.includes(id) ? 3 : 0) - (load[o.pos] || 0) * 1.2 + (o.pos === 3 && x.i.u.includes('T') ? 1 : 0) - (o.pos === 5 && cost(id) > 3800 ? 1.5 : 0)}))
          .sort((a, b) => b.v - a.v)[0];
        if (c && (load[c.pos] || 0) < 2) { load[c.pos] = (load[c.pos] || 0) + 1; out[id] = {pos: c.pos, h: c.h, who: x.who, why: x.i.why}; }
      });
    return out;
  }
  const UP = {dragon_lance:['hurricane_pike','hydras_breath'], maelstrom:['mjollnir','gungir'], orchid:['bloodthorn'], vanguard:['crimson_guard'],
    mekansm:['guardian_greaves'], basher:['abyssal_blade'], diffusal_blade:['disperser'], witch_blade:['devastator'], echo_sabre:['harpoon'],
    vladmir:['ristuls_devotion'], kaya:['kaya_and_sange','yasha_and_kaya'], invis_sword:['silver_edge'], force_staff:['hurricane_pike'], ghost:['ethereal_blade','crellas_crozier']};
  const boots = ['power_treads','phase_boots','arcane_boots','tranquil_boots'];

  /* ---- 6 slot inventory ----
     Jalankan urutan belinya: komponen melebur ke item jadi, dan kalau slot lebih dari 6 tentukan apa yang dilepas.
     Setiap baris mendapat: sell (yang dijual), from (yang melebur), eat (Aghanim dimakan), n (slot terpakai). */
  const USE = new Set('tango flask clarity faerie_fire enchanted_mango blood_grenade ward_observer ward_sentry smoke_of_deceit dust gem aghanims_shard moon_shard'.split(' '));
  const SMALL = 'branches quelling_blade gauntlets slippers mantle circlet infused_raindrop magic_stick bottle wraith_band bracer null_talisman magic_wand'.split(' ');
  // Item awal yang nilainya turun di late game. Dijual lebih dulu daripada sepatu.
  const EARLY = 'mask_of_madness vanguard hand_of_midas dragon_lance ancient_janggo echo_sabre armlet maelstrom vladmir witch_blade diffusal_blade orchid blade_mail spirit_vessel aether_lens rod_of_atos kaya'.split(' ');
  const parts = k => (D.items[k]?.p || []).flatMap(c => [c, ...parts(c)]);
  function slots(phases) {
    let hold = []; const drop = k => hold.splice(hold.indexOf(k), 1);
    for (const p of phases) for (const r of p[2]) {
      if (USE.has(r.id)) continue;
      for (let q = r.q || 1; q--;) {
        const from = parts(r.id).filter(c => hold.includes(c) && (drop(c), true));
        if (from.length) r.from = [...new Set([...(r.from || []), ...from])];
        hold.push(r.id);
        while (hold.length > 6) {
          const small = SMALL.find(k => hold.includes(k) && k !== r.id) || EARLY.find(k => hold.includes(k) && k !== r.id);
          if (!small && hold.includes('ultimate_scepter') && r.id !== 'ultimate_scepter') { drop('ultimate_scepter'); r.eat = true; continue; }
          const out = small || hold.find(k => boots.includes(k)) || hold[0];
          drop(out); (r.sell ||= []).push(out);
        }
      }
      r.n = hold.length;
    }
    const shoe = hold.find(k => boots.includes(k) || /boots|greaves/.test(k)), eaten = phases.some(p => p[2].some(r => r.eat));
    const sold = phases.flatMap(p => p[2]).flatMap(r => r.sell || []).find(k => boots.includes(k));
    // Sepatu di kiri atas seperti di game, slot kecil sisanya dibuang dari tampilan akhir
    return {end: [...(shoe ? [shoe] : []), ...hold.filter(k => k !== shoe && !SMALL.includes(k))], small: hold.filter(k => SMALL.includes(k)), eaten, shoe, sold};
  }

  function build(draft, pos) {
    const h = H[draft.ally[pos - 1]]; if (!h) return null;
    const foes = list(draft.enemy), n = foes.length, S = pos >= 4, team = teamItems(draft);
    const cnt = t => foes.filter(e => has(e, t)), inv = cnt('inv'), spam = foes.filter(e => has(e, 'mg') && (has(e, 'aoe') || has(e, 'dot') || has(e, 'rng')));
    const shoe = h.core.find(k => boots.includes(k)) || (S ? 'tranquil_boots' : 'power_treads');
    const core = h.core.filter(k => k !== shoe);

    // Situasional yang lolos ambang
    const pool = {}, solo = ['vessel', 'pipe', 'crim', 'greaves', 'crella'];
    const taken = x => solo.includes(x.k) && team[x.id] && team[x.id].pos !== pos;
    for (const i of KB.items) if (fits(i, h, pos)) { const x = heat(i, foes), id = item(i.k); if (x.who.length && x.s >= bar(i, n)) pool[id] = {id, i, ...x, d: []}; }
    const duels = foes.map(e => ({e, list: duel(h, pos, e)}));
    for (const x of duels.flatMap(d => d.list)) {
      const i = KB.items.find(j => j.k === x.k) || {k: x.k, min: 3.4, why: ''};
      const o = pool[x.id] ||= {id: x.id, i, ...(i.vs ? heat(i, [x.e]) : {s: 0, who: []}), d: []};
      o.d.push(x); o.s += x.w * 1.5;
    }
    const sit = Object.values(pool).filter(x => !['dust', 'gem'].includes(x.id) && !taken({k: x.i.k, id: x.id}))
      .map(x => ({...x, r: x.s / x.i.min + (core.includes(x.id) ? .5 : 0) + (x.id === 'black_king_bar' ? .4 : 0) + (team[x.id]?.pos === pos ? .5 : 0) + (x.i.k === 'mkb' ? .6 : 0) - (S && (cost(x.id) > 4000 || x.i.k === 'halb') && !core.includes(x.id) ? .8 : 0)}))
      .sort((a, b) => b.r - a.r);
    const reason = x => x.d.length ? [...x.d].sort((a, b) => b.w - a.w).slice(0, 2).map(d => `${d.e.n}: ${d.why}`).join('. ') : `${x.i.why} ${names(x.who.slice(0, 3))}`;
    const why = {}; sit.forEach(x => why[x.id] = reason(x));

    // 2 item inti pertama dipertahankan, lalu item karena draft, lalu sisa inti
    const max = S ? 5 : 6, plan = [];
    const same = KB.same.map(g => g.split(' ').map(item)), util = KB.util.split(' ').map(item);
    const cap = S ? 9 : has(h, 'T') || pos === 3 && !has(h, 'R') ? 3 : has(h, 'R') ? 1 : 2;
    const twin = k => same.some(g => g.includes(k) && plan.some(p => p !== k && g.includes(p) && !(core.includes(p) && core.includes(k))));
    const clash = k => plan.includes(k) || twin(k) || (util.includes(k) && !core.includes(k) && plan.filter(p => util.includes(p)).length >= cap) || (UP[k] || []).some(u => plan.includes(u)) ||
      (['sange_and_yasha','kaya_and_sange','yasha_and_kaya'].includes(k) && plan.some(p => /_and_/.test(p)));
    const put = k => { if (!clash(k) && plan.length < max) plan.push(k); };
    core.slice(0, 2).forEach(put);
    sit.slice(0, S ? 2 : 3).forEach(x => put(x.id));
    core.slice(2).forEach(put); sit.slice(3).forEach(x => put(x.id));
    if (plan.length < 4) (S ? ['glimmer_cape','force_staff','aghanims_shard','cyclone'] : ['black_king_bar','ultimate_scepter','satanic','shivas_guard']).forEach(put);
    // Urutan beli: item inti pertama dulu, sisanya: penting karena draft lebih awal, mahal belakangan
    const late = new Set(KB.items.filter(i => i.late).map(i => item(i.k)));
    const rank = k => { const c = core.indexOf(k), x = sit.find(s => s.id === k);
      return (c === 0 ? -9 : c === 1 ? -.5 : c > 0 ? c * 1.1 : 2.2) + cost(k) / 2600 - (x ? Math.min(x.r, 2.2) * .7 : 0) + (late.has(k) ? 1.8 : 0) - (k === 'black_king_bar' && x ? .8 : 0); };
    plan.sort((a, b) => rank(a) - rank(b));
    // Komponen tidak boleh dibeli setelah upgrade-nya
    for (const k in UP) { const a = plan.indexOf(k), b = plan.findIndex(p => UP[k].includes(p)); if (a > -1 && b > -1 && a > b) plan.splice(a, 1); }

    const row = k => ({id: k, why: why[k] || '', draft: !!why[k]});
    const T = (id, w, q) => ({id, why: w || '', q, draft: !!w});
    const stat = {agi:['slippers','wraith_band'], str:['gauntlets','bracer'], int:['mantle','null_talisman'], all:['circlet','bracer']}[h.a];
    const stick = spam.length >= 2 ? `spell beruntun ${names(spam.slice(0, 3))} cepat mengisi charge` : '';
    let start;
    if (S) start = [T('tango'), T('blood_grenade'), T('ward_observer'), inv.length ? T('ward_sentry', 'buka invis ' + names(inv), 2) : T('ward_sentry'), T('branches', '', 2), stick ? T('magic_stick', stick) : T('circlet')];
    else start = [T('tango'), ...(h.melee ? [T('quelling_blade')] : [T('faerie_fire')]), T('branches', '', stick ? 1 : 2), T(stat[0]), stick ? T('magic_stick', stick) : T(stat[0] === 'circlet' ? 'gauntlets' : 'circlet')];
    const lane = [T('boots'), T('magic_wand', stick)];
    if (pos === 2) lane.unshift(T('bottle'));
    if (!S) lane.push(T(stat[1], '', pos === 1 ? 2 : 1));
    const nuke = foes.filter(e => has(e, 'mg') && has(e, 'burst'));
    if (nuke.length) lane.push(T('infused_raindrop', 'redam nuke magic ' + names(nuke.slice(0, 3))));
    lane.push(T(shoe));
    if (S) { lane.push(T('smoke_of_deceit')); if (inv.length) lane.push(T('dust', 'siap buka invis ' + names(inv))); }
    const gem = inv.length && S && pos === 4 && inv.some(e => ['riki','bounty_hunter','weaver','clinkz','nyx_assassin','mirana'].includes(e.k));
    const mid = plan.slice(0, 2).map(row), main = plan.slice(2, 4).map(row), end = plan.slice(4).map(row);
    if (gem) main.push(T('gem', 'kalau unggul, matikan permainan invis ' + names(inv)));
    const seen = new Set([...plan, ...plan.flatMap(k => Object.keys(UP).filter(u => UP[u].includes(k)))]);
    const alt = sit.filter(x => !seen.has(x.id)).slice(0, 5).map(x => { const g = same.find(g => g.includes(x.id) && plan.some(p => g.includes(p)));
      return {...row(x.id), swap: g && plan.find(p => g.includes(p))}; });
    const tips = [];
    const pierce = cnt('bkb');
    if (plan.includes('black_king_bar') && pierce.length) tips.push(`BKB tidak menahan disable utama ${names(pierce)}. Jaga posisi, jangan andalkan BKB saja.`);
    if (cnt('late').length >= 2) tips.push(`${names(cnt('late'))} kuat di late game. Paksa objektif sebelum mereka jadi.`);
    const hard = foes.filter(e => beats(e, h) >= 1.1).sort((a, b) => beats(b, h) - beats(a, h)).slice(0, 3);
    for (const e of hard) tips.push(`Hati-hati ${e.n}${because(e, h) ? ': ' + because(e, h) : ' unggul lawan hero-mu'}.`);
    const prey = foes.filter(e => beats(h, e) >= 2).slice(0, 2);
    for (const e of prey) tips.push(`Incar ${e.n}${because(h, e) ? ': ' + because(h, e) : ', kamu unggul lawan dia'}.`);
    if (cnt('mb').length && has(h, 'mana')) tips.push(`Mana kamu diincar ${names(cnt('mb'))}. Pakai spell sebelum terkuras.`);
    const phases = [['Starting item', 'Modal awal 600', start], ['Fase lane', 'Menit 0–10', lane], ['Item pertama', 'Menit 10–20', mid], ['Kunci teamfight', 'Menit 20–35', main], ['Late game', 'Menit 35+', end]].filter(p => p[2].length);
    const bag = slots(phases);
    // Per musuh: apa yang bisa dibeli hero ini khusus untuk dia
    const vs = duels.map(({e, list}) => ({e, list: list.filter(x => !taken(x)).sort((a, b) => plan.includes(b.id) - plan.includes(a.id) || b.w - a.w).slice(0, 3).map(x => ({id: x.id, why: x.why, inPlan: plan.includes(x.id)}))})).filter(x => x.list.length);
    return {h, pos, tips, alt, vs, bag, phases};
  }

  // Siapa membeli item tim, dibaca dari build yang benar-benar disarankan supaya tidak pernah bertentangan
  function share(draft) {
    const b = [1, 2, 3, 4, 5].map(p => build(draft, p)).filter(Boolean), out = [];
    for (const i of KB.items.filter(i => i.team)) {
      const id = item(i.k), who = b.map(x => ({h: x.h, r: x.phases.slice(2).flatMap(p => p[2]).find(r => r.id === id && r.draft)})).filter(x => x.r);
      if (who.length) out.push({id, h: who.map(x => x.h), why: who[0].r.why});
    }
    return out;
  }

  /* ---- Musuh ---- */
  function threat(e) {
    const it = KB.items.map(i => ({id: item(i.k), i, v: heat(i, [e]).s + (i.ex?.split(' ').includes(e.k) ? 2 : 0)}))
      .filter(x => x.v >= 1.6 && x.i.min > 0).sort((a, b) => b.v / b.i.min - a.v / a.i.min).slice(0, 5);
    const own = (KB.duel[e.k] || []).map(([k, u, why]) => ({id: item(k), why, u}));
    if (own.length) return {h: e, items: own.slice(0, 8), weak: foesOf(e), strong: preyOf(e), pal: list(e.pal)};
    if (has(e, 'inv')) it.unshift({id: 'dust', i: {why: 'buka invis dari', u: 'S'}});
    return {h: e, items: it.slice(0, 5).map(x => ({id: x.id, why: `${x.i.why} ${e.n}`, u: x.i.u})), weak: foesOf(e),
      strong: preyOf(e), pal: list(e.pal)};
  }
  return {H, picks, build, share, teamItems, threat, cost, has, item, fits, duel, beats, because, same: KB.same};
})();
