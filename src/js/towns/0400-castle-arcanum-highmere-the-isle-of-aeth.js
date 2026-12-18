/* ---------- v2.7: Castle Arcanum, Highmere, the Isle of Aether and its tower ---------- */
TOWNS.highmere = { name: 'Highmere', shops: [], castle: false, hello: 'Highmere.' };
const tintHex = (hex, to, a) => {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    A = p(hex),
    B = p(to);
  return (
    '#' +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * a)
        .toString(16)
        .padStart(2, '0')
    ).join('')
  );
};
// spells, items and gear of the magi
Object.assign(SK, {
  curaga: { name: 'Grand Mend', mp: 60, t: 'party', d: 'Heal the whole party greatly' },
  arise: { name: 'Rebirth', mp: 80, t: 'ko', d: 'Revive an ally with full HP' },
  flare: { name: 'Sunburst', mp: 70, t: 'enemy', d: 'Searing non-elemental blast' },
  meteor: { name: 'Skyfall', mp: 120, t: 'enemy', all: true, d: 'Call down meteors on every enemy' },
  odin: { name: 'Valgard', mp: 90, t: 'enemy', all: true, d: 'Severing Stroke: may cleave foes in two' },
  phoenix: { name: 'Emberwing', mp: 100, t: 'party', d: 'Ashen Dawn: revive and heal the party' },
});
Object.assign(POW, { flare: 60, meteor: 48, odin: 40 });
Object.assign(TOMES, {
  curaga: { who: 'white', price: 14000, lv: 30 },
  flare: { who: 'black', price: 16000, lv: 32 },
  odin: { who: 'summoner', price: 18000, lv: 32 },
  arise: { who: 'white', price: 20000, lv: 34 },
  meteor: { who: 'black', price: 30000, lv: 40 },
  phoenix: { who: 'summoner', price: 26000, lv: 36 },
});
Object.assign(ITEMS, {
  xpotion: { name: 'Grand Potion', t: 'ally', d: 'Fully restore HP' },
  hiether: { name: 'Greater Tonic', t: 'mp', d: 'Restore 200 MP' },
  megalixir: { name: 'Grand Elixir', t: 'ally', d: 'Fully restore the whole party' },
});
Object.assign(ITEM_PRICE, { xpotion: 1200, hiether: 2500, megalixir: 15000 });
Object.assign(GEAR, {
  crystalsword: { name: 'Crystal Sword', slot: 'weapon', who: ['fighter'], atk: 86, str: 8, price: 38000 },
  sasuke: { name: 'Sasuke Blade', slot: 'weapon', who: ['thief'], atk: 62, spd: 4, price: 32000 },
  wizardrod: { name: 'Wizard Rod', slot: 'weapon', who: ['black'], atk: 6, mag: 34, price: 30000 },
  seraphstaff: { name: 'Seraph Staff', slot: 'weapon', who: ['white', 'summoner'], atk: 12, mag: 30, price: 30000 },
  crystalshield: { name: 'Crystal Shield', slot: 'shield', who: ['fighter', 'thief'], def: 30, mdef: 14, price: 22000 },
  crystalhelm: { name: 'Crystal Helm', slot: 'head', who: ['fighter', 'thief'], def: 22, mdef: 10, price: 18000 },
  sagecrown: { name: 'Sage Crown', slot: 'head', who: MAGES, def: 14, mdef: 22, mag: 8, price: 20000 },
  crystalmail: { name: 'Crystal Mail', slot: 'body', who: ['fighter'], def: 52, mdef: 18, price: 34000 },
  shadowgarb: { name: 'Shadow Garb', slot: 'body', who: ['thief'], def: 36, mdef: 16, spd: 3, price: 28000 },
  arcanerobe: { name: 'Arcane Robe', slot: 'body', who: MAGES, def: 28, mdef: 36, mag: 10, price: 30000 },
  magusring: { name: 'Magus Ring', slot: 'acc', who: ALLC, mag: 14, mdef: 10, price: 26000 },
  giantbelt: { name: 'Giant’s Belt', slot: 'acc', who: ALLC, str: 14, def: 6, price: 26000 },
  genjihelm: { name: 'Ronin Helm', slot: 'head', who: ['fighter', 'thief'], def: 28, mdef: 18, spd: 2, price: 40000 },
  ultimaweapon: { name: 'Oblivion Weapon', slot: 'weapon', who: ['fighter'], atk: 120, str: 12, price: 90000 },
  holyrobe: { name: 'Holy Robe', slot: 'body', who: MAGES, def: 34, mdef: 44, mag: 14, price: 60000 },
  heroring: { name: 'Hero’s Ring', slot: 'acc', who: ALLC, str: 10, mag: 10, spd: 4, def: 10, mdef: 10, price: 70000 },
});
Object.assign(SHOPS, {
  arcgear: {
    name: 'Mythic Armory',
    hello: 'Crystal-forged arms, enchanted by the magi of Arcanum.',
    stock: [
      'crystalsword',
      'sasuke',
      'wizardrod',
      'seraphstaff',
      'crystalshield',
      'crystalhelm',
      'sagecrown',
      'crystalmail',
      'shadowgarb',
      'arcanerobe',
      'magusring',
      'giantbelt',
    ],
  },
  arcitem: {
    name: 'Highmere Alchemist',
    hello: 'Tinctures, elixirs, and one or two things that fizz.',
    stock: ['potion', 'hipotion', 'xpotion', 'ether', 'hiether', 'feather', 'remedy', 'megalixir', 'tent'],
  },
  arcmagic: {
    name: 'Highmere Spellhouse',
    hello: 'Spells for those who have already mastered the basics.',
    stock: ['regen', 'shell', 'curaga', 'flare', 'odin'],
  },
  arclib: {
    name: 'Grand Library of Arcanum',
    hello: 'The deepest secrets of the magi. Handle the tomes gently.',
    stock: ['arise', 'meteor', 'phoenix', 'curaga', 'flare', 'odin'],
  },
});
Object.assign(NPCSPR, {
  archking: { pal: { ...NPCSPR.king.pal, r: '#4a2a8a', R: '#b48cff' }, map: NPCSPR.king.map },
  archqueen: { pal: { ...NPCSPR.queen.pal, p: '#2a5a8a', P: '#86e0ff' }, map: NPCSPR.queen.map },
  magus: { pal: VPAL({ h: '#3a2a6a', t: '#4a3a9a', p: '#2a2a5a' }), map: VMAP.man },
  magus2: { pal: VPAL({ h: '#e8e8f0', t: '#a82a3a', p: '#3a2a2a' }), map: VMAP.man },
  magus3: { pal: VPAL({ h: '#2a2a3a', t: '#2a7a5a', p: '#1e3a2a' }), map: VMAP.man },
  sorceress: { pal: VPAL({ h: '#2a2a3a', d: '#3a6ab8' }), map: VMAP.woman },
  sorceress2: { pal: VPAL({ h: '#e8c068', d: '#a83a8a' }), map: VMAP.woman },
});

// #region the sailing ship
/* the sailing ship */
const BOAT = {
  pal: { r: '#e84040', m: '#5a3a24', W: '#f0f0f0', w: '#c8c8d8', h: '#3a2418', H: '#8a5a2a' },
  map: [
    '.......r........',
    '.......mWW......',
    '.......mWWW.....',
    '......wmWWWW....',
    '.....wwmWWWWW...',
    '....wwwmWWWWWW..',
    '.......m........',
    'hhhhhhhhhhhhhhhh',
    '.hHHHHHHHHHHHHh.',
    '..hHHHHHHHHHHh..',
    '...hhhhhhhhhh...',
  ],
};
function drawBoat(c, cx, by, flip) {
  const ox = Math.round(cx - 8),
    oy = Math.round(by - BOAT.map.length);
  for (let j = 0; j < BOAT.map.length; j++) {
    const row = BOAT.map[j];
    for (let i = 0; i < 16; i++) {
      const ch = row[i];
      if (ch === '.') continue;
      c.fillStyle = BOAT.pal[ch];
      c.fillRect(ox + (flip ? 15 - i : i), oy + j, 1, 1);
    }
  }
  c.fillStyle = '#e8f6ff';
  const t = Math.floor(S.t * 4) % 2;
  c.fillRect(ox - 1 + t, oy + BOAT.map.length, 3, 1);
  c.fillRect(ox + 14 - t, oy + BOAT.map.length, 3, 1);
}
function drawParkedBoat() {
  const bt = S.flags && S.flags.boat;
  if (!bt || bt.boarded || bt.x == null) return;
  const w = S.world,
    sx = Math.round(bt.x - w.x + W / 2),
    sy = Math.round(bt.y - w.y + PY);
  if (zOff(sx, sy, 20)) return;
  drawBoat(ctx, sx, sy + 3 + Math.round(Math.sin(S.t * 2)), bt.flip);
}
function placeBoat() {
  const P = WORLD.port;
  if (!P) return;
  S.flags.dockV = 2;
  S.flags.boat = { x: (P.wx + 0.5) * TS, y: (P.wy + 0.5) * TS, boarded: false, lock: false, flip: false };
}
const overIsle = () => {
  const w = S.world,
    I = WORLD.isle;
  return !!(I && I.up && !S.flags.skyWyrm && I.set.has(Math.floor(w.y / TS) * WT + Math.floor(w.x / TS)));
};
// #endregion
// #region the storm wall around the Isle of Aether: the airship is thrown back, ships…
/* the storm wall around the Isle of Aether: the airship is thrown back, ships at sea sail through */
const STX = 10,
  STY = 7.5;
const stormOn = () => !!(WORLD && WORLD.isle && WORLD.isle.up && S && S.flags && !S.flags.skyWyrm);
function stormNorm(x, y) {
  const I = WORLD.isle,
    dx = x / TS - (I.cx + 0.5),
    dy = y / TS - (I.cy + 0.5);
  return { n: Math.hypot(dx / STX, dy / STY), dx, dy };
}
let stormSayT = 0;
function stormHit(ox, oy) {
  if (!stormOn()) return false;
  const w = S.world,
    a = stormNorm(w.x, w.y);
  if (a.n >= 1 || a.n >= stormNorm(ox, oy).n) return false;
  w.x = ox;
  w.y = oy;
  const L = Math.hypot(a.dx, a.dy) || 1;
  S.knock = { vx: (a.dx / L) * 240, vy: (a.dy / L) * 240, t: 0.6 };
  S.bolt = { x: W / 2 + (Math.random() - 0.5) * 20, t: 0.3 };
  flash('#ffffff', 220);
  shake();
  if (performance.now() - stormSayT > 2500) {
    stormSayT = performance.now();
    say(
      pick([
        'Lightning lashes the Aurora! The storm hurls her back.',
        'The winds shove the Aurora away. She cannot cross the storm.',
        'Thunder cracks overhead. The Aurora is thrown clear of the clouds!',
      ])
    );
  }
  return true;
}
const STORM_PUFFS = Array.from({ length: 70 }, (_, i) => ({
  a: (i / 70) * 6.283 + Math.sin(i * 7.1) * 0.05,
  r: 0.82 + (((i * 37) % 29) / 29) * 0.36,
  s: 9 + ((i * 13) % 11),
  o: (i * 53) % 7,
}));
function drawStorm(dt, top) {
  if (!stormOn()) return;
  const w = S.world,
    I = WORLD.isle,
    cx = Math.round((I.cx + 0.5) * TS - w.x + W / 2),
    cy = Math.round((I.cy + 0.5) * TS - w.y + PY),
    RX = STX * TS,
    RY = STY * TS;
  {
    const zo = ((S.zoom || 1) - 1) / 2;
    if (
      cx + RX * 1.3 < -W * zo ||
      cx - RX * 1.3 > W * (1 + zo) ||
      cy + RY * 1.3 < -H * zo ||
      cy - RY * 1.3 > H * (1 + zo)
    )
      return;
  }
  const t = S.t * 0.05,
    inside = stormNorm(w.x, w.y).n;
  if (!top) {
    // shadows and clouds, under the ship
    ctx.fillStyle = 'rgba(20,24,40,.22)';
    for (const p of STORM_PUFFS) {
      const x = cx + Math.cos(p.a + t) * RX * p.r,
        y = cy + Math.sin(p.a + t) * RY * p.r;
      ctx.beginPath();
      ctx.arc(x + 4, y + 10, p.s * 1.2, 0, 7);
      ctx.fill();
    }
    for (const p of STORM_PUFFS) {
      const x = Math.round(cx + Math.cos(p.a + t) * RX * p.r),
        y = Math.round(cy + Math.sin(p.a + t) * RY * p.r);
      {
        const zo = ((S.zoom || 1) - 1) / 2;
        if (x < -30 - W * zo || x > W + 30 + W * zo || y < -30 - H * zo || y > H + 30 + H * zo) continue;
      }
      ctx.fillStyle = 'rgba(58,62,80,.78)';
      ctx.beginPath();
      ctx.arc(x, y, p.s, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(96,102,124,.7)';
      ctx.beginPath();
      ctx.arc(x - p.s * 0.3, y - p.s * 0.35, p.s * 0.7, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(140,146,168,.45)';
      ctx.beginPath();
      ctx.arc(x - p.s * 0.45, y - p.s * 0.55, p.s * 0.35, 0, 7);
      ctx.fill();
    }
    return;
  }
  // rain and lightning, over everything
  ctx.strokeStyle = 'rgba(170,195,235,.55)';
  ctx.beginPath();
  for (let k = 0; k < 120; k++) {
    const a = Math.random() * 6.283,
      r = 0.72 + Math.random() * 0.6,
      x = cx + Math.cos(a) * RX * r,
      y = cy + Math.sin(a) * RY * r;
    {
      const zo = ((S.zoom || 1) - 1) / 2;
      if (x < -4 - W * zo || x > W + 4 + W * zo || y < -4 - H * zo || y > H + 4 + H * zo) continue;
    }
    ctx.moveTo(x + 0.5, y);
    ctx.lineTo(x - 1.5, y + 5);
  }
  ctx.stroke();
  if (Math.random() < dt * 0.9 && !S.bolt) {
    const a = Math.random() * 6.283;
    S.bolt = { x: cx + Math.cos(a) * RX * 0.95, y0: cy + Math.sin(a) * RY * 0.95, t: 0.25 };
  }
  if (S.bolt) {
    S.bolt.t -= dt;
    const bx = S.bolt.x,
      by = S.bolt.y0 != null ? S.bolt.y0 : PY;
    if (S.bolt.t <= 0) S.bolt = null;
    else {
      ctx.strokeStyle = S.bolt.t > 0.12 ? '#ffffff' : '#ffe14a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      let px = bx,
        py = by - 46;
      ctx.moveTo(px, py);
      while (py < by) {
        py += rnd(5, 10);
        px = bx + rnd(-6, 6);
        ctx.lineTo(px, Math.min(py, by));
      }
      ctx.stroke();
      ctx.lineWidth = 1;
      if (S.bolt.t > 0.15) {
        const zo = ((S.zoom || 1) - 1) / 2 + 0.05;
        ctx.fillStyle = `rgba(255,255,240,${inside < 1.4 ? 0.18 : 0.08})`;
        ctx.fillRect(-W * zo, -H * zo, W * (1 + 2 * zo), H * (1 + 2 * zo));
      }
    }
  }
}
function canLand() {
  return !overIsle() && LAND_OK(tileAt(S.world.x, S.world.y));
}

// #endregion
// #region Highmere, the hidden village
/* Highmere, the hidden village */
MAPS.highmere = {
  id: 'highmere',
  name: 'Highmere',
  w: 26,
  h: 18,
  entry: { x: 13 * CT, y: 16 * CT + 8 },
  hello: 'Highmere, the hidden village of the magi. Lanterns float in the air without strings.',
  leave: 'Leave Highmere',
  out: 'You step out into the hidden valley.',
  build() {
    const g = gridFill(this.w, this.h, 'g'),
      set = (x, y, c) => {
        if (x >= 0 && y >= 0 && x < this.w && y < this.h) g[y][x] = c;
      };
    for (let x = 0; x < this.w; x++) {
      set(x, 0, 'f');
      set(x, this.h - 1, 'f');
    }
    for (let y = 0; y < this.h; y++) {
      set(0, y, 'f');
      set(this.w - 1, y, 'f');
    }
    for (let x = 1; x < this.w - 1; x++) {
      set(x, 7, 'a');
      set(x, 8, 'a');
    }
    for (let y = 7; y < this.h - 1; y++) {
      set(12, y, 'a');
      set(13, y, 'a');
    }
    for (const [x, y] of [
      [2, 16],
      [8, 10],
      [9, 15],
      [22, 9],
      [24, 16],
      [16, 15],
      [7, 12],
      [24, 11],
    ])
      set(x, y, 'Y');
    for (const [x, y] of [
      [5, 9],
      [10, 9],
      [18, 9],
      [23, 10],
      [15, 13],
      [9, 13],
      [3, 16],
      [19, 16],
    ])
      set(x, y, 'o');
    for (const [dx, dy] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ])
      set(16 + dx, 10 + dy, 'F');
    this.fountain = { x: 16, y: 10 };
    this.buildings = [
      { x: 1, y: 2, w: 5, h: 5, door: 3, roof: '#6a48b0', sign: 'weapon' },
      { x: 6, y: 2, w: 5, h: 5, door: 8, roof: '#3e8a46', sign: 'item' },
      { x: 15, y: 2, w: 5, h: 5, door: 17, roof: '#3a5ab0', sign: 'magic' },
      { x: 20, y: 2, w: 5, h: 5, door: 22, roof: '#c8902a', sign: 'inn' },
      { x: 2, y: 11, w: 5, h: 4, door: 4, roof: '#8a4a8a' },
      { x: 19, y: 12, w: 5, h: 4, door: 21, roof: '#5a7a8a' },
    ];
    for (const b of this.buildings) {
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) set(x, y, 'H');
      set(b.door, b.y + b.h - 1, 'd');
    }
    set(12, this.h - 1, 'E');
    set(13, this.h - 1, 'E');
    return g;
  },
  doors: {
    '3,6': { shop: 'arcgear' },
    '8,6': { shop: 'arcitem' },
    '17,6': { shop: 'arcmagic' },
    '22,6': { inn: true },
    '4,14': { house: ['A magus’s cottage. Books are stacked to the ceiling, and a teapot pours itself.'] },
    '21,15': { house: ['Someone inside is practicing Sunburst. You decide not to knock.'] },
  },
  npcs: [
    {
      x: 11,
      y: 15,
      spr: 'magus2',
      talk: () => [
        'Gatekeeper: No road reaches Highmere. You came by air? Then the Aurora has woken. The King will want to see you.',
      ],
    },
    {
      x: 7,
      y: 9,
      spr: 'sorceress',
      wander: [1, 7, 24, 9],
      talk: () => [
        'Sorceress: Castle Arcanum is just north of the village. Every mage in the realm studied there once.',
      ],
    },
    {
      x: 18,
      y: 13,
      spr: 'magus3',
      wander: [14, 12, 18, 16],
      talk: () => [
        'Old Magus: The Spellhouse sells Grand Mend, Sunburst and Valgard. The Grand Library in the castle keeps the rarest tomes.',
      ],
    },
    { x: 9, y: 12, spr: 'kid', wander: [7, 9, 11, 16], talk: () => ['Kid: I can make a spark with my fingers! …Ow.'] },
    {
      x: 21,
      y: 10,
      spr: 'sorceress2',
      wander: [19, 9, 24, 11],
      talk: () => [
        S.flags.islandUp
          ? 'Sorceress: Did you see the light in the northwest? The magi did it. They raised a whole island!'
          : 'Sorceress: The magi whisper about a lost island under the northwestern sea.',
      ],
    },
  ],
};

// #endregion
// #region Castle Arcanum, home of the magi
/* Castle Arcanum, home of the magi */
const MAGI_CIRCLE = [
  [21, 2],
  [23, 2],
  [25, 2],
  [21, 4],
  [25, 4],
  [21, 6],
  [23, 6],
  [25, 6],
];
MAPS.arcanum = {
  id: 'arcanum',
  name: 'Castle Arcanum',
  w: 28,
  h: 22,
  entry: { x: 14 * CT + 8, y: 19 * CT + 8 },
  hello: 'Castle Arcanum. Robed magi drift through halls that hum with old magic.',
  leave: 'Leave the castle',
  out: 'You step out into the hidden valley.',
  rooms: [
    { n: 'Grand Library', x0: 1, y0: 1, x1: 6, y1: 8 },
    { n: 'Throne Room', x0: 8, y0: 1, x1: 19, y1: 8 },
    { n: 'Circle of Magi', x0: 21, y0: 1, x1: 26, y1: 8 },
    { n: 'Great Hall', x0: 1, y0: 10, x1: 26, y1: 12 },
    { n: 'Entrance Hall', x0: 11, y0: 13, x1: 16, y1: 20 },
  ],
  books: [
    ['A tome titled “On the Four Dragons”: Ember, Rime, Earth and Sky. Each sleeps where its element is strongest.'],
    ['“The Isle of Aether sank in a single night when the Sky Dragon tore the clouds apart.”'],
    ['A spellbook full of margin notes: “Valgard answers only the patient.”'],
    ['“Sunburst: compress the heat of a star into a fist-sized sphere. Do NOT practice indoors.”'],
  ],
  build() {
    const g = gridFill(this.w, this.h, '#'),
      set = (x, y, c) => {
        g[y][x] = c;
      },
      rect = (x0, y0, x1, y1, c) => {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c);
      };
    rect(1, 1, 6, 8, '.');
    rect(8, 1, 19, 8, '.');
    rect(21, 1, 26, 8, '.');
    rect(1, 10, 26, 12, '.');
    rect(11, 13, 16, 20, '.');
    set(3, 9, 'D');
    set(14, 9, 'D');
    set(23, 9, 'D');
    for (let y = 2; y <= 8; y++) set(14, y, 'r');
    for (let y = 10; y <= 20; y++) set(14, y, 'r');
    set(13, 2, 'T');
    set(15, 2, 'T');
    for (const [x, y] of [
      [10, 3],
      [18, 3],
      [10, 7],
      [18, 7],
      [12, 15],
      [16, 15],
      [12, 19],
      [16, 19],
    ])
      set(x, y, 'P');
    for (const x of [9, 19]) set(x, 0, 'n');
    for (const x of [11, 17, 3, 23]) set(x, 0, 'w');
    for (let x = 1; x <= 6; x++) set(x, 1, 'Z');
    for (const x of [1, 2, 5, 6]) {
      set(x, 4, 'Z');
      set(x, 7, 'Z');
    }
    for (let y = 3; y <= 5; y++) for (let x = 22; x <= 24; x++) set(x, y, 'A');
    for (const [x, y] of [
      [8, 1],
      [19, 1],
      [21, 1],
      [26, 1],
      [21, 8],
      [26, 8],
      [1, 10],
      [26, 10],
      [11, 20],
      [16, 20],
    ])
      set(x, y, 'p');
    for (const x of [5, 8, 19, 22]) set(x, 11, 't');
    set(14, 21, 'E');
    return g;
  },
  npcs: [
    {
      x: 13,
      y: 2,
      spr: 'archking',
      talk: () => {
        const f = S.flags;
        if (f.islandUp) {
          const bl = bloodKingLines('King Corvin');
          if (bl) return bl;
        }
        if (!f.islandUp) {
          showDialog(
            [
              'King Corvin: Welcome to Castle Arcanum, travelers. Only those who ride the wind can reach us. You flew here aboard the Aurora?',
              'Queen Elowen: Then the prophecy is true. Ember, Rime and Earth: three dragons fallen by your hands.',
              'King Corvin: There were four. The last, Zephyrion the Sky Dragon, dragged the Isle of Aether beneath the northwestern sea a thousand years ago. It sleeps in the tower at the island’s heart.',
              'King Corvin: With its kin dead, its sleep grows thin. If it wakes on its own, it will tear the sky apart. We must strike first.',
              'Queen Elowen: The magi of Arcanum have waited centuries for this day. Together, we can raise the island.',
              'King Corvin: Magi! To the Circle!',
            ],
            raiseIsle
          );
          return null;
        }
        if (!f.port)
          return [
            'King Corvin: The Isle of Aether stands again, and the Tower of Aether with it. A hundred floors, with Zephyrion at the top.',
            'King Corvin: The tower’s winds turn back anything that flies. You will need a ship of the sea.',
            'King Corvin: King Aldous of Valemont has the finest shipwrights in the realm. Ask him to build you a port.',
          ];
        if (!f.skyWyrm)
          return [
            'King Corvin: Your ship waits at the Eastern Port, east of Castle Valemont. Sail northwest to the isle and climb.',
            'King Corvin: The Warden on the tower’s first floor and the waystones on every tenth floor will spare your legs.',
          ];
        return [
          'King Corvin: Zephyrion is gone, and the sky is ours again. The magi will sing of you for a thousand years.',
        ];
      },
    },
    {
      x: 15,
      y: 2,
      spr: 'archqueen',
      talk: () => {
        const f = S.flags;
        if (!f.islandUp) return ['Queen Elowen: Speak with my husband. The magi are ready when he is.'];
        if (!f.arcGift) {
          f.arcGift = true;
          S.items.megalixir = (S.items.megalixir || 0) + 2;
          saveGame();
          return [
            'Queen Elowen: You will need more than courage in that tower. Take these.',
            'Received 2 Grand Elixirs!',
          ];
        }
        return [
          'Queen Elowen: Zephyrion breathes lightning and drinks it too. Don’t waste thunder on it. Stone and ice will serve you better.',
        ];
      },
    },
    {
      x: 4,
      y: 3,
      spr: 'magus3',
      talk: () => {
        openShop('arclib');
        return null;
      },
    },
    {
      x: 3,
      y: 6,
      spr: 'sorceress',
      wander: [3, 5, 4, 8],
      talk: () => [
        'Librarian’s apprentice: Shh! The Grand Library sells only the rarest tomes. Talk to the Head Librarian by the shelves.',
      ],
    },
    { x: 10, y: 5, spr: 'magus2', talk: () => ['Court Magus: His Majesty sees all visitors. Approach the thrones.'] },
    {
      x: 18,
      y: 5,
      spr: 'magus2',
      talk: () => ['Court Magus: Arcanum has not had guests in eighty years. You must forgive our staring.'],
    },
    ...MAGI_CIRCLE.map((c, i) => ({
      x: [22, 24, 22, 24, 4, 10, 17, 24][i],
      y: [2, 2, 6, 6, 12, 10, 12, 12][i],
      circle: c,
      spr: ['magus', 'sorceress', 'magus3', 'sorceress2', 'magus', 'magus2', 'sorceress', 'magus3'][i],
      wander: i < 4 ? null : [1, 10, 26, 12],
      talk: () => [
        S.flags.islandUp
          ? pick([
              'Magus: My hands are still tingling. We lifted an entire island!',
              'Magus: The tower’s top floor touches the clouds. Be careful up there.',
              'Magus: I can still hear the sea draining off the isle.',
            ])
          : pick([
              'Magus: The Circle has been ready for centuries. We only need the King’s word.',
              'Magus: Ember, Rime, Earth… and Sky. The last dragon sleeps beneath the sea.',
              'Magus: Mind the runes. They bite.',
            ]),
      ],
    })),
    {
      x: 13,
      y: 17,
      spr: 'magus',
      talk: () => ['Gate Magus: Welcome to Arcanum. The King and Queen hold court straight ahead.'],
    },
    {
      x: 15,
      y: 17,
      spr: 'sorceress2',
      talk: () => ['Gate Magus: The Grand Library is in the west wing. The Circle of Magi is in the east.'],
    },
  ],
};

async function raiseIsle() {
  const f = S.flags;
  S.cut = true;
  for (const k in keys) keys[k] = false;
  steer = null;
  for (const n of NPCS)
    if (n.circle) {
      n.x = n.circle[0];
      n.y = n.circle[1];
      n.wander = null;
      n.ox = n.oy = 0;
    }
  S.cpos = { x: 23 * CT + 8, y: 7 * CT + 8 };
  S.cam = { x: 23 * CT + 8, y: 4 * CT + 8 };
  say('Every mage in Castle Arcanum gathers in the Circle of Magi…');
  await sleep(900);
  const scr = (x, y) => ({ x: x - (S.camOff ? S.camOff.x : 0), y: y - (S.camOff ? S.camOff.y : 0) }),
    ctr = scr(23 * CT + 8, 4 * CT + 8);
  say('The magi raise their staves and begin to chant.');
  await addFx(2600, (c, p) => {
    for (const [x, y] of MAGI_CIRCLE) {
      const a = scr(x * CT + 8, y * CT + 2);
      if (Math.random() < 0.5)
        part(a.x, a.y, {
          vx: (ctr.x - a.x) * 1.6,
          vy: (ctr.y - a.y) * 1.6,
          life: 0.6,
          c: pick(['#b48cff', '#86e0ff', '#ffffff']),
        });
    }
    c.globalAlpha = 0.25 + 0.25 * Math.sin(p * 20);
    c.strokeStyle = '#b48cff';
    c.beginPath();
    c.arc(ctr.x, ctr.y, 8 + p * 26, 0, 7);
    c.stroke();
    c.globalAlpha = 1;
  });
  flash('#ffffff', 900);
  shake();
  await sleep(700);
  f.islandUp = true;
  buildWorld();
  stage.classList.add('cutfx');
  await isleCine();
  stage.classList.remove('cutfx');
  flash('#ffffff', 600);
  enterInterior('arcanum', { x: 14 * CT + 8, y: 4 * CT + 8 });
  S.cut = false;
  saveGame();
  showDialog([
    'King Corvin: It is done. The Isle of Aether stands again, and the Tower of Aether with it. A hundred floors, with Zephyrion at the top.',
    'Queen Elowen: But beware. The tower’s winds turn back anything that flies. The Aurora cannot land on the isle.',
    'King Corvin: You will need a ship of the sea. King Aldous of Valemont has the finest shipwrights in the realm. Ask him to build you a port.',
  ]);
}

// #endregion
// #region the Tower of Aether
/* the Tower of Aether */
const TW_TIERS = [
  {
    p: 'Cloud',
    c: '#e8f8ff',
    m: 1,
    pal: {
      f: ['#d8d8e4', '#c4c4d4', '#ececf4'],
      r: ['#4a5a7a', '#7a8aaa', '#9aaac8', '#aabad8', '#3a4a6a'],
      g: ['#86e0ff', '#ffffff', '#3a8ab8'],
      slab: true,
    },
  },
  {
    p: 'Storm',
    c: '#6a7ab8',
    m: 1.5,
    pal: {
      f: ['#a8aab8', '#9698a8', '#bcbecc'],
      r: ['#2a3048', '#4a5470', '#5e6888', '#6a7494', '#22283a'],
      g: ['#ffe14a', '#ffffff', '#c8a020'],
      slab: true,
    },
  },
  {
    p: 'Thunder',
    c: '#ffe14a',
    m: 2.1,
    pal: {
      f: ['#d8c890', '#c4b47a', '#ece0a8'],
      r: ['#5a4a1e', '#7a6a34', '#9a8a4a', '#aa9a5a', '#4a3a14'],
      g: ['#ffe14a', '#fff6c0', '#c8a020'],
      slab: true,
    },
  },
  {
    p: 'Star',
    c: '#d8b8ff',
    m: 2.8,
    pal: {
      f: ['#b8a8d8', '#a494c4', '#ccbce8'],
      r: ['#3a2a5a', '#5a4a7a', '#6e5e90', '#7a6a9a', '#2a1a4a'],
      g: ['#ffffff', '#e8d8ff', '#b48cff'],
      slab: true,
    },
  },
  {
    p: 'Void',
    c: '#2a1a3a',
    m: 3.6,
    pal: {
      f: ['#4a3a5a', '#3e304e', '#5a4a6a'],
      r: ['#140c1e', '#24182e', '#30223e', '#3a2a4a', '#0a0610'],
      g: ['#ff5a8a', '#ffb8d8', '#a82a5a'],
      slab: true,
    },
  },
];
const TW_BASE = ['harpy', 'wisp', 'golem', 'spider', 'shade', 'yeti', 'crag', 'slug'];
Object.assign(BGS, {
  tower: { sky: ['#3a5ab8', '#c8e0f8'], far: '#e8f0f8', g: ['#c8c8d8', '#7a7a8a'], spk: ['#ffffff', '#9a9aac'] },
  storm: { sky: ['#1a1e38', '#5a6488'], far: '#2a3048', g: ['#8a8a9a', '#3a3a46'], spk: ['#ffe14a', '#9a9aac'] },
});
TW_TIERS.forEach((T, t) => {
  for (const b of TW_BASE) {
    const m = MON[b],
      nm = m.name.split(' ').pop();
    MON[`t${t}_${b}`] = {
      ...m,
      name: `${T.p} ${nm}`,
      hp: Math.round(m.hp * 1.3 * T.m),
      exp: Math.round(m.exp * 2.2 * T.m),
      gil: Math.round(m.gil * 2 * T.m),
      bg: t < 2 ? 'tower' : 'storm',
      atk: m.atk.map(a => ({
        ...a,
        lo: Math.round(a.lo * (0.9 + 0.35 * T.m)),
        hi: Math.round(a.hi * (0.9 + 0.35 * T.m)),
      })),
      pal: Object.fromEntries(Object.entries(m.pal).map(([k, v]) => [k, tintHex(v, T.c, 0.4)])),
    };
  }
});
for (const [n, t] of [
  [25, 1],
  [50, 2],
  [75, 3],
]) {
  const m = MON.yetiking,
    T = TW_TIERS[t];
  MON['tg' + n] = {
    ...m,
    name: `${T.p} Colossus`,
    towerBoss: n,
    hp: Math.round(m.hp * 2.2 * T.m),
    exp: Math.round(m.exp * 3 * T.m),
    gil: Math.round(m.gil * 4 * T.m),
    bg: 'storm',
    atk: m.atk.map(a => ({
      ...a,
      lo: Math.round(a.lo * (0.9 + 0.35 * T.m)),
      hi: Math.round(a.hi * (0.9 + 0.35 * T.m)),
    })),
    pal: Object.fromEntries(Object.entries(m.pal).map(([k, v]) => [k, tintHex(v, T.c, 0.5)])),
  };
}
MON.skyicon = {
  ...MON.frosticon,
  name: 'Zephyrion',
  pal: { h: '#ffd34a', B: '#e8e8f0', b: '#fff3c4', e: '#ff5a8a', t: '#ffffff', m: '#5ab8d8', M: '#86e0ff' },
};
MON.waystone = {
  name: 'Waystone',
  hp: 1,
  scale: 1,
  weak: [],
  pal: { a: '#86e0ff', b: '#e8f8ff', c: '#3a8ab8', d: '#5a5a6a' },
  map: ['...a...', '..aba..', '.aabaa.', '.aabca.', '..aca..', '..aca..', '..aca..', '.ddddd.', 'ddddddd'],
};
for (const k of ['waystone']) ((MON[k].h = MON[k].map.length), (MON[k].w = 7));
const TW_GEAR = { 20: 'genjihelm', 40: 'ultimaweapon', 60: 'holyrobe', 80: 'heroring' };
const TWG = {};
function towerGen(n) {
  if (!TWG[n])
    TWG[n] = caveGen(90001 + n * 131, 22 + ((n * 7) % 9), 16 + ((n * 3) % 5), {
      exit: n === 1,
      tower: true,
      chests: n % 10 === 0 ? 2 : 1,
      saves: n === 100 ? [0.4, 0.9] : [0.5],
      crystal: 0.05,
      rooms: 5,
      alcoves: 3,
      loops: 1,
      fill: 0.3,
    });
  return TWG[n];
}
function makeTowerFloor(n) {
  const r = towerGen(n),
    tier = Math.min(4, Math.floor((n - 1) / 20)),
    T = TW_TIERS[tier],
    links = {},
    chests = {},
    npcs = [];
  if (n > 1) {
    const p = towerGen(n - 1);
    links[r.up.x + ',' + r.up.y] = { to: 'tw' + (n - 1), x: p.back.x, y: p.back.y };
  }
  if (n < 100 && !(n % 25 === 0)) {
    const q = towerGen(n + 1);
    links[r.down.x + ',' + r.down.y] = { to: 'tw' + (n + 1), x: q.start.x, y: q.start.y };
  }
  if (n % 25 === 0 && n < 100) {
    const q = towerGen(n + 1);
    links[r.down.x + ',' + r.down.y] = { to: 'tw' + (n + 1), x: q.start.x, y: q.start.y };
    npcs.push({
      x: r.down.x,
      y: r.down.y,
      mon: 'tg' + n,
      when: () => !S.flags['tg' + n],
      talk: () => {
        bossFight(
          [`A ${MON['tg' + n].name} stands guard over the stairs!`, 'It raises fists the size of boulders.'],
          ['tg' + n]
        );
        return null;
      },
    });
  }
  if (n === 100)
    npcs.push({
      x: r.down.x,
      y: r.down.y,
      mon: 'skyicon',
      sc: 2,
      when: () => !S.flags.skyWyrm,
      talk: () => {
        bossFight(
          [
            'Wind screams across the summit. Lightning splits the clouds.',
            'Zephyrion, the Sky Dragon, wakes and descends on the heroes!',
          ],
          ['skywyrm']
        );
        return null;
      },
    });
  const loot = [
    { item: 'hipotion', n: 3 },
    { item: 'ether', n: 3 },
    { gil: 1500 * (tier + 1) },
    { item: 'xpotion', n: 2 },
    { item: 'hiether', n: 2 },
    { item: 'elixir', n: 1 },
    { item: 'remedy', n: 2 },
    { item: 'megalixir', n: 1 },
  ];
  r.chests.forEach((k, j) => {
    chests[k] =
      j === 0 && TW_GEAR[n] ? { gear: TW_GEAR[n] } : loot[(n * 7 + j * 3) % Math.min(loot.length, 3 + tier * 2)];
  });
  const sp = r.spots.slice(0, 6);
  if (n === 1 && sp[0])
    npcs.push({
      x: sp[0].x,
      y: sp[0].y,
      spr: 'magus',
      talk: () => {
        const top = Math.min(90, Math.floor((S.flags.towerMax || 1) / 10) * 10);
        if (top < 10)
          return [
            'Tower Warden: A hundred floors stand above you. Touch the waystone on the tenth floor, and I can send you there directly.',
          ];
        showDialog(
          [
            `Tower Warden: You have climbed as high as floor ${S.flags.towerMax}. I will send you to the waystone on floor ${top}.`,
          ],
          () => {
            const g = towerGen(top);
            enterInterior('tw' + top, { x: g.start.x * CT + 8, y: g.start.y * CT + 8 });
          }
        );
        return null;
      },
    });
  if (n % 10 === 0 && n < 100 && sp[0])
    npcs.push({
      x: sp[0].x,
      y: sp[0].y,
      mon: 'waystone',
      talk: function () {
        return wsBump(this);
      },
    });
  const fr = k => TW_BASE[(n * 3 + k * 5) % 8],
    id = k => `t${tier}_${fr(k)}`;
  return {
    id: 'tw' + n,
    name: `Tower of Aether ${n}F`,
    dungeon: true,
    pal: T.pal,
    w: r.grid[0].length,
    h: r.grid.length,
    entry: { x: r.start.x * CT + 8, y: r.start.y * CT + 8 },
    hello:
      n === 1
        ? 'The Tower of Aether. Wind howls through a hundred floors of white stone.'
        : n === 100
          ? 'The summit of the Tower of Aether. Storm clouds churn overhead.'
          : n % 10 === 0
            ? `Floor ${n}. A waystone glows here.`
            : `Floor ${n} of the Tower of Aether.`,
    build: () => r.grid.map(row => row.slice()),
    links,
    chests,
    npcs,
    enc: [[id(0)], [id(0), id(1)], [id(1), id(2), id(1)], [id(2), id(3)], [id(0), id(2), id(3)]],
    onEnter() {
      S.flags.towerMax = Math.max(S.flags.towerMax || 0, n);
    },
    ...(n === 1 ? { leave: 'Leave the tower', out: 'You step out onto the windswept isle.' } : {}),
  };
}
function ensureMap(id) {
  if (!MAPS[id] && id && id.startsWith('h_')) {
    const m = makeHouse(id);
    if (m) MAPS[id] = m;
  }
  if (!MAPS[id] && /^tw\d+$/.test(id)) {
    const n = +id.slice(2);
    if (n >= 1 && n <= 100) MAPS[id] = makeTowerFloor(n);
  }
  return MAPS[id];
}

// #endregion
// #region Zephyrion, the Sky Dragon
/* Zephyrion, the Sky Dragon */
const STORM = ['#ffffff', '#fff6c0', '#ffe14a', '#86e0ff', '#bfefff'];
async function cyclone() {
  banner('Cyclone');
  await addFx(1000, (c, p) => {
    for (let k = 0; k < 4; k++) {
      const a = p * 20 + k * 1.6,
        r = 30 - p * 10;
      part(212 + Math.cos(a) * r, 90 + Math.sin(a) * r * 1.4, {
        vx: -Math.sin(a) * 40,
        vy: Math.cos(a) * 40,
        life: 0.4,
        c: pick(STORM),
      });
    }
  });
  shake();
  for (const h of alive()) hurt(h, rnd(600, 700), 'mag');
  say('A cyclone tears through the party!');
  await sleep(400);
}
async function skyAct(d) {
  if (d.charging) {
    d.charging = false;
    d.lastInferno = d.turns;
    return breathAtk('Tempest', 1000, 1100, true, STORM, 'thunder');
  }
  if (d.turns - d.lastInferno >= 4) {
    d.charging = true;
    banner('');
    say('Zephyrion spreads its wings. Thunderheads boil around the tower…');
    await sleep(700);
    return;
  }
  const r = Math.random(),
    back = alive().filter(h => h.row === 'back');
  if (r < 0.22) return single('Gale Talon', 820, 920, '#e8f8ff');
  if (r < 0.38 && back.length) return dive(back);
  if (r < 0.54)
    return statusAtk({
      name: 'Siren Gale',
      lo: 300,
      hi: 360,
      all: true,
      type: 'mag',
      col: '#bfefff',
      st: 'confuse',
      ch: 0.25,
    });
  if (r < 0.76) return cyclone();
  return breathAtk('Lightning Breath', 560, 640, false, STORM, 'thunder');
}

// #endregion
// #region the magi's spells
/* the magi's spells */
async function doHero3(h, id, tg) {
  const d = S.dragon;
  switch (id) {
    case 'curaga': {
      await castPose(h, '#9df29a');
      for (const a of alive()) {
        healFx(a);
        heal(a, h.mag * 22 * rnd(0.95, 1.05));
      }
      await sleep(500);
      break;
    }
    case 'arise': {
      await castPose(h, '#ffffff');
      flash('#fff8d8', 300);
      healFx(tg);
      revive(tg, 1);
      await sleep(450);
      break;
    }
    case 'flare': {
      await castPose(h, '#ff9a3a', 380);
      await addFx(700, (c, p) => {
        const r = p * 40;
        c.globalAlpha = 1 - p;
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(DX, DY, r, 0, 7);
        c.fill();
        c.fillStyle = '#ff7a2a';
        c.beginPath();
        c.arc(DX, DY, r * 0.6, 0, 7);
        c.fill();
        c.globalAlpha = 1;
      });
      flash('#ffffff', 300);
      shake();
      hitDragon(h.mag * POW.flare * rnd(0.95, 1.05), null);
      await sleep(300);
      break;
    }
    case 'meteor': {
      await castPose(h, '#ff7a2a', 380);
      const tg2 = liveFoes();
      await addFx(1300, (c, p) => {
        c.fillStyle = `rgba(40,10,10,${0.4 * Math.sin(p * Math.PI)})`;
        c.fillRect(0, 0, W, H);
        for (let k = 0; k < 2; k++)
          part(rnd(0, 170), -4, { vx: rnd(30, 60), vy: rnd(150, 210), life: 0.7, c: pick(FIRE), s: 3 });
      });
      for (const f of tg2) fireFx(f.ax, f.ay);
      flash('#ffb03a', 400);
      shake();
      hitAll(h.mag * POW.meteor, null);
      await sleep(400);
      break;
    }
    case 'odin': {
      await castPose(h, '#c8c8d8', 300);
      await summonIntro('#c8c8d8');
      banner('Valgard · Severing Stroke');
      await addFx(700, (c, p) => {
        c.strokeStyle = '#ffffff';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(0, 40 + p * 60);
        c.lineTo(170 * p, 140 - p * 60);
        c.stroke();
        c.lineWidth = 1;
      });
      flash('#ffffff', 300);
      shake();
      eachFoe(f => {
        const boss = f.kind === 'wyrm' || (MON[f.kind] && MON[f.kind].boss);
        if (!boss && Math.random() < 0.25) {
          pop(f.ax, f.ay - 16, 'Cleaved!', 'lbl');
          hitDragon(f.hp, null, true);
        } else hitDragon(h.mag * POW.odin * rnd(0.95, 1.05), null);
      });
      await sleep(400);
      break;
    }
    case 'phoenix': {
      await castPose(h, '#ff7a2a', 300);
      await summonIntro('#ff7a2a');
      banner('Emberwing · Ashen Dawn');
      await addFx(1200, (c, p) => {
        for (let k = 0; k < 3; k++)
          part(rnd(185, 235), H, { vx: rnd(-10, 10), vy: rnd(-110, -60), life: 0.9, c: pick(FIRE) });
      });
      for (const x of S.heroes) {
        if (x.ko) revive(x, 0.5);
        else if (!x.stone) {
          healFx(x);
          heal(x, h.mag * 10);
        }
      }
      say('The party rises from the flames!');
      await sleep(400);
      break;
    }
    default:
      await doHero4(h, id, tg);
  }
}
// #endregion
