/* The shell the three aiming games share (archery 2050, dagger throwing 2060, Magic Missile 3040). Each was first
   written as a copy of the one before; since v3.260 they share this: the overlay over the game screen, the pointer
   (press to start, drag to aim, let go to release), the keys (arrows or WASD to aim, Space or Enter to hold and let
   go, Escape to leave), the fixed-rate loop, a hand's sway and the ten-ring score. Each game supplies its own state,
   its timing rule (draw the bow, wind up the throw, channel the bolt) and its drawing. */
// #region the overlay, the pointer, the keys and the loop
const AIM = { G: null };
/* o: leave (the ✕ button's label), size ([w, h], default 256 × 144), ctx (make the drawing context), state (the game's
   own fields); and press(), held(), release(), end(quit), step(), draw(), the game's own functions */
function aimOpen(o) {
  const [cw, chh] = o.size || [256, 144],
    w = document.createElement('div');
  w.id = 'agOv';
  w.innerHTML = `<canvas width="${cw}" height="${chh}"></canvas><div class="vbsc"></div><div class="vbmsg" hidden></div><button type="button" class="vbx" aria-label="${o.leave}">✕</button>`;
  document.body.appendChild(w);
  const cvs = w.querySelector('canvas'),
    c = o.ctx ? o.ctx(cvs) : cvs.getContext('2d');
  c.imageSmoothingEnabled = false;
  const G = Object.assign(
    { w, cvs, c, state: 'aim', msg: '', msgT: 0, t: 0, fly: null, keys: {}, drag: null, raf: 0 },
    o.state
  );
  G.aimOps = o;
  AIM.G = G;
  return G;
}
/* fit the overlay over the game canvas, wire the pointer, and start the loop */
function aimRun(G) {
  const o = G.aimOps,
    { w, cvs } = G,
    live = () => AIM.G === G;
  const place = () => {
    const r = cv.getBoundingClientRect();
    Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  };
  place();
  G.place = place;
  /* a pointer position in game pixels (the canvas keeps its shape inside the overlay) */
  const pt = e => {
    const r = cvs.getBoundingClientRect(),
      s = Math.min(r.width / 256, r.height / 144),
      ox = r.left + (r.width - 256 * s) / 2,
      oy = r.top + (r.height - 144 * s) / 2;
    return { x: (e.clientX - ox) / s, y: (e.clientY - oy) / s };
  };
  cvs.addEventListener('pointerdown', e => {
    e.preventDefault();
    cvs.setPointerCapture(e.pointerId);
    if (G.state === 'over') {
      o.end();
      return;
    }
    if (G.state !== 'aim') return;
    G.drag = pt(e);
    o.press();
  });
  cvs.addEventListener('pointermove', e => {
    if (!live() || !G.drag) return;
    const p = pt(e);
    G.aim.x += (p.x - G.drag.x) * 0.6;
    G.aim.y += (p.y - G.drag.y) * 0.6;
    G.drag = p;
  });
  const up = () => {
    if (!live()) return;
    G.drag = null;
    if (o.held()) o.release();
  };
  cvs.addEventListener('pointerup', up);
  cvs.addEventListener('pointercancel', up);
  w.querySelector('.vbx').onclick = () => o.end(true);
  fixedLoop(live, o.step, o.draw, id => (G.raf = id));
}
/* stop the loop and take the overlay away */
function aimClose(G) {
  cancelAnimationFrame(G.raf);
  G.w.remove();
  if (AIM.G === G) AIM.G = null;
}
/* while a game is open it has the keyboard to itself */
window.addEventListener(
  'keydown',
  e => {
    const G = AIM.G;
    if (!G) return;
    const o = G.aimOps;
    G.keys[e.code] = true;
    if (e.code === 'Escape') o.end(true);
    else if (e.code === 'Space' || e.code === 'Enter') {
      if (G.state === 'over') o.end();
      else if (G.state === 'aim' && !o.held()) o.press();
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true
);
window.addEventListener(
  'keyup',
  e => {
    const G = AIM.G;
    if (!G) return;
    G.keys[e.code] = false;
    if ((e.code === 'Space' || e.code === 'Enter') && G.aimOps.held()) G.aimOps.release();
    e.stopImmediatePropagation();
  },
  true
);
// #endregion
// #region the hand's sway and the ten rings
/* a hand never holds still: two sine waves of different speeds on each axis, so the aim wanders in a loose loop that
   never quite repeats. t is in seconds, a the size; f = [x speed, x wobble speed, y speed, y share, y wobble speed] */
function aimSway(t, a, f) {
  return {
    x: Math.sin(t * f[0]) * a + Math.sin(t * f[1]) * a * 0.25,
    y: Math.sin(t * f[2] + 1) * a * f[3] + Math.cos(t * f[4]) * a * 0.2,
  };
}
/* ten rings: d is the distance from the centre as a share of the target's radius; 10 in the middle, 1 at the edge,
   0 outside */
const ringScore = d => (d > 1 ? 0 : Math.max(1, 10 - Math.floor(d * 10)));
// #endregion
