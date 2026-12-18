/* ---------- v3.57: Vesh throws a stone to draw the guards away ---------- */
let stoneCd = 0,
  S_STONE = null;
hook(
  'castleUpdate',
  'v3.57: vesh throws a stone to draw the guards',
  cu =>
    function (dt) {
      const p = S.cpos,
        ox = p.x,
        oy = p.y;
      const r = cu(dt);
      if (S.scene === 'castle' && S.cpos) {
        const dx = S.cpos.x - ox,
          dy = S.cpos.y - oy,
          L = Math.hypot(dx, dy);
        if (L > 0.2) S.lastDir = { x: dx / L, y: dy / L };
      }
      if (stoneCd > 0) stoneCd -= dt;
      return r;
    }
);
function throwStone() {
  if (!S.flags.solo || S.scene !== 'castle') return;
  if (stoneCd > 0) {
    say('Vesh is still looking for another stone.');
    return;
  }
  const p = S.cpos,
    d = S.lastDir || { x: S.world.face || 1, y: 0 };
  let x = p.x,
    y = p.y - 6,
    n = 0;
  while (n < 22) {
    const nx = x + d.x * 4,
      ny = y + d.y * 4;
    if (C_BLOCK.has(ctileAt(nx, ny)) || ctileAt(nx, ny) === 'E') break;
    x = nx;
    y = ny;
    n++;
  }
  if (n < 3) {
    say('No room to throw. Face an open street.');
    return;
  }
  stoneCd = 2.5;
  S_STONE = { x0: p.x, y0: p.y - 10, x1: x, y1: y, t0: performance.now(), dur: 520 };
  say('Vesh flicks a stone into the dark…');
  setTimeout(() => stoneLand(x, y), 520);
}
function stoneLand(x, y) {
  if (!S.flags.solo || S.scene !== 'castle') return;
  const tx = Math.floor(x / CT),
    ty = Math.floor(y / CT);
  let heard = 0;
  for (const n of NPCS) {
    if (n.when && !n.when()) continue;
    if (n.guard) {
      if (Math.hypot(n.x - tx, n.y - ty) <= 9) {
        if (!n.home) n.home = { x: n.x, y: n.y };
        if (!n.inv && n.wander) {
          n._w = n.wander;
          n.wander = null;
        }
        n.inv = { x: tx, y: ty, ph: 'go', t: 0, stuck: 0, until: 0 };
        heard++;
      }
    } else if (n.sleep && Math.hypot(n.x - tx, n.y - ty) < 4) n.wake = (n.wake || 0) + 0.35 * (IM.light || 1);
  }
  S_STONE = { land: true, x: x, y: y, t0: performance.now() };
  say(
    heard
      ? `Clack! ${heard > 1 ? heard + ' guards turn' : 'A guard turns'} toward the sound.`
      : 'Clack! Nobody seems to hear it.'
  );
}
const stoneFree = (tx, ty, n) => {
  const r = CASTLE[ty] && CASTLE[ty][tx];
  if (r == null || C_BLOCK.has(r) || r === 'E') return false;
  const p = S.cpos;
  if (Math.floor(p.x / CT) === tx && Math.floor(p.y / CT) === ty) return false;
  return !NPCS.some(o => o !== n && o.x === tx && o.y === ty);
};
function stepToward(n, gx, gy) {
  const dx = Math.sign(gx - n.x),
    dy = Math.sign(gy - n.y);
  const tries =
    Math.abs(gx - n.x) >= Math.abs(gy - n.y)
      ? [
          [dx, 0],
          [0, dy],
        ]
      : [
          [0, dy],
          [dx, 0],
        ];
  for (const [ax, ay] of tries) {
    if (!ax && !ay) continue;
    if (stoneFree(n.x + ax, n.y + ay, n)) {
      n.x += ax;
      n.y += ay;
      n.ox = -ax * CT;
      n.oy = -ay * CT;
      if (ax) n.face = ax;
      return true;
    }
  }
  return false;
}
hook(
  'wanderNPCs',
  'v3.57: vesh throws a stone to draw the guards',
  wn =>
    function (dt) {
      wn(dt);
      if (!S.flags || !S.flags.solo) return;
      for (const n of NPCS) {
        const v = n.inv;
        if (!v || n.ox || n.oy) continue;
        v.t -= dt;
        if (v.t > 0) continue;
        if (v.ph === 'go') {
          v.t = 0.42;
          const far = Math.abs(n.x - v.x) + Math.abs(n.y - v.y);
          if (far <= 1 || v.stuck > 4) {
            v.ph = 'look';
            v.until = performance.now() + 5500;
            continue;
          }
          if (!stepToward(n, v.x, v.y)) v.stuck++;
        } else if (v.ph === 'look') {
          v.t = 0.8;
          n.face = -(n.face || 1);
          if (performance.now() > v.until) {
            v.ph = 'back';
            v.stuck = 0;
          }
        } else {
          v.t = 0.6;
          const W0 = n._w;
          let gx = n.home.x,
            gy = n.home.y;
          if (W0) {
            gx = Math.max(W0[0], Math.min(W0[2], n.x));
            gy = Math.max(W0[1], Math.min(W0[3], n.y));
            if (gx === n.x && gy === n.y) {
              gx = Math.round((W0[0] + W0[2]) / 2);
              gy = Math.round((W0[1] + W0[3]) / 2);
            }
          }
          const inBox = W0
            ? n.x >= W0[0] && n.x <= W0[2] && n.y >= W0[1] && n.y <= W0[3]
            : n.x === n.home.x && n.y === n.home.y;
          if (inBox || v.stuck > 8) {
            if (W0) n.wander = W0;
            n._w = null;
            n.inv = null;
            continue;
          }
          if (!stepToward(n, gx, gy)) v.stuck++;
        }
      }
    }
);
{
  layer('castleRender', 'castle@6543', function (cr) {
    cr();
    if (S.scene !== 'castle' || !S.camOff) return;
    const cx = S.camOff.x,
      cy = S.camOff.y,
      now = performance.now();
    if (S_STONE) {
      const st = S_STONE;
      if (!st.land) {
        const q = Math.min(1, (now - st.t0) / st.dur),
          x = st.x0 + (st.x1 - st.x0) * q,
          y = st.y0 + (st.y1 - st.y0) * q - Math.sin(q * Math.PI) * 14;
        ctx.fillStyle = '#c8c0b0';
        ctx.fillRect(Math.round(x - cx) - 1, Math.round(y - cy) - 1, 2, 2);
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.fillRect(
          Math.round(st.x0 + (st.x1 - st.x0) * q - cx) - 1,
          Math.round(st.y0 + 10 + (st.y1 - st.y0) * q - cy),
          2,
          1
        );
      } else {
        const q = (now - st.t0) / 700;
        if (q > 1) S_STONE = null;
        else {
          ctx.strokeStyle = `rgba(255,240,200,${1 - q})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(st.x - cx, st.y - cy, 3 + q * 10, 0, 7);
          ctx.stroke();
          ctx.fillStyle = '#9a9488';
          ctx.fillRect(Math.round(st.x - cx) - 1, Math.round(st.y - cy), 2, 2);
        }
      }
    }
    for (const n of NPCS) {
      if (!n.inv || n.inv.ph === 'back' || (n.when && !n.when())) continue;
      const sx = n.x * CT + 8 - cx + (n.ox || 0),
        sy = n.y * CT - cy + (n.oy || 0) - 2 + Math.sin(now / 180) * 1;
      ctx.fillStyle = '#000';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('?', sx + 1, sy + 1);
      ctx.fillStyle = '#ffe14a';
      ctx.fillText('?', sx, sy);
      ctx.textAlign = 'left';
    }
  });
}
