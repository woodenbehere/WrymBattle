/* ---------- v3.24: steeple drawn over walkers behind it, the confessional, holy water, and Our Lady's rose garden ---------- */
MON.blank = { name: '', scale: 1, pal: {}, map: ['.'], w: 1, h: 1 };
// #region the steeple rises above the church roof, so anyone walking behind it must…
/* the steeple rises above the church roof, so anyone walking behind it must pass behind it */
let steepleC = null;
{
  layer('castleRender', 'canvas@5473', function (cr2) {
    cr2();
    if (!IM || !S.camOff) return;
    const b = (IM.buildings || []).find(q => q.church);
    if (!b) return;
    if (!steepleC || steepleC.b !== b) {
      const cv = document.createElement('canvas');
      cv.width = b.w * CT;
      cv.height = 40;
      const c = cv.getContext('2d');
      c.translate(-b.x * CT, -(b.y * CT - 40));
      drawChurch(c, b);
      steepleC = { cv, b };
    }
    ctx.drawImage(steepleC.cv, b.x * CT - S.camOff.x, b.y * CT - 40 - S.camOff.y);
  });
}

// #endregion
// #region the rose garden and Mary's statue, right of the church door
/* the rose garden and Mary's statue, right of the church door */
const ROSE_BEDS = [
    [26, 15],
    [28, 15],
    [28, 14],
  ],
  MARY_AT = [27, 15];
{
  const b1 = MAPS.coralhaven.build;
  MAPS.coralhaven.build = function () {
    const g = b1.call(this);
    for (const [x, y] of [...ROSE_BEDS, MARY_AT]) g[y][x] = '`';
    return g;
  };
}
function roseGardenArt(c) {
  const f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    },
    T = CT;
  for (const [tx, ty] of [...ROSE_BEDS, MARY_AT]) {
    const X = tx * T,
      Y = ty * T;
    f('#5aa848', X, Y, T, T);
    f('#7a5a3a', X, Y + T - 3, T, 3);
    f('#9a7a52', X, Y + T - 3, T, 1);
    f('#6a4a2a', X, Y + 3, T, 10);
  }
  const bush = (X, Y, s) => {
    f('#2a6a2a', X + 1, Y + 4, 14, 9);
    f('#3a8a34', X + 2, Y + 3, 12, 8);
    f('#4aa040', X + 3, Y + 4, 4, 2);
    f('#4aa040', X + 9, Y + 6, 3, 2);
    const rs = [
      [3, 5],
      [7, 4],
      [11, 5],
      [5, 8],
      [10, 9],
      [2, 10],
      [13, 9],
      [8, 7],
    ];
    rs.forEach(([x, y], i) => {
      const col = (i + s) % 3 === 0 ? '#f07a9a' : '#d8283a';
      f(col, X + x, Y + y, 2, 2);
      f(i % 2 ? '#ff9ab0' : '#ff5a6a', X + x, Y + y, 1, 1);
    });
  };
  for (const [tx, ty] of ROSE_BEDS) bush(tx * T, ty * T, tx + ty);
  const X = MARY_AT[0] * T,
    Y = MARY_AT[1] * T;
  f('#2a6a2a', X, Y + 7, 4, 6);
  f('#d8283a', X + 1, Y + 8, 2, 2);
  f('#2a6a2a', X + 12, Y + 7, 4, 6);
  f('#f07a9a', X + 13, Y + 9, 2, 2);
  f('#8a8a9a', X + 4, Y + 9, 8, 4);
  f('#b8b8c8', X + 4, Y + 9, 8, 1);
  f('#6a6a7a', X + 3, Y + 12, 10, 1);
  const mx = X + 5,
    my = Y - 9;
  f('#ffd34a', mx + 1, my - 2, 4, 1);
  f('#ffd34a', mx, my - 1, 1, 1);
  f('#ffd34a', mx + 5, my - 1, 1, 1);
  f('#f4f0e6', mx + 1, my, 4, 4);
  f('#eac8a8', mx + 2, my + 1, 2, 2);
  f('#5a8ad8', mx, my + 1, 1, 5);
  f('#5a8ad8', mx + 5, my + 1, 1, 5);
  f('#5a8ad8', mx + 1, my + 4, 1, 1);
  f('#5a8ad8', mx + 4, my + 4, 1, 1);
  f('#f4f0e6', mx + 1, my + 4, 4, 13);
  f('#e0dcd0', mx + 3, my + 8, 1, 9);
  f('#eac8a8', mx + 2, my + 6, 2, 2);
  f('#3a6ac0', mx, my + 6, 1, 12);
  f('#3a6ac0', mx + 5, my + 6, 1, 12);
  f('#5a8ad8', mx + 1, my + 16, 4, 1);
  f('#d8283a', mx + 2, my + 17, 2, 1);
}
hook(
  'drawOverlays',
  'v3.24: the rose garden and Mary’s statue, right of the…',
  dov5 =>
    function (c) {
      dov5(c);
      if (IM && IM.id === 'coralhaven') roseGardenArt(c);
    }
);
MAPS.coralhaven.npcs.push({
  x: MARY_AT[0],
  y: MARY_AT[1],
  mon: 'blank',
  talk: () => [
    'A small white statue of Mary stands among the roses, her hands folded and her mantle painted sea blue.',
    'Someone has left a fresh red rose at her feet.',
  ],
});

// #endregion
// #region inside: the confessional at the back, its line in the back pew, and the holy…
/* inside: the confessional at the back, its line in the back pew, and the holy water by the door */
{
  const cb2 = MAPS.chapel.build;
  MAPS.chapel.build = function () {
    const g = cb2.call(this);
    for (const y of [12, 13]) for (const x of [9, 10, 11]) g[y][x] = '`';
    g[13][5] = '`';
    return g;
  };
}
function chapelFixturesArt(c) {
  const f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    },
    T = CT;
  {
    const X = 9 * T,
      Y = 12 * T - 2,
      W = 3 * T,
      Hh = 2 * T + 2;
    f('#2a1808', X, Y, W, Hh);
    f('#6a3e1a', X + 1, Y + 1, W - 2, Hh - 2);
    f('#8a5a2a', X + 1, Y + 1, W - 2, 3);
    f('#a8703a', X + 1, Y + 1, W - 2, 1);
    for (const [dx, cur] of [
      [3, 1],
      [18, 0],
      [33, 1],
    ]) {
      const DX = X + dx,
        DY = Y + 7;
      f('#2a1808', DX - 1, DY - 1, 14, Hh - 8);
      if (cur) {
        f('#7a1a2a', DX, DY, 12, Hh - 10);
        for (let k = 1; k < 12; k += 3) f('#a82a3a', DX + k, DY, 1, Hh - 10);
        f('#e8c048', DX, DY, 12, 1);
      } else {
        f('#5a3418', DX, DY, 12, Hh - 10);
        f('#8a5a2a', DX + 1, DY + 1, 4, Hh - 12);
        f('#8a5a2a', DX + 7, DY + 1, 4, Hh - 12);
        f('#e8c048', DX + 5, DY + 5, 2, 7);
        f('#e8c048', DX + 3, DY + 7, 6, 1);
        f('#e8c048', DX + 10, DY + 16, 1, 2);
      }
    }
    f('#e8c048', X + W / 2 - 1, Y - 8, 2, 8);
    f('#e8c048', X + W / 2 - 3, Y - 6, 6, 2);
    f('#ff4a4a', X + W / 2 - 1, Y + 3, 2, 2);
  }
  {
    const X = 5 * T,
      Y = 13 * T;
    f('#9a9aac', X + 5, Y + 7, 6, 8);
    f('#c8c8d8', X + 6, Y + 7, 2, 8);
    f('#7a7a8a', X + 4, Y + 14, 8, 2);
    f('#b8b8c8', X + 1, Y + 2, 14, 6);
    f('#e8e8f0', X + 1, Y + 2, 14, 1);
    f('#7a7a8a', X + 2, Y + 7, 12, 1);
    f('#4a8ad8', X + 3, Y + 3, 10, 3);
    f('#8ac8f8', X + 4, Y + 3, 4, 1);
    f('#ffffff', X + 10, Y + 4, 1, 1);
    f('#e8c048', X + 7, Y - 3, 2, 5);
    f('#e8c048', X + 6, Y - 2, 4, 1);
  }
}
hook(
  'drawOverlays',
  'v3.24: inside: the confessional at the back, its line…',
  dov6 =>
    function (c) {
      dov6(c);
      if (IM && IM.id === 'chapel') chapelFixturesArt(c);
    }
);
{
  let hwT = 0;
  const holyWater = {
    x: 5,
    y: 13,
    mon: 'blank',
    talk: () => {
      const now = performance.now();
      for (const h of S.heroes) {
        h.ko = false;
        h.hp = h.maxhp;
        h.mp = h.maxmp;
        h.poison = h.stone = h.confuse = false;
      }
      if (now - hwT > 1500) {
        hwT = now;
        flash('#cfe8ff', 500);
      }
      renderMenu();
      saveGame();
      return [
        S.flags.vision
          ? 'Ilse dips her fingers in the holy water and makes the sign of the cross.'
          : 'The party dips their fingers in the holy water and makes the sign of the cross.',
        'HP and MP are fully restored, and every ailment is washed away.',
      ];
    },
  };
  const conf = () => [
    'A small light glows above the middle door. Father Anselm is hearing confessions.',
    'The curtained side doors are for penitents. The line waits its turn in the back pew.',
  ];
  const PEN = [
    {
      x: 8,
      y: 10,
      spr: 'elder',
      get oy() {
        return -7;
      },
      set oy(v) {},
      when: () => !isNight(),
      talk: () => [
        'Old man: I have been coming to this booth for sixty years. Father Anselm has heard it all from me, twice.',
      ],
    },
    {
      x: 9,
      y: 10,
      spr: 'woman',
      get oy() {
        return -7;
      },
      set oy(v) {},
      when: () => !isNight(),
      talk: () => ['Woman: I’m next, I think. I’ve been rehearsing what to say since breakfast.'],
    },
    {
      x: 10,
      y: 10,
      spr: 'farmer',
      get oy() {
        return -7;
      },
      set oy(v) {},
      when: () => !isNight(),
      talk: () => ['Sailor: Ship leaves at dawn. A man ought to go out with a clean slate.'],
    },
  ];
  CHAPEL_DAY.push(holyWater, ...PEN, ...[9, 10, 11].map(x => ({ x, y: 12, mon: 'blank', talk: conf })));
  CHAPEL_VISION.push(
    holyWater,
    ...[9, 10, 11].map(x => ({ x, y: 12, mon: 'blank', talk: () => ['The confessional is dark and empty tonight.'] }))
  );
}
// #endregion
// #region the back pew's front stays in front of the people sitting in it
/* the back pew's front stays in front of the people sitting in it */
{
  layer('castleRender', 'chapel@5516', function (cr3) {
    cr3();
    if (!IM || IM.id !== 'chapel' || !S.camOff || S.flags.vision || isNight()) return;
    const X = 8 * CT - S.camOff.x,
      Y = 10 * CT - S.camOff.y,
      T = CT,
      f = (col, x, y, w = 1, h = 1) => {
        ctx.fillStyle = col;
        ctx.fillRect(X + x, Y + y, w, h);
      };
    f('#5a3418', 0, 7, 3 * T, 7);
    f('#8a5a2a', 0, 6, 3 * T, 2);
    f('#6a4220', 0, 9, 3 * T, 2);
    f('#3a2010', 0, 13, 3 * T, 1);
    f('#3a2010', 1, 7, 2, 7);
    f('#3a2010', 3 * T - 3, 7, 2, 7);
  });
}
async function dungeonEncounter(form) {
  S.battleReturn = 'castle';
  S.transIn = true;
  S.scene = 'trans';
  for (const k in keys) keys[k] = false;
  steer = null;
  S.world.moving = false;
  for (let i = 0; i < 2; i++) {
    flash('#ffffff', 140);
    await sleep(170);
  }
  await addFx(650, (c, p) => {
    pixelate(c, 1 + p * 15);
    c.fillStyle = `rgba(0,0,0,${p})`;
    c.fillRect(0, 0, W, H);
  });
  startBattle(form);
  flash('#000000', 450);
}
async function dungeonCamp() {
  if (!onSave()) return say('You can only camp on a save circle.');
  if (!S.items.tent) return say('You need a Tent. Item shops sell them.');
  S.items.tent--;
  S.resting = true;
  renderMenu();
  await dungeonCampScene(5600);
  for (const h of S.heroes) {
    h.ko = false;
    h.hp = h.maxhp;
    h.mp = h.maxmp;
    h.poison = h.stone = h.confuse = false;
  }
  toMorning();
  S.resting = false;
  say((S._dcText ? S._dcText + ' ' : '') + 'Rested and ready: HP and MP fully restored.');
  S._dcText = null;
  renderMenu();
  saveGame();
}
async function frostAct(d) {
  if (d.charging) {
    d.charging = false;
    d.lastInferno = d.turns;
    return breathAtk('Blizzard', 900, 1000, true, ICE, 'ice');
  }
  if (d.turns - d.lastInferno >= 4) {
    d.charging = true;
    banner('');
    say('Frostfang rears back. The air turns bitterly cold…');
    await sleep(700);
    return;
  }
  const r = Math.random(),
    front = alive().filter(h => h.row === 'front');
  if (r < 0.28) return single('Glacial Claw', 680, 780, '#bfefff');
  if (r < 0.45 && front.length) return tailLash(front);
  if (r < 0.62) return iceSpikes();
  return breathAtk('Frost Breath', 480, 560, false, ICE, 'ice');
}
async function iceSpikes() {
  banner('Ice Spikes');
  const t = pickTarget();
  for (let k = 0; k < 3; k++) {
    frostFx(t.x - 4, t.y - 8);
    await sleep(160);
  }
  hurt(t, rnd(560, 660), 'mag', 'ice');
  await sleep(300);
}
// #endregion
