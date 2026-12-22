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

// #region the sky window in the top-left corner
const SKY_Y = 13;
/* the sky window: the sun rises and sets along an arc; at night the moon crosses it, showing its phase; the weather
   passes in front */
function drawSkyHud() {
  const x0 = 4,
    y0 = SKY_Y,
    w = 36,
    h = 18,
    m = clockMin(),
    night = isNight();
  let top, bot;
  if (night) {
    top = '#0a0e2a';
    bot = '#1e2450';
  } else if (m < 7 * 60) {
    const k = (m - 5 * 60) / 120;
    top = tintHex('#1e2450', '#4a7ad0', k);
    bot = tintHex('#5a3a6a', '#ffb070', k);
  } else if (m >= 18 * 60) {
    const k = (m - 18 * 60) / 120;
    top = tintHex('#4a7ad0', '#1e2450', k);
    bot = tintHex('#ffb070', '#5a3a6a', k);
  } else {
    top = '#4a8ae0';
    bot = '#a8d8f8';
  }
  const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(x0, y0, w, h);
  if (night) {
    ctx.fillStyle = '#ffffff';
    for (const [a, b] of [
      [3, 3],
      [11, 6],
      [20, 2],
      [29, 5],
      [33, 10],
      [7, 11],
      [25, 12],
    ])
      if ((Math.floor(S.t * 1.3) + a) % 7) ctx.fillRect(x0 + a, y0 + b, 1, 1);
  }
  const t = night ? ((m - 20 * 60 + 1440) % 1440) / (9 * 60) : (m - 5 * 60) / (15 * 60),
    cx = Math.round(x0 + 3 + t * (w - 6)),
    cy = Math.round(y0 + h - 3 - Math.sin(t * Math.PI) * (h - 7));
  if (!night) {
    ctx.fillStyle = 'rgba(255,211,74,.35)';
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#ffd34a';
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(cx - 1, cy - 1, 2, 2);
  } else {
    const p = (moonIx() + 0.5) / 15,
      r = 4,
      bl = bloodTonight();
    for (let y = -r; y <= r; y++) {
      const hw = Math.sqrt(Math.max(0, r * r - y * y));
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r + 1) continue;
        const c = Math.cos(p * 6.283) * hw,
          lit = p < 0.5 ? x > c : x < -c;
        ctx.fillStyle = lit
          ? bl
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
  drawSkyWeather(x0 + 27, y0 + 9);
  ctx.fillStyle = night ? '#141826' : '#2a5a2a';
  ctx.fillRect(x0, y0 + h - 2, w, 2);
  ctx.strokeStyle = 'rgba(232,232,240,.45)';
  ctx.strokeRect(x0 + 0.5, y0 + 0.5, w - 1, h - 1);
}
/* the weather in the sky window: nothing on a clear day, otherwise a cloud in front of the sun or moon, with rain,
   snow in winter, or lightning. (v3.267: these icons went missing when the window was redrawn in v3.4.) */
function drawSkyWeather(cx, cy) {
  const t = wxType();
  if (t === 'clear') return;
  const wet = t !== 'cloudy',
    y = wet ? cy - 2 : cy;
  ctx.fillStyle = wet ? '#7a7e92' : '#c8ccd8';
  ctx.beginPath();
  ctx.arc(cx - 3, y + 1, 3, 0, 7);
  ctx.arc(cx + 1, y - 1, 4, 0, 7);
  ctx.arc(cx + 4, y + 2, 2.5, 0, 7);
  ctx.fill();
  if (wet && season() === 'Winter') {
    ctx.fillStyle = '#ffffff';
    for (const a of [-3, 0, 3]) ctx.fillRect(cx + a, cy + 4 + (((S.t * 3 + a + 3) % 3) | 0), 1, 1);
  } else if (wet) {
    ctx.fillStyle = isNight() ? '#86b4f2' : '#2f5cb8'; /* dark enough to show against a day sky */
    for (const a of [-3, 0, 3]) ctx.fillRect(cx + a + (((S.t * 8) | 0) % 2), cy + 4, 1, 2);
  }
  if (t === 'storm' && Math.floor(S.t * 3) % 3 === 0) {
    ctx.fillStyle = '#ffe14a';
    ctx.fillRect(cx, cy + 2, 2, 2);
    ctx.fillRect(cx - 1, cy + 4, 2, 2);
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
