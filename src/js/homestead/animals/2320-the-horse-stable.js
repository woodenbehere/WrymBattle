/* ================= v3.200: the Horse Stable — buy it on the homestead, pick and name your horse, ride the farm and the whole world map with no random battles ================= */
const STABLE_COST = 80000;
BUILD.stable = {
  n: 'Horse Stable',
  cost: STABLE_COST,
  d: 'A timber-and-stone stable with three stalls, a tack wall and a feed corner. Choose and name a horse, then ride it around the homestead and out across the world map: faster than walking, and no random battles while you’re mounted.',
};
const HORSE_COATS = {
  chestnut: {
    n: 'Chestnut',
    b: '#a8582c',
    s: '#7a3a1c',
    h: '#c87a42',
    m: '#5a2610',
    n2: '#3a1a0c',
    o: '#2a1208',
    w: '#f0ece0',
  },
  bay: { n: 'Bay', b: '#8a4a24', s: '#6a3418', h: '#a8643a', m: '#1a1008', n2: '#1a1008', o: '#140a06', w: '#1a1008' },
  black: {
    n: 'Black',
    b: '#2e2a34',
    s: '#1c1a22',
    h: '#46424e',
    m: '#121016',
    n2: '#121016',
    o: '#08070a',
    w: '#f0ece0',
  },
  white: {
    n: 'White',
    b: '#eceae4',
    s: '#c8c4bc',
    h: '#ffffff',
    m: '#d8d4cc',
    n2: '#b8b0a8',
    o: '#7a746a',
    w: '#eceae4',
  },
  gray: {
    n: 'Dapple Gray',
    b: '#9a9aa4',
    s: '#6e6e78',
    h: '#c8c8d2',
    m: '#3a3a44',
    n2: '#4a4a54',
    o: '#2a2a30',
    w: '#d8d8e0',
    dap: 1,
  },
  palomino: {
    n: 'Palomino',
    b: '#d8a850',
    s: '#b0843a',
    h: '#ecc478',
    m: '#f4ecd8',
    n2: '#8a6030',
    o: '#5a3a18',
    w: '#f4ecd8',
  },
};
// #region 22×16 pixel horse facing left; two trot frames
/* 22×16 pixel horse facing left; two trot frames */
const HORSE_MAP = [
  '....mm................',
  '...mbbm...............',
  '..obbbbm..............',
  '.obebbbmm.............',
  'obbbbbbbmm............',
  'nnbbo.bbbmm...........',
  'nn.o..bbbbbbbbbbbbb...',
  '......hbbhbbbbbbbbbbm.',
  '......bbbbbbbbbbbbbbmm',
  '......sbbbbbbbbbbbbsmm',
  '.......sbbbbbbbbbbs.mm',
  '.......bs.ss...ssbs..m',
  '.......bs.......sb....',
  '.......b..b.....b..b..',
  '.......w..w.....w..w..',
  '.......k..k.....k..k..',
];
const HORSE_MAP2 = HORSE_MAP.slice(0, 11).concat([
  '.......bs.......sbs...',
  '......bs.........bs...',
  '.....b..b.......b..b..',
  '.....w...w.....w...w..',
  '.....k...k.....k...k..',
]);
function horseSpr(coat, fr) {
  const C = HORSE_COATS[coat] || HORSE_COATS.chestnut,
    key = 'horse_' + coat + (fr ? '_b' : '');
  if (NPCSPR[key]) return NPCSPR[key];
  let map = (fr ? HORSE_MAP2 : HORSE_MAP).slice();
  if (C.dap)
    map = map.map((r, j) =>
      r
        .split('')
        .map((ch, i) => (ch === 'b' && (i * 3 + j * 5) % 7 === 0 ? 'd' : ch))
        .join('')
    );
  return (NPCSPR[key] = {
    name: C.n + ' horse',
    map,
    wd: 22,
    pal: { b: C.b, s: C.s, h: C.h, m: C.m, n: C.n2, o: C.o, w: C.w, e: '#1b1012', k: '#2a2420', d: C.h },
    grey: {
      b: '#888',
      s: '#666',
      h: '#aaa',
      m: '#444',
      n: '#555',
      o: '#333',
      w: '#ccc',
      e: '#111',
      k: '#222',
      d: '#aaa',
    },
  });
}
const horse = () => S.flags && S.flags.horse;
function horseRiding() {
  const H = horse();
  return !!(H && H.riding && (S.scene === 'map' || (S.scene === 'castle' && IM && IM.id === 'farm')));
}
const horseMul = () => {
  const H = horse();
  return 1 + Math.min(10, (H && H.bond) || 0) * 0.02;
};
// #endregion
// #region horse and rider, drawn where the hero would stand
/* horse and rider, drawn where the hero would stand */
function drawRider(c, x, y, moving, flip, lead) {
  const H = horse(),
    fr = moving ? Math.floor(S.t * 9) % 2 : 0,
    bob = moving && fr ? 1 : 0;
  c.fillStyle = 'rgba(0,0,0,.3)';
  ell(c, x, y, 10, 2);
  drawSprite(c, horseSpr(H.coat, fr), x, y - bob, { flip });
  const sx = x + (flip ? -2 : 2);
  c.fillStyle = '#6a1e1e';
  c.fillRect(sx - 4, y - 11 - bob, 8, 3);
  c.fillStyle = '#d8a840';
  c.fillRect(sx - 4, y - 9 - bob, 8, 1);
  drawSprite(c, heroSpr(lead), sx, y - 6 - bob, { flip });
  c.fillStyle = '#4a2a14';
  c.fillRect(sx - 1, y - 9 - bob, 2, 4);
}
hook(
  'drawWalker',
  'v3.200: horse and rider, drawn where the hero would…',
  dw =>
    function () {
      const w = S.world,
        bt = S.flags && S.flags.boat,
        sh = S.flags && S.flags.ship;
      if (horseRiding() && !w.camping && !S.isleView && !(bt && bt.boarded) && !(sh && sh.boarded)) {
        const lead = S.heroes.find(h => !h.ko) || S.heroes[0];
        return drawRiderWild(lead);
      }
      return dw.apply(this, arguments);
    }
);
// #endregion
// #region the stable on the homestead: stone below, dark timber above, a slate roof,…
/* the stable on the homestead: stone below, dark timber above, a slate roof, an arched door with a lantern, a horseshoe over it */
hook(
  'drawFarmBuilding',
  'v3.200: the stable on the homestead: stone below, dark…',
  dfb =>
    function (c, b) {
      if (b.farmb !== 'stable') return dfb(c, b);
      const X = b.x * CT,
        Y = b.y * CT,
        w = b.w * CT,
        h = b.h * CT,
        f = (col, x, y, ww = 1, hh = 1) => {
          c.fillStyle = col;
          c.fillRect(X + x, Y + y, ww, hh);
        },
        dx = (b.door - b.x) * CT;
      f('#48a838', 0, 0, w, h);
      const ry = 17;
      for (let y = 0; y <= ry; y++) {
        const ins = Math.round((ry - y) * 1.15) + 1;
        f(y % 3 === 2 ? '#353848' : '#4a4e60', ins, y + 2, w - 2 * ins, 1);
        if (y % 3 === 1) for (let x = ins + ((y * 3) % 5); x < w - ins; x += 5) f('#3e4252', x, y + 2, 1, 1);
      }
      f('#2a2c38', 1, ry + 2, w - 2, 1);
      f('#5a5e70', w / 2 - 1, 1, 2, 3);
      f('#2a2c38', w / 2 - 5, 0, 10, 1);
      f('#2a2c38', w / 2 - 4, -1, 3, 1);
      f('#2a2c38', w / 2 - 6, 1, 2, 1);
      f('#2a2c38', w / 2 + 4, -2, 1, 3);
      f('#2a1e16', 1, ry + 3, w - 2, 10);
      for (let x = 2; x < w - 2; x++) f('#d8ccb0', x, ry + 4, 1, 8);
      for (const x of [2, 10, w - 11, w - 3]) f('#3a2a1e', x, ry + 3, 2, 10);
      for (let k = 0; k < 4; k++) {
        f('#3a2a1e', 3 + k * 2, ry + 4 + k * 2, 2, 2);
        f('#3a2a1e', w - 5 - k * 2, ry + 4 + k * 2, 2, 2);
      }
      f('#3a2a1e', 1, ry + 12, w - 2, 2);
      for (const wx of [4, w - 12]) {
        f('#3a2a1e', wx, ry + 5, 8, 6);
        f('#f2d070', wx + 1, ry + 6, 6, 4);
        f('#3a2a1e', wx + 4, ry + 6, 1, 4);
        f('#3a2a1e', wx + 1, ry + 8, 6, 1);
      }
      const sy = ry + 14;
      f('#6a6a74', 0, sy, w, h - sy);
      for (let r = 0; r < (h - sy) / 4; r++)
        for (let x = (r % 2) * 4; x < w; x += 8) {
          f('#8a8a96', x + 1, sy + r * 4 + 1, 6, 2);
          f('#9e9eaa', x + 1, sy + r * 4 + 1, 6, 1);
        }
      const ax = dx - 2,
        aw = 20,
        at = sy - 6;
      f('#2a2c38', ax, at + 3, aw, h - at - 3);
      for (let i = 0; i < aw; i++) {
        const top = at + Math.round(3 - 3 * Math.sin((Math.PI * i) / (aw - 1)));
        f('#8a8a96', ax + i, top, 1, 3);
      }
      f('#4a2a14', ax + 2, at + 4, aw - 4, h - at - 4);
      for (let i = 2; i < aw - 2; i++) {
        const top = at + Math.round(4 - 3 * Math.sin((Math.PI * i) / (aw - 1)));
        f('#5a3418', ax + i, top + 1, 1, h - top - 1);
      }
      f('#2a1608', ax + aw / 2, at + 2, 1, h - at - 2);
      for (const yy of [at + 8, h - 6]) f('#3a3a44', ax + 3, yy, aw - 6, 1);
      f('#d8a840', ax + aw / 2 - 3, at + 14, 1, 2);
      f('#d8a840', ax + aw / 2 + 2, at + 14, 1, 2);
      f('#d8a840', ax + aw / 2 - 3, at - 6, 6, 1);
      f('#d8a840', ax + aw / 2 - 3, at - 6, 1, 4);
      f('#d8a840', ax + aw / 2 + 2, at - 6, 1, 4);
      f('#8a6a2a', ax + aw / 2 - 3, at - 2, 1, 1);
      f('#8a6a2a', ax + aw / 2 + 2, at - 2, 1, 1);
      const lx = ax - 4;
      f('#2a2c38', lx, at + 1, 4, 1);
      f('#2a2c38', lx + 1, at + 2, 2, 4);
      f(isNight() ? '#ffe48a' : '#f2d070', lx + 1, at + 3, 2, 2);
      if (isNight()) {
        c.save();
        c.globalAlpha = 0.25;
        c.fillStyle = '#ffd34a';
        c.beginPath();
        c.arc(X + lx + 2, Y + at + 4, 7, 0, 7);
        c.fill();
        c.restore();
      }
    }
);
// #endregion
// #region the empty lot, the stable once built, and a water trough by the paddock
/* the empty lot, the stable once built, and a water trough by the paddock */
{
  const b0 = MAPS.farm.build;
  MAPS.farm.build = function () {
    const g = b0.apply(this, arguments),
      B = S.flags && S.flags.farm ? farm().built : {};
    if (B.stable) {
      this.buildings.push({ x: 18, y: 21, w: 3, h: 3, door: 19, farmb: 'stable' });
      for (let y = 21; y < 24; y++) for (let x = 18; x < 21; x++) g[y][x] = 'H';
      g[23][19] = 'd';
      g[21][23] = 'ȴ';
    } else g[23][19] = 'ȵ';
    return g;
  };
  MAPS.farm.doors['19,23'] = { to: 'stable' };
}
for (const c of 'ȴȵ') C_BLOCK.add(c);
BUMP_EXTRA.add('ȵ');
BUMP_EXTRA.add('ȴ');
hook(
  'drawExtraTile',
  'v3.200: the empty lot, the stable once built, and a…',
  de =>
    function (t, tx, ty, f, ch) {
      if (!(IM && IM.id === 'farm' && (t === 'ȴ' || t === 'ȵ'))) return de(t, tx, ty, f, ch);
      f('#48a838', 0, 0, 16, 16);
      if (t === 'ȵ') {
        f('#5a3a1e', 7, 6, 2, 10);
        f('#3a2418', 2, 1, 12, 7);
        f('#e8d8b0', 3, 2, 10, 5);
        f('#a8281f', 4, 3, 8, 1);
        f('#5a3a1e', 4, 5, 3, 1);
        f('#5a3a1e', 8, 5, 4, 1);
        f('#8a8a96', 12, 9, 2, 2);
        return;
      }
      f('#5a3a1e', 1, 6, 14, 7);
      f('#7a4a24', 1, 6, 14, 2);
      f('#2a5aa8', 2, 8, 12, 3);
      f('#5a8ad8', 3, 8, 6, 1);
      f('#3a2418', 2, 13, 2, 2);
      f('#3a2418', 12, 13, 2, 2);
    }
);
// #endregion
// #region while the horse isn't being ridden it waits by the trough
/* while the horse isn't being ridden it waits by the trough */
let HORSE_WALK = null;
const HORSE_PEN = [21, 22, 23, 25];
function horsePath(sx, sy, tx, ty) {
  const G = CASTLE,
    ok = (x, y) => {
      const c = G[y] && G[y][x];
      return c && !C_BLOCK.has(c) && !'H9dE'.includes(c);
    },
    key = (x, y) => y * 100 + x,
    prev = new Map([[key(sx, sy), null]]),
    Q = [[sx, sy]];
  while (Q.length) {
    const [x, y] = Q.shift();
    if (x === tx && y === ty) {
      const P = [];
      let k = key(x, y);
      while (k !== key(sx, sy)) {
        P.unshift([k % 100, Math.floor(k / 100)]);
        k = prev.get(k);
      }
      return P;
    }
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx,
        ny = y + dy,
        k = key(nx, ny);
      if (!prev.has(k) && ok(nx, ny)) {
        prev.set(k, key(x, y));
        Q.push([nx, ny]);
      }
    }
  }
  return null;
}
hook(
  'wanderNPCs',
  'v3.200: while the horse isn’t being ridden it waits by…',
  wn =>
    function (dt) {
      wn(dt);
      const W = HORSE_WALK,
        n = HORSE_NPC;
      if (!W) return;
      if (!IM || IM.id !== 'farm' || !NPCS.includes(n)) {
        HORSE_WALK = null;
        return;
      }
      if (n.ox || n.oy) return;
      const nx = W.path[0];
      if (!nx) {
        HORSE_WALK = null;
        n.wander = HORSE_PEN;
        return;
      }
      const p = S.cpos;
      if (Math.floor(p.x / CT) === nx[0] && Math.floor(p.y / CT) === nx[1]) return;
      W.path.shift();
      const dx = nx[0] - n.x,
        dy = nx[1] - n.y;
      n.x = nx[0];
      n.y = nx[1];
      n.ox = -dx * CT;
      n.oy = -dy * CT;
      if (dx) n.face = dx;
    }
);
const HORSE_NPC = {
  x: 22,
  y: 22,
  wander: HORSE_PEN,
  talk: () => {
    horseMenu(false);
    return null;
  },
};
Object.defineProperty(HORSE_NPC, 'spr', {
  configurable: true,
  get() {
    const H = horse(),
      c = H ? H.coat : 'chestnut',
      n = HORSE_NPC,
      mv = !!(n.ox || n.oy),
      fr = mv && Math.floor(S.t * 7) % 2 ? 1 : 0,
      view = n.oy < 0 ? 'f' : n.oy > 0 ? 'b' : 's';
    return horseKey(c, view, fr);
  },
});
hook(
  'farmNpcs',
  'v3.200: while the horse isn’t being ridden it waits by…',
  fn =>
    function () {
      const L = fn.apply(this, arguments),
        H = horse();
      if (
        !HORSE_WALK &&
        (HORSE_NPC.x < HORSE_PEN[0] ||
          HORSE_NPC.x > HORSE_PEN[2] ||
          HORSE_NPC.y < HORSE_PEN[1] ||
          HORSE_NPC.y > HORSE_PEN[3])
      ) {
        Object.assign(HORSE_NPC, { x: 22, y: 22, ox: 0, oy: 0, wander: HORSE_PEN });
      }
      return H && !H.riding && !H.map ? L.concat([HORSE_NPC]) : L;
    }
);
function horseRefresh() {
  if (IM && IM.id === 'farm' && S.scene === 'castle') NPCS = MAPS.farm.npcs;
  renderMenu();
}
function horseMount(on) {
  const H = horse();
  if (!H) return;
  H.riding = !!on;
  /* getting off on the homestead: the horse walks itself back to the trough by the stable */
  if (!on && S.scene === 'castle' && IM && IM.id === 'farm') {
    const hx = Math.floor(S.cpos.x / CT),
      hy = Math.floor(S.cpos.y / CT);
    Object.assign(HORSE_NPC, { x: hx, y: hy, ox: 0, oy: 0, face: S.world.face > 0 ? 1 : -1 });
    const path = horsePath(hx, hy, 22, 22);
    if (path && path.length) {
      HORSE_NPC.wander = null;
      HORSE_WALK = { path };
    }
  } else if (on) HORSE_WALK = null;
  horseRefresh();
  saveGame();
  if (!on && S.scene === 'map') {
    H.map = { x: S.world.x, y: S.world.y, flip: S.world.face > 0 };
    H.mapLock = true;
  }
  if (on) H.map = null;
  say(
    on
      ? `You swing up onto ${H.name}. No wild monster will catch you on horseback.`
      : S.scene === 'map'
        ? `You hop down. ${H.name} waits right here; walk back to ${H.name} to ride again.`
        : `You hop down and ${H.name} ambles back to the trough by the stable.`
  );
}
async function horseMenu(inStall) {
  const H = horse();
  if (!H) return;
  const today = S.flags.day || 1,
    brushed = H.brushed === today;
  const opts = [
    `Ride ${H.name}`,
    brushed ? `Brush ${H.name} (already gleaming today)` : `Brush ${H.name}`,
    'Rename',
    'Not now',
  ];
  const c = await askChoice(
    `${H.name}, your ${HORSE_COATS[H.coat].n.toLowerCase()} horse · bond ${Math.min(10, H.bond || 0)}/10${H.bond >= 10 ? ' (best friends)' : ''}. ${pick(['An ear swivels your way.', 'A soft snort and a nudge at your pocket.', 'A swish of the tail.', 'Big dark eyes watch you.'])}`,
    opts
  );
  if (c === 0) {
    if (inStall) {
      S.flags.horse.riding = true;
      saveGame();
      leaveCastle();
      setTimeout(() => say(`You lead ${H.name} out and swing up into the saddle.`), 400);
    } else horseMount(true);
  } else if (c === 1) {
    if (brushed) return showDialog([`${H.name} is already gleaming. Come back tomorrow.`]);
    H.brushed = today;
    H.bond = Math.min(10, (H.bond || 0) + 1);
    saveGame();
    return showDialog([
      `You brush ${H.name} down from mane to tail. ${H.bond >= 10 ? `${H.name} leans into you. You couldn’t ask for a better friend.` : `${H.name} whickers happily. (Bond ${H.bond}/10: a little faster under saddle.)`}`,
    ]);
  } else if (c === 2) horsePicker(true);
}
// #endregion
// #region action-menu chips: ride or dismount on the homestead and the world map
/* action-menu chips: ride or dismount on the homestead and the world map */
hook(
  'sysChips',
  'v3.200: action-menu chips: ride or dismount on the…',
  sc =>
    function () {
      const L = sc.apply(this, arguments),
        H = horse(),
        w = S.world,
        bt = S.flags && S.flags.boat,
        sh = S.flags && S.flags.ship;
      const ok =
        H &&
        ((S.scene === 'map' && !(w && w.camping) && !(bt && bt.boarded) && !(sh && sh.boarded)) ||
          (S.scene === 'castle' && IM && IM.id === 'farm' && !S.porchSit));
      if (ok && (H.riding || S.scene === 'map')) {
        const i = L.findIndex(c => c.label === 'Options');
        L.splice(
          i < 0 ? L.length : i,
          0,
          H.riding
            ? { label: `Dismount ${H.name}`, go: () => horseMount(false) }
            : { label: `Ride ${H.name}`, go: () => horseMount(true) }
        );
      }
      return L;
    }
);
// #endregion
// #region the lot sign, before it's built
/* the lot sign, before it's built */
{
  layer('interact', 'farm@12749', function (ia, tx, ty) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'ȵ') return stableOffer();
    if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'ȴ')
      return showDialog([
        horse()
          ? `${horse().name}’s water trough, clean and full. Bobby tops it up every morning.`
          : 'A water trough, waiting for a horse.',
      ]);
    if (
      IM &&
      IM.id === 'farm' &&
      CASTLE[ty] &&
      CASTLE[ty][tx] === 'd' &&
      tx === 19 &&
      ty === 23 &&
      horse() &&
      horse().riding
    ) {
      horse().riding = false;
      saveGame();
    }
    return ia.apply(this, __A);
  });
}
async function stableOffer() {
  const F = farm();
  if (F.built.stable) return;
  const c = await askChoice(
    `A staked-out lot with a sign: “Horse Stable — ${fmtG(STABLE_COST)}.” Timber and stone, three stalls, a tack wall and feed corner. Ride your own horse around the homestead and across the world, with no random battles while mounted. You have ${fmtG(S.gil)}.`,
    [S.gil >= STABLE_COST ? `Build it · ${fmtG(STABLE_COST)}` : `Not enough gold (${fmtG(STABLE_COST)})`, 'Not now']
  );
  if (c !== 0 || S.gil < STABLE_COST) return;
  S.gil -= STABLE_COST;
  F.built.stable = true;
  saveGame();
  stableBuilt();
}
function stableBuilt() {
  S._hpAsk = true;
  if (IM && IM.id === 'farm') {
    IM.grid = IM.build();
    CASTLE = IM.grid;
    drawCastleTex();
    NPCS = MAPS.farm.npcs;
  }
  updateHud && updateHud();
  renderMenu();
  showDialog([
    'Bobby: Well, would you look at that! Stone from the quarry, oak from the ridge, and a slate roof that won’t leak.',
    'Bobby: Now, a stable’s no good without a horse. Come pick one out.',
  ]);
  setTimeout(() => {
    const wait = () => {
      if (S.dlg) return setTimeout(wait, 300);
      horsePicker(false);
    };
    wait();
  }, 300);
}
// #endregion
// #region a stable bought from the Build tab gets its horse too
/* a stable bought from the Build tab gets its horse too */
hook(
  'update',
  'v3.200: a stable bought from the Build tab gets its…',
  fu =>
    function (dt) {
      const r = fu.apply(this, arguments);
      try {
        const F = S.flags && S.flags.farm;
        if (
          F &&
          F.built.stable &&
          !S.flags.horse &&
          !S.dlg &&
          !S._hpAsk &&
          (S.scene === 'castle' || S.scene === 'map') &&
          !document.querySelector('.sheet:not([hidden])')
        ) {
          stableBuilt();
        }
      } catch (e) {
        errNote(e, 114);
      }
      return r;
    }
);
// #endregion
// #region the horse picker: choose a coat and a name
/* the horse picker: choose a coat and a name */
const horsePickOv = document.createElement('div');
horsePickOv.className = 'sheet';
horsePickOv.id = 'horseOv';
horsePickOv.hidden = true;
horsePickOv.setAttribute('role', 'dialog');
horsePickOv.setAttribute('aria-label', 'Choose your horse');
horsePickOv.innerHTML = `<div class="card nm"><div class="shop-h"><h2>Your Horse</h2><span class="gil" id="hpSub">Stable</span></div><p class="tip">Pick a coat, then give your horse a name (up to 10 letters).</p><div id="hpCoats" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0"></div><input id="hpName" maxlength="10" autocomplete="off" style="width:100%;font:inherit;padding:6px;margin:4px 0;background:#0e0b10;color:#fff;border:2px solid #e8e8f0" placeholder="Name"><div class="narow"><button class="btn" id="hpOk" type="button">Welcome home</button><button class="btn ghost" id="hpBack" type="button">Back ↩</button></div></div>`;
$('nameOv').parentNode.appendChild(horsePickOv);
let hpCoat = 'chestnut',
  hpRename = false;
function hpDraw() {
  const box = $('hpCoats');
  box.innerHTML = '';
  for (const [k, C] of Object.entries(HORSE_COATS)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn' + (k === hpCoat ? '' : ' ghost');
    b.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px';
    const cv2 = document.createElement('canvas');
    cv2.width = 26;
    cv2.height = 18;
    cv2.style.cssText = 'width:78px;height:54px;image-rendering:pixelated';
    drawSprite(cv2.getContext('2d'), horseSpr(k, 0), 13, 17, {});
    b.appendChild(cv2);
    const s = document.createElement('span');
    s.textContent = C.n;
    s.style.fontSize = '11px';
    b.appendChild(s);
    b.onclick = () => {
      hpCoat = k;
      hpDraw();
    };
    box.appendChild(b);
  }
}
function horsePicker(rename) {
  const H = horse();
  hpRename = !!rename;
  hpCoat = H ? H.coat : 'chestnut';
  $('hpName').value = H ? H.name : '';
  $('hpBack').hidden = !rename;
  $('hpSub').textContent = rename ? 'Rename' : 'New friend';
  hpDraw();
  openSheet(horsePickOv, $('hpName'));
}
$('hpBack').onclick = () => {
  closeSheet(horsePickOv);
  renderMenu();
};
$('hpOk').onclick = () => {
  const nm =
    ($('hpName').value || '').trim().replace(/[<>]/g, '').slice(0, 10) ||
    { chestnut: 'Ember', bay: 'Duke', black: 'Midnight', white: 'Snowfall', gray: 'Pebble', palomino: 'Sunny' }[hpCoat];
  const was = horse();
  S.flags.horse = Object.assign(was || { bond: 0, riding: false }, { coat: hpCoat, name: nm });
  closeSheet(horsePickOv);
  saveGame();
  horseRefresh();
  showDialog(
    was
      ? [`${nm} it is. The brass plate on the stall gets a polish and a new name.`]
      : [
          `Bobby leads out a ${HORSE_COATS[hpCoat].n.toLowerCase()} horse. ${nm} sniffs your hand and decides you’ll do.`,
          'Bobby: Tap the right side of the screen and choose Ride whenever you want a lift. No wild beast can catch a good horse.',
        ]
  );
};
$('hpName').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    $('hpOk').click();
  }
  e.stopPropagation();
});

// #endregion
// #region inside the stable
/* inside the stable */
MAPS.stable = {
  id: 'stable',
  name: 'Horse Stable',
  dynamic: true,
  w: 14,
  h: 10,
  parent: 'farm',
  parentPos: { x: 19 * CT + 8, y: 24 * CT + 8 },
  entry: { x: 6 * CT + 8, y: 8 * CT + 8 },
  leave: 'Back outside',
  get hello() {
    const H = horse();
    return H
      ? `Hay, leather and lamplight. ${H.name} looks up from the stall at the back.`
      : 'Clean straw and empty stalls, waiting for a horse.';
  },
  rooms: [{ n: 'Horse Stable', x0: 1, y0: 1, x1: 12, y1: 8 }],
  get npcs() {
    const H = horse();
    return H
      ? [
          {
            x: 2,
            y: 2,
            spr: 'horse_' + (horseSpr(H.coat, 0), H.coat),
            face: 1,
            talk: () => {
              horseMenu(true);
              return null;
            },
          },
        ]
      : [];
  },
  build() {
    const g = gridFill(this.w, this.h, 'u');
    for (let x = 0; x < this.w; x++) {
      g[0][x] = '#';
      g[this.h - 1][x] = '#';
    }
    for (let y = 0; y < this.h; y++) {
      g[y][0] = '#';
      g[y][this.w - 1] = '#';
    }
    g[0][2] = 'ȶ';
    g[0][6] = 'ȹ';
    g[0][10] = 'ȹ';
    g[5][0] = 'Ȼ';
    g[6][0] = 'ȼ';
    for (let y = 1; y <= 3; y++) {
      for (const x of [4, 8, 12]) g[y][x] = 'Ⱦ';
      for (const x of [1, 2, 3, 5, 6, 7, 9, 10, 11]) g[y][x] = 'ȿ';
    }
    g[1][3] = 'ȴ';
    g[1][7] = 'ȴ';
    g[6][1] = 'ȳ';
    g[5][12] = 'ȱ';
    g[6][12] = 'ȱ';
    g[7][12] = 'Ȱ';
    g[8][12] = 'Ȱ';
    g[8][11] = 'Ȱ';
    g[this.h - 1][6] = 'E';
    g[this.h - 1][7] = 'E';
    return g;
  },
  onEnter() {
    const H = horse();
    if (H && H.riding) {
      H.riding = false;
      saveGame();
    }
  },
};
OUTDOOR.delete && OUTDOOR.delete('stable');
for (const c of 'ȶȹȻȼⱾȴȳȱȰ') C_BLOCK.add(c);
for (const c of 'ȳȱȰ') BUMP_EXTRA.add(c);
{
  layer('interact', 'stable@12787', function (ia, tx, ty) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (IM && IM.id === 'stable' && !npcAt(tx, ty)) {
      const t = CASTLE[ty] && CASTLE[ty][tx],
        H = horse(),
        nm = H ? H.name : 'your horse';
      if (t === 'ȳ')
        return showDialog([
          `A grooming box: curry comb, soft brush and a hoof pick. Talk to ${nm} to brush them; a daily brushing builds your bond.`,
        ]);
      if (t === 'ȱ')
        return showDialog(['Sweet meadow hay, stacked to the rafters. Bobby forks some into the racks every morning.']);
      if (t === 'Ȱ') return showDialog(['Sacks of rolled oats. Bobby says a scoop a day keeps a horse sound.']);
      if (t === 'ȴ') return showDialog(['Fresh water in an oak trough.']);
    }
    return ia.apply(this, __A);
  });
}
// #endregion
// #region iso fixtures for the stable
/* iso fixtures for the stable */
Object.assign(WALL_ISO, {
  'ȶ': (a, K, f, u) => {
    f(u + 0.05, u + 0.95, 2.25, 2.75, '#6a4a1a');
    f(u + 0.1, u + 0.9, 2.3, 2.7, '#d8a840');
    f(u + 0.2, u + 0.8, 2.46, 2.52, '#6a4a1a');
    f(u + 0.12, u + 0.18, 2.36, 2.42, '#f2d070');
    f(u + 0.82, u + 0.88, 2.36, 2.42, '#f2d070');
  },
  'ȹ': (a, K, f, u) => {
    f(u + 0.05, u + 0.95, 1.35, 1.45, '#5a3418');
    f(u + 0.05, u + 0.95, 2.05, 2.15, '#5a3418');
    f(u + 0.1, u + 0.9, 1.45, 2.05, '#d8b050');
    for (let k = 0.15; k < 0.9; k += 0.15) f(u + k, u + k + 0.05, 1.45, 2.05, '#5a3418');
    f(u + 0.2, u + 0.5, 2.15, 2.3, '#e8c870');
  },
  'Ȼ': (a, K, f, u) => {
    f(u + 0.4, u + 0.6, 1.55, 1.62, '#3a2418');
    f(u + 0.12, u + 0.88, 1.62, 1.95, '#7a3a1c');
    f(u + 0.2, u + 0.8, 1.86, 1.95, '#5a2810');
    f(u + 0.12, u + 0.3, 1.95, 2.05, '#7a3a1c');
    f(u + 0.25, u + 0.3, 1.2, 1.62, '#3a2418');
    f(u + 0.2, u + 0.36, 1.12, 1.2, '#9a9aa8');
    f(u + 0.7, u + 0.75, 1.2, 1.62, '#3a2418');
    f(u + 0.64, u + 0.8, 1.12, 1.2, '#9a9aa8');
    f(u + 0.05, u + 0.95, 2.3, 2.5, '#2a4a8a');
    f(u + 0.05, u + 0.95, 2.36, 2.4, '#d8a840');
  },
  'ȼ': (a, K, f, u) => {
    for (const x of [0.25, 0.65]) {
      f(u + x, u + x + 0.08, 2.3, 2.38, '#5a5a6a');
      f(u + x - 0.08, u + x + 0.16, 1.5, 2.3, '#4a2a14');
      f(u + x - 0.04, u + x + 0.12, 1.58, 2.22, '#1e1a2a');
      f(u + x - 0.02, u + x + 0.1, 1.55, 1.62, '#c8c8d8');
    }
  },
});
Object.assign(FLOOR_ISO, {
  'ȿ': (a, K, X, Z) => {
    for (let i = 0; i < 9; i++) {
      const x = X + ((i * 37 + X * 13) % 97) / 97,
        z = Z + ((i * 53 + Z * 7) % 89) / 89,
        an = (i % 5) * 0.6;
      a.L(
        [K.P(x, 0, z), K.P(Math.min(X + 1, x + Math.cos(an) * 0.28), 0, Math.min(Z + 1, z + Math.sin(an) * 0.28))],
        0.45,
        i % 2 ? '#e8c870' : '#b8903a'
      );
    }
  },
});
Object.assign(HOME_TILE, {
  'Ⱦ': (a, K, X, Z, nb) => {
    const B = K.box,
      up = nb(0, -1) === 'Ⱦ',
      dn = nb(0, 1) === 'Ⱦ';
    B(a, X + 0.44, X + 0.56, 0, 1.25, Z + (up ? 0 : 0.05), Z + (dn ? 1 : 0.95), '#5a3418', '#7a4a24');
    B(a, X + 0.4, X + 0.6, 1.25, 1.4, Z + (up ? 0 : 0.02), Z + (dn ? 1 : 0.98), '#3a2418', '#8a5a2a');
    if (!dn) {
      B(a, X + 0.38, X + 0.62, 0, 1.6, Z + 0.8, Z + 1, '#3a2418', '#8a5a2a');
      B(a, X + 0.42, X + 0.58, 1.6, 1.68, Z + 0.84, Z + 0.96, '#d8a840', '#f2d070');
    }
    for (let k = 0.15; k < 1; k += 0.25)
      K.q(
        a,
        [
          [X + 0.561, 0.2, Z + k],
          [X + 0.561, 1.2, Z + k],
          [X + 0.561, 1.2, Z + k + 0.04],
          [X + 0.561, 0.2, Z + k + 0.04],
        ],
        '#3a2418'
      );
  },
  'ȴ': (a, K, X, Z) => {
    const B = K.box;
    B(a, X + 0.08, X + 0.92, 0, 0.55, Z + 0.15, Z + 0.85, '#5a3418', '#7a4a24');
    K.q(
      a,
      [
        [X + 0.14, 0.551, Z + 0.22],
        [X + 0.86, 0.551, Z + 0.22],
        [X + 0.86, 0.551, Z + 0.78],
        [X + 0.14, 0.551, Z + 0.78],
      ],
      '#2a5aa8'
    );
    K.q(
      a,
      [
        [X + 0.2, 0.552, Z + 0.3],
        [X + 0.5, 0.552, Z + 0.3],
        [X + 0.5, 0.552, Z + 0.38],
        [X + 0.2, 0.552, Z + 0.38],
      ],
      '#6a9ae0'
    );
    for (const x of [0.2, 0.8]) B(a, X + x - 0.03, X + x + 0.03, 0, 0.56, Z + 0.85, Z + 0.86, '#3a3a44');
  },
  'ȳ': (a, K, X, Z) => {
    const B = K.box;
    B(a, X + 0.15, X + 0.85, 0, 0.5, Z + 0.2, Z + 0.8, '#6a4220', '#8a5a2a');
    B(a, X + 0.45, X + 0.55, 0.5, 0.8, Z + 0.45, Z + 0.55, '#5a3418');
    B(a, X + 0.2, X + 0.8, 0.78, 0.84, Z + 0.45, Z + 0.55, '#5a3418', '#8a5a2a');
    B(a, X + 0.22, X + 0.42, 0.5, 0.6, Z + 0.28, Z + 0.42, '#a8703a', '#3a2418');
    B(a, X + 0.58, X + 0.78, 0.5, 0.58, Z + 0.6, Z + 0.72, '#c8302a', '#e8e0c8');
  },
  'ȱ': (a, K, X, Z, nb) => {
    const B = K.box;
    for (const y0 of nb(0, -1) === 'ȱ' ? [0] : [0, 0.9]) {
      B(a, X + 0.05, X + 0.95, y0, y0 + 0.88, Z + 0.08, Z + 0.92, '#c8a04a', '#e8c870');
      for (const u of [0.3, 0.7])
        K.q(
          a,
          [
            [X + u, y0, Z + 0.921],
            [X + u + 0.05, y0, Z + 0.921],
            [X + u + 0.05, y0 + 0.88, Z + 0.921],
            [X + u, y0 + 0.88, Z + 0.921],
          ],
          '#8a6a2a'
        );
    }
  },
  'Ȱ': (a, K, X, Z) => {
    for (const [x, z, r, h] of [
      [0.35, 0.4, 0.24, 0.72],
      [0.68, 0.62, 0.22, 0.6],
    ]) {
      K.cyl(a, X + x, Z + z, r, 0, h, '#b09060', '#c8a878');
      K.cyl(a, X + x, Z + z, r * 0.55, h, h + 0.12, '#c8a878', '#d8bc8c');
      K.cyl(a, X + x, Z + z, r * 0.6, h - 0.02, h + 0.02, '#5a3a1e');
      const [px, py] = K.P(X + x, h * 0.45, Z + z + r);
      a.R(px - 1.5, py, 3, 1, '#7a5a2a');
    }
  },
});
MAPS.stable.isoHome = true;
MAPS.stable.isoRooms = [
  {
    n: 'Horse Stable',
    auto: true,
    stone: true,
    x: 1,
    z: 1,
    W: 12,
    D: 8,
    st: {
      wall: '#7a7068',
      wall2: '#7a7068',
      trim: '#3a2a1e',
      floor: '#9a8466',
      rug: '#7a3a1c',
      rugB: '#d8a840',
      curt: '#2a4a8a',
    },
    checker: ['#9a8466', '#8e7a5e'],
    doors: { front: [[5, 7]] },
    win: {
      left: [[1.2, 2.8]],
      back: [
        [4.4, 5.6],
        [8.4, 9.6],
      ],
    },
    lights: [
      [4.5, 2.1, 4],
      [8.5, 2.1, 4],
    ],
  },
];
// #endregion
