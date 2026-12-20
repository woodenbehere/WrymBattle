/* v3.144.1: how far out the bees roam: 1 in daylight; through dusk they head home, and at dawn they come back out */
function beeRoam() {
  try {
    return Math.max(0, 1 - nightAmt() / 0.75);
  } catch (e) {
    return 1;
  }
}
{
  layer('castleRender', 'castle@8921', function (crB) {
    crB();
    if (S.scene !== 'castle' || !S.camOff || !IM || IM.id !== 'farm' || !beesOut()) return;
    const F = farm(),
      Hv = F.hives || {};
    const ks = Object.keys(Hv).filter(k => Hv[k]);
    if (!ks.length) return;
    const cx = S.camOff.x,
      cy = S.camOff.y,
      t = performance.now() / 1000;
    ks.forEach((k, hi) => {
      const [hx, hy] = k.split(',').map(Number),
        ox = hx * CT + 8,
        oy = hy * CT + 6;
      const roam = beeRoam(),
        ex = hx * CT + 7,
        ey = hy * CT + 9;
      for (let b = 0; b < 5; b++) {
        const sd = hi * 7 + b * 3.1,
          sp = 0.5 + ((sd * 0.37) % 1) * 0.5,
          ph = t * sp + sd,
          /* each bee has its own bedtime: as the light goes it pulls in toward the hive door, then slips inside */
          th = 0.08 + b * 0.07,
          s = Math.min(1, (roam - th) / (0.75 - th));
        if (s <= 0) continue;
        const e2 = s * s * (3 - 2 * s),
          /* each bee loops out to the flowers and back on its own lazy figure-eight */
          R = 8 + ((sd * 1.7) % 1) * 22,
          x0 = ox + Math.sin(ph) * R + Math.sin(t * 9 + sd) * 1.2,
          y0 = oy + Math.sin(ph * 2) * R * 0.45 - 4 + Math.cos(t * 11 + sd) * 1,
          x = ex + (x0 - ex) * e2,
          y = ey + (y0 - ey) * e2;
        const sx = Math.round(x - cx),
          sy = Math.round(y - cy);
        if (sx < -4 || sy < -4 || sx > W * 3 || sy > H * 3) continue;
        const fr = Math.cos(ph) > 0,
          flap = (t * 24 + sd) % 1 < 0.5;
        ctx.fillStyle = 'rgba(0,0,0,.2)';
        ctx.fillRect(sx, sy + 6, 3, 1);
        ctx.fillStyle = '#1a1008';
        ctx.fillRect(sx - 1, sy, 5, 3);
        ctx.fillStyle = '#f8c818';
        ctx.fillRect(sx, sy, 3, 2);
        ctx.fillStyle = '#2a1a08';
        ctx.fillRect(sx + 1, sy, 1, 2);
        ctx.fillRect(fr ? sx + 3 : sx - 1, sy, 1, 2);
        ctx.fillStyle = flap ? 'rgba(255,255,255,.95)' : 'rgba(220,235,255,.6)';
        if (flap) {
          ctx.fillRect(sx, sy - 2, 1, 2);
          ctx.fillRect(sx + 2, sy - 2, 1, 2);
        } else {
          ctx.fillRect(sx - 1, sy - 1, 2, 1);
          ctx.fillRect(sx + 2, sy - 1, 2, 1);
        }
      }
    });
  });
}

