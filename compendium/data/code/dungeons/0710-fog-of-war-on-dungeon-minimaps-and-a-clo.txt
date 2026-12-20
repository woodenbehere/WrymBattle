/* ---------- v3.17: fog of war on dungeon minimaps, and a closable minimap ---------- */
const FOG_R = 4,
  fogCache = {};
const isFogMap = () => !!(S.scene === 'castle' && IM && IM.dungeon);
function fogArr(M) {
  const id = M.id;
  let f = fogCache[id];
  if (f && f.w === M.w && f.h === M.h) return f;
  const n = Math.ceil((M.w * M.h) / 8),
    a = new Uint8Array(n),
    s = (S.flags.fog || {})[id];
  if (s) {
    try {
      const bin = atob(s);
      for (let i = 0; i < Math.min(n, bin.length); i++) a[i] = bin.charCodeAt(i);
    } catch (e) {
      errNote(e, 10);
    }
  }
  f = fogCache[id] = { a, w: M.w, h: M.h, ver: 1, cv: null, drawn: 0 };
  return f;
}
const fogHas = (f, x, y) =>
  x >= 0 && y >= 0 && x < f.w && y < f.h && f.a[(y * f.w + x) >> 3] & (1 << ((y * f.w + x) & 7));
function fogReveal() {
  const M = IM,
    f = fogArr(M),
    cx = Math.floor(S.cpos.x / CT),
    cy = Math.floor(S.cpos.y / CT);
  let ch = false;
  for (let y = cy - FOG_R; y <= cy + FOG_R; y++)
    for (let x = cx - FOG_R; x <= cx + FOG_R; x++) {
      if (x < 0 || y < 0 || x >= f.w || y >= f.h || (x - cx) ** 2 + (y - cy) ** 2 > FOG_R * FOG_R + 1) continue;
      const i = y * f.w + x;
      if (!(f.a[i >> 3] & (1 << (i & 7)))) {
        f.a[i >> 3] |= 1 << (i & 7);
        ch = true;
      }
    }
  if (ch) {
    f.ver++;
    let s = '';
    for (let i = 0; i < f.a.length; i++) s += String.fromCharCode(f.a[i]);
    (S.flags.fog || (S.flags.fog = {}))[M.id] = btoa(s);
  }
}
{
  layer('tickClock', 'any@5080', function (tc8, dt) {
    tc8(dt);
    if (isFogMap() && S.cpos) {
      const k = IM.id + ':' + Math.floor(S.cpos.x / CT) + ',' + Math.floor(S.cpos.y / CT);
      if (k !== S.fogKey) {
        S.fogKey = k;
        fogReveal();
      }
    }
  });
}
hook(
  'enterInterior',
  'v3.17: fog of war on dungeon minimaps and a clo',
  ei3 =>
    function (id, pos) {
      const r = ei3(id, pos);
      S.fogKey = null;
      if (isFogMap()) fogReveal();
      return r;
    }
);
function fogLayer(sc) {
  const f = fogArr(IM);
  if (f.cv && f.drawn === f.ver && f.cv.width === f.w * sc) return f.cv;
  const c = f.cv || (f.cv = document.createElement('canvas'));
  c.width = f.w * sc;
  c.height = f.h * sc;
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < f.h; y++) for (let X = 0; X < f.w; X++) if (fogHas(f, X, y)) x.clearRect(X * sc, y * sc, sc, sc);
  f.drawn = f.ver;
  return c;
}
// #region close and reopen the minimap
/* close and reopen the minimap */
let miniOff = false;
try {
  miniOff = localStorage.getItem('ew-mini-off') === '1';
} catch (e) {
  errNote(e, 11);
}
const miniX = document.createElement('button');
miniX.type = 'button';
miniX.className = 'minix';
miniX.textContent = '×';
miniX.setAttribute('aria-label', 'Close the minimap');
stage.appendChild(miniX);
const miniM = document.createElement('button');
miniM.type = 'button';
miniM.className = 'minim';
miniM.textContent = 'M';
miniM.setAttribute('aria-label', 'Show the minimap');
stage.appendChild(miniM);
function setMini(off) {
  miniOff = off;
  try {
    localStorage.setItem('ew-mini-off', off ? '1' : '0');
  } catch (e) {
    errNote(e, 12);
  }
  if (off) miniEl.classList.remove('big');
}
miniX.onclick = () => setMini(true);
miniM.onclick = () => setMini(false);

// #endregion
// #region v3.17.1: battles always draw at the true 1x scale; full view steps aside for…
/* v3.17.1: battles always draw at the true 1x scale; full view steps aside for the fight and comes back after */
{
  const sbZ = startBattle;
  startBattle = function (k) {
    if (document.body.classList.contains('bigmap')) {
      S._bigBack = true;
      document.body.classList.remove('bigmap');
      bigX.hidden = bigZ.hidden = true;
      setZoom(1);
    }
    return sbZ(k);
  };
  const tmZ = toMap;
  toMap = function (...a) {
    const r = tmZ.apply(this, a);
    if (S._bigBack && S.scene === 'map') {
      S._bigBack = false;
      document.body.classList.add('bigmap');
      bigX.hidden = bigZ.hidden = false;
      setZoom(ZOOMS[zIx]);
      renderMenu();
    }
    return r;
  };
}
hook(
  'toCastle',
  'v3.17: v3.17.1: battles always draw at the true 1x…',
  tcZ =>
    function (...a) {
      S._bigBack = false;
      return tcZ.apply(this, a);
    }
);
{
  const sbF = setBig;
  setBig = function (on) {
    if (!on) S._bigBack = false;
    return sbF(on);
  };
  bigX.onclick = () => setBig(false);
}
// #endregion

