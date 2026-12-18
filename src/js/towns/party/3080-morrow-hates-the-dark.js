/* ================= v3.252: Morrow hates the dark — when he leads through a city at night, he casts a torch that floats above his head and lights his way ================= */
const MTORCH = { night: null, said: false };
const mtOn = () => {
  try {
    if (!S || S.scene !== 'castle' || S.flags.solo || !IM) return 0;
    const L = S.heroes.find(h => !h.ko) || S.heroes[0];
    if (!L || L.key !== 'black') return 0;
    const city = (typeof stActive === 'function' && stActive()) || !!(typeof STOWNS !== 'undefined' && STOWNS[IM.id]);
    if (!city) return 0;
    const under = typeof inUmbra === 'function' && inUmbra();
    return Math.max(under ? 0.7 : 0, nightAmt());
  } catch (e) {
    return 0;
  }
};
layer('castleRender', 'morrow-torch', function (next) {
  const r = next();
  try {
    const n = mtOn();
    if (n < 0.08 || !S.pScreen) return r;
    const c = ctx,
      t = S.t,
      st = typeof stActive === 'function' && stActive(),
      s = st ? stScale(ST.y) : 1;
    /* the cast, once a night: a word under his breath and the flame flares */
    const nightNo =
      (S.flags.day || 1) -
      (clockMin() < 12 * 60 ? 1 : 0) +
      '|' +
      ((st && ST_SCENES[ST.scene] && ST_SCENES[ST.scene].town) || IM.id);
    if (MTORCH.night !== nightNo) {
      MTORCH.night = nightNo;
      MTORCH.t0 = t;
      const L = S.heroes.find(h => !h.ko) || S.heroes[0];
      setTimeout(() => {
        if (!S.dlg)
          say(
            pick([
              `${L.name} hates the dark. He mutters a word and a torch flares above his head.`,
              `“No,” says ${L.name} to the dark, and lights a torch over his head.`,
              `${L.name} snaps his fingers. A small flame bobs up above his hat and stays there.`,
            ])
          );
      }, 300);
    }
    const k = Math.min(1, (t - (MTORCH.t0 || 0)) / 0.6),
      fl = Math.sin(t * 11) * 0.5 + Math.sin(t * 17.3) * 0.3,
      bob = Math.sin(t * 2.4) * 1.2 * s,
      x = S.pScreen.x,
      y = S.pScreen.y - 4.5 * s + bob,
      flare = k < 1 ? (1 - k) * 1.6 : 0;
    /* the light it throws on the street and the walls around him */
    c.save();
    c.globalCompositeOperation = 'lighter';
    const R = (st ? 58 : 52) * (0.95 + fl * 0.03) * s * (1 + flare * 0.3),
      g = c.createRadialGradient(x, y + 10 * s, 0, x, y + 10 * s, R);
    g.addColorStop(0, `rgba(255,196,110,${(0.46 * n * k).toFixed(3)})`);
    g.addColorStop(0.45, `rgba(255,170,80,${(0.22 * n * k).toFixed(3)})`);
    g.addColorStop(1, 'rgba(255,160,70,0)');
    c.fillStyle = g;
    c.fillRect(x - R, y + 10 * s - R, R * 2, R * 2);
    const halo = c.createRadialGradient(x, y, 0, x, y, 7 * s * (1 + flare));
    halo.addColorStop(0, `rgba(255,240,200,${(0.75 * k).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(255,170,70,0)');
    c.fillStyle = halo;
    c.fillRect(x - 8 * s * (1 + flare), y - 8 * s * (1 + flare), 16 * s * (1 + flare), 16 * s * (1 + flare));
    c.globalCompositeOperation = 'source-over';
    /* the flame itself: an orange tongue with a yellow heart and a white core, licking upward */
    const fh = (3.6 + fl * 0.6) * s * k,
      fw = 1.9 * s * k;
    c.fillStyle = '#e8642a';
    c.beginPath();
    c.moveTo(x - fw, y + fw * 0.6);
    c.quadraticCurveTo(x - fw * 1.1, y - fh * 0.3, x + fl * 0.4 * s, y - fh);
    c.quadraticCurveTo(x + fw * 1.1, y - fh * 0.3, x + fw, y + fw * 0.6);
    c.quadraticCurveTo(x, y + fw * 1.3, x - fw, y + fw * 0.6);
    c.fill();
    c.fillStyle = '#ffc23a';
    c.beginPath();
    c.moveTo(x - fw * 0.6, y + fw * 0.4);
    c.quadraticCurveTo(x - fw * 0.6, y - fh * 0.2, x + fl * 0.3 * s, y - fh * 0.7);
    c.quadraticCurveTo(x + fw * 0.6, y - fh * 0.2, x + fw * 0.6, y + fw * 0.4);
    c.quadraticCurveTo(x, y + fw, x - fw * 0.6, y + fw * 0.4);
    c.fill();
    c.fillStyle = '#fff6d8';
    c.beginPath();
    c.ellipse(x, y, fw * 0.32, fw * 0.55, 0, 0, 7);
    c.fill();
    /* embers drifting up off it */ for (let i = 0; i < 4; i++) {
      const u = (t * 0.9 + i / 4) % 1,
        ex = x + Math.sin(i * 2.3 + t * 3) * 2 * s,
        ey = y - fh - u * 8 * s;
      c.fillStyle = `rgba(255,${190 - i * 20},90,${((1 - u) * 0.9 * k).toFixed(2)})`;
      c.fillRect(ex - 0.5, ey - 0.5, 1, 1);
    }
    c.restore();
  } catch (e) {
    errNote(e, 'mtorch');
  }
  return r;
});
