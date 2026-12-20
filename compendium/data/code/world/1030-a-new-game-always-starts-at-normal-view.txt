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
