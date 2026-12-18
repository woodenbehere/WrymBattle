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

