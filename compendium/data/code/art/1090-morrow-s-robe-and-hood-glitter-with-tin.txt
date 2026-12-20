/* v3.53: Morrow's robe and hood glitter with tiny light-blue sparks */
{
  const ds = drawSprite;
  const SPK = {};
  drawSprite = function (c, spr, x, y, o) {
    ds(c, spr, x, y, o);
    o = o || {};
    if (!spr || !spr.sparkle || o.ko || o.lie || o.stone || o.white) return;
    const key = spr.map.join('');
    let pts = SPK[key];
    if (!pts) {
      pts = [];
      spr.map.forEach((r, j) => {
        for (let i = 0; i < r.length; i++) if ('hHbB'.includes(r[i])) pts.push([i, j]);
      });
      SPK[key] = pts;
    }
    const w = 12,
      ox = Math.round(x - w / 2),
      oy = Math.round(y - spr.map.length),
      now = performance.now() / 1000;
    for (let k = 0; k < 3; k++) {
      const slot = Math.floor(now * 2.2 + k * 0.37),
        h = Math.sin((slot * 7.13 + k * 31.7 + ox * 0.01) * 12.9898) * 43758.5453,
        r = h - Math.floor(h);
      const ph = (now * 2.2 + k * 0.37) % 1,
        a = Math.sin(ph * Math.PI);
      if (a < 0.15) continue;
      const [i, j] = pts[Math.floor(r * pts.length)];
      c.globalAlpha = a;
      c.fillStyle = a > 0.7 ? '#e8faff' : '#8ad8ff';
      c.fillRect(o.flip ? ox + w - 1 - i : ox + i, oy + j, 1, 1);
      c.globalAlpha = 1;
    }
    if (spr.hatSpark) {
      let hp = SPK[key + '#hat'];
      if (!hp) {
        hp = [];
        spr.map.forEach((r, j) => {
          for (let i = 0; i < r.length; i++) if ('tT'.includes(r[i])) hp.push([i, j]);
        });
        SPK[key + '#hat'] = hp;
      }
      for (let k = 0; k < 3; k++) {
        const sp = 1.7 + k * 0.45,
          slot = Math.floor(now * sp + k * 0.61),
          h = Math.sin((slot * 3.71 + k * 17.3 + ox * 0.013) * 78.233) * 43758.5453,
          r = h - Math.floor(h),
          ph = (now * sp + k * 0.61) % 1,
          a = Math.sin(ph * Math.PI);
        if (a < 0.2) continue;
        const [i, j] = hp[Math.floor(r * hp.length)];
        c.globalAlpha = a;
        c.fillStyle = a > 0.75 ? '#d8ffd0' : '#4ae86a';
        c.fillRect(o.flip ? ox + w - 1 - i : ox + i, oy + j, 1, 1);
        c.globalAlpha = 1;
      }
    }
  };
}
