/* v3.229.2: a quick tap on the chest swings the ring over to it; a tap anywhere else sends it back to the fish */
{
  let T0 = null;
  stage.addEventListener(
    'pointerdown',
    e => {
      const F = S.fishing;
      if (S.scene !== 'fish' || !F || !F.mg) return;
      T0 = { x: e.clientX, y: e.clientY, t: performance.now() };
    },
    true
  );
  addEventListener(
    'pointerup',
    e => {
      const t0 = T0;
      T0 = null;
      const F = S.fishing;
      if (!t0 || !F || !F.mg || performance.now() - t0.t > 260 || Math.hypot(e.clientX - t0.x, e.clientY - t0.y) > 10)
        return;
      const M = F.mg,
        T = M.tr;
      const r = cv.getBoundingClientRect(),
        x = ((e.clientX - r.left) / r.width) * W,
        y = ((e.clientY - r.top) / r.height) * H;
      if (T && T.on && !T.got && T.x != null && M.tgt !== 'chest' && Math.hypot(x - T.x, y - T.wy) < 14) {
        M.tgt = 'chest';
        M.chHint = M.t;
        try {
          SND.fx('tick');
        } catch (_) {
          errNote(_, 143);
        }
      } else if (M.tgt === 'chest') {
        M.tgt = 'fish';
        try {
          SND.fx('tick');
        } catch (_) {
          errNote(_, 144);
        }
      }
    },
    true
  );
}
function mgDraw(F) {
  const M = F.mg,
    c = ctx,
    t = S.t;
  if (!M || M.R == null || M.done) return;
  /* v3.229: a green ring around the hooked fish, with the catch meter as an arc around it */
  const x = M.rx,
    y = M.RY,
    R = M.R,
    ins = M.inside,
    flash = !ins && Math.floor(t * 8) % 2,
    p = M.prog;
  c.save();
  c.lineCap = 'round';
  c.fillStyle = ins ? 'rgba(122,232,90,.10)' : 'rgba(232,74,58,.08)';
  c.beginPath();
  c.arc(x, y, R, 0, 7);
  c.fill();
  c.strokeStyle = 'rgba(10,20,10,.55)';
  c.lineWidth = 3.4;
  c.beginPath();
  c.arc(x, y, R, 0, 7);
  c.stroke();
  c.strokeStyle = M.tgt === 'chest' ? (ins ? '#ffd34a' : '#e8b040') : ins ? '#7ae85a' : flash ? '#ff6a5a' : '#c84a3a';
  c.lineWidth = 1.8;
  c.beginPath();
  c.arc(x, y, R, 0, 7);
  c.stroke();
  c.strokeStyle = 'rgba(10,20,10,.6)';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(x, y, R + 3.2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
  c.stroke();
  c.strokeStyle = p < 0.33 ? '#e8604a' : p < 0.66 ? '#ffd34a' : '#5ad06a';
  c.lineWidth = 1.6;
  c.beginPath();
  c.arc(x, y, R + 3.2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
  c.stroke();
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 + t * 0.6;
    c.fillStyle = ins ? '#c8ffb0' : '#ffb0a0';
    c.fillRect(x + Math.cos(a) * R - 0.6, y + Math.sin(a) * R - 0.6, 1.2, 1.2);
  }
  const T = M.tr;
  if (T && T.on && !T.got && T.x != null) {
    const tx = T.x,
      ty = T.wy;
    c.fillStyle = 'rgba(220,240,255,.25)';
    c.beginPath();
    c.arc(tx, ty, 5, 0, 7);
    c.fill();
    c.strokeStyle = 'rgba(232,246,255,.8)';
    c.lineWidth = 0.6;
    c.beginPath();
    c.arc(tx, ty, 5, 0, 7);
    c.stroke();
    c.fillStyle = '#7a4a22';
    c.fillRect(tx - 2.5, ty - 1.6, 5, 3.4);
    c.fillStyle = '#ffd34a';
    c.fillRect(tx - 2.5, ty - 0.2, 5, 0.6);
    if (Math.floor(t * 4) % 2) {
      c.fillStyle = '#ffffff';
      c.fillRect(tx + 3, ty - 4, 1, 1);
    }
    if (T.p > 0) {
      c.strokeStyle = '#ffd34a';
      c.lineWidth = 1;
      c.beginPath();
      c.arc(tx, ty, 6.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * T.p);
      c.stroke();
    }
    if (M.tgt !== 'chest' && Math.floor(t * 3) % 2) {
      c.fillStyle = '#ffd34a';
      c.beginPath();
      c.moveTo(tx, ty - 9);
      c.lineTo(tx - 2.4, ty - 12.4);
      c.lineTo(tx + 2.4, ty - 12.4);
      c.fill();
    }
    if (!M.chHint) M.chHint = M.t;
  }
  c.restore();
  if (M.chHint && M.t - M.chHint < 4) {
    c.fillStyle = 'rgba(14,10,20,.8)';
    c.fillRect(5, H - 17, 176, 11);
    fishText(
      c,
      M.tgt === 'chest' ? 'TAP ANYWHERE TO GO BACK TO THE FISH' : 'A CHEST! TAP IT TO SWING THE RING OVER',
      9,
      H - 9,
      12,
      '#ffd34a'
    );
  } else if (M.t < 3) {
    c.fillStyle = 'rgba(14,10,20,.8)';
    c.fillRect(5, H - 17, 150, 11);
    fishText(c, 'HOLD TO RAISE THE RING · LET GO TO SINK', 9, H - 9, 12, '#e8dcc0');
  } else if (M.perfect && M.t > 0.4) {
    fishText(c, 'PERFECT', x, y - R - 6, 12, '#ffd34a', 'center');
  }
}
