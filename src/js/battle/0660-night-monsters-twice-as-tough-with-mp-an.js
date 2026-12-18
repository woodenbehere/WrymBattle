/* ---------- v3.47: night monsters (twice as tough, with MP and spells), new classes and the big cats ---------- */
const FSPELL = {
  fire: { name: 'Flame', mp: 5, elem: 'fire', pow: 1.1, col: '#ff7a2a', pal: ['#ff7a2a', '#ffd34a', '#fff3c4'] },
  blizzard: { name: 'Frost', mp: 5, elem: 'ice', pow: 1.1, col: '#86e0ff', pal: ['#86e0ff', '#e8f8ff', '#5ab8f2'] },
  thunder: {
    name: 'Thunder',
    mp: 5,
    elem: 'thunder',
    pow: 1.1,
    col: '#ffe14a',
    pal: ['#ffe14a', '#fff6c0', '#ffffff'],
  },
  aqua: { name: 'Torrent', mp: 5, elem: 'water', pow: 1.1, col: '#5ab8f2', pal: ['#5ab8f2', '#a8e0ff', '#2a7ac8'] },
  drain: { name: 'Drain', mp: 8, pow: 0.9, col: '#b48cff', pal: ['#b48cff', '#e0c8ff', '#7a4ac8'], drain: true },
  poison: { name: 'Poison', mp: 4, pow: 0.35, col: '#a8f05a', pal: ['#a8f05a', '#5aa04a'], st: 'poison', ch: 0.75 },
  confuse: { name: 'Confuse', mp: 6, pow: 0, col: '#e88ad0', pal: ['#e88ad0', '#ffc8f0'], st: 'confuse', ch: 0.45 },
  cure: { name: 'Mend', mp: 6, heal: 0.25, col: '#9df29a', pal: ['#9df29a', '#e8ffe0', '#ffffff'] },
};
// #region the new classes, stated at day strength; only their night forms (twice as…
/* the new classes, stated at day strength; only their night forms (twice as tough) ever appear */
// #endregion
// #region NC_MAPS: see ../data/0659-nc-maps.js
/* NC_MAPS: see ../data/0659-nc-maps.js */
// #endregion
// #region NC: see ../data/0658-nc.js
/* NC: see ../data/0658-nc.js */
// #endregion
// #region night forms of the regular monsters: their spells
/* night forms of the regular monsters: their spells */
const NIGHT_SPELLS = {
  thornhare: ['aqua', 'cure'],
  goblin: ['fire', 'poison'],
  slime: ['aqua', 'poison'],
  wolf: ['blizzard', 'drain'],
  mandrake: ['poison', 'cure', 'confuse'],
  bat: ['drain', 'confuse'],
  ray: ['thunder', 'aqua'],
  scorpion: ['poison', 'fire'],
  imp: ['thunder', 'fire'],
  ogre: ['fire', 'cure'],
  salamander: ['fire', 'drain'],
  nwisp: ['fire', 'confuse'],
  toad: ['aqua', 'poison'],
  thunderbird: ['thunder', 'cure'],
  basilisk: ['blizzard', 'poison'],
  krakenling: ['aqua', 'drain'],
  abysswalker: ['blizzard', 'drain', 'confuse'],
  wyvern: ['thunder', 'poison'],
  ironclad: ['fire', 'cure'],
  nightmare: ['fire', 'drain', 'confuse'],
};
const NIGHT_NAMES = {
  thornhare: 'Moon Hare',
  goblin: 'Night Goblin',
  slime: 'Gloom Slime',
  wolf: 'Moonfang Wolf',
  mandrake: 'Nightshade Mandrake',
  bat: 'Vampire Bat',
  ray: 'Night Ray',
  scorpion: 'Shadow Scorpion',
  imp: 'Gloom Imp',
  ogre: 'Night Ogre',
  salamander: 'Shade Salamander',
  nwisp: 'Ghost Wisp',
  toad: 'Gloom Toad',
  thunderbird: 'Night Thunderbird',
  basilisk: 'Night Basilisk',
  krakenling: 'Gloom Krakenling',
  abysswalker: 'Abyss Stalker',
  wyvern: 'Night Wyvern',
  ironclad: 'Shadow Ironclad',
  nightmare: 'Elder Nightmare',
};
const ISLE_BIG = 5; /* the far isles' monsters are about five times the main isle's */
function nightForm(base, name, spells, mp, tint) {
  return {
    ...base,
    name,
    night: true,
    hp: Math.round(base.hp * 2),
    exp: Math.round(base.exp * 2.5),
    gil: Math.round(base.gil * 2.5),
    mp,
    spells,
    atk: base.atk.map(a => ({ ...a, lo: Math.round(a.lo * 2), hi: Math.round(a.hi * 2) })),
    drop: (base.drop || []).concat([{ id: 'ether', ch: 0.2 }]),
    pal: tint
      ? Object.fromEntries(Object.entries(base.pal).map(([k, v]) => [k, tintHex(v, '#2a2a6a', 0.3)]))
      : base.pal,
  };
}
for (const k in NIGHT_SPELLS) {
  const m = MON[k];
  if (!m) continue;
  MON['n_' + k] = nightForm(m, NIGHT_NAMES[k], NIGHT_SPELLS[k], Math.round(30 + Math.min(60, m.hp / 400)), true);
}
const ISLE_PFX = { sw: ['Tide', MON.basilisk && MON.basilisk.bg], ne: ['Storm', MON.wyvern && MON.wyvern.bg] };
for (const k in NC) {
  const d = NC[k],
    map = NC_MAPS[k];
  const base = {
    steals: 2,
    steal: ['ether', 'hipotion'],
    drop: [
      { id: 'hipotion', ch: 0.25 },
      { id: 'ether', ch: 0.2 },
    ],
    scale: 4,
    ...d,
    map,
  };
  base.h = map.length;
  base.w = Math.max(...map.map(r => r.length));
  MON['n_' + k] = nightForm(base, d.name, d.spells, d.mp, false);
  for (const [i, [pf, bg]] of Object.entries(ISLE_PFX)) {
    const big = {
      ...base,
      hp: base.hp * ISLE_BIG,
      exp: base.exp * 12,
      gil: base.gil * 10,
      bg: bg || base.bg,
      atk: base.atk.map(a => ({ ...a, lo: (a.lo * 2.2) | 0, hi: (a.hi * 2.2) | 0 })),
    };
    MON[`n_${i}_${k}`] = nightForm(big, `${pf} ${d.name.split(' ').pop()}`, d.spells, d.mp * 2, false);
  }
}
// #endregion
// #region which new night creatures roam where
/* which new night creatures roam where */
const NIGHT_NEW = {
  [T_GRASS]: [['lion'], ['moth', 'moth'], ['wraith'], ['tiger'], ['lion', 'moth']],
  [T_FOREST]: [['panther'], ['panther', 'wraith'], ['tiger'], ['moth', 'panther'], ['wraith', 'wraith']],
  [T_DESERT]: [['lion'], ['gargoyle'], ['lion', 'lion'], ['jaguar']],
  [T_SAND]: [['lion'], ['moth', 'moth'], ['lynx']],
  [T_HILLS]: [['lynx'], ['lynx', 'lynx'], ['saber'], ['gargoyle', 'gargoyle'], ['gargoyle', 'lynx']],
  [T_ASH]: [['jaguar'], ['jaguar', 'jaguar'], ['gargoyle', 'jaguar']],
};
const NIGHT_ISLE = {
  sw: [['panther'], ['jaguar'], ['moth', 'panther'], ['wraith'], ['jaguar', 'wraith']],
  ne: [['tiger'], ['saber'], ['lion'], ['gargoyle', 'tiger'], ['saber', 'gargoyle']],
};
const nightKind = k => (MON['n_' + k] ? 'n_' + k : k);
hook(
  'encPool',
  'v3.47: which new night creatures roam where',
  epN =>
    function (t) {
      const base = epN(t);
      if (!base || !isNight() || !S.world) return base;
      const x = S.world.x,
        y = S.world.y,
        isle = isleOf(x, y);
      if (!isle && isBloodMoon() && !inValley(x, y)) return base;
      const extra = isle
        ? NIGHT_ISLE[isle].map(f => f.map(k => `n_${isle}_${k}`))
        : (NIGHT_NEW[t] || []).map(f => f.map(k => 'n_' + k));
      return base.map(f => f.map(nightKind)).concat(extra);
    }
);
// #endregion
// #region enemy MP
/* enemy MP */
hook(
  'makeEnemy',
  'v3.47: enemy MP',
  meN =>
    function (kind, n) {
      const e = meN(kind, n);
      const m = MON[kind];
      if (e && m && m.mp && e.kind !== 'wyrm') {
        e.mp = e.maxmp = m.mp;
      }
      return e;
    }
);
function foeSpellPower(m) {
  const s = m.atk.filter(a => !a.all && a.hi > 0);
  const a = s.length ? s : m.atk;
  return Math.max(...a.map(x => (x.lo + x.hi) / 2));
}
function pickFoeSpell(d, m) {
  if (!m.spells || !(d.mp > 0)) return null;
  const can = m.spells.filter(k => FSPELL[k].mp <= d.mp);
  if (!can.length) return null;
  if (can.includes('cure')) {
    const hurtF = liveFoes()
      .filter(f => f.kind !== 'wyrm' && f.hp < f.max * 0.45)
      .sort((a, b) => a.hp / a.max - b.hp / b.max);
    if (hurtF.length && Math.random() < 0.7) return { k: 'cure', f: hurtF[0] };
  }
  if (Math.random() < 0.5) return null;
  const off = can.filter(k => k !== 'cure' && !(FSPELL[k].st && alive().every(h => h[FSPELL[k].st])));
  return off.length ? { k: pick(off) } : null;
}
async function castGlow(d, col) {
  await addFx(360, (c, p) => {
    c.save();
    c.globalAlpha = 1 - p * 0.7;
    c.strokeStyle = col;
    c.lineWidth = 1;
    for (let r = 0; r < 2; r++) {
      c.beginPath();
      c.arc(d.ax, d.ay, 4 + p * 14 + r * 5, 0, 7);
      c.stroke();
    }
    c.restore();
    if (Math.random() < 0.6)
      part(d.ax + rnd(-10, 10), d.ay + rnd(-10, 10), { vx: rnd(-10, 10), vy: rnd(-30, -10), life: 0.4, c: col });
  });
}
async function boltTo(x0, y0, x1, y1, sp, ms = 300) {
  await addFx(ms, (c, p) => {
    const x = x0 + (x1 - x0) * p,
      y = y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * 10;
    for (let k = 0; k < 3; k++) {
      const q = Math.max(0, p - k * 0.06),
        xx = x0 + (x1 - x0) * q,
        yy = y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * 10;
      c.fillStyle = sp.pal[k % sp.pal.length];
      c.fillRect(Math.round(xx) - 1, Math.round(yy) - 1, k ? 2 : 3, k ? 2 : 3);
    }
  });
}
function burstAt(x, y, sp, n = 14) {
  for (let k = 0; k < n; k++)
    part(x + rnd(-5, 5), y + rnd(-8, 4), {
      vx: rnd(-50, 50),
      vy: rnd(-60, 20),
      life: rnd(0.35, 0.6),
      c: pick(sp.pal),
      s: pick([1, 2]),
    });
}
async function foeCast(d, choice) {
  const sp = FSPELL[choice.k],
    m = MON[d.kind];
  d.mp = Math.max(0, d.mp - sp.mp);
  banner(sp.name);
  await castGlow(d, sp.col);
  if (choice.k === 'cure') {
    const f = choice.f && !choice.f.dead ? choice.f : d;
    const v = Math.round(f.max * sp.heal * rnd(0.9, 1.1)),
      got = Math.min(v, f.max - f.hp);
    await addFx(450, (c, p) => {
      if (Math.random() < 0.8)
        part(f.ax + rnd(-12, 12), f.ay + rnd(-6, 14), { vx: 0, vy: -40, life: 0.5, c: pick(sp.pal) });
    });
    f.hp += got;
    if (got) pop(f.ax, f.ay, got, 'heal');
    await sleep(250);
    return;
  }
  if (sp.st)
    return statusAtk({
      name: sp.name,
      lo: Math.round(foeSpellPower(m) * sp.pow * 0.9),
      hi: Math.round(foeSpellPower(m) * sp.pow * 1.1),
      type: 'mag',
      col: sp.col,
      st: sp.st,
      ch: sp.ch,
    });
  const t = pickTarget();
  if (!t) return;
  await boltTo(d.ax, d.ay, t.x, t.y - 8, sp);
  burstAt(t.x, t.y - 8, sp);
  const before = t.hp;
  hurt(t, Math.round(foeSpellPower(m) * sp.pow * rnd(0.9, 1.1)), 'mag', sp.elem);
  if (sp.drain) {
    const got = Math.max(0, before - t.hp);
    if (got && !d.dead) {
      await boltTo(t.x, t.y - 8, d.ax, d.ay, sp, 260);
      const v = Math.min(Math.round(got * 0.5), d.max - d.hp);
      d.hp += v;
      if (v) pop(d.ax, d.ay, v, 'heal');
    }
  }
  await sleep(380);
}
{
  const maN = monsterAct;
  monsterAct = async function () {
    const d = S.dragon,
      m = d && MON[d.kind];
    if (m && m.spells && d.mp > 0 && !d.dead && alive().length) {
      const ch = pickFoeSpell(d, m);
      if (ch) {
        d.queued = false;
        d.atb = 0;
        d.turns++;
        if (!S.flags.foeMagic) {
          S.flags.foeMagic = 1;
          say('Night creatures know magic, and spend MP to cast it. Mana Siphon can drain it.');
        }
        return foeCast(d, ch);
      }
    }
    return maN();
  };
}
// #endregion
// #region v3.53: Morrow's robe and hood glitter with tiny light-blue sparks
/* v3.53: Morrow's robe and hood glitter with tiny light-blue sparks */
{
  const ds = drawSprite;
  const SPK = {};
  drawSprite = function (c, spr, x, y, o) {
    ds(c, spr, x, y, o);
    o = o || {};
    if (!spr || !spr.sparkle || o.ko || o.lie || o.stone || o.white) return;
    const key = spr.map.join('');
    let pts = SPK[key];
    if (!pts) {
      pts = [];
      spr.map.forEach((r, j) => {
        for (let i = 0; i < r.length; i++) if ('hHbB'.includes(r[i])) pts.push([i, j]);
      });
      SPK[key] = pts;
    }
    const w = 12,
      ox = Math.round(x - w / 2),
      oy = Math.round(y - spr.map.length),
      now = performance.now() / 1000;
    for (let k = 0; k < 3; k++) {
      const slot = Math.floor(now * 2.2 + k * 0.37),
        h = Math.sin((slot * 7.13 + k * 31.7 + ox * 0.01) * 12.9898) * 43758.5453,
        r = h - Math.floor(h);
      const ph = (now * 2.2 + k * 0.37) % 1,
        a = Math.sin(ph * Math.PI);
      if (a < 0.15) continue;
      const [i, j] = pts[Math.floor(r * pts.length)];
      c.globalAlpha = a;
      c.fillStyle = a > 0.7 ? '#e8faff' : '#8ad8ff';
      c.fillRect(o.flip ? ox + w - 1 - i : ox + i, oy + j, 1, 1);
      c.globalAlpha = 1;
    }
    if (spr.hatSpark) {
      let hp = SPK[key + '#hat'];
      if (!hp) {
        hp = [];
        spr.map.forEach((r, j) => {
          for (let i = 0; i < r.length; i++) if ('tT'.includes(r[i])) hp.push([i, j]);
        });
        SPK[key + '#hat'] = hp;
      }
      for (let k = 0; k < 3; k++) {
        const sp = 1.7 + k * 0.45,
          slot = Math.floor(now * sp + k * 0.61),
          h = Math.sin((slot * 3.71 + k * 17.3 + ox * 0.013) * 78.233) * 43758.5453,
          r = h - Math.floor(h),
          ph = (now * sp + k * 0.61) % 1,
          a = Math.sin(ph * Math.PI);
        if (a < 0.2) continue;
        const [i, j] = hp[Math.floor(r * hp.length)];
        c.globalAlpha = a;
        c.fillStyle = a > 0.75 ? '#d8ffd0' : '#4ae86a';
        c.fillRect(o.flip ? ox + w - 1 - i : ox + i, oy + j, 1, 1);
        c.globalAlpha = 1;
      }
    }
  };
}
// #endregion
