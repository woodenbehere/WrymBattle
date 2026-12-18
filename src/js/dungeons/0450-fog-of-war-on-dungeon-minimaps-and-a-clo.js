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
// #region v3.18: the waystone wakes on a triple tap: it glows violet, brighter with…
/* v3.18: the waystone wakes on a triple tap: it glows violet, brighter with each touch, and the third carries you down */
MON.waystoneP = { ...MON.waystone, pal: { a: '#c88aff', b: '#f4e4ff', c: '#8a3ad8', d: '#5a5a6a' } };
function wsCharge(n) {
  if (n.wsAt && !n.wsGo && performance.now() - n.wsAt > 2500) n.ws = 0;
  return n.ws || 0;
}
function wsGlow(n, sx, sy) {
  const c = wsCharge(n),
    go = n.wsGo ? Math.min(1, (performance.now() - n.wsGo) / 700) : 0;
  const k = go ? 3 + go * 2 : c;
  if (!k) return;
  const r = 8 + k * 6,
    pul = 0.75 + 0.25 * Math.sin(S.t * 8),
    cy = sy - 5,
    g = ctx.createRadialGradient(sx, cy, 1, sx, cy, r);
  g.addColorStop(0, `rgba(214,150,255,${Math.min(0.95, (0.25 + k * 0.17) * pul)})`);
  g.addColorStop(1, 'rgba(150,70,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(sx - r, cy - r, r * 2, r * 2);
}
function wsBump(n) {
  if (!n.wsGo && !wsCharge(n)) say('A waystone hums softly. Tap it three times to return to the first floor.');
  return null;
}
stage.addEventListener(
  'pointerdown',
  e => {
    if (
      !S ||
      S.scene !== 'castle' ||
      S.paused ||
      S.dlg ||
      S.cut ||
      !S.camOff ||
      e.target.closest('button,.overlay,.dlg,.sheet') ||
      e.target === miniEl
    )
      return;
    const r = cv.getBoundingClientRect(),
      gx = ((e.clientX - r.left) / r.width) * W * (czActive() ? S.zoom : 1) + S.camOff.x,
      gy = ((e.clientY - r.top) / r.height) * H * (czActive() ? S.zoom : 1) + S.camOff.y;
    const n = NPCS.find(
      o => o.mon === 'waystone' && Math.abs(gx - (o.x * CT + 8)) <= 12 && gy >= o.y * CT - 10 && gy <= o.y * CT + 20
    );
    if (!n) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    steer = null;
    if (Math.hypot(S.cpos.x - (n.x * CT + 8), S.cpos.y - (n.y * CT + 8)) > CT * 3.2) {
      say('Step closer to the waystone, then tap it.');
      return;
    }
    wsTap(n);
  },
  true
);
function wsTap(n) {
  if (n.wsGo) return null;
  const c = wsCharge(n) + 1;
  n.ws = c;
  n.wsAt = performance.now();
  if (c === 1) {
    say('The waystone stirs with a faint violet light. (Tap it three times to return to the first floor.)');
    return null;
  }
  if (c === 2) {
    say('The waystone glows brighter…');
    return null;
  }
  n.wsGo = performance.now();
  say('The waystone blazes bright purple!');
  flash('#c88aff', 700);
  setTimeout(() => {
    n.ws = 0;
    n.wsGo = 0;
    flash('#ffffff', 500);
    const g = towerGen(1);
    enterInterior('tw1', { x: g.start.x * CT + 8, y: (g.start.y - 1) * CT + 8 });
  }, 750);
  return null;
}

// #endregion
// #region v3.20: Garrick's path is the Paladin. King Aldous sets the Oath of Light, a…
/* v3.20: Garrick's path is the Paladin. King Aldous sets the Oath of Light, a trial against the Black Knight */
{
  const K = NPCS_C.find(n => n.spr === 'king'),
    t0 = K.talk;
  K.talk = () => {
    const f = S.flags,
      g = S.heroes.find(h => h.key === 'fighter');
    const busy = f.islandUp && !f.port;
    if (!busy && promoReady('fighter')) {
      const r = t0();
      if (r === null) return null;
      const ask = () =>
        askChoice(
          'King Aldous: Garrick, you have bled for this kingdom more than any knight I have. Will you take the Oath of Light? You must stand against the Black Knight, the paladin who broke his. It is a trial: none will truly fall.',
          ['Take the Oath', 'Not now']
        ).then(c => {
          if (c === 0) trialStart('fighter');
        });
      if (r && r.length) showDialog(r, ask);
      else ask();
      return null;
    }
    const r = t0();
    if (!busy && r && f.ogre && !promoted('fighter') && !f.palTold) {
      f.palTold = true;
      saveGame();
      return r.concat([
        'King Aldous: One more thing. Garrick fights like the holy knights of old.',
        `King Aldous: When he reaches level 20, bring him to me. I would see him take the Oath of Light and become a Paladin.${g && g.lv < 20 ? ' (Level ' + g.lv + ' now.)' : ''}`,
      ]);
    }
    return r;
  };
}
// #endregion
