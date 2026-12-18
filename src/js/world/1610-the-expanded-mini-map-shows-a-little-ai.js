/* v3.105: the expanded mini map shows a little airship and a little sailboat where they're parked (or under you when aboard) */
const miniIco = document.createElement('canvas');
miniIco.id = 'miniIco';
miniIco.hidden = true;
miniEl.after(miniIco);
const icx = miniIco.getContext('2d');
const ICO_AIR = {
  art: [
    '...aaaaa...',
    '.aAAAAAAAa.',
    'aAwAwAwAwAa',
    'aAAAAAAAAAa',
    '.aaaaaaaaa.',
    '..r..r..r..',
    '.ggggggggp.',
    '..ggggggg.p',
  ],
  pal: { a: '#5a7ab8', A: '#bfe0ff', w: '#ffffff', r: '#8a6a4a', g: '#8a5a2a', p: '#d8d8e0' },
};
const ICO_BOAT = {
  art: [
    '...m.....',
    '...mss...',
    '...msss..',
    '...mssss.',
    '...mssss.',
    '...m.....',
    'hhhhhhhhh',
    '.HHHHHHH.',
    '..HHHHH..',
  ],
  pal: { m: '#6a4a2a', s: '#ffffff', h: '#c8402a', H: '#8a2a1a' },
};
function drawIco(I, cx, cy, px, flip, t) {
  const H = I.art.length,
    W = I.art[0].length,
    ox = Math.round(cx - (W * px) / 2),
    oy = Math.round(cy - (H * px) / 2);
  icx.fillStyle = 'rgba(0,0,0,.35)';
  icx.fillRect(ox + px, oy + px, W * px, H * px); /* drop shadow for contrast on the map */
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      let ch = I.art[j][flip ? W - 1 - i : i];
      if (ch === '.') continue;
      if (ch === 'p' && Math.floor(t * 12) % 2) continue;
      const c = I.pal[ch];
      if (!c) continue;
      icx.fillStyle = c;
      icx.fillRect(ox + i * px, oy + j * px, px, px);
    }
}
hook(
  'drawMini',
  'v3.111: v3.105: the expanded mini map shows a little…',
  dm0 =>
    function () {
      dm0();
      const show = !!(!miniEl.hidden && miniEl.classList.contains('big') && S.scene !== 'castle' && S.world && WORLD);
      if (miniIco.hidden === show) miniIco.hidden = !show;
      if (!show) return;
      const K = 6,
        W0 = miniEl.width,
        H0 = miniEl.height;
      if (miniIco.width !== W0 * K || miniIco.height !== H0 * K) {
        miniIco.width = W0 * K;
        miniIco.height = H0 * K;
      }
      Object.assign(miniIco.style, {
        left: miniEl.offsetLeft + miniEl.clientLeft + 'px',
        top: miniEl.offsetTop + miniEl.clientTop + 'px',
        width: miniEl.clientWidth + 'px',
        height: miniEl.clientHeight + 'px',
      });
      icx.clearRect(0, 0, miniIco.width, miniIco.height);
      const t = S.t,
        px = Math.max(3, Math.round((miniIco.width / miniEl.clientWidth) * 2.7)),
        w = S.world,
        f = S.flags || {};
      const at = (v, dy) =>
        v.boarded ? { x: (w.x / TS) * K, y: (w.y / TS) * K + dy } : { x: (v.x / TS) * K, y: (v.y / TS) * K + dy };
      const bt = f.boat;
      if (bt && bt.x != null) {
        const p = at(bt, Math.round(Math.sin(t * 2.4) * px * 0.5));
        drawIco(ICO_BOAT, p.x, p.y, px, !!bt.flip, t);
      }
      const sh = f.ship;
      if (sh && sh.x != null) {
        const p = at(sh, -px * 3 + Math.round(Math.sin(t * 1.8) * px));
        drawIco(ICO_AIR, p.x, p.y, px, !!sh.flip, t);
      }
      if ((bt && bt.boarded) || (sh && sh.boarded)) {
        const on = Math.floor(t * 4) % 2 === 0;
        icx.fillStyle = '#000';
        icx.fillRect((w.x / TS) * K - px * 1.5 - 1, (w.y / TS) * K - px * 1.5 - 1, px * 3 + 2, px * 3 + 2);
        icx.fillStyle = on ? '#ffffff' : '#ff3a3a';
        icx.fillRect((w.x / TS) * K - px * 1.5, (w.y / TS) * K - px * 1.5, px * 3, px * 3);
      }
    }
);
