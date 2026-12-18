/* ---------- v3.22: the Chapel of the Tide in Coralhaven, and Ilse's night with the Seraph ---------- */
{
  const pW = promoReady;
  promoReady = function (k) {
    return k === 'white' ? false : pW(k);
  };
  var whiteReady = () => !promoted('white') && pW('white');
}
Object.assign(PROMO.white, {
  trial: null,
  who: 'the Seraph of Coralhaven',
  need: 'Grand Mend, level 20, and a night at the Coralhaven inn',
});

// #region the church in town: white stone, a steeple, and stained glass
/* the church in town: white stone, a steeple, and stained glass */
{
  const b0 = MAPS.coralhaven.build;
  MAPS.coralhaven.build = function () {
    const g = b0.call(this);
    const i = this.buildings.findIndex(b => b.x === 23 && b.y === 10);
    if (i >= 0) {
      this.buildings[i] = { x: 23, y: 10, w: 5, h: 5, door: 25, church: true };
      for (let y = 10; y < 15; y++) for (let x = 23; x < 28; x++) g[y][x] = 'H';
      g[14][25] = 'd';
    }
    return g;
  };
  const D = MAPS.coralhaven.doors;
  delete D['25,13'];
  D['25,14'] = { church: true };
}
{
  layer('interact', 'coralhaven@5329', function (ia9, tx, ty) {
    if (IM && IM.id === 'coralhaven' && !S.flags.solo && !npcAt(tx, ty)) {
      const D = (IM.doors || {})[tx + ',' + ty];
      if (D && D.church && CASTLE[ty][tx] === 'd') return enterInterior('chapel');
    }
    return ia9(tx, ty);
  });
}
function drawChurch(c, b) {
  const X = b.x * CT,
    Y = b.y * CT,
    w = b.w * CT,
    h = b.h * CT,
    f = (col, x, y, ww = 1, hh = 1) => {
      c.fillStyle = col;
      c.fillRect(X + x, Y + y, ww, hh);
    };
  const wy = 26;
  for (let y = 0; y < wy; y++) {
    const ins = Math.round((wy - 1 - y) * 0.55);
    f(y % 4 === 3 ? '#4a5a7a' : '#5a6a8a', ins, y, w - 2 * ins, 1);
    f('#3a4a6a', ins, y, 1, 1);
    f('#3a4a6a', w - ins - 1, y, 1, 1);
  }
  f('#ece6d8', 0, wy, w, h - wy);
  for (let y = wy + 3; y < h; y += 5) f('#d8d0c0', 0, y, w, 1);
  for (let y = wy; y < h; y += 5) for (let x = ((y / 5) % 2) * 6; x < w; x += 12) f('#d8d0c0', x, y, 1, 5);
  f('#c8bfae', 0, h - 2, w, 2);
  const glass = ['#e83a3a', '#3a6ae8', '#ffd34a', '#3ab86a', '#b048d8'];
  for (const gx of [5, w - 13]) {
    f('#5a5a6a', gx - 1, wy + 4, 10, 16);
    f('#5a5a6a', gx, wy + 3, 8, 1);
    for (let yy = 0; yy < 14; yy++)
      for (let xx = 0; xx < 8; xx++) {
        if (yy < 2 && (xx < 1 + (1 - yy) || xx > 6 - (1 - yy))) continue;
        f(glass[(Math.floor(xx / 2) + Math.floor(yy / 3)) % 5], gx + xx, wy + 5 + yy, 1, 1);
      }
    f('#3a3a4a', gx + 3, wy + 5, 1, 14);
    f('#3a3a4a', gx, wy + 11, 8, 1);
  }
  const dx = (b.door - b.x) * 16;
  f('#8a8070', dx, h - 20, 16, 20);
  f('#5a3418', dx + 2, h - 17, 12, 17);
  f('#8a5a2a', dx + 2, h - 18, 12, 2);
  f('#3a2010', dx + 7, h - 16, 2, 16);
  f('#e8c048', dx + 5, h - 9, 1, 2);
  f('#e8c048', dx + 10, h - 9, 1, 2);
  const sx = Math.round(w / 2) - 5,
    top = -30;
  f('#ece6d8', sx, top + 18, 10, wy - top - 18 + 2);
  f('#d8d0c0', sx + 9, top + 18, 1, wy - top - 18 + 2);
  const rc = [sx + 5, top + 28];
  for (let yy = -4; yy <= 4; yy++)
    for (let xx = -4; xx <= 4; xx++) {
      const d = Math.hypot(xx, yy);
      if (d <= 4.4) f(d > 3.4 ? '#5a5a6a' : glass[(Math.abs(xx) + Math.abs(yy)) % 5], rc[0] + xx, rc[1] + yy, 1, 1);
    }
  f('#ffffff', rc[0], rc[1], 1, 1);
  f('#3a2a1a', sx + 3, top + 19, 4, 4);
  f('#e8c048', sx + 4, top + 20, 2, 2);
  for (let y = 0; y < 16; y++) {
    const hw = Math.max(0, Math.round(y * 0.36));
    f('#4a5a7a', sx + 5 - hw, top + 2 + y, hw * 2 + 1, 1);
    f('#3a4a6a', sx + 5, top + 2 + y, hw + 1, 1);
  }
  f('#e8c048', sx + 5, top - 7, 1, 9);
  f('#e8c048', sx + 3, top - 4, 5, 1);
}
hook(
  'drawOverlays',
  'v3.22: the church in town: white stone, a steeple, and…',
  dov2 =>
    function (c) {
      if (!IM || !(IM.buildings || []).some(b => b.church)) return dov2(c);
      const all = IM.buildings;
      IM.buildings = all.filter(b => !b.church);
      try {
        dov2(c);
      } finally {
        IM.buildings = all;
      }
      for (const b of all) if (b.church) drawChurch(c, b);
    }
);

// #endregion
// #region inside: pews, a red runner, an altar, and the great windows
/* inside: pews, a red runner, an altar, and the great windows */
MAPS.chapel = {
  id: 'chapel',
  name: 'Chapel of the Tide',
  dynamic: true,
  w: 13,
  h: 15,
  parent: 'coralhaven',
  parentPos: { x: 25 * CT + 8, y: 15 * CT + 8 },
  entry: { x: 6 * CT + 8, y: 13 * CT + 8 },
  leave: 'Step outside',
  hello: 'The Chapel of the Tide. Light falls through the stained glass in bands of red, gold and blue.',
  rooms: [{ n: 'Chapel of the Tide', x0: 0, y0: 0, x1: 12, y1: 14 }],
  build() {
    const g = gridFill(this.w, this.h, 'u');
    for (let x = 0; x < this.w; x++) {
      g[0][x] = '`';
      g[1][x] = '`';
      g[this.h - 1][x] = '`';
    }
    for (let y = 0; y < this.h; y++) {
      g[y][0] = '`';
      g[y][this.w - 1] = '`';
    }
    for (const x of [5, 6, 7]) g[3][x] = '`';
    for (const y of [6, 8, 10]) for (const x of [2, 3, 4, 8, 9, 10]) g[y][x] = '`';
    g[this.h - 1][6] = S.flags.vision ? '`' : 'E';
    return g;
  },
  get npcs() {
    return S.flags.vision ? CHAPEL_VISION : CHAPEL_DAY;
  },
};
function chapelArt(c) {
  const f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    },
    T = CT,
    Wd = 13 * T,
    Hd = 15 * T,
    glass = ['#e83a3a', '#3a6ae8', '#ffd34a', '#3ab86a', '#b048d8', '#86e0ff'];
  f('#cfc6b4', 0, 0, Wd, Hd);
  for (let y = 2 * T; y < 14 * T; y += 8)
    for (let x = ((y / 8) % 2) * 8; x < Wd; x += 16) {
      f('#c2b9a6', x, y, 16, 1);
      f('#c2b9a6', x, y, 1, 8);
    }
  f('#e8e2d4', 0, 0, Wd, 2 * T);
  f('#d8d0c0', 0, 2 * T - 2, Wd, 2);
  for (let y = 0; y < Hd; y++) {
    f('#e8e2d4', 0, y, T, 1);
    f('#e8e2d4', Wd - T, y, T, 1);
  }
  f('#d8d0c0', T - 2, 0, 2, Hd);
  f('#d8d0c0', Wd - T, 0, 2, Hd);
  f('#e8e2d4', 0, Hd - T, Wd, T);
  const win = (x, y, w, h) => {
    f('#5a5a6a', x - 1, y - 1, w + 2, h + 2);
    for (let yy = 0; yy < h; yy++)
      for (let xx = 0; xx < w; xx++) {
        const a = yy < w / 2 ? Math.hypot(xx - (w - 1) / 2, yy - w / 2) > w / 2 : false;
        if (a) {
          f('#e8e2d4', x + xx, y + yy, 1, 1);
          continue;
        }
        f(glass[(Math.floor(xx / 2) * 3 + Math.floor(yy / 3)) % 6], x + xx, y + yy, 1, 1);
      }
    f('#3a3a4a', x + Math.floor(w / 2), y + 2, 1, h - 2);
    for (let yy = 6; yy < h; yy += 6) f('#3a3a4a', x, y + yy, w, 1);
  };
  win(2 * T, 4, 10, 24);
  win(Wd - 2 * T - 10, 4, 10, 24);
  const rc = [Wd / 2, 15];
  for (let yy = -11; yy <= 11; yy++)
    for (let xx = -11; xx <= 11; xx++) {
      const d = Math.hypot(xx, yy);
      if (d > 11.4) continue;
      if (d > 10) f('#5a5a6a', rc[0] + xx, rc[1] + yy, 1, 1);
      else {
        const ang = Math.atan2(yy, xx) + Math.PI,
          seg = Math.floor(ang / (Math.PI / 4));
        f(d < 3 ? '#ffffff' : d < 5 ? '#ffd34a' : glass[(seg + (d > 7 ? 2 : 0)) % 6], rc[0] + xx, rc[1] + yy, 1, 1);
      }
    }
  for (let s = 0; s < 8; s++) {
    const a = (s * Math.PI) / 4;
    for (let r = 3; r < 10.5; r += 0.5)
      f('#3a3a4a', Math.round(rc[0] + Math.cos(a) * r), Math.round(rc[1] + Math.sin(a) * r), 1, 1);
  }
  for (const y of [5 * T, 8 * T, 11 * T]) {
    win(3, y - 6, 8, 14);
    win(Wd - 11, y - 6, 8, 14);
  }
  f('#8a1a2a', 6 * T + 2, 4 * T, T - 4, 10 * T);
  f('#a82a3a', 6 * T + 3, 4 * T, 1, 10 * T);
  f('#a82a3a', 7 * T - 4, 4 * T, 1, 10 * T);
  f('#e8c048', 6 * T + 2, 4 * T, T - 4, 1);
  f('#8a1a2a', 2 * T, 2 * T + 4, 9 * T, 2);
  f('#e8e2d4', 5 * T, 3 * T, 3 * T, T);
  f('#ffffff', 5 * T, 3 * T, 3 * T, 4);
  f('#e8c048', 5 * T, 3 * T + 4, 3 * T, 1);
  f('#c8bfae', 5 * T, 4 * T - 2, 3 * T, 2);
  f('#b8302a', 6 * T + 4, 3 * T + 5, 8, 9);
  f('#e8c048', 6 * T + 7, 3 * T + 6, 2, 7);
  f('#e8c048', 6 * T + 5, 3 * T + 8, 6, 1);
  for (const cx of [5 * T + 3, 8 * T - 4]) {
    f('#e8c048', cx, 3 * T - 6, 2, 6);
    f('#ffffff', cx, 3 * T - 10, 2, 4);
    f('#ffd34a', cx, 3 * T - 12, 2, 2);
  }
  for (const y of [6, 8, 10])
    for (const x0 of [2, 8]) {
      const X = x0 * T,
        Y = y * T;
      f('#5a3418', X, Y + 2, 3 * T, 12);
      f('#8a5a2a', X, Y + 2, 3 * T, 3);
      f('#6a4220', X, Y + 9, 3 * T, 2);
      f('#3a2010', X, Y + 13, 3 * T, 1);
      f('#3a2010', X + 1, Y + 5, 2, 9);
      f('#3a2010', X + 3 * T - 3, Y + 5, 2, 9);
    }
  f('#6a4220', 6 * T, Hd - T, T, T);
  f('#5a3418', 6 * T + 2, Hd - T, T - 4, T);
}
hook(
  'drawOverlays',
  'v3.22: inside: pews, a red runner, an altar, and the…',
  dov3 =>
    function (c) {
      dov3(c);
      if (IM && IM.id === 'chapel') chapelArt(c);
    }
);

// #endregion
// #region the Seraph
/* the Seraph */
MON.seraph = {
  name: 'Seraph',
  scale: 1,
  pal: {
    w: '#ffffff',
    W: '#d8e4f0',
    h: '#ffd34a',
    s: '#f0d0b0',
    e: '#3a6ae8',
    r: '#f4f0ff',
    R: '#c8c0e8',
    y: '#ffe9a0',
  },
  map: [
    '......hhhh......',
    '.....h....h.....',
    '......hhhh......',
    'WW....yyyy....WW',
    'WwW...ysss...WwW',
    '.WwW..seses.WwW.',
    '.WwwW.ssss.WwwW.',
    '..WwwWrrrrWwwW..',
    '..WwwwrRrrwwwW..',
    '...WwwrrrRwwW...',
    '....WwrrrrrW....',
    '......rRrrr.....',
    '......rrrRr.....',
    '.....rrrrrrr....',
    '.....rRrrrRr....',
    '....rrrrrrrrr...',
  ],
};
MON.seraph.h = MON.seraph.map.length;
MON.seraph.w = 16;
const seraphGlow = (n, sx, sy) => {
  const pul = 0.8 + 0.2 * Math.sin(S.t * 2.4),
    cy = sy - 12,
    g = ctx.createRadialGradient(sx, cy, 2, sx, cy, 34);
  g.addColorStop(0, `rgba(255,244,200,${0.55 * pul})`);
  g.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = g;
  ctx.fillRect(sx - 34, cy - 34, 68, 68);
  for (let k = 0; k < 3; k++) {
    const a = S.t * 0.7 + k * 2.1,
      r = 14 + Math.sin(S.t * 1.3 + k) * 3;
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.fillRect(Math.round(sx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.6), 1, 1);
  }
};
// #endregion
// #region v3.117: birds also drop eggs at the end of battle (the Harpy Queen leaves a…
/* v3.117: birds also drop eggs at the end of battle (the Harpy Queen leaves a whole clutch) */
const BIRDS = new Set(['harpy', 'seaharpy', 'thunderbird', 'phoenix', 'skhawk', 'skowl', 'skroc', 'harpyqueen']);
hook(
  'rollDrops',
  'v3.22: v3.117: birds also drop eggs at the end of…',
  rd3 =>
    function (f) {
      const got = rd3(f);
      const k = f.kind || '',
        base = monBase(k).replace(/^sk\d_/, '');
      if (!BIRDS.has(base)) return got;
      const n = base === 'harpyqueen' ? 6 : 1,
        B = foodBag();
      B.egg = (B.egg || 0) + n;
      logFood('egg', n);
      got.push(foodName('egg') + (n > 1 ? ' ×' + n : ''));
      return got;
    }
);
// #endregion
// #region v3.116.3: Sister Marisol wears a black-and-white habit
/* v3.116.3: Sister Marisol wears a black-and-white habit */
NPCSPR.nun = {
  pal: VPAL({ v: '#16161e', w: '#f4f4f8', b: '#22222c', c: '#ffd34a', k: '#0e0e14' }),
  map: [
    '...vvvvv....',
    '..vvwwwvv...',
    '.vvwesewvv..',
    '.vvwssswvv..',
    '.vvvwwwvvv..',
    '.vvbwwwbvv..',
    '.vsbbcbbsv..',
    '..bbbcbbb...',
    '..bbbbbbb...',
    '.bbbbbbbbb..',
    '.bbbbbbbbb..',
    '..kk...kk...',
  ],
};
const CHAPEL_DAY = [
  {
    x: 6,
    y: 4,
    spr: 'nun',
    talk: () => {
      const w = S.heroes.find(h => h.key === 'white');
      return [
        'Sister Marisol: Welcome to the Chapel of the Tide. Sailors come here to pray before they go out, and again when they come home.',
        ...(promoted('white')
          ? [
              'Sister Marisol: There is a light about you, Ilse. I think you have already met the one who keeps this place.',
            ]
          : w && w.lv >= 20 && w.skills.includes('curaga')
            ? [
                'Sister Marisol: You are a healer, aren’t you? Our old stories say the Seraph of the Tide visits healers in the night.',
                'Sister Marisol: Stay a night at the inn. If you are called, you will know.',
              ]
            : [
                'Sister Marisol: Our old stories say the Seraph of the Tide calls on healers who have mastered Grand Mend. They say she comes in the night.',
              ]),
      ];
    },
  },
  {
    x: 3,
    y: 12,
    spr: 'man',
    talk: () => [
      'Fisherman: I lit a candle for my brother’s boat. Three days late. The Sister says to keep faith, so I am keeping it.',
    ],
  },
];
const CHAPEL_VISION = [
  {
    x: 6,
    y: 4,
    mon: 'seraph',
    sc: 1,
    glow: seraphGlow,
    talk: () => {
      seraphTalk();
      return null;
    },
  },
];

// #endregion
// #region SERAPH_TRIALS: see ../data/0469-seraph-trials.js
/* SERAPH_TRIALS: see ../data/0469-seraph-trials.js */
async function seraphTalk() {
  const f = S.flags,
    h = S.heroes.find(x => x.key === 'white');
  if (!h || f.seraphBusy) return;
  f.seraphBusy = true;
  const say2 = lines => new Promise(r => showDialog(lines, r));
  try {
    await say2([
      'Seraph: Be still, child. You are not dreaming, and you are not in danger.',
      'Seraph: I am the Seraph of the Tide. I keep watch over those who heal.',
      'Seraph: A High Cleric’s magic is not her own. It is lent to her. With it come three duties: to mend what is broken, to shelter the weak, and to speak the truth even when it costs her.',
      'Seraph: A High Cleric heals friend and stranger alike, and sometimes her enemies. She does not choose who deserves the light.',
      'Seraph: Before I give you the light in full, I must see your heart. I will ask you five things. There are no tricks here. Answer as you truly would.',
    ]);
    for (let i = 0; i < SERAPH_TRIALS.length; i++) {
      const t = SERAPH_TRIALS[i],
        c = await askChoice(t.q, t.o);
      if (c !== t.ok) {
        await say2([
          t.why[c] || 'Seraph: That is not the answer of a healer.',
          'Seraph: Not yet, Ilse. There is no shame in it. Rest, and when your heart is ready, I will call you again.',
        ]);
        return seraphWake(false);
      }
      if (i < SERAPH_TRIALS.length - 1)
        await say2([
          [
            'Seraph: Yes. Mercy, and justice beside it.',
            'Seraph: Yes. The light goes where the need is greatest.',
            'Seraph: Yes. The truth, even when it costs you.',
            'Seraph: Yes. Gratitude shared is gratitude doubled.',
          ][i],
        ]);
    }
    await say2([
      'Seraph: Yes. Some sorrow cannot be healed, only shared.',
      'Seraph: You have answered with your whole heart, Ilse.',
      'Seraph: Then receive the light in full. Mend. Shelter. Speak true.',
    ]);
    seraphWake(true);
  } finally {
    f.seraphBusy = false;
  }
}
async function seraphWake(passed) {
  const f = S.flags;
  await addFx(1400, (c, p) => {
    c.fillStyle = `rgba(255,250,235,${Math.min(1, p * 1.4)})`;
    c.fillRect(0, 0, W, H);
  });
  f.vision = false;
  enterInterior('coralhaven', { x: 4 * CT + 8, y: 15 * CT + 8 });
  toMorning();
  for (const h of S.heroes) {
    h.ko = false;
    h.hp = h.maxhp;
    h.mp = h.maxmp;
    h.poison = h.stone = h.confuse = false;
  }
  flash('#ffffff', 700);
  renderMenu();
  if (passed) {
    f.seraphNight = f.day;
    promote('white');
  } else {
    f.seraphFail = (f.seraphFail || 0) + 1;
    saveGame();
    showDialog([
      'Ilse wakes at the inn with a start. Morning light is coming through the window, and the others are still asleep.',
      'Was it a dream? Her hands are warm, as if someone had been holding them.',
    ]);
  }
}
// #endregion
// #region the call: a night at the Coralhaven inn
/* the call: a night at the Coralhaven inn */
{
  const ir7 = innRest;
  innRest = async function () {
    const g0 = S.gil,
      id0 = IM && IM.id;
    const r = await ir7();
    if (
      id0 === 'coralhaven' &&
      S.gil < g0 &&
      !S.flags.solo &&
      S.scene === 'castle' &&
      IM &&
      IM.id === 'coralhaven' &&
      whiteReady()
    )
      await seraphCall();
    return r;
  };
}
async function seraphCall() {
  const f = S.flags,
    h = S.heroes.find(x => x.key === 'white');
  if (!h) return;
  await new Promise(r => showDialog(['That night, Ilse dreams of bells ringing under the sea…'], r));
  await addFx(1200, (c, p) => {
    c.fillStyle = `rgba(6,6,24,${p})`;
    c.fillRect(0, 0, W, H);
  });
  toNightfall();
  S.flags.clock = 2 * 60;
  f.vision = true;
  enterInterior('chapel', { x: 3 * CT + 8, y: 13 * CT + 8 });
  saveGame();
  showDialog([
    `${h.name} wakes on a cold stone floor. The inn is gone.`,
    'She is in the chapel, alone. Moonlight pours through the stained glass, and the others are nowhere to be found.',
    'At the altar, something is shining.',
  ]);
}
hook(
  'leaveCastle',
  'v3.22: the call: a night at the Coralhaven inn',
  lc8 =>
    function () {
      if (IM && IM.id === 'chapel' && S.flags.vision) {
        say('The doors will not open. A soft light draws Ilse back toward the altar.');
        return;
      }
      return lc8();
    }
);
{
  layer('tickClock', 'chapel@5426', function (tk9, dt) {
    if (S.flags && S.flags.vision && IM && IM.id === 'chapel') {
      const c = S.flags.clock;
      tk9(dt);
      S.flags.clock = c;
      return;
    }
    tk9(dt);
  });
}
// #endregion
