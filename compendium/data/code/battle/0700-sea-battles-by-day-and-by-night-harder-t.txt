/* ---------- v3.16: sea battles, by day and by night, harder the farther from the dock ---------- */
BGS.sea = {
  sky: ['#4a7ad0', '#bfe0f8'],
  far: '#2a5a9a',
  g: ['#2a6ab8', '#0e2a5a'],
  spk: ['#86b4f2', '#bfe0f8', '#5ab8d8'],
};
BGS.seanight = {
  sky: ['#0a0e2a', '#2a3a6a'],
  far: '#14244a',
  g: ['#1a3a78', '#060e24'],
  spk: ['#2a4a8a', '#5a7ab0', '#14244a'],
};
hook(
  'makeFieldBg',
  'v3.16: sea battles by day and by night harder t',
  mb0 =>
    function (theme) {
      mb0(theme);
      if (theme !== 'sea' && theme !== 'seanight') return;
      const b = bg.getContext('2d'),
        n = theme === 'seanight';
      b.strokeStyle = n ? 'rgba(134,180,242,.25)' : 'rgba(255,255,255,.35)';
      b.lineWidth = 1;
      for (let k = 0; k < 9; k++) {
        const y = 56 + k * 10;
        b.beginPath();
        for (let x = 0; x <= W; x += 4) b.lineTo(x, y + Math.sin(x * 0.07 + k * 1.7) * 2);
        b.stroke();
      }
      b.fillStyle = n ? '#2a1a10' : '#5a3418';
      b.fillRect(168, 60, W - 168, H - 60);
      b.fillStyle = n ? '#3a2418' : '#8a5a2a';
      for (let y = 62; y < H; y += 6) b.fillRect(170, y, W - 170, 4);
      b.fillStyle = n ? '#1a100a' : '#3a2010';
      b.fillRect(166, 56, W - 166, 5);
      b.fillStyle = n ? '#4a3020' : '#a8703a';
      for (let x = 170; x < W; x += 14) b.fillRect(x, 48, 2, 10);
      b.fillRect(166, 48, W - 166, 2);
      if (n) {
        b.fillStyle = '#f0ecd0';
        b.beginPath();
        b.arc(150, 14, 6, 0, 7);
        b.fill();
      }
    }
);
// #region SEA_BASE: see ../data/0690-sea-base.js
/* SEA_BASE: see ../data/0690-sea-base.js */
const SEA_TIERS = [
  ['', 0.4, 0.45],
  ['_2', 0.7, 0.75],
  ['_3', 1, 1],
];
for (const [id, B] of Object.entries(SEA_BASE))
  for (const [sfx, hm, rm] of SEA_TIERS) {
    const m = {
      ...B,
      scale: 4,
      bg: 'sea',
      steals: 1,
      hp: Math.round(B.hp * hm),
      exp: Math.round(B.exp * rm),
      gil: Math.round(B.gil * rm),
      atk: B.atk.map(a => ({ ...a, lo: Math.round(a.lo * hm), hi: Math.round(a.hi * hm) })),
    };
    m.h = m.map.length;
    m.w = Math.max(...m.map.map(r => r.length));
    MON[id + sfx] = m;
  }
const SEA_DAY = [
  ['seaserpent'],
  ['shellgiant', 'sahagin'],
  ['seaharpy', 'seaharpy'],
  ['sahagin', 'sahagin', 'seaharpy'],
  ['seaserpent', 'sahagin'],
];
const SEA_NIGHT = [
  ['kraken'],
  ['ghostpirate', 'ghostpirate'],
  ['angler'],
  ['siren', 'ghostpirate'],
  ['kraken', 'siren'],
];
function seaTier() {
  const P = WORLD.port;
  if (!P) return 2;
  const [ex, ey] = P.pier[1],
    d = Math.hypot(S.world.x / TS - ex, S.world.y / TS - ey);
  return d < 10 ? 0 : d < 24 ? 1 : 2;
}
function seaPool() {
  const sfx = SEA_TIERS[seaTier()][0];
  return (isNight() ? SEA_NIGHT : SEA_DAY).map(f => f.map(k => k + sfx));
}
hook(
  'startBattle',
  'v3.16: sea battles by day and by night harder t',
  sb2 =>
    function (kinds) {
      const r = sb2(kinds);
      const k0 = Array.isArray(kinds) ? kinds[0] : kinds;
      if (MON[k0] && MON[k0].bg === 'sea' && isNight()) {
        makeFieldBg('seanight');
      }
      return r;
    }
);
{
  layer('tickClock', 'map@5064', function (tc7, dt) {
    tc7(dt);
    const bt = S.flags.boat,
      w = S.world;
    if (S.scene !== 'map' || !bt || !bt.boarded || S.cut || !w.enc) {
      S._sp = null;
      return;
    }
    const q = S._sp;
    S._sp = { x: w.x, y: w.y };
    if (!q) return;
    const mv = Math.hypot(w.x - q.x, w.y - q.y);
    if (mv < 0.05 || mv > 40) return;
    const Wh = WORLD.whirl;
    if (Wh && !S.flags.tideWyrm && Math.hypot(w.x / TS - Wh.x, w.y / TS - Wh.y) < 6) return;
    if (nearLand()) return;
    S.seaDist = (S.seaDist || 0) + mv;
    while (S.seaDist >= TS) {
      S.seaDist -= TS;
      if (S.seaDanger == null) S.seaDanger = 18 + Math.floor(Math.random() * 14);
      S.seaDanger -= isNight() ? 1.3 : 1;
      if (S.seaDanger <= 0) {
        S.seaDanger = 18 + Math.floor(Math.random() * 14);
        S._sp = null;
        encounter(pick(seaPool()));
        return;
      }
    }
  });
}
// #endregion
