/* ================= v3.192: a pause button beside the magnifier — freezes the clock, movement and every animation ================= */
const PZG = { on: false };
const tPause = document.createElement('button');
tPause.type = 'button';
tPause.id = 'tpause';
tPause.setAttribute('aria-label', 'Pause the game');
const PAUSE_SVG =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" fill="currentColor"/><rect x="9.4" y="2" width="3.6" height="12" fill="currentColor"/></svg>',
  PLAY_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>';
tPause.innerHTML = PAUSE_SVG;
stage.appendChild(tPause);
const pauseVeil = document.createElement('div');
pauseVeil.id = 'pauseVeil';
pauseVeil.hidden = true;
pauseVeil.innerHTML = '<b>PAUSED</b><span>Tap ▶ to resume</span>';
stage.appendChild(pauseVeil);
{
  const st = document.createElement('style');
  st.textContent = `#tpause{position:absolute;right:6px;top:6px;z-index:5;display:none;align-items:center;justify-content:center;color:#e8e8f0;background:rgba(14,11,16,.72);border:2px solid #e8e8f0;box-shadow:0 0 0 2px #000;min-width:34px;min-height:34px;padding:5px;cursor:pointer}
#tpause.show{display:inline-flex}#tpause svg{width:16px;height:16px;display:block}#tpause.on{border-color:var(--gold,#ffd34a);color:var(--gold,#ffd34a)}
#pauseVeil{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:rgba(8,6,14,.38);pointer-events:none;font-family:var(--f-display,monospace);color:#fff;text-shadow:0 2px 0 #000}
#pauseVeil[hidden]{display:none}#pauseVeil b{font-size:22px;letter-spacing:.2em}#pauseVeil span{font-size:11px;letter-spacing:.08em;opacity:.85}`;
  document.head.appendChild(st);
}
function setPause(on) {
  PZG.on = !!on;
  tPause.classList.toggle('on', PZG.on);
  tPause.innerHTML = PZG.on ? PLAY_SVG : PAUSE_SVG;
  tPause.setAttribute('aria-label', PZG.on ? 'Resume the game' : 'Pause the game');
  pauseVeil.hidden = !PZG.on;
  for (const k in keys) keys[k] = false;
  steer = null;
  try {
    if (typeof SND !== 'undefined' && SND.ctx) {
      PZG.on ? SND.ctx.suspend() : SND.ctx.resume();
    }
  } catch (e) {
    errNote(e, 112);
  }
}
tPause.addEventListener('pointerdown', e => e.stopPropagation(), true);
tPause.onclick = e => {
  e.stopPropagation();
  setPause(!PZG.on);
};
addEventListener(
  'keydown',
  e => {
    if ((e.key === 'p' || e.key === 'P') && !e.target.closest('input,textarea') && tPause.classList.contains('show')) {
      setPause(!PZG.on);
      e.preventDefault();
    }
  },
  true
);
// #region while paused nothing advances: the clock, walking, townsfolk, battles,…
/* while paused nothing advances: the clock, walking, townsfolk, battles, flames and propellers all hold still */
hook(
  'update',
  'v3.192: while paused nothing advances: the clock…',
  up0 =>
    function (dt) {
      if (PZG.on) {
        S.t -= dt;
        return;
      }
      return up0.apply(this, arguments);
    }
);
hook(
  'render',
  'v3.192: while paused nothing advances: the clock…',
  rd0 =>
    function (dt) {
      const r = rd0.call(this, PZG.on ? 0 : dt);
      placePause();
      return r;
    }
);
function placePause() {
  const tov = document.getElementById('titleOv'),
    live = !!(S && S.scene) && !(tov && !tov.hidden);
  tPause.classList.toggle('show', live || PZG.on);
  const zOn = getComputedStyle(tZoom).display !== 'none';
  let top;
  if (zOn) top = tZoom.offsetTop;
  else {
    const a = !miniEl.hidden && miniEl.offsetHeight ? miniEl : !miniM.hidden && miniM.offsetHeight ? miniM : null;
    top = a ? a.offsetTop + a.offsetHeight + 8 : 6;
  }
  tPause.style.top = top + 'px';
  tPause.style.right = (zOn ? 6 + tZoom.offsetWidth + 8 : 6) + 'px';
}
// #endregion
// #region a pause also stops the play-time stat and the sky clock's tick
/* a pause also stops the play-time stat and the sky clock's tick */
{
  layer('tickClock', 'any@12252', function (tc) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (PZG.on) return;
    return tc.apply(this, __A);
  });
}

// #endregion
// #region v3.192.1: isometric rooms never use the zoom-out view (it left the room…
/* v3.192.1: isometric rooms never use the zoom-out view (it left the room drawn in a corner of a bigger canvas) and always draw at full detail */
hook(
  'czZoomable',
  'v3.192: v3.192.1: isometric rooms never use the…',
  czI =>
    function () {
      if (S && S.scene === 'castle' && IM && (IM.isoHome || IM.iso || IM.isoShip || IM.inn)) return false;
      return czI();
    }
);
{
  const hsI = hrScene;
  hrScene = () => hsI() || !!(S && S.scene === 'castle' && IM && (IM.isoHome || IM.iso || IM.isoShip));
}
// #endregion
