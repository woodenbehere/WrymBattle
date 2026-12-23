/* ---------- render ---------- */
function render(dt) {
  if (!titleOv.hidden) return; /* the title screen covers everything (v3.269) */
  if (S.scene === 'map') worldPicture();
  zWorld();
  const shk = shakeBegin();
  if (S.scene === 'battle') battleRender(dt);
  else if (S.scene === 'castle' || (S.scene === 'trans' && S.transIn)) castleRender();
  else if (S.scene === 'fish') fishRender(dt);
  else mapRender(dt);
  if (S.scene === 'map') drawWhirl(dt);
  if (shk) ctx.restore();
  if (S.scene !== 'map' && document.body.classList.contains('bigmap')) {
    document.body.classList.remove('bigmap');
    bigX.hidden = true;
    bigZ.hidden = true;
    setZoom(1);
  }
  zOver();
  if (S.scene !== 'battle' && S.scene !== 'fish') {
    drawWeather(dt);
    drawSeason(dt);
    drawNight();
    zWorld();
    drawBlood(dt);
    zOver();
    if (S.scene === 'map' || S.scene === 'castle') drawSkyHud();
  }
  if (S.lock && S.scene === 'castle') drawLock();
  if (S.scene === 'map' || S.scene === 'castle') drawMini();
  const now = performance.now();
  S.fx = S.fx.filter(f => {
    const p = Math.min(1, (now - f.t0) / f.dur);
    f.draw(ctx, p);
    if (p >= 1) {
      f.done();
      return false;
    }
    return true;
  });
  S.parts = S.parts.filter(p => {
    p.life -= dt;
    if (p.life <= 0) return false;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    ctx.globalAlpha = Math.min(1, (p.life / p.max) * 2);
    ctx.fillStyle = p.c;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    return true;
  });
  ctx.globalAlpha = 1;
}
/* the battle's backdrop and the dragon, each its own function so later files can replace them with an ordinary hook */
function battleBackdrop() {
  ctx.drawImage(bg, 0, 0);
}
function battleDragon(d) {
  drawDragon(S.t);
  ctx.drawImage(dc, Math.round(d.dx), 0);
}
function battleRender(dt) {
  battleBackdrop();
  const wy = S.foes[0].kind === 'wyrm';
  if (S.rain)
    for (let k = 0; k < 3; k++)
      if (Math.random() < dt * 40)
        part(rnd(-10, W + 30), -2, { vx: -40, vy: rnd(200, 260), life: 0.8, c: '#aac4ec', s: 1 });
  if (S.snow && Math.random() < dt * 35)
    part(rnd(-30, W), -2, { vx: rnd(6, 16), vy: rnd(14, 26), life: rnd(5, 8), c: '#ffffff' });
  if (wy && !S.foes[0].variant) {
    ctx.globalAlpha = 0.1 + 0.06 * Math.sin(S.t * 1.6);
    ctx.fillStyle = '#ff5a1f';
    ctx.fillRect(0, 38, W, 7);
    ctx.globalAlpha = 1;
  }
  if (wy && !S.foes[0].variant && Math.random() < dt * (S.dragon.look === 2 ? 28 : 12))
    part(rnd(0, W), H + 1, {
      vx: rnd(-5, 5),
      vy: rnd(-14, -28),
      life: rnd(3, 6),
      c: pick(['#ff8a2a', '#ffc34a', '#c23a1a']),
    });
  const d = S.foes[0];
  for (const f of S.foes) f.flash = Math.max(0, f.flash - dt);
  if (d.look === 2 && !d.gone && Math.random() < dt * 45) {
    const fl = Math.sin(S.t * 3.1) * 5;
    const tp = pick([
      [36, 14 + fl * 1.3],
      [16, 44 + fl * 0.7],
      [46, 44 + fl],
      [38, 70],
    ]);
    part(tp[0] + d.dx, tp[1], { vx: rnd(-8, 8), vy: rnd(-30, -10), life: rnd(0.3, 0.7), c: pick(FIRE) });
  }
  if (!d.gone && wy) {
    ctx.fillStyle = 'rgba(0,0,0,.4)';
    ell(ctx, 68 + d.dx, 131, 54, 4);
    ctx.globalAlpha = d.alpha;
    battleDragon(d);
    ctx.globalAlpha = 1;
  } else {
    for (const f of S.foes.slice().sort((a, b) => a.by - b.by)) {
      if (f.gone) continue;
      const m = MON[f.kind];
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ell(ctx, Math.round(f.bx + f.dx), f.by + 1, m.w * f.s * 0.42, 2.5);
      ctx.globalAlpha = f.alpha;
      drawMon(
        ctx,
        m,
        Math.round(f.bx + f.dx),
        f.by + Math.round(Math.sin(S.t * 3 + f.bx)),
        f.flash > 0 && Math.floor(S.t * 30) % 2 === 0,
        f.s
      );
      ctx.globalAlpha = 1;
      if (f.poison && !f.dead && Math.random() < dt * 5)
        part(f.bx + rnd(-10, 10), f.ay + rnd(-10, 10), { vy: -14, life: 0.6, c: pick(['#a8f05a', '#5aa040']) });
    }
  }
  if (S.menu && S.menu.view === 'foe' && S.menu.hl != null) {
    const f = S.foes[S.menu.hl];
    if (f && !f.dead) {
      const m = f.kind === 'wyrm' ? null : MON[f.kind],
        x = Math.round(f.ax + (m ? (m.w * f.s) / 2 : 40) + 3),
        y = Math.round(f.ay) + Math.round(Math.sin(S.t * 8));
      ctx.fillStyle = '#ffffff';
      for (let k = 0; k < 4; k++) (ctx.fillRect(x + k, y - 3 + k, 8 - k, 1), ctx.fillRect(x + k, y + 3 - k, 8 - k, 1));
      ctx.fillRect(x, y, 9, 1);
    }
  }
  for (const h of S.heroes) {
    h.flash = Math.max(0, h.flash - dt);
    const x = Math.round(h.x + h.dx + (h.mx || 0)),
      y = Math.round(h.y + (h.my || 0));
    ctx.fillStyle = 'rgba(0,0,0,.4)';
    ell(ctx, x, y, 6, 1.5);
    if (h.cast) {
      ctx.fillStyle = h.cast;
      for (let k = 0; k < 5; k++) ctx.fillRect((x + rnd(-9, 9)) | 0, (y - rnd(0, 18)) | 0, 1, 1);
    }
    drawSprite(ctx, heroSpr(h), x, Math.round(y + h.dy) + (h.ko ? 0 : h.hp < h.maxhp * 0.25 ? 1 : 0), {
      ko: h.ko,
      stone: h.stone && !h.ko,
      white: !h.stone && h.flash > 0 && Math.floor(S.t * 30) % 2 === 0,
      poison: !!h.poison && !h.ko && !h.stone,
    });
    if (!h.ko && h.protect > 0) {
      ctx.strokeStyle = 'rgba(134,180,242,.45)';
      ctx.strokeRect(x - 8.5, y - 17.5, 17, 18);
    }
    if (!h.ko && h.confuse) {
      const a = S.t * 6;
      ctx.fillStyle = '#ffd34a';
      ctx.fillRect(Math.round(x + Math.cos(a) * 5) - 1, y - 21, 2, 2);
      ctx.fillStyle = '#ee7ad6';
      ctx.fillRect(Math.round(x - Math.cos(a) * 5) - 1, y - 20, 2, 2);
    }
    if (!h.ko && !h.stone && h.poison) drawPoisonBubbles(ctx, x, Math.round(y + h.dy) - heroSpr(h).map.length + 2, h.i);
    if (!h.ko && (h.defend || h.guard)) {
      ctx.fillStyle = '#f2b544';
      ctx.fillRect(x - 9, y - 8, 3, 4);
      ctx.fillRect(x - 8, y - 4, 1, 1);
    }
    if (S.menu && S.menu.hero === h) {
      const by = y - 20 + Math.round(Math.sin(S.t * 8));
      ctx.fillStyle = '#f2b544';
      ctx.fillRect(x - 2, by, 5, 1);
      ctx.fillRect(x - 1, by + 1, 3, 1);
      ctx.fillRect(x, by + 2, 1, 1);
    }
  }
}
