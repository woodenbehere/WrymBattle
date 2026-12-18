/* ---------- v3.21: Gloamhollow, the sorcerers' city under the Storm Isles, and the Depths below it ---------- */
// #region spells for every magic user: Mana Siphon and Wall
/* spells for every magic user: Mana Siphon and Wall */
Object.assign(SK, {
  osmose: { name: 'Mana Siphon', mp: 0, t: 'enemy', d: 'Drain MP from an enemy' },
  wall: { name: 'Wall', mp: 24, t: 'party', d: 'Each ally reflects the next three spells back at the caster' },
});
for (const k of MAGES) {
  for (const s of ['osmose', 'wall']) {
    const id = s + '_' + k;
    SK[id] = SK[s];
    TOMES[id] = { who: k, price: s === 'osmose' ? 24000 : 32000, lv: s === 'osmose' ? 30 : 35, teach: s };
  }
}
function mpCost(h, sk) {
  if (typeof sk === 'string') sk = SK[sk];
  return h && h.eco && sk.mp > 1 ? 1 : sk.mp;
}
hook(
  'startBattle',
  'v3.21: spells for every magic user: Mana Siphon and Wall',
  sb7 =>
    function (k) {
      if (S && S.heroes) for (const h of S.heroes) h.wall = 0;
      return sb7(k);
    }
);
hook(
  'hurt',
  'v3.21: spells for every magic user: Mana Siphon and Wall',
  hu7 =>
    function (h, n, type, elem) {
      if (type === 'mag' && h.wall > 0 && !h.ko && !h.stone && S.scene === 'battle') {
        h.wall--;
        const d = S.dragon;
        for (let k = 0; k < 10; k++)
          part(h.x + rnd(-8, 8), h.y - rnd(0, 18), {
            vx: rnd(-60, -20),
            vy: rnd(-20, 20),
            life: 0.5,
            c: pick(['#b48cff', '#e8d8ff', '#86e0ff']),
          });
        addFx(380, (c, p) => {
          c.strokeStyle = `rgba(200,170,255,${1 - p})`;
          c.lineWidth = 1;
          c.beginPath();
          c.arc(h.x, h.y - 8, 8 + p * 6, 0, Math.PI * 2);
          c.stroke();
        });
        pop(h.x, h.y - 16, 'Reflect', 'heal');
        if (d && !d.dead) hitDragon(n * 0.8, elem || null);
        return;
      }
      return hu7(h, n, type, elem);
    }
);
{
  const dh5 = doHero4;
  doHero4 = async function (h, id, tg) {
    const d = S.dragon;
    if (id === 'osmose') {
      await castPose(h, '#b48cff', 300);
      for (let k = 0; k < 14; k++) {
        const t0 = k * 0.05;
        addFx(600, (c, p) => {
          const q = Math.max(0, Math.min(1, (p - t0) / 0.6));
          if (q <= 0 || q >= 1) return;
          c.fillStyle = '#c8a0ff';
          c.fillRect(
            Math.round(DX + (h.x - DX) * q),
            Math.round(DY + (h.y - 10 - DY) * q + Math.sin(q * 9 + k) * 4),
            2,
            2
          );
        });
      }
      hitDragon(h.mag * 3.2 * rnd(0.9, 1.1), null);
      await sleep(520);
      let gain = Math.round((24 + h.mag * 0.32) * rnd(0.9, 1.1));
      {
        const dd = S.dragon;
        if (dd && dd.maxmp) {
          gain = Math.min(gain, dd.mp || 0);
          dd.mp = Math.max(0, (dd.mp || 0) - gain);
        }
      }
      const got = Math.min(gain, h.maxmp - h.mp);
      h.mp += got;
      pop(h.x, h.y - 12, got + ' MP', 'heal');
      say(`${h.name} drains ${got} MP!`);
      await sleep(250);
      return;
    }
    if (id === 'wall') {
      await castPose(h, '#e8d8ff', 360);
      banner('Wall');
      for (const x of S.heroes) {
        if (x.ko || x.stone) continue;
        x.wall = 3;
        addFx(700, (c, p) => {
          c.fillStyle = `rgba(200,180,255,${0.45 * Math.sin(p * Math.PI)})`;
          c.fillRect(x.x - 9, x.y - 22, 18, 24);
          c.fillStyle = `rgba(255,255,255,${0.6 * Math.sin(p * Math.PI)})`;
          c.fillRect(x.x - 9, x.y - 22, 18, 1);
        });
      }
      say('A shimmering wall surrounds the party. Spells will rebound.');
      await sleep(480);
      return;
    }
    return dh5(h, id, tg);
  };
}
hook(
  'aiChoose',
  'v3.21: spells for every magic user: Mana Siphon and Wall',
  ai7 =>
    function (h) {
      if (MAGES.includes(h.key) && !h.ko && !h.stone && !h.confuse && S.foes) {
        if (
          h.skills.includes('wall') &&
          h.mp >= mpCost(h, SK.wall) &&
          !S.heroes.some(x => !x.ko && x.wall > 0) &&
          liveFoes().some(f => MON[f.kind] && (MON[f.kind].atk || []).some(a => a.type === 'mag' && a.lo > 0))
        )
          return { kind: 'skill', id: 'wall' };
        if (h.skills.includes('osmose') && !h.eco && h.mp < h.maxmp * 0.3) return { kind: 'skill', id: 'osmose' };
      }
      return ai7(h);
    }
);

// #endregion
// #region gear: wood and cloth for magic users, and the Thrift Ring
/* gear: wood and cloth for magic users, and the Thrift Ring */
Object.assign(GEAR, {
  witchwood: { name: 'Witchwood Rod', slot: 'weapon', who: ['black'], atk: 10, mag: 50, price: 58000 },
  ebonystaff: { name: 'Ebony Staff', slot: 'weapon', who: ['white', 'summoner'], atk: 16, mag: 44, price: 54000 },
  gnarlwand: { name: 'Gnarled Wand', slot: 'weapon', who: ['summoner', 'black'], atk: 20, mag: 46, price: 56000 },
  nightrobe: { name: 'Nightweave Robe', slot: 'body', who: MAGES, def: 34, mdef: 46, mag: 12, price: 52000 },
  pointhat: { name: 'Pointed Hat', slot: 'head', who: MAGES, def: 18, mdef: 32, mag: 12, price: 38000 },
  shadowsash: { name: 'Shadow Sash', slot: 'acc', who: MAGES, mdef: 16, mag: 8, price: 30000 },
  economizer: { name: 'Thrift Ring', slot: 'acc', who: ALLC, eco: true, price: 0 },
  nighthat: { name: 'Night King’s Hat', slot: 'head', who: MAGES, def: 24, mdef: 48, mag: 22, price: 0 },
});
const METAL = new Set([
  'rimecrown',
  'sagecrown',
  'stormcrown',
  'pearlcrown',
  'ironhelm',
  'mythrilhelm',
  'dwarfhelm',
  'crystalhelm',
  'genjihelm',
  'nautilushelm',
  'ironarmor',
  'chainvest',
  'mythrilmail',
  'adamantarmor',
  'wyrmscale',
  'crystalmail',
  'coralmail',
  'bronzeshield',
  'ironshield',
  'mythrilshield',
  'adamantshield',
  'crystalshield',
  'thundershield',
]);
hook(
  'recalc',
  'v3.21: gear: wood and cloth for magic users, and the…',
  rc7 =>
    function (h) {
      const r = rc7(h);
      h.eco = SLOTS.some(s => GEAR[h.eq[s]] && GEAR[h.eq[s]].eco);
      return r;
    }
);
hook(
  'gearLine',
  'v3.21: gear: wood and cloth for magic users, and the…',
  gl7 =>
    function (it) {
      const s = gl7(it);
      return it.eco ? (s ? s + ' · ' : '') + 'Every spell costs 1 MP' : s;
    }
);
Object.assign(SHOPS, {
  gweapon: {
    name: 'The Whittled Wand',
    hello: 'Wood remembers the tree it was. Metal remembers only the fire.',
    stock: ['witchwood', 'ebonystaff', 'gnarlwand', 'wizardrod', 'seraphstaff'],
  },
  garmor: {
    name: 'Threads of Night',
    hello: 'Cloth, felt and shadow-silk. Nothing that rings when you walk.',
    stock: ['nightrobe', 'pointhat', 'shadowsash', 'arcanerobe', 'wizardhat'],
  },
  gitem: {
    name: 'Gloamhollow Stores',
    hello: 'Mana Tonics by the crate. Everyone down here runs dry eventually.',
    stock: ['ether', 'hiether', 'megalixir', 'elixir', 'remedy', 'feather', 'tent', 'xpotion'],
  },
  gmagic: {
    name: 'Hall of Whispers',
    hello: 'Two spells every magic user should know before the Depths. Learn them well.',
    stock: [
      'osmose_white',
      'osmose_black',
      'osmose_summoner',
      'wall_white',
      'wall_black',
      'wall_summoner',
      'flare',
      'meteor',
    ],
  },
});
for (const k of ['gweapon', 'garmor', 'gitem', 'gmagic']) NIGHT_SHOPS.add(k);

// #endregion
// #region the townsfolk: nothing but sorcerers
/* the townsfolk: nothing but sorcerers */
{
  const B = SPR.black,
    mk = o => ({ map: B.map, pal: { ...B.pal, ...o } });
  Object.assign(NPCSPR, {
    bwiz1: mk({ h: '#3a2a5a', H: '#241a3a', b: '#4a3a6a', B: '#2e2448' }),
    bwiz2: mk({ h: '#1e1828', H: '#120e1a', b: '#2e2840', B: '#1e1a2e', f: '#c8946a', s: '#c8946a', g: '#5a4a3a' }),
    bwiz3: mk({ h: '#4a2a6a', H: '#2e1a46', b: '#5a3a7a', B: '#3a2456', f: '#f0d0b0', s: '#f0d0b0', g: '#f0d0b0' }),
    bwiz4: mk({ h: '#2a2a3a', H: '#1a1a26', b: '#6a6a7a', B: '#4a4a5a', f: '#8a5a3a', s: '#8a5a3a', g: '#e8e8f0' }),
    bwgate: mk({ h: '#3a0e1a', H: '#24060e', b: '#6a1a2a', B: '#4a0e1a', f: '#d8a880', s: '#d8a880', g: '#3a2a1e' }),
  });
}

// #endregion
// #region the world: a chasm on the Storm Isles that only the Aurora can descend
/* the world: a chasm on the Storm Isles that only the Aurora can descend */
hook(
  'genWorld',
  'v3.21: the world: a chasm on the Storm Isles that only…',
  gw7 =>
    function (seed, opt) {
      const Wd = gw7(seed, opt);
      try {
        const I = Wd.isles2 && Wd.isles2.ne;
        if (I) {
          const T = Wd.tiles,
            ok = k => I.set.has(k) && [T_GRASS, T_FOREST, T_HILLS].includes(T[k]);
          let best = null;
          for (let y = I.cy - 6; y <= I.cy + 6; y++)
            for (let x = I.cx - 9; x <= I.cx + 9; x++) {
              const d = Math.hypot(x - I.cx, y - I.cy);
              if (d < 3.5 || d > 7) continue;
              const k = y * WT + x;
              if (
                !ok(k) ||
                ![
                  [1, 0],
                  [-1, 0],
                  [0, 1],
                  [0, -1],
                ].every(([a, b]) => I.set.has((y + b) * WT + x + a))
              )
                continue;
              const sc = Math.abs(d - 4.5) + (x < I.cx ? 0.5 : 0);
              if (!best || sc < best.sc) best = { x, y, sc };
            }
          if (best) {
            T[best.y * WT + best.x] = T_HILLS;
            Wd.chasm = { x: best.x, y: best.y };
          }
        }
      } catch (e) {
        console.warn(e);
      }
      return Wd;
    }
);
const onChasm = (px, py) =>
  !!(WORLD && WORLD.chasm && Math.floor(px / TS) === WORLD.chasm.x && Math.floor(py / TS) === WORLD.chasm.y);
hook(
  'buildWorld',
  'v3.21: the world: a chasm on the Storm Isles that only…',
  bw7 =>
    function () {
      bw7();
      const C = WORLD.chasm;
      if (!C) return;
      const P = PAD / TS;
      for (const cv of [tex, tex2]) {
        const c = cv.getContext('2d'),
          X = (C.x + P) * TS,
          Y = (C.y + P) * TS,
          f = (col, x, y, w = 1, h = 1) => {
            c.fillStyle = col;
            c.fillRect(X + x, Y + y, w, h);
          };
        for (let dy = -7; dy <= 7; dy++) {
          const hw = Math.round(8.5 * Math.sqrt(1 - (dy / 7.6) ** 2));
          f('#2a2030', 8 - hw - 1, 8 + dy, hw * 2 + 2, 1);
        }
        for (let dy = -6; dy <= 6; dy++) {
          const hw = Math.round(7.5 * Math.sqrt(1 - (dy / 6.6) ** 2));
          f('#120c18', 8 - hw, 8 + dy, hw * 2, 1);
        }
        for (let dy = -4; dy <= 5; dy++) {
          const hw = Math.round(5 * Math.sqrt(1 - (dy / 5.6) ** 2));
          f('#06040a', 8 - hw, 8 + dy, hw * 2, 1);
        }
        f('#6a3a9a', 3, 4, 1, 1);
        f('#b48cff', 12, 6, 1, 1);
        f('#6a3a9a', 10, 12, 1, 1);
        f(cv === tex2 ? '#e8d8ff' : '#8a5ab8', 7, 9, 1, 1);
        f('#3a2a4a', 1, 8, 2, 1);
        f('#3a2a4a', 13, 9, 2, 1);
      }
    }
);
hook(
  'bloodShut',
  'v3.21: the world: a chasm on the Storm Isles that only…',
  bs7 =>
    function (px, py) {
      if (onChasm(px, py)) {
        if (performance.now() - (S.chasmSayT || 0) > 3000) {
          S.chasmSayT = performance.now();
          say(
            'A chasm drops away into darkness. Violet lights flicker far below. Only something that flies could go down there.'
          );
        }
        return true;
      }
      return bs7(px, py);
    }
);
hook(
  'canLand',
  'v3.21: the world: a chasm on the Storm Isles that only…',
  cl7 =>
    function () {
      return !onChasm(S.world.x, S.world.y) && cl7();
    }
);
hook(
  'renderMapMenu',
  'v3.21: the world: a chasm on the Storm Isles that only…',
  rm7 =>
    function () {
      rm7();
      const sh = S.flags.ship;
      if (sh && sh.boarded && S.scene === 'map') {
        const near =
          WORLD.chasm && Math.hypot(S.world.x / TS - (WORLD.chasm.x + 0.5), S.world.y / TS - (WORLD.chasm.y + 0.5)) < 3;
        if (near) {
          const hd = cmdEl.querySelector('.cmd-h');
          if (hd)
            hd.insertAdjacentHTML('afterend', opt('descend', 'Descend', '', 'Fly the Aurora down into the chasm'));
        }
      }
    }
);
hook(
  'mapCmd',
  'v3.21: the world: a chasm on the Storm Isles that only…',
  mc7 =>
    function (a) {
      if (a === 'descend') return chasmGlide().then(umbraDown);
      return mc7(a);
    }
);
// #endregion
// #region v3.92: Descend works from anywhere near the chasm: the Aurora glides over…
/* v3.92: Descend works from anywhere near the chasm: the Aurora glides over the hole first */
async function chasmGlide() {
  if (!WORLD.chasm || onChasm(S.world.x, S.world.y)) return;
  const x0 = S.world.x,
    y0 = S.world.y,
    x1 = (WORLD.chasm.x + 0.5) * TS,
    y1 = (WORLD.chasm.y + 0.5) * TS;
  S.cut = true;
  for (const k in keys) keys[k] = false;
  await addFx(650, (c, p) => {
    const e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p);
    S.world.x = x0 + (x1 - x0) * e;
    S.world.y = y0 + (y1 - y0) * e;
  });
  S.world.x = x1;
  S.world.y = y1;
  S.cut = false;
}
{
  let lastIn = false;
  layer('tickClock', 'map@5194', function (tc8, dt) {
    tc8(dt);
    if (S.scene !== 'map' || !WORLD.chasm) return;
    const sh = S.flags.ship,
      on = !!(sh && sh.boarded && onChasm(S.world.x, S.world.y));
    if (on !== lastIn) {
      lastIn = on;
      renderMenu();
    }
  });
}
async function umbraDown() {
  const sh = S.flags.ship;
  if (!sh || !sh.boarded || !onChasm(S.world.x, S.world.y)) return;
  S.cut = true;
  for (const k in keys) keys[k] = false;
  steer = null;
  say('The Aurora tilts her nose down and sinks into the chasm…');
  await addFx(1100, (c, p) => {
    c.fillStyle = `rgba(6,4,10,${p})`;
    c.fillRect(0, 0, W, H);
  });
  S.cut = false;
  Object.assign(sh, { boarded: false, under: true });
  S.flags.gloamSeen = true;
  enterInterior('umbra');
  flash('#000000', 600);
}
function umbraUp() {
  const C = WORLD.chasm,
    sh = S.flags.ship;
  benchOff();
  if (!C || !sh) {
    S.scene = 'map';
    return;
  }
  S.world.x = (C.x + 0.5) * TS;
  S.world.y = (C.y + 0.5) * TS;
  Object.assign(sh, { boarded: true, under: false, lock: false, x: S.world.x, y: S.world.y });
  S.scene = 'map';
  stage.classList.remove('castle');
  stage.classList.add('map');
  S.world.townLock = false;
  S.world.moving = false;
  flash('#e8d8ff', 500);
  say('The Aurora climbs out of the chasm into the storm-lit sky.');
  renderMenu();
  saveGame();
}

// #endregion
// #region only magic users go down: the others wait in town
/* only magic users go down: the others wait in town */
function benchOn(keep) {
  keep = keep || MAGES;
  if (S._bench) return;
  S._bench = S.heroes.filter(h => !keep.includes(h.key));
  if (!S._bench.length) {
    S._bench = null;
    return;
  }
  S.heroes = S.heroes.filter(h => keep.includes(h.key));
  S.flags.benchK = S._bench.map(h => h.key);
  buildParty();
}
function benchOff() {
  if (!S._bench) {
    S.flags.benchK = null;
    return;
  }
  S.heroes = [...S.heroes, ...S._bench].sort((a, b) => a.i - b.i);
  S._bench = null;
  S.flags.benchK = null;
  buildParty();
}
hook(
  'saveGame',
  'v3.21: only magic users go down: the others wait in town',
  sg7 =>
    function () {
      if (!S || !S._bench) return sg7();
      const cur = S.heroes;
      S.heroes = [...cur, ...S._bench].sort((a, b) => a.i - b.i);
      try {
        return sg7();
      } finally {
        S.heroes = cur;
      }
    }
);
hook(
  'enterInterior',
  'v3.21: only magic users go down: the others wait in town',
  ei7 =>
    function (id, pos) {
      const M = ensureMap(id);
      if (M && M.bwd) benchOn();
      else if (id === 'chapel' && S.flags.vision) benchOn(['white']);
      else benchOff();
      return ei7(id, pos);
    }
);
hook(
  'leaveCastle',
  'v3.21: only magic users go down: the others wait in town',
  lc7 =>
    function () {
      if (IM && IM.bwd) return enterInterior('umbra', UMBRA_GATE);
      if (IM && IM.id === 'umbra') return umbraUp();
      return lc7();
    }
);
hook(
  'toMap',
  'v3.21: only magic users go down: the others wait in town',
  tm8 =>
    function (...a) {
      if (S._bench) benchOff();
      return tm8.apply(this, a);
    }
);

// #endregion
// #region Gloamhollow
/* Gloamhollow */
const UMBRA_GATE = { x: 16 * CT + 8, y: 21 * CT + 8 };
const UMBRA_PAL = {
  f: ['#3a3448', '#322c40', '#443e54'],
  r: ['#120c1a', '#241c30', '#32283f', '#3e324c', '#120c1a'],
  g: ['#b48cff', '#e8d8ff', '#6a3a9a'],
};
DD_PAL.umbra = UMBRA_PAL;
MAPS.umbra = {
  id: 'umbra',
  umbra: true,
  name: 'Gloamhollow',
  dynamic: true,
  pal: UMBRA_PAL,
  w: 34,
  h: 25,
  entry: { x: 16 * CT + 8, y: 7 * CT + 8 },
  hello: 'Gloamhollow, city of the sorcerers. Pointed roofs crowd a cavern lit by drifting violet flames.',
  build() {
    const g = gridFill(this.w, this.h, 'R'),
      set = (x, y, c) => {
        if (x >= 0 && y >= 0 && x < this.w && y < this.h) g[y][x] = c;
      },
      rect = (x0, y0, x1, y1, c) => {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c);
      };
    rect(9, 1, 24, 6, 'y');
    rect(2, 7, 31, 22, 'y');
    rect(15, 23, 17, 23, 'y');
    for (const x of [3, 8, 13, 20, 25, 30]) set(x, 6, 'G');
    for (const [x, y] of [
      [9, 1],
      [24, 1],
      [1, 12],
      [32, 12],
      [1, 18],
      [32, 18],
    ])
      set(x, y, 'G');
    this.buildings = [
      { x: 3, y: 8, w: 4, h: 5, door: 5, hat: true, sign: 'weapon' },
      { x: 8, y: 8, w: 4, h: 5, door: 10, hat: true, sign: 'armor' },
      { x: 22, y: 8, w: 4, h: 5, door: 24, hat: true, sign: 'item' },
      { x: 27, y: 8, w: 4, h: 5, door: 29, hat: true, sign: 'magic' },
      { x: 3, y: 15, w: 5, h: 6, door: 5, hat: true, sign: 'inn', band: '#a87a2a' },
      { x: 9, y: 16, w: 4, h: 5, door: 11, hat: true, band: '#3a6a8a' },
      { x: 21, y: 16, w: 4, h: 5, door: 23, hat: true, band: '#8a2a3a' },
      { x: 26, y: 15, w: 5, h: 6, door: 28, hat: true, band: '#2a6a4a' },
    ];
    for (const b of this.buildings) {
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) set(x, y, 'H');
      set(b.door, b.y + b.h - 1, 'd');
    }
    set(16, 23, 'N');
    return g;
  },
  doors: {
    '5,12': { shop: 'gweapon' },
    '10,12': { shop: 'garmor' },
    '24,12': { shop: 'gitem' },
    '29,12': { shop: 'gmagic' },
    '5,20': { inn: true },
    '11,20': {
      house: [
        'A sorcerer’s study. Candles float in mid-air above a desk buried in scrolls.',
        '“Close the door! You’re letting the dark out.”',
      ],
    },
    '23,20': {
      house: ['A tiny cottage stacked to the ceiling with jars: eyes of newt, bottled lightning, a very annoyed toad.'],
    },
    '28,20': {
      house: [
        'The Elder’s house. A star chart covers the ceiling, and a single word is carved above the hearth: OBEY.',
      ],
    },
  },
  get npcs() {
    return UMBRA_NPCS;
  },
  onEnter() {
    S.flags.gloamSeen = true;
  },
};
const UMBRA_NPCS = [
  {
    x: 16,
    y: 5,
    ship: true,
    talk: () => {
      askChoice(
        'The Aurora rests on the cavern floor, her lanterns glowing. Take off and climb back out of the chasm?',
        ['Take off', 'Stay']
      ).then(c => {
        if (c === 0) umbraUp();
      });
      return null;
    },
  },
  {
    x: 16,
    y: 22,
    spr: 'bwgate',
    talk: () => {
      gloamGate();
      return null;
    },
  },
  {
    x: 14,
    y: 9,
    spr: 'bwiz1',
    wander: [13, 8, 19, 13],
    talk: () => [
      'Sorcerer: Surface folk? Here? The Aurora must have been very brave, or very lost.',
      'Sorcerer: We came below so no one would mind our experiments. Most of the explosions stay down here now.',
    ],
  },
  {
    x: 19,
    y: 14,
    spr: 'bwiz2',
    wander: [14, 13, 20, 18],
    talk: () => [
      'Sorcerer: Iron drinks magic. Gold is worse. Nothing that rings when you tap it may pass the Gate of the Depths.',
      'Sorcerer: Threads of Night sells proper cloth hats. Leave your crowns at home.',
    ],
  },
  {
    x: 7,
    y: 14,
    spr: 'bwiz3',
    talk: () => [
      'Sorcerer: Wall is the first thing they teach us. A spell thrown at a walled wizard comes straight back at whoever threw it.',
      'Sorcerer: The King throws nothing but spells. Think about that.',
    ],
  },
  {
    x: 25,
    y: 14,
    spr: 'bwiz4',
    talk: () => [
      'Sorcerer: Running out of MP down there is how you die. Mana Siphon pulls it straight out of your enemies.',
      'Sorcerer: And somewhere in the Depths lie Thrift Rings. With one on, every spell costs a single MP.',
    ],
  },
  {
    x: 20,
    y: 21,
    spr: 'bwiz2',
    wander: [18, 20, 21, 22],
    talk: () => [
      `Sorcerer: Twenty floors down, King Nocturne waits. Beat him and you are one of us. ${S.flags.bwKing ? 'Well. You did beat him. Welcome, sibling.' : 'Nobody has beaten him in two hundred years.'}`,
    ],
  },
  {
    x: 12,
    y: 8,
    spr: 'bwiz1',
    talk: () => [
      'Sorcerer: A thieves’ guild? Here? Ha! Try picking a sorcerer’s pocket and see what happens to your fingers.',
    ],
  },
];

// #endregion
// #region hat-shaped A-frame houses
/* hat-shaped A-frame houses */
hook(
  'drawOverlays',
  'v3.21: hat-shaped A-frame houses',
  dov =>
    function (c) {
      if (!IM || !(IM.buildings || []).some(b => b.hat)) return dov(c);
      const all = IM.buildings;
      IM.buildings = all.filter(b => !b.hat);
      try {
        dov(c);
      } finally {
        IM.buildings = all;
      }
      const P = IM.pal || UMBRA_PAL;
      for (const b of all) {
        if (!b.hat) continue;
        const X = b.x * CT,
          Y = b.y * CT,
          w = b.w * CT,
          h = b.h * CT,
          f = (col, x, y, ww = 1, hh = 1) => {
            c.fillStyle = col;
            c.fillRect(X + x, Y + y, ww, hh);
          };
        f(P.f[0], 0, 0, w, h);
        for (let k = 0; k < (w * h) / 60; k++) f(P.f[(k % 2) + 1], (k * 37) % w, (k * 53) % h, 2, 1);
        const by = h - 30,
          hw0 = w / 2 - 3,
          cx = w / 2;
        for (let y = 0; y < by; y++) {
          const t = y / by,
            half = Math.max(1, Math.round(1 + t * (hw0 - 6))),
            bend = Math.round(Math.max(0, 10 - y) * 0.7);
          f('#211a2c', Math.round(cx - half + bend), y, half * 2, 1);
          f('#16111e', Math.round(cx + bend), y, half, 1);
          if (y % 5 === 4) f('#2c2438', Math.round(cx - half + bend), y, 1, 1);
        }
        f(b.band || '#6a3a9a', Math.round(cx - (hw0 - 6)), by - 6, (hw0 - 6) * 2, 5);
        f('#e8c048', cx - 3, by - 6, 6, 5);
        f('#211a2c', cx - 1, by - 5, 2, 3);
        for (let y = 0; y < 8; y++) {
          const hh = Math.round(Math.sqrt(1 - ((y - 3.5) / 4) ** 2) * (w / 2));
          f(y < 3 ? '#3a3050' : '#2a2238', cx - hh, by + y - 2, hh * 2, 1);
        }
        f('#4a3e64', 4, by - 2, w - 8, 1);
        f('#1a1422', 4, by + 6, w - 8, h - by - 6);
        f('#241c30', 5, by + 6, w - 10, h - by - 7);
        for (const wx of [8, w - 14]) {
          f('#0e0a14', wx, by + 10, 6, 6);
          f('#ffd34a', wx + 1, by + 11, 4, 4);
          f('#fff3c4', wx + 1, by + 11, 2, 2);
        }
        const dx = (b.door - b.x) * 16;
        f('#0e0a14', dx + 2, h - 16, 12, 16);
        f('#4a2a5a', dx + 3, h - 15, 10, 15);
        f('#2e1a3a', dx + 8, h - 15, 1, 15);
        f('#e8c048', dx + 10, h - 8, 1, 2);
        if (b.sign) {
          const sx = X + cx,
            sy = Y + by - 17;
          c.fillStyle = '#2a1a10';
          c.fillRect(sx - 7, sy - 5, 14, 10);
          c.fillStyle = '#e8d0a0';
          c.fillRect(sx - 6, sy - 4, 12, 8);
          drawSign(
            (col, x, y, ww = 1, hh = 1) => {
              c.fillStyle = col;
              c.fillRect(Math.round(x), Math.round(y), ww, hh);
            },
            b.sign,
            sx,
            sy
          );
        }
      }
    }
);

// #endregion
// #region the Gate of the Depths
/* the Gate of the Depths */
function metalOn() {
  const out = [];
  for (const h of S.heroes)
    if (MAGES.includes(h.key))
      for (const s of SLOTS) {
        const id = h.eq[s];
        if (id && METAL.has(id)) out.push(`${h.name}’s ${GEAR[id].name}`);
      }
  return out;
}
function gloamGate() {
  const f = S.flags,
    m = metalOn();
  if (m.length)
    return showDialog([
      'Gatekeeper: Halt. I can hear metal on you from here.',
      `Gatekeeper: Take off ${m.join(', ')}. Nothing of iron or gold goes down into the Depths.`,
      'Gatekeeper: Threads of Night sells good cloth, if you need it.',
    ]);
  const top = Math.min(15, Math.floor((f.bwMax || 0) / 5) * 5),
    opts = ['Descend to the first floor'];
  if (top >= 5) opts.push(`Step into the rune circle on floor ${top}`);
  opts.push('Not now');
  const others = S.heroes.filter(h => !MAGES.includes(h.key)).map(h => h.name);
  const intro = f.bwGateMet
    ? []
    : [
        'Gatekeeper: This is the Gate of the Depths. Twenty floors, each darker than the last, and King Nocturne at the bottom.',
        'Gatekeeper: Only those who wield magic may pass. No swords, no armor that rings.',
      ];
  f.bwGateMet = true;
  showDialog(
    [
      ...intro,
      others.length
        ? `Gatekeeper: ${others.join(' and ')} will wait for you here in town.`
        : 'Gatekeeper: Go carefully.',
    ],
    () =>
      askChoice('Gatekeeper: Will you descend?', opts).then(c => {
        if (c === 0) {
          const g = bwGen(1);
          enterInterior('bw1', { x: g.start.x * CT + 8, y: g.start.y * CT + 8 });
        } else if (top >= 5 && c === 1) {
          const g = bwGen(top);
          enterInterior('bw' + top, { x: g.start.x * CT + 8, y: g.start.y * CT + 8 });
        }
      })
  );
}

// #endregion
// #region the Depths: twenty floors, harder each one down
/* the Depths: twenty floors, harder each one down */
Object.assign(BGS, {
  umbral: { sky: ['#0e0a18', '#2a1e3e'], far: '#1a1428', g: ['#3a2e4e', '#140e1e'], spk: ['#6a3a9a', '#b48cff'] },
});
Object.assign(MON, {
  acolyte: {
    name: 'Acolyte',
    scale: 4,
    hp: 3600,
    exp: 260,
    gil: 220,
    spd: 1.15,
    weak: ['holy'],
    steals: 1,
    steal: ['ether'],
    drop: [{ id: 'ether', ch: 0.3 }],
    atk: [
      { name: 'Blaze', lo: 300, hi: 360, w: 3, type: 'mag', col: '#ff7a2a' },
      { name: 'Hailstorm', lo: 170, hi: 210, w: 2, all: true, type: 'mag', col: '#86e0ff' },
      { name: 'Staff Rap', lo: 180, hi: 220, w: 1, col: '#ffffff' },
    ],
    pal: {
      h: '#5a4a7a',
      H: '#3a2e56',
      d: '#09070d',
      y: '#ff5a3a',
      f: '#09070d',
      e: '#ff5a3a',
      g: '#09070d',
      b: '#6a3a8a',
      B: '#4a2666',
      w: '#8a5a2b',
      s: '#09070d',
      k: '#2a1a12',
    },
    map: SPR.black.map,
  },
  grimoire: {
    name: 'Grimoire',
    scale: 4,
    hp: 3000,
    exp: 240,
    gil: 260,
    spd: 1.3,
    weak: ['fire'],
    steals: 1,
    steal: ['hiether'],
    drop: [{ id: 'hiether', ch: 0.15 }],
    atk: [
      { name: 'Paper Cut', lo: 240, hi: 290, w: 2, col: '#ffffff' },
      { name: 'Thunderbolt', lo: 300, hi: 350, w: 2, type: 'mag', col: '#ffe14a' },
      { name: 'Hex', lo: 120, hi: 150, w: 1, all: true, type: 'mag', col: '#e88ad0', st: 'confuse', ch: 0.2 },
    ],
    pal: { c: '#5a2a3a', C: '#3a1a24', p: '#e8e0c8', P: '#b8b098', g: '#e8c048', e: '#b48cff' },
    map: [
      'cc..........cc',
      'cCc........cCc',
      '.cCcccccccccC.',
      '..cpppppppppc.',
      '..cpPpepPppPc.',
      '..cppppppppgc.',
      '..cpPpppPpppc.',
      '..cppppppppgc.',
      '..cccccccccc..',
      '...C......C...',
    ],
  },
  gargoyle: {
    name: 'Gargoyle',
    scale: 4,
    hp: 5200,
    exp: 300,
    gil: 240,
    spd: 1.05,
    weak: ['thunder'],
    steals: 1,
    steal: ['remedy'],
    drop: [{ id: 'remedy', ch: 0.2 }],
    atk: [
      { name: 'Stone Claw', lo: 320, hi: 380, w: 3, col: '#ffffff' },
      { name: 'Petrify Gaze', lo: 0, hi: 0, w: 1, all: true, type: 'mag', col: '#c8b080', st: 'stone', ch: 0.12 },
      { name: 'Dark Wind', lo: 200, hi: 240, w: 2, all: true, type: 'mag', col: '#6a3a9a' },
    ],
    pal: { a: '#6a6a7a', A: '#4a4a5a', e: '#ff3a3a', w: '#3a3a4a' },
    map: [
      'ww..........ww',
      'wAw..aaaa..wAw',
      '.wAwaeaaeawAw.',
      '..wwaaaaaaww..',
      '....aAAAAa....',
      '...aaaaaaaa...',
      '...a.aaaa.a...',
      '....aa..aa....',
      '...aA....Aa...',
    ],
  },
});
for (const k of ['acolyte', 'grimoire', 'gargoyle']) {
  const q = MON[k];
  q.h = q.map.length;
  q.w = Math.max(...q.map.map(r => r.length));
}
const BW_BASE = ['acolyte', 'grimoire', 'gargoyle', 'shade', 'spider', 'golem'];
const BW_TIERS = [
  { p: 'Gloom', c: '#6a5a8a' },
  { p: 'Dusk', c: '#8a4a8a' },
  { p: 'Shadow', c: '#3a2a5a' },
  { p: 'Abyssal', c: '#1a2a5a' },
  { p: 'Night', c: '#2a0e2a' },
];
const bwMult = n => 1.25 + 0.22 * n;
for (let n = 1; n <= 20; n++) {
  const T = BW_TIERS[Math.floor((n - 1) / 4)],
    m = bwMult(n);
  for (const b of BW_BASE) {
    const M = MON[b],
      nm = M.name.split(' ').pop();
    MON[`bw${n}_${b}`] = {
      ...M,
      name: `${T.p} ${nm}`,
      hp: Math.round(M.hp * m),
      exp: Math.round(M.exp * 2.4 * m),
      gil: Math.round(M.gil * 2.2 * m),
      bg: 'umbral',
      atk: M.atk.map(a => ({ ...a, lo: Math.round(a.lo * (0.9 + 0.45 * m)), hi: Math.round(a.hi * (0.9 + 0.45 * m)) })),
      pal: Object.fromEntries(Object.entries(M.pal).map(([k, v]) => [k, tintHex(v, T.c, 0.35)])),
    };
  }
}
MON.bwking = {
  name: 'King Nocturne',
  hp: 240000,
  exp: 60000,
  gil: 40000,
  spd: 1.6,
  scale: 4,
  big: true,
  boss: true,
  bg: 'umbral',
  weak: ['holy'],
  steals: 0,
  steal: [],
  drop: [{ id: 'megalixir', ch: 1 }],
  atk: [
    { name: 'Doomfire', lo: 2600, hi: 3000, w: 3, all: true, type: 'mag', col: '#ff5a3a' },
    { name: 'Abyssal Sunburst', lo: 4800, hi: 5400, w: 3, type: 'mag', col: '#b48cff' },
    { name: 'Night Oblivion', lo: 3400, hi: 3800, w: 2, all: true, type: 'mag', col: '#7affb0' },
    { name: 'Mind Shatter', lo: 500, hi: 600, w: 1, all: true, type: 'mag', col: '#e88ad0', st: 'confuse', ch: 0.35 },
    { name: 'Grave Touch', lo: 2600, hi: 3000, w: 2, col: '#6a3a9a' },
    { name: 'Petrifying Word', lo: 0, hi: 0, w: 1, all: true, type: 'mag', col: '#c8b080', st: 'stone', ch: 0.15 },
  ],
  pal: {
    h: '#1a1424',
    H: '#0e0a14',
    g: '#e8c048',
    e: '#ff3a3a',
    r: '#3a1a5a',
    R: '#24103a',
    s: '#c8a0ff',
    w: '#5a3a24',
    b: '#e8e0ff',
  },
  map: [
    '......hhg.......',
    '......hhhH......',
    '.....hhhhH......',
    '.....hhhhhH.....',
    '....hhhhhhhH....',
    '..ggggggggggggg.',
    'hhhhhhhhhhhhhhhh',
    '....heeheeh.....',
    '....hhhhhhh..s..',
    '.r..rrrrrrr..s..',
    'rRrrrrrrrrrrrw..',
    'rRrrRrrrrRrrrw..',
    '.rrrRrrrrRrrrw..',
    '.rrrRrrrrRrrr...',
    '..rrRrrrrRrr....',
    '..RRRRRRRRRR....',
    '..bb......bb....',
  ],
};
MON.bwking.h = MON.bwking.map.length;
MON.bwking.w = Math.max(...MON.bwking.map.map(r => r.length));
MON.bwkingicon = { ...MON.bwking, scale: 1 };
const BW_PAL = [
  {
    f: ['#3a3448', '#322c40', '#443e54'],
    r: ['#120c1a', '#241c30', '#32283f', '#3e324c', '#120c1a'],
    g: ['#b48cff', '#e8d8ff', '#6a3a9a'],
  },
  {
    f: ['#3e2c44', '#34243a', '#4a364e'],
    r: ['#160a18', '#2a1630', '#3a2040', '#46284c', '#160a18'],
    g: ['#e88ad0', '#ffd8f0', '#a83a8a'],
  },
  {
    f: ['#2c2a40', '#242236', '#36344a'],
    r: ['#0a0a16', '#1a1828', '#262436', '#302e42', '#0a0a16'],
    g: ['#86e0ff', '#e8f8ff', '#3a8ab8'],
  },
  {
    f: ['#262a3e', '#1e2234', '#30344a'],
    r: ['#060a14', '#121a2a', '#1c2438', '#242e44', '#060a14'],
    g: ['#7affb0', '#e8fff0', '#2a8a5a'],
  },
  {
    f: ['#2a1a26', '#22141e', '#36222e'],
    r: ['#080408', '#180c14', '#24121e', '#2e1826', '#080408'],
    g: ['#ff5a3a', '#ffd34a', '#a82a1a'],
  },
];
const BWG = {},
  BW_ECO = { 6: 1, 12: 1, 18: 1 };
function bwGen(n) {
  if (!BWG[n])
    BWG[n] = caveGen(61003 + n * 197, 24 + ((n * 5) % 7), 16 + ((n * 3) % 5), {
      chests: BW_ECO[n] ? 3 : 2,
      saves: [0.5],
      crystal: 0.06,
      rooms: 4,
      alcoves: 3,
      loops: 1,
      fill: 0.32,
    });
  return BWG[n];
}
function makeBwFloor(n) {
  const r = bwGen(n),
    tier = Math.floor((n - 1) / 4),
    links = {},
    chests = {},
    npcs = [];
  links[r.up.x + ',' + r.up.y] =
    n === 1
      ? { to: 'umbra', x: 16, y: 21 }
      : (() => {
          const p = bwGen(n - 1);
          return { to: 'bw' + (n - 1), x: p.back.x, y: p.back.y };
        })();
  if (n < 20) {
    const q = bwGen(n + 1);
    links[r.down.x + ',' + r.down.y] = { to: 'bw' + (n + 1), x: q.start.x, y: q.start.y };
  } else
    npcs.push({
      x: r.down.x,
      y: r.down.y,
      mon: 'bwkingicon',
      sc: 2,
      when: () => !S.flags.bwKing,
      talk: () => {
        bossFight(
          [
            'A throne of black glass rises from the cavern floor. Upon it sits a wizard in a hat so tall it scrapes the stone above.',
            'King Nocturne: So. Surface mages, come to claim the hat.',
            'King Nocturne: Every spell you know, I knew before your grandmothers were born. Show me something new, or join the bones.',
          ],
          ['bwking']
        );
        return null;
      },
    });
  const loot = [
    { item: 'ether', n: 4 },
    { item: 'hiether', n: 2 },
    { gil: 3000 + n * 600 },
    { item: 'elixir', n: 1 },
    { item: 'remedy', n: 3 },
    { item: 'megalixir', n: 1 },
    { item: 'hiether', n: 3 },
  ];
  r.chests.forEach((k, j) => {
    chests[k] = j === 0 && BW_ECO[n] ? { gear: 'economizer' } : loot[(n * 5 + j * 3) % Math.min(loot.length, 3 + tier)];
  });
  const sp = r.spots.slice(0, 6);
  if (n % 5 === 0 && sp[0])
    npcs.push({
      x: sp[0].x,
      y: sp[0].y,
      mon: 'waystoneP',
      talk: () => {
        askChoice(
          'A ring of violet runes hums underfoot. Return to Gloamhollow? (The Gatekeeper can send you back to this circle.)',
          ['Return to town', 'Stay']
        ).then(c => {
          if (c === 0) enterInterior('umbra', UMBRA_GATE);
        });
        return null;
      },
    });
  const b = k => `bw${n}_${BW_BASE[(n * 2 + k * 3) % BW_BASE.length]}`;
  return {
    id: 'bw' + n,
    bwd: true,
    umbra: true,
    name: `Gloamhollow Depths ${n}F`,
    dungeon: true,
    pal: BW_PAL[tier],
    w: r.grid[0].length,
    h: r.grid.length,
    entry: { x: r.start.x * CT + 8, y: r.start.y * CT + 8 },
    hello:
      n === 1
        ? 'The Depths. The air tastes of ash and old spells. Only magic users have come this way.'
        : n === 20
          ? 'The bottom of the Depths. Something vast and patient is waiting.'
          : n % 5 === 0
            ? `Floor ${n}. A rune circle glows here.`
            : `Floor ${n} of the Depths.`,
    build: () => r.grid.map(row => row.slice()),
    links,
    chests,
    npcs,
    enc: [[b(0)], [b(0), b(1)], [b(1), b(2)], [b(2), b(0), b(1)], [b(3), b(4)], n >= 8 ? [b(4), b(5), b(3)] : [b(5)]],
    onEnter() {
      S.flags.bwMax = Math.max(S.flags.bwMax || 0, n);
    },
  };
}
hook(
  'ensureMap',
  'v3.21: the Depths: twenty floors, harder each one down',
  em7 =>
    function (id) {
      if (!MAPS[id] && /^bw\d+$/.test(id || '')) {
        const n = +id.slice(2);
        if (n >= 1 && n <= 20) MAPS[id] = makeBwFloor(n);
      }
      return em7(id);
    }
);

// #endregion
// #region the Archmage promotion now comes from King Nocturne
/* the Archmage promotion now comes from King Nocturne */
Object.assign(PROMO.black, {
  trial: null,
  who: 'King Nocturne',
  need: 'King Nocturne defeated at the bottom of the Gloamhollow Depths',
});
hook(
  'promoReady',
  'v3.21: the Archmage promotion now comes from King…',
  pr7 =>
    function (k) {
      return k === 'black' ? false : pr7(k);
    }
);
hook(
  'showOver',
  'v3.21: the Archmage promotion now comes from King…',
  so7 =>
    function (win) {
      if (win && S.foes && S.foes.some(f => f.kind === 'bwking')) {
        S.flags.bwKing = true;
        S._bwKingNew = true;
      }
      return so7(win);
    }
);
hook(
  'toCastle',
  'v3.21: the Archmage promotion now comes from King…',
  tc9 =>
    function (msg) {
      const r = tc9(msg);
      if (S._bwKingNew) {
        S._bwKingNew = false;
        const H = S.bag;
        H.nighthat = (H.nighthat || 0) + 1;
        S.gil += 40000;
        saveGame();
        if (!promoted('black')) promote('black');
        else
          showDialog([
            'King Nocturne: …Hah. Already a Archmage, and still you came all this way to beat me.',
            'King Nocturne: Take my hat. It is the only thing I own that I have not burned.',
            'Received the Night King’s Hat and 40,000 gold!',
          ]);
      }
      return r;
    }
);
// #endregion
