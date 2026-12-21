/* ---------- field monsters ---------- */
// #region MON: see ../../data/0150-mon.js
/* MON: see ../../data/0150-mon.js */
for (const k in MON) {
  const m = MON[k];
  m.h = m.map.length;
  m.w = Math.max(...m.map.map(r => r.length));
}
const SK_EL = { flame: 'fire', frost: 'ice', thunder: 'thunder', undine: 'water' };
function elemMult(elem, d = S.dragon) {
  if (!elem || !d) return 1;
  if (d.kind === 'wyrm' && d.variant === 'sky') {
    if (elem === 'thunder') return -1;
    if (elem === 'earth') return 2;
    if (elem === 'ice') return 1.5;
    if (elem === 'water') return 0.5;
    return 1;
  }
  if (d.kind === 'wyrm' && d.variant === 'earth') {
    if (elem === 'earth') return -1;
    if (elem === 'water') return 2;
    if (elem === 'ice') return 1.5;
    if (elem === 'thunder') return 0.5;
    return 1;
  }
  if (d.kind === 'wyrm' && d.variant === 'frost') {
    if (elem === 'ice') return -1;
    if (elem === 'fire') return 2;
    if (elem === 'water') return 0.5;
    return 1;
  }
  if (d.kind === 'wyrm') {
    if (elem === 'fire') return -1;
    const p2 = d.phase === 2;
    if (elem === 'ice') return p2 ? 0.5 : 2;
    if (elem === 'water') return p2 ? 2 : 1.5;
    return 1;
  }
  const m = MON[d.kind];
  if (m.absorb === elem) return -1;
  if (m.weak.includes(elem)) return 2;
  return 1;
}
function drawMon(c, def, cx, by, white, sc) {
  const s = sc || def.scale,
    ox = Math.round(cx - (def.w * s) / 2),
    oy = Math.round(by - def.h * s);
  for (let j = 0; j < def.h; j++) {
    const row = def.map[j];
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '.') continue;
      const col = white ? '#ffffff' : def.pal[ch];
      if (!col) continue;
      c.fillStyle = col;
      c.fillRect(ox + (def.w - 1 - i) * s, oy + j * s, s, s);
    }
  }
}
const liveFoes = () => (S.foes || []).filter(f => !f.dead);
function setTarget(f) {
  if (!f) return;
  S.dragon = f;
  DX = f.ax;
  DY = f.ay;
}
const bestMult = e => Math.max(...liveFoes().map(f => elemMult(e, f)));
function hitAll(base, elem) {
  const keep = S.dragon;
  for (const f of liveFoes()) {
    setTarget(f);
    hitDragon(base * rnd(0.94, 1.06), elem);
  }
  if (keep && !keep.dead) setTarget(keep);
  else if (liveFoes()[0]) setTarget(liveFoes()[0]);
}
function layoutFoes() {
  const n = S.foes.length;
  if (S.foes[0].kind === 'wyrm') {
    const f = S.foes[0];
    f.ax = 86;
    f.ay = 86;
    f.bx = 68;
    f.by = 131;
    return;
  }
  const SL = {
    1: [[72, 130]],
    2: [
      [50, 104],
      [106, 136],
    ],
    3: [
      [44, 96],
      [104, 118],
      [44, 138],
    ],
    4: [
      [42, 92],
      [104, 98],
      [42, 138],
      [104, 140],
    ],
    5: [
      [36, 74],
      [98, 82],
      [36, 102],
      [98, 110],
      [36, 130],
    ],
    6: [
      [36, 72],
      [98, 80],
      [36, 100],
      [98, 108],
      [36, 128],
      [98, 134],
    ],
  }[Math.min(6, n)];
  S.foes.forEach((f, i) => {
    const m = MON[f.kind];
    f.s = m.big || n === 1 ? m.scale : n >= 5 ? 2 : 3;
    f.bx = SL[i][0];
    f.by = SL[i][1];
    f.ax = f.bx;
    f.ay = Math.round(f.by - (m.h * f.s) / 2);
  });
}
/* a dragon enemy: the fields every dragon shares, with its own name, look, HP and so on on top */
function dragonEnemy(o) {
  return Object.assign(
    {
      kind: 'wyrm',
      phase: 1,
      atb: rnd(0, 20),
      queued: false,
      dx: 0,
      flash: 0,
      jaw: 0,
      charging: false,
      lastInferno: 0,
      turns: 0,
      steals: 3,
      alpha: 1,
      dead: false,
      gone: false,
      mouth: { x: 150, y: 62 },
    },
    o,
    { max: o.hp }
  );
}
const DRAGON_FOES = {
  skywyrm: { variant: 'sky', name: 'Zephyrion', label: 'Zephyrion', look: 5, hp: 90000 },
  earthwyrm: { variant: 'earth', name: 'Gravemaw', label: 'Gravemaw', look: 4, hp: 40000 },
  frostwyrm: { variant: 'frost', name: 'Frostfang', label: 'Frostfang', look: 3, hp: 32000 },
  /* the Ember Dragon: the first fight, so its breath is ready at once and the thief gets one more try */
  wyrm: { name: 'Ember Dragon', look: 1, hp: 16000, lastInferno: -99, steals: 4 },
};
function makeEnemy(kind, n = 1) {
  if (DRAGON_FOES[kind]) return dragonEnemy(DRAGON_FOES[kind]);
  const m = MON[kind],
    hp = Math.round(m.hp * (m.big ? 1 : n >= 3 ? 0.7 : n === 2 ? 0.85 : 1));
  return {
    kind,
    name: m.name,
    label: m.name,
    phase: 1,
    look: 1,
    hp,
    max: hp,
    atb: rnd(0, 30),
    queued: false,
    dx: 0,
    flash: 0,
    jaw: 0,
    charging: false,
    lastInferno: -99,
    turns: 0,
    steals: m.steals,
    alpha: 1,
    dead: false,
    gone: false,
    mouth: { x: 0, y: 0 },
  };
}
async function monsterAct() {
  const d = S.dragon;
  d.queued = false;
  d.atb = 0;
  if (d.dead || !alive().length) return;
  d.turns++;
  const def = MON[d.kind];
  let r = Math.random() * def.atk.reduce((s, a) => s + a.w, 0),
    a = def.atk[0];
  for (const x of def.atk) {
    r -= x.w;
    if (r <= 0) {
      a = x;
      break;
    }
  }
  if (a.st) return statusAtk(a);
  if (!a.all) return single(a.name, a.lo, a.hi, a.col || '#ffffff', a.type || 'phys');
  banner(a.name);
  await tween(200, p => (d.dx = 10 * Math.sin(p * Math.PI)));
  shake();
  for (const h of alive()) {
    for (let k = 0; k < 8; k++)
      part(h.x + rnd(-6, 6), h.y - rnd(0, 14), {
        vx: rnd(-30, 30),
        vy: rnd(-40, 10),
        life: 0.45,
        c: a.col || '#ffffff',
      });
    hurt(h, rnd(a.lo, a.hi), a.type || 'phys');
  }
  await sleep(500);
}
async function monDeath(d) {
  d.fading = true;
  say(`The ${d.label} is defeated!`);
  for (let i = 0; i < 10; i++) {
    d.alpha = i % 2 ? 0.3 : 1;
    for (let k = 0; k < 3; k++)
      part(d.ax + rnd(-20, 20), d.ay + rnd(-16, 16), {
        vx: rnd(-10, 10),
        vy: rnd(-30, -8),
        life: rnd(0.4, 0.8),
        c: pick(['#b48cff', '#ee7ad6', '#ffffff']),
      });
    await sleep(60);
  }
  await tween(400, p => (d.alpha = 1 - p));
  d.gone = true;
}
function rollDrops(f) {
  const got = [],
    m = MON[f.kind];
  for (const dr of m.drop)
    if (Math.random() < dr.ch) {
      S.items[dr.id] = (S.items[dr.id] || 0) + 1;
      got.push(ITEMS[dr.id].name);
    }
  return got;
}
// #endregion
