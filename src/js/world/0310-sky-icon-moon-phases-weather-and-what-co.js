/* ---------- v3.1: sky icon, moon phases, weather, and what comes out in it ---------- */
const WX_NAME = { clear: 'Clear', cloudy: 'Cloudy', rain: 'Rain', storm: 'Storm' };
const WX_NEXT = {
  clear: [
    ['clear', 0.45],
    ['cloudy', 0.4],
    ['rain', 0.15],
  ],
  cloudy: [
    ['clear', 0.35],
    ['cloudy', 0.25],
    ['rain', 0.3],
    ['storm', 0.1],
  ],
  rain: [
    ['cloudy', 0.4],
    ['rain', 0.3],
    ['storm', 0.2],
    ['clear', 0.1],
  ],
  storm: [
    ['rain', 0.6],
    ['cloudy', 0.4],
  ],
};
const wx = () => S.flags.weather || (S.flags.weather = { type: 'clear', left: 240 });
const wxType = () => wx().type,
  wxRainy = () => wxType() === 'rain' || wxType() === 'storm';
function wxAdvance(dm) {
  const w = wx();
  w.left -= dm;
  if (w.left > 0) return;
  let r = Math.random(),
    n = w.type;
  for (const [t, p] of WX_NEXT[w.type]) {
    r -= p;
    if (r <= 0) {
      n = t;
      break;
    }
  }
  const was = w.type;
  w.type = n;
  w.left = rnd(120, 360);
  if (n !== was && (S.scene === 'map' || (S.scene === 'castle' && IM && OUTDOOR.has(IM.id))))
    say(
      (season() === 'Winter'
        ? {
            clear: 'The clouds part. Clear, cold skies.',
            cloudy: 'Grey snow clouds roll in overhead.',
            rain: 'It starts to snow.',
            storm: 'The wind howls. A blizzard is blowing in!',
          }
        : {
            clear: 'The clouds part. Clear skies.',
            cloudy: 'Clouds roll in overhead.',
            rain: 'It starts to rain.',
            storm: 'Thunder rumbles. A storm is breaking!',
          })[n]
    );
}
const moonIx = () => ((S.flags.day || 1) + 13) % 15;
function moonName(i = moonIx()) {
  return i === 0
    ? 'New Moon'
    : i <= 2
      ? 'Waxing Crescent'
      : i <= 4
        ? 'First Quarter'
        : i <= 6
          ? 'Waxing Gibbous'
          : i === 7
            ? 'Full Moon'
            : i <= 9
              ? 'Waning Gibbous'
              : i <= 11
                ? 'Last Quarter'
                : 'Waning Crescent';
}
function skyText() {
  const n = isNight();
  return `${clockText()} · ${WX_NAME[wxType()]}${n ? ' · ' + moonName() : ''} · Day ${S.flags.day || 1}`;
}

// #region the icon in the top-left corner
/* the icon in the top-left corner */
const SKY_Y = 13;
function drawSkyHud() {
  const x0 = 4,
    y0 = SKY_Y,
    n = nightAmt() > 0.5;
  ctx.fillStyle = 'rgba(10,8,14,.72)';
  ctx.fillRect(x0, y0, 36, 18);
  ctx.strokeStyle = 'rgba(232,232,240,.35)';
  ctx.strokeRect(x0 + 0.5, y0 + 0.5, 35, 17);
  const cx = x0 + 9,
    cy = y0 + 9;
  if (!n) {
    ctx.fillStyle = '#ffd34a';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(cx - 1, cy - 2, 2, 2);
    ctx.fillStyle = '#ffb03a';
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.283 + S.t * 0.4;
      ctx.fillRect(Math.round(cx + Math.cos(a) * 6.5) - 1, Math.round(cy + Math.sin(a) * 6.5) - 1, 2, 2);
    }
  } else {
    const p = (moonIx() + 0.5) / 15,
      r = 6;
    for (let y = -r; y <= r; y++) {
      const hw = Math.sqrt(Math.max(0, r * r - y * y));
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r) continue;
        const c = Math.cos(p * 6.283) * hw,
          lit = p < 0.5 ? x > c : x < -c;
        ctx.fillStyle = lit
          ? bloodTonight()
            ? (x + y) % 5 === 0
              ? '#b81c24'
              : '#e8403a'
            : (x + y) % 5 === 0
              ? '#d8d4b8'
              : '#f0ecd0'
          : '#2a2a3e';
        ctx.fillRect(cx + x, cy + y, 1, 1);
      }
    }
  }
  const wx2 = x0 + 27,
    wy = y0 + 9,
    t = wxType();
  const cloud = (col, dx = 0, dy = 0) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(wx2 - 3 + dx, wy + 1 + dy, 3, 0, 7);
    ctx.arc(wx2 + 1 + dx, wy - 1 + dy, 4, 0, 7);
    ctx.arc(wx2 + 4 + dx, wy + 2 + dy, 2.5, 0, 7);
    ctx.fill();
  };
  if (t === 'clear') {
    if (!n) {
      ctx.fillStyle = '#86e0ff';
      ctx.fillRect(wx2 - 3, wy - 1, 7, 2);
      ctx.fillRect(wx2 - 1, wy - 3, 2, 7);
    } else {
      ctx.fillStyle = '#ffffff';
      for (const [a, b] of [
        [-3, -3],
        [2, -1],
        [-1, 3],
        [4, 3],
      ])
        ctx.fillRect(wx2 + a, wy + b, 1, 1);
    }
  } else {
    cloud(t === 'cloudy' ? '#c8ccd8' : '#7a7e92', 0, t === 'cloudy' ? 0 : -2);
    if (t === 'rain' || t === 'storm') {
      if (season() === 'Winter') {
        ctx.fillStyle = '#ffffff';
        for (const a of [-3, 0, 3]) {
          const yy = wy + 5 + (((S.t * 3 + a) % 3) | 0);
          ctx.fillRect(wx2 + a, yy, 1, 1);
        }
      } else {
        ctx.fillStyle = '#86b4f2';
        for (const a of [-3, 0, 3]) ctx.fillRect(wx2 + a + (((S.t * 8) | 0) % 2), wy + 5, 1, 2);
      }
    }
    if (t === 'storm' && Math.floor(S.t * 3) % 3 === 0) {
      ctx.fillStyle = '#ffe14a';
      ctx.fillRect(wx2, wy + 3, 2, 2);
      ctx.fillRect(wx2 - 1, wy + 5, 2, 2);
    }
  }
}
stage.addEventListener(
  'pointerdown',
  e => {
    if (!S || (S.scene !== 'map' && S.scene !== 'castle')) return;
    const r = cv.getBoundingClientRect(),
      x = ((e.clientX - r.left) / r.width) * W,
      y = ((e.clientY - r.top) / r.height) * H;
    if (x <= 42 && y <= 24) {
      e.stopImmediatePropagation();
      e.preventDefault();
      say(skyText());
    }
  },
  true
);

// #endregion
// #region clouds, their shadows, rain and lightning
/* clouds, their shadows, rain and lightning */
const WX_SPAN = { x: 640, y: 420 },
  WX_CLOUDS = Array.from({ length: 16 }, (_, i) => ({
    x: (i * 173) % 640,
    y: (i * 97) % 420,
    r: 14 + ((i * 37) % 22),
    k: (i * 13) % 5,
  }));
let wxFlashT = 0;
function drawWeather(dt) {
  const t = wxType();
  if (t === 'clear') return;
  let ox, oy;
  if (S.scene === 'map' || (S.scene === 'trans' && !S.transIn)) {
    ox = S.world.x - W / 2;
    oy = S.world.y - PY;
  } else if (S.scene === 'castle' && IM && OUTDOOR.has(IM.id) && S.camOff) {
    ox = S.camOff.x;
    oy = S.camOff.y;
  } else return;
  const dens = t === 'cloudy' ? 0.2 : t === 'rain' ? 0.26 : 0.3,
    dark = t === 'cloudy' ? 0 : t === 'rain' ? 0.14 : 0.24;
  if (dark) {
    ctx.fillStyle = `rgba(30,34,52,${dark})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.fillStyle = `rgba(10,14,34,${dens})`;
  for (const c of WX_CLOUDS) {
    c.x += dt * (t === 'storm' ? 14 : 7);
    if (c.x > WX_SPAN.x) c.x -= WX_SPAN.x;
    let sx = ((((c.x - ox) % WX_SPAN.x) + WX_SPAN.x) % WX_SPAN.x) - 60,
      sy = ((((c.y - oy * 0.98) % WX_SPAN.y) + WX_SPAN.y) % WX_SPAN.y) - 60;
    for (let rx = sx; rx < W + 60; rx += WX_SPAN.x)
      for (let ry = sy; ry < H + 60; ry += WX_SPAN.y) {
        ctx.beginPath();
        ctx.ellipse(rx, ry, c.r * 1.6, c.r * 0.8, 0, 0, 7);
        ctx.ellipse(rx + c.r * 0.9, ry - c.r * 0.3, c.r, c.r * 0.6, 0, 0, 7);
        ctx.ellipse(rx - c.r * 0.9, ry + c.r * 0.2, c.r * 0.9, c.r * 0.55, 0, 0, 7);
        ctx.fill();
      }
  }
  if ((t === 'rain' || t === 'storm') && season() !== 'Winter') {
    const n = t === 'storm' ? 150 : 90;
    ctx.strokeStyle = t === 'storm' ? 'rgba(190,210,245,.6)' : 'rgba(170,195,235,.5)';
    ctx.beginPath();
    for (let k = 0; k < n; k++) {
      const x = Math.random() * (W + 20) - 10,
        y = Math.random() * H;
      ctx.moveTo(x + 0.5, y);
      ctx.lineTo(x - 2.5, y + 6);
    }
    ctx.stroke();
  }
  if (t === 'storm') {
    if (wxFlashT > 0) wxFlashT -= dt;
    else if (Math.random() < dt * 0.12) wxFlashT = 0.18;
    if (wxFlashT > 0) {
      ctx.fillStyle = `rgba(255,255,240,${wxFlashT * 1.6})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
}

// #endregion
// #region what comes out in the dark and the wet
/* what comes out in the dark and the wet */
Object.assign(MON, {
  nwisp: {
    name: 'Will-o’-Wisp',
    hp: 2600,
    exp: 120,
    gil: 70,
    spd: 1.3,
    scale: 4,
    bg: 'plains',
    weak: ['water', 'holy'],
    absorb: 'fire',
    steals: 1,
    steal: ['ether'],
    drop: [{ id: 'ether', ch: 0.25 }],
    atk: [
      { name: 'Ember Touch', lo: 260, hi: 320, w: 3, type: 'mag', col: '#86e0ff' },
      { name: 'Beguiling Glow', lo: 0, hi: 0, w: 1, all: true, type: 'mag', col: '#bfefff', st: 'confuse', ch: 0.3 },
    ],
    pal: { o: '#5ab8f0', O: '#bfefff', w: '#ffffff', e: '#1b3a6a' },
    map: [
      '....o.....',
      '...oOo....',
      '..oOwOo...',
      '.oOwwwOo..',
      '.oOweweO..',
      '.oOwwwwO..',
      '..oOwwOo..',
      '...oOOo...',
      '....oo....',
      '...o..o...',
    ],
  },
  toad: {
    name: 'Rain Toad',
    hp: 3200,
    exp: 110,
    gil: 60,
    spd: 1,
    scale: 4,
    bg: 'forest',
    weak: ['ice'],
    absorb: 'water',
    steals: 1,
    steal: ['antidote', 'potion'],
    drop: [{ id: 'antidote', ch: 0.4 }],
    atk: [
      { name: 'Tongue Lash', lo: 280, hi: 340, w: 3, col: '#e88ad0' },
      { name: 'Toxic Croak', lo: 150, hi: 190, w: 1, all: true, type: 'mag', col: '#a8f05a', st: 'poison', ch: 0.45 },
    ],
    pal: { g: '#4a8a3a', G: '#2a5a24', y: '#e8e070', e: '#1b1012', w: '#ffffff' },
    map: [
      '..ww....ww..',
      '.wewG..Gwew.',
      '.GggggggggG.',
      'Gggggggggggg',
      'GggyyyyyyggG',
      'Ggyyyyyyyygg',
      '.GGggGGggGG.',
      'GG.G....G.GG',
    ],
  },
  thunderbird: {
    name: 'Thunderbird',
    hp: 4400,
    exp: 220,
    gil: 160,
    spd: 1.4,
    scale: 4,
    bg: 'hills',
    weak: ['ice'],
    absorb: 'thunder',
    steals: 1,
    steal: ['ether', 'hipotion'],
    drop: [{ id: 'hipotion', ch: 0.3 }],
    atk: [
      { name: 'Talon', lo: 380, hi: 450, w: 3, col: '#ffffff' },
      { name: 'Thunderclap', lo: 260, hi: 320, w: 1, all: true, type: 'mag', col: '#ffe14a' },
    ],
    pal: { b: '#3a4a8a', B: '#ffe14a', w: '#ffffff', e: '#e84040', t: '#ffd34a' },
    map: [
      'BB..........BB',
      'bBB..bb...BBb.',
      'bbBB.bwe.BBbb.',
      '.bbBBbbbBBbb..',
      '..bbbbbbbbb...',
      '...bbBBBbb....',
      '....bbbbb.....',
      '.....bbb......',
      '.....t.t......',
      '....tt.tt.....',
    ],
  },
});
for (const k of ['nwisp', 'toad', 'thunderbird']) {
  const q = MON[k];
  q.h = q.map.length;
  q.w = Math.max(...q.map.map(r => r.length));
}
const ENC_NIGHT = {
  [T_GRASS]: [['nwisp'], ['nwisp', 'nwisp'], ['wolf', 'wolf'], ['bat', 'bat', 'nwisp']],
  [T_FOREST]: [
    ['nwisp', 'wolf'],
    ['wolf', 'wolf', 'wolf'],
    ['bat', 'bat', 'bat', 'bat'],
  ],
  [T_DESERT]: [
    ['scorpion', 'scorpion', 'scorpion'],
    ['bat', 'bat', 'nwisp'],
  ],
  [T_SAND]: [['nwisp'], ['bat', 'bat']],
  [T_HILLS]: [
    ['nwisp', 'imp'],
    ['bat', 'imp', 'bat'],
  ],
};
const ENC_RAIN = {
  [T_GRASS]: [['toad'], ['toad', 'slime'], ['slime', 'slime']],
  [T_FOREST]: [
    ['toad', 'toad'],
    ['slime', 'toad', 'slime'],
  ],
  [T_SAND]: [['toad'], ['toad', 'toad']],
  [T_DESERT]: [['toad']],
  [T_HILLS]: [['toad', 'imp']],
};
const ENC_STORM = {
  [T_GRASS]: [['thunderbird'], ['thunderbird', 'goblin']],
  [T_HILLS]: [['thunderbird'], ['thunderbird', 'imp'], ['thunderbird', 'thunderbird']],
  [T_SAND]: [['thunderbird']],
};
const ENC_CLOUDY = { [T_GRASS]: [['bat', 'bat']], [T_HILLS]: [['bat', 'imp']], [T_SAND]: [['bat', 'goblin']] };
function encPool(t) {
  const base = ENC[t];
  if (!base) return null;
  const night = isNight(),
    w = wxType();
  let pool = night ? base.filter(f => !f.includes('thornhare')) : base.slice();
  if (!pool.length) pool = base.slice();
  const add = (tbl, times = 1) => {
    const x = tbl[t];
    if (x) for (let i = 0; i < times; i++) pool = pool.concat(x);
  };
  if (night) add(ENC_NIGHT, 2);
  if (w === 'rain') add(ENC_RAIN, 2);
  if (w === 'storm') {
    add(ENC_RAIN);
    add(ENC_STORM, 2);
  }
  if (w === 'cloudy' && !night) add(ENC_CLOUDY);
  if (night && moonIx() === 7) add(ENC_NIGHT);
  return pool;
}
const encRateMul = () => (isNight() ? 1.25 : 1) * (wxType() === 'storm' ? 1.2 : 1);
// #endregion
