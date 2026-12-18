/* ---------- v3.2: the Blood Moon — every other full moon the dead walk ---------- */
const moonAt = d => ((d || 1) + 13) % 15,
  cycleAt = d => Math.floor(((d || 1) + 13) / 15);
const bloodDay = d => d >= 1 && moonAt(d) === 7 && cycleAt(d) % 2 === 1;
function bloodNight() {
  const m = clockMin(),
    d = S.flags.day || 1;
  return m >= 18 * 60 ? (bloodDay(d) ? d : 0) : m < 7 * 60 ? (bloodDay(d - 1) ? d - 1 : 0) : 0;
}
const bloodTonight = () => !!bloodNight();
const isBloodMoon = () => isNight() && bloodTonight();
function nextBlood(from) {
  for (let d = Math.max(1, from); d < from + 130; d++) if (bloodDay(d)) return d;
  return 0;
}
const ZOMBIES = ['zombie', 'ghoul', 'zknight'];
const zKills = () => ZOMBIES.reduce((n, k) => n + (S.kills[k] || 0), 0);
function inValley(px, py) {
  const v = WORLD.valley;
  if (!v) return false;
  const tx = Math.floor(px / TS),
    ty = Math.floor(py / TS);
  return tx >= v.bx && tx < v.bx + 11 && ty >= v.by && ty < v.by + 9;
}

// #region names and the sky readout
/* names and the sky readout */
hook(
  'moonName',
  'v3.2: names and the sky readout',
  mn0 =>
    function (i) {
      if ((i === undefined || i === moonIx()) && bloodTonight()) return 'Blood Moon';
      return mn0(i === undefined ? moonIx() : i);
    }
);
hook(
  'skyText',
  'v3.2: names and the sky readout',
  st0 =>
    function () {
      let s = st0();
      const d = S.flags.day || 1;
      if (!bloodTonight()) {
        const nb = nextBlood(d);
        if (nb && nb - d <= 7)
          s += nb === d ? ' · Blood Moon tonight!' : ` · Blood Moon in ${nb - d} day${nb - d > 1 ? 's' : ''}`;
      }
      return s;
    }
);

// #endregion
// #region the moon rising red
/* the moon rising red */
{
  layer('tickClock', 'map@3528', function (tc0, dt) {
    tc0(dt);
    const f = S.flags,
      b = bloodNight();
    if (b && isNight() && f.bloodSaid !== b) {
      f.bloodSaid = b;
      if (S.scene === 'map' || S.scene === 'castle')
        say('The moon rises red… a Blood Moon! The dead are walking, and the gates are shut.');
    }
    if (!b && f.bloodSaid && f.bloodOver !== f.bloodSaid && clockMin() >= 5 * 60 && clockMin() < 12 * 60) {
      f.bloodOver = f.bloodSaid;
      if (S.scene === 'map' || S.scene === 'castle')
        say('Dawn breaks and the red moon sets. The dead sink back into the earth.');
    }
  });
}

// #endregion
// #region the dead
/* the dead */
Object.assign(MON, {
  zombie: {
    name: 'Zombie',
    hp: 3000,
    exp: 140,
    gil: 90,
    spd: 0.8,
    scale: 4,
    bg: 'plains',
    weak: ['fire', 'holy'],
    steals: 1,
    steal: ['antidote', 'potion'],
    drop: [
      { id: 'antidote', ch: 0.3 },
      { id: 'hipotion', ch: 0.15 },
    ],
    atk: [
      { name: 'Claw', lo: 300, hi: 360, w: 3, col: '#a8f05a' },
      { name: 'Rotten Bite', lo: 220, hi: 280, w: 2, col: '#7ab04a', st: 'poison', ch: 0.5 },
    ],
    pal: { g: '#8ab868', G: '#5a7a44', e: '#ff2a2a', b: '#e8e0c8', c: '#6a5a8a', C: '#423654' },
    map: [
      '....gggg....',
      '...gGggGg...',
      '...geggeg...',
      '...ggGGgg...',
      '....gbbg....',
      '..ccccccccgg',
      '.gcCccccccgg',
      '.g.cCcccC...',
      '...ccCCcc...',
      '...cc..cc...',
      '...CC..CC...',
      '..gg...gg...',
    ],
  },
  ghoul: {
    name: 'Ghoul',
    hp: 4200,
    exp: 200,
    gil: 130,
    spd: 1.2,
    scale: 4,
    bg: 'plains',
    weak: ['fire', 'holy'],
    steals: 1,
    steal: ['hipotion', 'remedy'],
    drop: [{ id: 'remedy', ch: 0.2 }],
    atk: [
      { name: 'Rending Claws', lo: 360, hi: 430, w: 3, col: '#ffffff' },
      { name: 'Paralyzing Gaze', lo: 0, hi: 0, w: 1, type: 'mag', col: '#c8a8ff', st: 'stone', ch: 0.25 },
      { name: 'Grave Howl', lo: 200, hi: 250, w: 1, all: true, type: 'mag', col: '#b48cff' },
    ],
    pal: { p: '#a898b8', P: '#6a5a7a', e: '#ffe14a', w: '#ffffff', r: '#8a1a24' },
    map: [
      '....pppp.....',
      '...pPppPp....',
      '...pepep.....',
      '...pprrp.....',
      '..pppwwp.....',
      '.ppPpppppp...',
      'pP.pPPPpPpp..',
      'w..pppppp.pw.',
      '...pPppPp..w.',
      '..pp....pp...',
      '..PP....PP...',
      '.ww......ww..',
    ],
  },
  zknight: {
    name: 'Zombie Knight',
    hp: 7000,
    exp: 420,
    gil: 300,
    spd: 1,
    scale: 4,
    bg: 'plains',
    weak: ['fire', 'holy'],
    steals: 1,
    steal: ['xpotion', 'hiether'],
    drop: [
      { id: 'xpotion', ch: 0.25 },
      { id: 'elixir', ch: 0.06 },
    ],
    atk: [
      { name: 'Grave Blade', lo: 460, hi: 540, w: 3, col: '#e84040' },
      { name: 'Death Rattle', lo: 240, hi: 300, w: 1, all: true, type: 'mag', col: '#ff6a6a', st: 'confuse', ch: 0.3 },
    ],
    pal: { a: '#5a5a6e', A: '#34343f', e: '#ff2a2a', g: '#8ab868', s: '#d0d0e0', r: '#8a1a24' },
    map: [
      '.....aaaa.....',
      '....aAaaAa....',
      '....aeAAea....',
      '....aaaaaa..s.',
      '.....agga...s.',
      '..aaaaaaaaa.s.',
      '.aAaarrraaAas.',
      '.a.aArrrAa.ss.',
      '...aaAAAaa..s.',
      '...aa...aa....',
      '...AA...AA....',
      '..aaa...aaa...',
    ],
  },
});
for (const k of ZOMBIES) {
  const q = MON[k];
  q.h = q.map.length;
  q.w = Math.max(...q.map.map(r => r.length));
}
const ENC_BLOOD = [
  ['zombie', 'zombie'],
  ['zombie', 'zombie', 'zombie'],
  ['zombie', 'ghoul'],
  ['ghoul', 'ghoul'],
  ['zombie', 'zombie', 'ghoul'],
  ['zknight'],
  ['zknight', 'zombie'],
  ['ghoul', 'zknight', 'zombie'],
];
hook(
  'encPool',
  'v3.2: the dead',
  ep0 =>
    function (t) {
      const base = ep0(t);
      if (!base || !isBloodMoon() || inValley(S.world.x, S.world.y)) return base;
      return ENC_BLOOD.concat(ENC_BLOOD, ENC_BLOOD, base.slice(0, 2));
    }
);

// #endregion
// #region the gates come down
/* the gates come down */
let bloodSayT = 0;
function bloodShut(px, py) {
  if (!S || !S.world || !isBloodMoon()) return false;
  const tx = Math.floor(px / TS),
    ty = Math.floor(py / TS),
    w = S.world,
    cx = Math.floor(w.x / TS),
    cy = Math.floor(w.y / TS);
  if (cx === tx && cy === ty) return false;
  let shut = false;
  const c = WORLD.castle;
  if (c && tx === c.x && ty === c.y + 5 && cy > ty) shut = true;
  else if (WORLD.at(tx, ty) === T_TOWN) {
    const tl = WORLD.lands.find(
      q =>
        ['town', 'coralhaven', 'stormhaven'].includes(q.id) &&
        Math.floor(q.x / TS) === tx &&
        Math.floor(q.y / TS) === ty
    );
    if (tl) shut = true;
  }
  if (shut && performance.now() - bloodSayT > 2600) {
    bloodSayT = performance.now();
    say(
      c && tx === c.x
        ? 'The portcullis is down! Valemont’s gate stays shut until the Blood Moon sets.'
        : `${(WORLD.lands.find(q => Math.floor(q.x / TS) === tx && Math.floor(q.y / TS) === ty) || { name: 'The town' }).name}’s gates are barred against the dead. No one gets in until dawn.`
    );
  }
  return shut;
}

// #endregion
// #region drawn over the night: barrier, magi, shut gates and the shambling dead
/* drawn over the night: barrier, magi, shut gates and the shambling dead */
function drawBlood(dt) {
  if (S.scene !== 'map' || !bloodTonight()) return;
  const a = nightAmt();
  if (a <= 0.05) return;
  ctx.fillStyle = `rgba(160,16,28,${0.12 * a})`;
  ctx.fillRect(-W * 2, -H * 2, W * 5, H * 5);
  const ox = S.world.x - W / 2,
    oy = S.world.y - PY,
    t = S.t;
  const tile = (x, y) => [x * TS - ox, y * TS - oy];
  const v = WORLD.valley;
  if (v) {
    const [cx, cy] = tile(v.x + 0.5, v.y + 0.5),
      rx = 5.2 * TS,
      ry = 4.2 * TS;
    if (cx > -rx - 20 && cx < W + rx + 20 && cy > -ry - 40 && cy < H + ry + 20) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
      g.addColorStop(0, 'rgba(255,236,150,0)');
      g.addColorStop(0.75, `rgba(255,226,120,${0.06 + 0.05 * pulse})`);
      g.addColorStop(1, `rgba(255,240,170,${0.22 + 0.12 * pulse})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, 7);
      ctx.fill();
      ctx.strokeStyle = `rgba(255,244,190,${0.5 + 0.3 * pulse})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, 7);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = a;
      for (let k = 0; k < 8; k++) {
        const an = (k / 8) * 6.283 + 0.2,
          mx = Math.round(cx + Math.cos(an) * 4.3 * TS),
          my = Math.round(cy + Math.sin(an) * 3.3 * TS);
        const col = 0.35 + 0.35 * Math.sin(t * 3 + k * 1.7);
        const lg = ctx.createLinearGradient(0, my - 46, 0, my);
        lg.addColorStop(0, 'rgba(255,240,170,0)');
        lg.addColorStop(1, `rgba(255,240,170,${col})`);
        ctx.fillStyle = lg;
        ctx.fillRect(mx - 1, my - 46, 3, 46);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(mx - 1, my - 9, 1, 1);
        ctx.fillStyle = '#e8e0ff';
        ctx.fillRect(mx - 2, my - 6, 5, 7);
        ctx.fillStyle = '#b48cff';
        ctx.fillRect(mx - 2, my - 3, 5, 4);
        ctx.fillStyle = '#f0d8b8';
        ctx.fillRect(mx - 1, my - 5, 3, 2);
        ctx.fillStyle = '#7a5aa8';
        ctx.fillRect(mx - 2, my - 7, 5, 2);
        ctx.fillRect(mx - 1, my - 8, 3, 1);
        ctx.fillStyle = '#c8a870';
        ctx.fillRect(mx + 3, my - 9, 1, 10);
        ctx.fillStyle = `rgba(255,250,210,${0.6 + 0.4 * Math.sin(t * 6 + k)})`;
        ctx.fillRect(mx + 2, my - 11, 3, 3);
        const sp = (t * 0.7 + k * 0.37) % 1;
        ctx.fillStyle = `rgba(255,250,220,${1 - sp})`;
        ctx.fillRect(mx + ((k * 7) % 5) - 2, Math.round(my - 10 - sp * 30), 1, 1);
      }
      ctx.restore();
    }
  }
  ctx.save();
  ctx.globalAlpha = a;
  const bars = (x, y) => {
    const [sx, sy] = tile(x, y);
    if (zOff(sx, sy, 20)) return;
    ctx.fillStyle = '#24242c';
    for (let i = 1; i < 16; i += 3) ctx.fillRect(sx + i, sy, 2, 16);
    ctx.fillRect(sx, sy + 4, 16, 2);
    ctx.fillRect(sx, sy + 10, 16, 2);
    ctx.fillStyle = '#6a6a7a';
    for (let i = 1; i < 16; i += 3) ctx.fillRect(sx + i, sy + 15, 2, 1);
  };
  const shamble = (x, y, n, seed) => {
    for (let k = 0; k < n; k++) {
      const ph = t * 0.6 + k * 2.1 + seed,
        [sx, sy] = tile(
          x + Math.sin(ph) * 1.4 + ((k * 5 + seed) % 3) - 1,
          y + 0.6 + Math.cos(ph * 0.7) * 0.4 + ((k * 3) % 2) * 0.5
        );
      if (zOff(sx, sy, 10)) continue;
      const bob = Math.round(Math.sin(t * 4 + k) * 1);
      ctx.fillStyle = '#423654';
      ctx.fillRect(sx, sy - 4 + bob, 4, 5);
      ctx.fillStyle = '#8ab868';
      ctx.fillRect(sx, sy - 7 + bob, 4, 3);
      ctx.fillRect(sx + 4, sy - 3 + bob, 3, 1);
      ctx.fillStyle = '#ff2a2a';
      ctx.fillRect(sx + 2, sy - 6 + bob, 1, 1);
      ctx.fillStyle = '#2a2238';
      ctx.fillRect(sx, sy + 1, 1, 2);
      ctx.fillRect(sx + 3, sy + 1, 1, 2);
    }
  };
  if (WORLD.castle) {
    const c = WORLD.castle;
    bars(c.x, c.y + 5);
    shamble(c.x, c.y + 6, 3, 1);
  }
  const town = WORLD.lands.find(q => q.id === 'town');
  if (town) {
    const x = Math.floor(town.x / TS),
      y = Math.floor(town.y / TS);
    bars(x, y);
    shamble(x, y + 1, 3, 4);
  }
  ctx.restore();
}

// #endregion
// #region the kings' Blood Moon Hunt
/* the kings' Blood Moon Hunt */
const BMQ_TIERS = [
  {
    n: 5,
    gil: 3000,
    give: () => {
      S.items.elixir = (S.items.elixir || 0) + 2;
    },
    what: '2 Elixirs',
  },
  {
    n: 15,
    gil: 8000,
    give: () => {
      S.items.megalixir = (S.items.megalixir || 0) + 2;
    },
    what: '2 Grand Elixirs',
  },
  { n: 30, gil: 20000, gear: 'sunlitcharm', again: 12000 },
  { n: 50, gil: 40000, gear: 'dawnbringer', again: 25000 },
];
Object.assign(GEAR, {
  sunlitcharm: { name: 'Sunlit Charm', slot: 'acc', who: ALLC, str: 8, mag: 8, def: 8, mdef: 8, price: 30000 },
  dawnbringer: { name: 'Dawnbringer', slot: 'weapon', who: ['fighter'], atk: 100, str: 10, price: 60000 },
});
function bloodKingLines(king) {
  const f = S.flags,
    d = f.day || 1,
    m = clockMin();
  const q = f.bmq;
  if (q && !q.claimed) {
    const over = d > q.d + 1 || (d === q.d + 1 && m >= 5 * 60);
    if (over) {
      q.claimed = true;
      const n = zKills() - q.base;
      let tier = -1;
      for (let i = 0; i < BMQ_TIERS.length; i++) if (n >= BMQ_TIERS[i].n) tier = i;
      if (tier < 0) {
        saveGame();
        return [
          `${king}: The Blood Moon has set. You slew ${n} of the dead${n ? '' : '… none at all'}.`,
          `${king}: Five at the least were needed for a royal reward. There will be another red moon.`,
        ];
      }
      const T = BMQ_TIERS[tier],
        got = [];
      f.bmqGear = f.bmqGear || {};
      let gil = T.gil;
      if (T.gear) {
        if (!f.bmqGear[T.gear]) {
          f.bmqGear[T.gear] = 1;
          S.bag[T.gear] = (S.bag[T.gear] || 0) + 1;
          got.push(GEAR[T.gear].name);
        } else gil += T.again;
      }
      if (T.give) {
        T.give();
        got.push(T.what);
      }
      S.gil += gil;
      got.unshift(fmtG(gil));
      f.bmqBest = Math.max(f.bmqBest || 0, n);
      saveGame();
      return [
        `${king}: You held the night! ${n} of the dead cut down beneath the Blood Moon.`,
        `${king}: ${['A fine start', 'A worthy hunt', 'The realm will sing of this', 'Never in all my years… a legend'][tier]}. Here is your reward, as promised.`,
        `Received ${got.join(', ')}!`,
      ];
    }
    if (f.bmqRem !== d + ':' + king) {
      f.bmqRem = d + ':' + king;
      const n = zKills() - q.base,
        live = bloodTonight();
      return [
        live
          ? `${king}: The Blood Moon is up! ${n} slain so far. Keep fighting out in the wilds, the gates will let you back in at dawn.`
          : `${king}: The Blood Moon rises in ${q.d - d} day${q.d - d === 1 ? '' : 's'}${q.d === d ? ' — tonight' : ''}. Be out in the open when it does.`,
        `${king}: Tiers: 5 dead, 15, 30, and 50. Come see any of the kings after dawn.`,
      ];
    }
    return null;
  }
  const nb = bloodTonight() ? bloodNight() : nextBlood(d);
  if (!nb || nb - d > 7) return null;
  if (q && q.d === nb) return null;
  f.bmq = { d: nb, base: zKills(), claimed: false };
  saveGame();
  const when = bloodTonight()
    ? 'tonight — it is already rising'
    : nb === d
      ? 'tonight'
      : `in ${nb - d} day${nb - d === 1 ? '' : 's'}`;
  return [
    `${king}: Heroes, heed me. The astrologers say a Blood Moon comes ${when}.`,
    '(Every other full moon rises red, and the dead claw their way out of the earth across the wilds.)',
    `${king}: Every gate in the realm will be shut against them. But someone must thin their numbers out there. Will you hunt them?`,
    `${king}: Slay 5 for 3,000 G and Elixirs. 15 for 8,000 G and Grand Elixirs. 30 for 20,000 G and the Sunlit Charm. 50 for 40,000 G and Dawnbringer, the blade of the first dawn.`,
    'Accepted the Blood Moon Hunt! Report to any king after the red moon sets.',
  ];
}
// #endregion
