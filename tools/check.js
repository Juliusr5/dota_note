// Cek pengetahuan & engine: node tools/check.js
const fs = require('fs'), path = require('path'), assert = require('assert');
global.window = global;
for (const f of ['data', 'knowledge', 'duel', 'natural', 'wiki', 'stats', 'engine']) (0, eval)(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8'));
const {H, picks, build, teamItems, item} = Engine, tags = new Set(Object.keys(KB.label).concat('slow sq buff mana tgt chan dot shred rng disp dis arm'.split(' ')));
const bad = [];
for (const k in DATA.heroes) if (!H[k]) bad.push('hero tanpa pengetahuan: ' + k);
for (const h of Object.values(H)) {
  if (!DATA.heroes[h.k]) bad.push('hero tak dikenal ' + h.k);
  h.tag.forEach(t => tags.has(t) || bad.push(`${h.k}: tag ${t}`));
  h.core.forEach(i => DATA.items[i] || bad.push(`${h.k}: item ${i}`));
  [...h.weak, ...h.pal].forEach(x => H[x] || bad.push(`${h.k}: hero ${x}`));
  h.weak.forEach(x => H[x]?.weak.includes(h.k) && h.k < x && bad.push(`saling counter: ${h.k} <> ${x}`));
}
KB.items.forEach(i => { DATA.items[item(i.k)] || bad.push('item ' + i.k); i.ex?.split(' ').forEach(x => H[x] || bad.push('ex ' + x)); });
for (const k in KB.avoid) { H[k] || bad.push('avoid ' + k); KB.avoid[k].split(' ').forEach(i => DATA.items[item(i)] || bad.push('avoid item ' + i)); }
Object.values(KB.only).forEach(s => s.split(' ').forEach(x => H[x] || bad.push('only ' + x)));
for (const v in KB.nat) for (const c in KB.nat[v]) { if (!H[v] || !H[c]) bad.push(`natural ${v}<${c}`); if (KB.nat[c]?.[v]) bad.push(`natural bolak-balik ${v} ${c}`); }
for (const [c, v] of [['legion_commander', 'bristleback'], ['bristleback', 'riki'], ['earthshaker', 'phantom_lancer'], ['ancient_apparition', 'huskar'], ['antimage', 'medusa']])
  if (Engine.beats(H[c], H[v]) < 2 || !Engine.because(H[c], H[v])) bad.push(`${c} harus kuat lawan ${v}`);
for (const k of Object.keys(H)) if (!KB.duel[k]) bad.push('duel kosong: ' + k);
for (const [k, r] of Object.entries(KB.duel)) { if (!H[k]) bad.push('duel hero ' + k); r.forEach(([i, u, t]) => { if (!DATA.items[item(i)] || !/^[RCTSMG]+$/.test(u) || !t) bad.push(`duel ${k}: ${i}:${u}:${t}`); }); }
console.log(bad.join('\n') || 'pengetahuan bersih');
// Draft acak: build harus selalu utuh, tanpa item ganda, modal awal <= 600
const ks = Object.keys(H); let over = 0;
for (let n = 0; n < 600; n++) {
  const s = ks.slice().sort(() => Math.random() - .5), d = {ally: s.slice(0, 5), enemy: s.slice(5, 5 + n % 6), ban: []};
  for (let p = 1; p <= 5; p++) {
    const b = build(d, p), all = b.phases.slice(2).flatMap(x => x[2].map(i => i.id));
    assert.equal(new Set(all).size, all.length, all.join());
    assert(all.length >= 4, b.h.k + ' ' + all);
    for (const g of KB.same.map(g => g.split(' ').map(item))) { const x = all.filter(i => g.includes(i)); if (x.length > 1 && !x.every(i => b.h.core.includes(i))) assert.fail(`${b.h.k} pos ${p} dobel fungsi: ${x}`); }
    if (b.h.k === 'antimage') assert(!all.includes('lotus_orb'), 'AM tidak butuh Lotus');
    assert(b.bag.end.length + b.bag.small.length <= 6, 'slot > 6 ' + b.h.k);
    for (const r of b.phases.flatMap(x => x[2])) if (r.sell?.some(k => all.includes(k) && b.bag.end.includes(k))) assert.fail('dijual tapi masih ada ' + b.h.k);
    const c = b.phases[0][2].reduce((t, i) => t + DATA.items[i.id].c * (i.q || 1), 0);
    if (c > 600) { over++; if (over < 4) console.log('modal', c, b.h.k, p, b.phases[0][2].map(i => i.id)); }
  }
}
console.log('modal lewat 600:', over);
const show = (ally, enemy) => { const d = {ally: ally.split(' '), enemy: enemy.split(' '), ban: []};
  for (let p = 1; p <= 5; p++) { const b = build(d, p); console.log(`\n${p} ${b.h.n}: ` + b.phases.slice(2).map(x => x[2].map(i => i.id + (i.draft ? '*' : '')).join(' ')).join(' | ') + '  ALT ' + b.alt.map(i => i.id).join(' ')); }
  console.log('tim', Object.entries(teamItems(d)).map(([k, v]) => k + '>' + v.h.k).join(', '));
  for (let p = 1; p <= 5; p++) console.log(p, picks({...d, ally: d.ally.map((k, i) => i === p - 1 ? null : k)}, p).slice(0, 6).map(x => `${x.h.k} ${x.s.toFixed(1)}`).join(', ')); };
// Contoh dasar yang wajib benar: [hero, posisi, musuh, item]
for (const [h, p, e, i] of [['bristleback', 3, 'shadow_shaman', 'lotus'], ['juggernaut', 1, 'doom_bringer', 'linken'], ['crystal_maiden', 5, 'windrunner', 'eul'], ['lion', 4, 'slark', 'force'], ['luna', 1, 'phantom_assassin', 'mkb'], ['sven', 1, 'bristleback', 'silver'], ['axe', 3, 'huskar', 'halb']]) {
  const d = {ally: [null, null, null, null, null], enemy: [e], ban: []}; d.ally[p - 1] = h; const b = build(d, p);
  assert(b.vs[0].list.some(x => x.id === item(i)), `${h} vs ${e} harus menyarankan ${i}`);
  console.log(h, 'vs', e, '->', b.vs[0].list.map(x => x.id + (x.inPlan ? '*' : '')).join(' '));
}
if (process.argv[2]) { show('juggernaut lina axe earth_spirit crystal_maiden', 'phantom_assassin storm_spirit bristleback riki dazzle'); show('drow_ranger zuus mars tusk lich', 'phantom_lancer huskar doom_bringer lion witch_doctor'); show('luna lina bristleback rubick lich', 'slark windrunner doom_bringer shadow_shaman witch_doctor'); show('spectre puck centaur rubick oracle', 'medusa invoker enigma pudge winter_wyvern'); }
process.exit(bad.some(b => !b.startsWith('saling')) ? 1 : 0);
