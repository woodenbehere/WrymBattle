/* v3.95: the rod and the line above the water draw on top of clouds and rain */
hook(
  'fishRender',
  'v3.70: v3.95: the rod and the line above the water draw…',
  fr9 =>
    function (dt) {
      fr9(dt);
      const F = S.fishing;
      if (!F) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, FSURF + 1);
      ctx.clip();
      ctx.strokeStyle = '#7a5a34';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(211, FSURF - 14);
      ctx.lineTo(FTIP.x, FTIP.y);
      ctx.stroke();
      if (F.state !== 'aim' || F.landing) {
        const lx = F.state === 'aim' ? FTIP.x : F.lx,
          ly = F.state === 'aim' ? FTIP.y + 6 : F.ly;
        ctx.strokeStyle = F.tension > 70 ? '#ff8a8a' : 'rgba(240,240,240,.85)';
        ctx.beginPath();
        ctx.moveTo(FTIP.x, FTIP.y);
        const sag = F.state === 'fight' ? Math.max(0, 10 - F.tension / 8) : 8;
        ctx.quadraticCurveTo((FTIP.x + lx) / 2, Math.max(FTIP.y, (FTIP.y + ly) / 2 + sag), lx, ly);
        ctx.stroke();
      }
      ctx.restore();
    }
);
