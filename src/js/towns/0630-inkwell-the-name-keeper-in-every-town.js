/* ---------- v3.40: Inkwell, the name-keeper in every town ---------- */
const INK_TOWNS = ['village', 'town', 'ironhold', 'highmere', 'coralhaven', 'stormhaven', 'umbra'],
  INK_SPOT = {};
const heroDefault = h => CL[h.key].name;
function applyNames() {
  const N = (S.flags && S.flags.names) || {};
  for (const h of S.heroes) {
    h.name = N[h.key] || heroDefault(h);
  }
}
hook(
  'loadGame',
  'v3.40: inkwell the name keeper in every town',
  lg =>
    function (...a) {
      const r = lg.apply(this, a);
      try {
        applyNames();
        buildParty();
        renderMenu();
      } catch (e) {
        errNote(e, 32);
      }
      return r;
    }
);
function inkSpot() {
  if (INK_SPOT[IM.id]) return INK_SPOT[IM.id];
  const G = CASTLE,
    H = G.length,
    Wd = G[0].length,
    ok = (x, y) =>
      x > 0 &&
      y > 0 &&
      x < Wd - 1 &&
      y < H - 1 &&
      !C_BLOCK.has(G[y][x]) &&
      G[y][x] !== 'E' &&
      !NPCS.some(n => n.x === x && n.y === y);
  const e = IM.entry || { x: (Wd / 2) * CT, y: (H - 2) * CT },
    sx = Math.floor(e.x / CT),
    sy = Math.floor(e.y / CT),
    seen = new Set([sx + ',' + sy]),
    q = [[sx, sy, 0]];
  while (q.length) {
    const [x, y, d] = q.shift();
    if (
      d >= 3 &&
      ok(x, y) &&
      [
        [-1, -1],
        [0, -1],
        [1, -1],
        [-1, 0],
        [1, 0],
        [-1, 1],
        [0, 1],
        [1, 1],
      ].every(([a, b]) => ok(x + a, y + b))
    )
      return (INK_SPOT[IM.id] = [x, y]);
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + a,
        ny = y + b,
        k = nx + ',' + ny;
      if (seen.has(k) || !G[ny] || G[ny][nx] == null || C_BLOCK.has(G[ny][nx])) continue;
      seen.add(k);
      q.push([nx, ny, d + 1]);
    }
  }
  return null;
}
const INK_LINES = [
  'Inkwell: Names are ink, friend, and ink can be scraped and written fresh.',
  'Inkwell: Every hero deserves a name that fits. Shall I amend the record?',
  'Inkwell: Careful with the quill. I only just cleaned it.',
];
hook(
  'enterInterior',
  'v3.40: inkwell the name keeper in every town',
  ei2 =>
    function (...a) {
      const r = ei2.apply(this, a);
      try {
        if (IM && INK_TOWNS.includes(IM.id) && !NPCS.some(n => n.inkwell)) {
          const p = inkSpot();
          if (p) {
            const n = {
              x: p[0],
              y: p[1],
              spr: 'inkwell',
              inkwell: true,
              wander: [
                Math.max(1, p[0] - 5),
                Math.max(1, p[1] - 3),
                Math.min(CW - 2, p[0] + 5),
                Math.min(CH - 2, p[1] + 3),
              ],
              _home: true,
              _sx: p[0],
              _sy: p[1],
              _gone: homeTime(),
            };
            n.when = () => !homeTime() || n._leaving;
            /* v3.91: Inkwell strolls around town and walks home at dusk like everyone else */ NPCS.push(
              Object.assign(n, {
                talk: () => [
                  pick(INK_LINES),
                  'Inkwell: When you want a name changed, just tap me on the shoulder twice.',
                ],
              })
            );
          }
        }
      } catch (e) {
        console.warn(e);
      }
      return r;
    }
);
// #region v3.62.1: only a double tap on Inkwell opens the book of names
/* v3.62.1: only a double tap on Inkwell opens the book of names */
let inkTap = 0;
addEventListener(
  'pointerdown',
  e => {
    try {
      if (!S || S.scene !== 'castle' || S.dlg || S.paused || !IM || !S.camOff) return;
      const ink = NPCS.find(n => n.inkwell && (!n.when || n.when()));
      if (!ink) return;
      if (!stage.contains(e.target) || e.target.closest('button,.sheet,#qTrk,#tbtl')) return;
      const r = cv.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      const Z = czActive() ? 1 : S.zoom || 1,
        sx = (((e.clientX - r.left) / r.width) * cv.width) / Z + S.camOff.x,
        sy = (((e.clientY - r.top) / r.height) * cv.height) / Z + S.camOff.y;
      const nx = ink.x * CT + 8 + (ink.ox || 0),
        ny = ink.y * CT + 8 + (ink.oy || 0);
      if (Math.abs(sx - nx) > 12 || sy < ny - 20 || sy > ny + 12) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const now = performance.now();
      if (now - inkTap < 500) {
        inkTap = 0;
        openNames();
      } else {
        inkTap = now;
      }
    } catch (err) {
      errNote(err, 33);
    }
  },
  true
);
// #endregion
// #region every line of text on screen uses the heroes' chosen names: the story was…
/* every line of text on screen uses the heroes' chosen names: the story was written with the originals, so they are swapped as text appears */
const nameDone = new WeakMap();
let nameRe = null,
  nameMap = null;
function nameSetup() {
  const N = (S && S.flags && S.flags.names) || {};
  nameMap = {};
  for (const k in N) if (CL[k] && N[k] && N[k] !== CL[k].name) nameMap[CL[k].name] = N[k];
  const ks = Object.keys(nameMap);
  nameRe = ks.length ? new RegExp('\\b(' + ks.join('|') + ')\\b', 'g') : null;
}
function fixNode(t) {
  if (!nameRe || nameDone.get(t) === t.data) return;
  const el = t.parentElement;
  if (!el || el.closest('[data-keepname],script,style,textarea,input')) return;
  const v = t.data.replace(nameRe, m => nameMap[m] || m);
  if (v !== t.data) t.data = v;
  nameDone.set(t, t.data);
}
function fixTree(n) {
  if (!nameRe) return;
  if (n.nodeType === 3) return fixNode(n);
  if (n.nodeType !== 1) return;
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
  let t;
  while ((t = w.nextNode())) fixNode(t);
}
new MutationObserver(ms => {
  if (!nameRe) return;
  for (const m of ms) {
    if (m.type === 'characterData') fixNode(m.target);
    else for (const a of m.addedNodes) fixTree(a);
  }
}).observe(document.body, { subtree: true, childList: true, characterData: true });
function refreshNames() {
  nameSetup();
  fixTree(document.body);
}
hook(
  'applyNames',
  'v3.40: every line of text on screen uses the heroes’…',
  an =>
    function () {
      an();
      refreshNames();
    }
);
hook(
  'newGame',
  'v3.40: every line of text on screen uses the heroes’…',
  ng =>
    function (...a) {
      const r = ng.apply(this, a);
      try {
        refreshNames();
      } catch (e) {
        errNote(e, 34);
      }
      return r;
    }
);
// #endregion
// #region v3.51.1: a new game always starts at normal view, whatever zoom the last…
/* v3.51.1: a new game always starts at normal view, whatever zoom the last save used */
hook(
  'newGame',
  'v3.40: v3.51.1: a new game always starts at normal…',
  ngz =>
    function (...a) {
      const r = ngz.apply(this, a);
      try {
        if (!document.body.classList.contains('bigmap')) {
          S.zoom = 0;
          setZoom(1);
        }
      } catch (e) {
        errNote(e, 35);
      }
      return r;
    }
);
const nameOv = $('nameOv');
function openNames() {
  const L = $('nameList');
  L.innerHTML = S.heroes
    .map(
      h =>
        `<div class="nrow"><canvas width="12" height="13" data-k="${h.key}"></canvas><label><b>${esc(h.cls)}</b><input type="text" maxlength="8" autocomplete="off" autocapitalize="words" spellcheck="false" data-k="${h.key}" value="${esc(h.name)}" aria-label="Name for the ${esc(h.cls)}"></label><button type="button" class="btn sm" data-def="${h.key}">${esc(heroDefault(h))}</button></div>`
    )
    .join('');
  for (const c of L.querySelectorAll('canvas')) {
    const h = S.heroes.find(x => x.key === c.dataset.k),
      g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    try {
      drawSprite(g, heroSpr(h), 6, 13, {});
    } catch (e) {
      errNote(e, 36);
    }
  }
  $('nameTip').textContent =
    'Give your heroes new names, up to 8 letters each. Tap a hero’s original name to restore it.';
  openSheet(nameOv, L.querySelector('input'));
}
const cleanName = v =>
  v
    .replace(/[^A-Za-z0-9 '\-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 8);
nameOv.addEventListener('click', e => {
  const d = e.target.closest('[data-def]');
  if (d) {
    const i = nameOv.querySelector(`input[data-k="${d.dataset.def}"]`);
    i.value = CL[d.dataset.def].name;
    i.focus();
    return;
  }
  if (e.target === nameOv) {
    closeSheet(nameOv);
    renderMenu();
  }
});
$('nameClose').onclick = () => {
  closeSheet(nameOv);
  renderMenu();
};
$('nameSave').onclick = () => {
  const want = {};
  for (const i of nameOv.querySelectorAll('input')) {
    const h = S.heroes.find(x => x.key === i.dataset.k);
    want[h.key] = cleanName(i.value) || heroDefault(h);
  }
  for (const h of S.heroes) {
    const v = want[h.key],
      o = S.heroes.find(
        x =>
          x !== h && (CL[x.key].name.toLowerCase() === v.toLowerCase() || want[x.key].toLowerCase() === v.toLowerCase())
      );
    if (o) {
      $('nameTip').textContent =
        `Inkwell: “${v}” is taken by another hero${CL[o.key].name.toLowerCase() === v.toLowerCase() && want[o.key] !== v ? ' (it is their original name)' : ''}. Pick something else.`;
      const i = nameOv.querySelector(`input[data-k="${h.key}"]`);
      i.focus();
      i.select();
      return;
    }
  }
  const N = S.flags.names || (S.flags.names = {}),
    changed = [];
  for (const i of nameOv.querySelectorAll('input')) {
    const h = S.heroes.find(x => x.key === i.dataset.k),
      v = cleanName(i.value) || heroDefault(h);
    if (v !== h.name) changed.push(`the ${h.cls.toLowerCase()} is now ${v}`);
    h.name = v;
    if (v === heroDefault(h)) delete N[h.key];
    else N[h.key] = v;
  }
  closeSheet(nameOv);
  refreshNames();
  buildParty();
  renderMenu();
  saveGame();
  showDialog([
    changed.length
      ? 'Inkwell: There. ' + changed.join(', ').replace(/^t/, 'T') + '. Written and dried.'
      : 'Inkwell: No changes? The ink keeps, then.',
  ]);
};
nameOv.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
    e.preventDefault();
    $('nameSave').click();
  }
});
// #endregion
// #region leaving a thieves' guild always puts Vesh on the street just south of the…
/* leaving a thieves' guild always puts Vesh on the street just south of the trapdoor (or beside it if south is blocked), never north of it */
hook(
  'leaveCastle',
  'v3.40: leaving a thieves’ guild always puts Vesh on the…',
  lc10 =>
    function () {
      const g = IM && IM.id && IM.id.startsWith('tg_') ? GUILD_HATCH[IM.parent] : null;
      const r = lc10();
      if (g && IM && S.scene === 'castle') {
        const [hx, hy] = g,
          ok = (x, y) =>
            CASTLE[y] &&
            CASTLE[y][x] != null &&
            !C_BLOCK.has(CASTLE[y][x]) &&
            CASTLE[y][x] !== 'E' &&
            !NPCS.some(n => n.x === x && n.y === y && !n.ko);
        for (const [dx, dy] of [
          [0, 1],
          [1, 1],
          [-1, 1],
          [0, 2],
          [1, 0],
          [-1, 0],
          [0, -1],
        ])
          if (ok(hx + dx, hy + dy)) {
            S.cpos.x = (hx + dx) * CT + 8;
            S.cpos.y = (hy + dy) * CT + 8;
            S.cpos.face = 'down';
            S.cpos.tx = S.cpos.x;
            S.cpos.ty = S.cpos.y;
            break;
          }
      }
      return r;
    }
);
// #endregion
// #region touch view: place the game on whole screen pixels (no half-pixel centering),…
/* touch view: place the game on whole screen pixels (no half-pixel centering), so the scaled pixel art never shows seams */
function fitStage() {
  const vw = innerWidth,
    vh = (window.visualViewport && visualViewport.height) || innerHeight,
    w = Math.floor(Math.min(vw, (vh * 16) / 9)),
    h = Math.round((w * 9) / 16),
    r = document.documentElement.style;
  r.setProperty('--sw', w + 'px');
  r.setProperty('--sl', Math.floor((vw - w) / 2) + 'px');
  r.setProperty('--st', Math.max(0, Math.floor((vh - h) / 2)) + 'px');
}
fitStage();
addEventListener('resize', fitStage);
if (window.visualViewport) visualViewport.addEventListener('resize', fitStage);
addEventListener('orientationchange', () => setTimeout(fitStage, 200));
function shellFx(a) {
  addFx(700, (c, p) => {
    c.save();
    c.globalAlpha = (1 - p) * 0.8;
    c.strokeStyle = '#86b4f2';
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(a.x + (a.mx || 0), a.y + (a.my || 0) - 8, 9 + p * 4, 11 + p * 4, 0, 0, 7);
    c.stroke();
    c.restore();
  });
}
// #endregion
