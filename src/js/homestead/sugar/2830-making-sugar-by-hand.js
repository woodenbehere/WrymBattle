/* ================= v3.234: making sugar by hand — the first batch (and any batch you like after) is a walk through every real step ================= */
let SMG = null;
const SM_INK = '#1b1012';
function smShape(c, fill, stroke, w) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke !== false) {
    c.strokeStyle = stroke || SM_INK;
    c.lineWidth = w || 0.7;
    c.stroke();
  }
}
function smRR(c, x, y, w, h, r, fill, stroke, lw) {
  c.beginPath();
  c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);
  smShape(c, fill, stroke, lw);
}
function smCirc(c, x, y, r, fill, stroke, lw) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  smShape(c, fill, stroke, lw);
}
function smEll(c, x, y, rx, ry, fill, stroke, lw) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  smShape(c, fill, stroke, lw);
}
function smPoly(c, pts, fill, stroke, lw) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  smShape(c, fill, stroke, lw);
}
function smLine(c, pts, col, w) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = col;
  c.lineWidth = w || 0.7;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.stroke();
}
const smMix = (a, b, t) => {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    A = p(a),
    B = p(b);
  return (
    '#' +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t)))
        .toString(16)
        .padStart(2, '0')
    ).join('')
  );
};
function smLabel(c, txt, x, y, col, size, align) {
  c.font = `bold ${size || 6}px monospace`;
  c.textAlign = align || 'center';
  c.textBaseline = 'middle';
  c.lineWidth = 2;
  c.strokeStyle = 'rgba(20,12,16,.85)';
  c.strokeText(txt, x, y);
  c.fillStyle = col || '#f4ecd8';
  c.fillText(txt, x, y);
}
// #region a gauge: a bar with a green band and a needle
/* a gauge: a bar with a green band and a needle */
function smGauge(c, x, y, w, v, lo, hi, label) {
  smRR(c, x - 1, y - 1, w + 2, 8, 2, '#2a2024');
  smRR(c, x, y, w, 6, 1.5, '#5a4a44', false);
  c.fillStyle = '#5aa040';
  c.fillRect(x + w * lo, y, w * (hi - lo), 6);
  c.fillStyle = 'rgba(255,255,255,.18)';
  c.fillRect(x, y, w, 2);
  const nx = x + w * Math.max(0, Math.min(1, v));
  smPoly(
    c,
    [
      [nx, y - 1],
      [nx - 2.4, y - 4],
      [nx + 2.4, y - 4],
    ],
    '#ffd34a'
  );
  c.fillStyle = '#ffd34a';
  c.fillRect(nx - 0.5, y, 1, 6);
  if (label) smLabel(c, label, x + w / 2, y + 12, '#f4ecd8', 5);
}
// #endregion
// #region the room behind the machines: plank wall, a sunny window, stone floor
/* the room behind the machines: plank wall, a sunny window, stone floor */
function smRoomBg(c, t) {
  c.fillStyle = '#6a5444';
  c.fillRect(0, 0, 256, 144);
  for (let x = 0; x < 256; x += 11) {
    c.fillStyle = x % 22 ? '#715a48' : '#644e3e';
    c.fillRect(x, 0, 11, 104);
    c.fillStyle = '#4a3828';
    c.fillRect(x, 0, 1, 104);
  }
  smRR(c, 196, 14, 40, 34, 2, '#3a2418');
  c.fillStyle = '#bfe0f0';
  c.fillRect(199, 17, 34, 28);
  c.fillStyle = '#d8f0fa';
  c.fillRect(199, 17, 34, 10);
  c.fillStyle = '#8ac060';
  c.fillRect(199, 38, 34, 7);
  c.fillStyle = '#3a2418';
  c.fillRect(215, 17, 2, 28);
  c.fillRect(199, 30, 34, 2);
  c.fillStyle = 'rgba(255,240,200,.08)';
  c.beginPath();
  c.moveTo(199, 45);
  c.lineTo(233, 45);
  c.lineTo(250, 104);
  c.lineTo(170, 104);
  c.fill();
  c.fillStyle = '#7a7064';
  c.fillRect(0, 104, 256, 40);
  for (let y = 104; y < 144; y += 8)
    for (let x = ((y / 8) % 2) * 10; x < 256; x += 20) {
      c.fillStyle = '#857a6c';
      c.fillRect(x + 1, y + 1, 18, 6);
      c.fillStyle = '#6a6056';
      c.fillRect(x, y, 20, 1);
    }
  c.fillStyle = '#3a2a1e';
  c.fillRect(0, 102, 256, 3);
}
function smFieldBg(c, t) {
  c.fillStyle = '#9ad0f0';
  c.fillRect(0, 0, 256, 144);
  c.fillStyle = '#b8e0f8';
  c.fillRect(0, 0, 256, 40);
  c.fillStyle = '#fff6c8';
  smCirc(c, 36, 22, 9, '#fff3b0', false);
  for (const [x, y, s] of [
    [90, 18, 1],
    [170, 28, 0.8],
    [222, 12, 1.2],
  ]) {
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (const [dx, dy, r] of [
      [0, 0, 6],
      [7, -2, 5],
      [13, 1, 5],
      [-6, 2, 4],
    ]) {
      c.beginPath();
      c.arc(x + (((dx + t * 1.5) * s) % 300), y + dy * s, r * s, 0, 7);
      c.fill();
    }
  }
  smPoly(
    c,
    [
      [0, 78],
      [40, 60],
      [90, 72],
      [140, 56],
      [200, 70],
      [256, 58],
      [256, 96],
      [0, 96],
    ],
    '#6aa050',
    false
  );
  smPoly(
    c,
    [
      [0, 88],
      [60, 76],
      [130, 86],
      [190, 74],
      [256, 84],
      [256, 100],
      [0, 100],
    ],
    '#5a9040',
    false
  );
  c.fillStyle = '#7a5a34';
  c.fillRect(0, 100, 256, 44);
  for (let i = 0; i < 40; i++) {
    c.fillStyle = i % 2 ? '#6a4a2a' : '#86643c';
    c.fillRect((i * 37) % 256, 104 + ((i * 13) % 36), 6, 1.5);
  }
}
// #endregion
// #region one stalk of cane: jointed, a little bent, long leaves and a feathery tassel
/* one stalk of cane: jointed, a little bent, long leaves and a feathery tassel */
function smCane(c, x, yb, h, lean, ripe, cut) {
  c.save();
  c.translate(x, yb);
  c.rotate(lean);
  const seg = h / 6;
  for (let i = 0; i < 6; i++) {
    const y = -i * seg;
    smRR(c, -2.2, y - seg, 4.4, seg, 1.4, i % 2 ? '#a8b450' : '#b8c460');
    c.fillStyle = 'rgba(120,60,120,.25)';
    c.fillRect(-2.2, y - seg, 1.4, seg);
    c.fillStyle = '#5a6a26';
    c.fillRect(-2.6, y - 1, 5.2, 1.4);
    c.fillStyle = '#e8e8c8';
    c.fillRect(-1.6, y - 2.2, 1, 0.8);
  }
  if (!cut) {
    for (let i = 2; i < 7; i++) {
      const y = -i * seg + 2,
        d = i % 2 ? 1 : -1;
      smLine(
        c,
        [
          [0, y],
          [d * 10, y - 8],
          [d * 20, y - 4],
        ],
        i > 4 ? '#7ac050' : '#5aa040',
        1.5
      );
    }
    if (ripe) {
      for (let k = 0; k < 7; k++)
        smLine(
          c,
          [
            [0, -h],
            [Math.sin(k) * 4, -h - 10 - (k % 3) * 2],
          ],
          '#e0c8f0',
          0.8
        );
      smEll(c, 0, -h - 8, 2.2, 7, 'rgba(230,210,245,.6)', false);
    }
  }
  c.restore();
}
// #endregion
// #region the steps
/* ---------- the steps ---------- */
const SMG_STEPS = {
  cut: {
    title: 'Cut and haul',
    teach:
      'Cut each stalk low, near the ground, where the sugar is richest. Then haul it to the mill fast: cut cane starts losing its sugar within a day.',
    init(s) {
      s.stalks = [0, 1, 2, 3, 4, 5].map(i => ({ x: 46 + i * 24, cut: false, fall: 0, h: 72 + ((i * 7) % 3) * 8 }));
      s.hours = 0;
      s.started = false;
      s.cart = 0;
    },
    btns: s => [['haul', 'Haul it to the mill', !s.stalks.every(q => q.cut)]],
    tap(s, x, y) {
      for (const q of s.stalks)
        if (!q.cut && Math.abs(x - q.x) < 10 && y > 100 - q.h - 10 && y < 106) {
          q.cut = true;
          s.started = true;
          s.swish = { x: q.x, t: 0.25 };
          try {
            SND.fx('hit');
          } catch (e) {
            errNote(e, 'f2830');
          }
          return;
        }
    },
    act(s, a) {
      if (a === 'haul' && s.stalks.every(q => q.cut)) {
        s.score = Math.max(0.2, 1 - Math.max(0, s.hours - 6) / 30);
        s.end = `Hauled in ${Math.round(s.hours)} hours. ${s.hours < 10 ? 'Fresh as can be.' : 'A little slow; some sugar was lost.'}`;
        s.done = 1.2;
      }
    },
    update(s, dt) {
      if (s.started && !s.done) s.hours += dt * 1.4;
      for (const q of s.stalks) if (q.cut && q.fall < 1) q.fall = Math.min(1, q.fall + dt * 2.2);
      if (s.swish) s.swish.t -= dt;
      if (s.done) s.cart += dt * 60;
    },
    draw(c, s, t) {
      smFieldBg(c, t);
      for (const q of s.stalks) {
        if (q.cut) {
          smCane(c, q.x, 102, 8, 0, false, true);
          continue;
        }
        smCane(c, q.x, 102, q.h, Math.sin(t * 1.2 + q.x) * 0.03, true);
      }
      const cx = 214 + s.cart;
      smRR(c, cx - 26, 96, 46, 10, 2, '#8a5a2a');
      smRR(c, cx - 26, 96, 46, 3, 1, '#a8703a', false);
      for (const w of [cx - 18, cx + 10]) {
        smCirc(c, w, 108, 6, '#5a3418');
        smCirc(c, w, 108, 2, '#a8703a');
      }
      const n = s.stalks.filter(q => q.cut && q.fall >= 1).length;
      for (let i = 0; i < n; i++) {
        c.save();
        c.translate(cx - 2, 95 - i * 2.6);
        c.rotate(-0.04 * i);
        smRR(c, -24, -2, 48, 4, 1.5, i % 2 ? '#a8b450' : '#b8c460');
        c.fillStyle = '#5a6a26';
        for (let k = -18; k < 22; k += 10) c.fillRect(k, -2, 1.2, 4);
        c.restore();
      }
      for (const q of s.stalks)
        if (q.cut && q.fall < 1) {
          c.save();
          c.translate(q.x + (cx - q.x) * q.fall, 100 - 40 * Math.sin(q.fall * Math.PI) - q.fall * 4);
          c.rotate((q.fall * Math.PI) / 2);
          smRR(c, -2.2, -q.h / 2, 4.4, q.h, 1.5, '#b8c460');
          c.restore();
        }
      if (s.swish && s.swish.t > 0) {
        c.strokeStyle = `rgba(255,255,255,${s.swish.t * 3})`;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(s.swish.x, 92, 12, -0.3, 1.4);
        c.stroke();
      }
      const pct = Math.max(0, 100 - Math.max(0, s.hours - 2) * 1.1);
      smRR(c, 6, 6, 86, 22, 3, 'rgba(20,12,16,.75)', false);
      smLabel(c, `Hours since cutting: ${Math.round(s.hours)}`, 49, 12, '#f4ecd8', 5);
      smLabel(c, `Sugar left in the cane: ${Math.round(pct)}%`, 49, 21, pct > 90 ? '#9ae070' : '#ffb070', 5);
      if (!s.started) smLabel(c, 'Tap a stalk to cut it', 128, 40, '#ffffff', 7);
    },
  },
  crush: {
    title: 'Crush',
    teach:
      'Three iron rollers squeeze the cane. The juice runs into the trough; the crushed, dry fiber that comes out the far side is called bagasse, and it will fuel the fires. Keep the crank steady: too fast and the rollers jam.',
    init(s) {
      s.sp = 0;
      s.juice = 0;
      s.inband = 0;
      s.tot = 0;
      s.ang = 0;
      s.jam = 0;
      s.feed = 0;
      s.bag = 0;
    },
    btns: s => [['crank', 'Turn the crank (hold)', false, 1]],
    update(s, dt) {
      if (s.jam > 0) {
        s.jam -= dt;
        s.sp = Math.max(0, s.sp - dt * 2);
      } else {
        s.sp += (s.hold ? 0.9 : -0.7) * dt;
        s.sp = Math.max(0, Math.min(1, s.sp));
        if (s.sp > 0.82) {
          s.jam = 1.1;
          s.msg = 'Clunk! The rollers jammed. Easy does it.';
        }
      }
      s.ang += s.sp * dt * 5;
      const ok = s.sp > 0.4 && s.sp < 0.75 && s.jam <= 0;
      s.tot += dt;
      if (ok) {
        s.inband += dt;
        s.juice = Math.min(1, s.juice + dt * 0.11);
        s.feed += dt * s.sp * 12;
        s.bag = Math.min(1, s.bag + dt * 0.1);
      } else if (s.sp > 0.1 && s.jam <= 0) {
        s.juice = Math.min(1, s.juice + dt * 0.03);
        s.feed += dt * s.sp * 12;
      }
      if (s.juice >= 1 && !s.done) {
        s.score = Math.min(1, (s.inband / Math.max(1, s.tot)) * 1.3);
        s.end = 'The trough is full of green cane juice.';
        s.done = 1.2;
      }
    },
    draw(c, s, t) {
      smRoomBg(c, t);
      const cx = 118,
        cy = 58;
      /* frame */ smPoly(
        c,
        [
          [cx - 40, 104],
          [cx - 30, 22],
          [cx + 30, 22],
          [cx + 40, 104],
        ],
        '#3a3a44'
      );
      smPoly(
        c,
        [
          [cx - 34, 100],
          [cx - 26, 28],
          [cx + 26, 28],
          [cx + 34, 100],
        ],
        '#6a6048',
        false
      );
      /* trough */ smRR(c, cx - 46, 92, 92, 10, 2, '#6a4220');
      smRR(c, cx - 43, 93, 86 * 1, 5, 1, '#4a2a14', false);
      c.fillStyle = '#8ab040';
      c.fillRect(cx - 43, 98 - 5 * s.juice, 86, 5 * s.juice);
      c.fillStyle = 'rgba(255,255,255,.3)';
      c.fillRect(cx - 43, 98 - 5 * s.juice, 86, 0.8);
      /* rollers */ const roll = (x, y) => {
        smCirc(c, x, y, 15, '#5a5a66');
        for (let i = 0; i < 14; i++) {
          const a = s.ang * (y < cy ? 1 : -1) + (i / 14) * Math.PI * 2;
          smLine(
            c,
            [
              [x + Math.cos(a) * 9, y + Math.sin(a) * 9],
              [x + Math.cos(a) * 14.5, y + Math.sin(a) * 14.5],
            ],
            '#3a3a44',
            1
          );
        }
        smCirc(c, x, y, 9, '#7a7a88');
        smCirc(c, x, y, 3, '#2a2a32');
        c.fillStyle = 'rgba(255,255,255,.25)';
        c.beginPath();
        c.arc(x, y, 12, 3.6, 4.6);
        c.lineWidth = 2;
        c.strokeStyle = 'rgba(255,255,255,.2)';
        c.stroke();
      };
      roll(cx, cy - 12);
      roll(cx - 16, cy + 16);
      roll(cx + 16, cy + 16);
      /* cane in, bagasse out */ const off = s.feed % 20;
      for (let i = 0; i < 4; i++) {
        const x = cx - 96 + i * 20 + off;
        if (x > cx - 22) continue;
        smRR(c, x, cy + 1, 20, 5, 2, i % 2 ? '#a8b450' : '#b8c460');
        c.fillStyle = '#5a6a26';
        c.fillRect(x + 18, cy + 1, 1.2, 5);
      }
      for (let i = 0; i < 5; i++) {
        const u = (s.feed / 18 + i / 5) % 1;
        if (s.sp < 0.05) continue;
        smEll(c, cx + 24 + u * 30, cy + 4 + u * u * 40, 4, 1.6, i % 2 ? '#c8b878' : '#a89860');
      }
      smPoly(
        c,
        [
          [cx + 46, 104],
          [cx + 76, 104],
          [cx + 68, 104 - 22 * s.bag - 4],
          [cx + 52, 104 - 18 * s.bag - 3],
        ],
        '#c8b878'
      );
      for (let i = 0; i < 8; i++)
        smLine(
          c,
          [
            [cx + 50 + i * 3, 103],
            [cx + 52 + i * 3, 100 - 14 * s.bag],
          ],
          '#a89860',
          0.6
        );
      if (s.sp > 0.1 && s.jam <= 0)
        for (let k = 0; k < 4; k++) {
          const u = (t * 2 + k / 4) % 1;
          smEll(c, cx - 6 + k * 4, cy + 30 + u * 26, 1, 1.8, '#8ab040', false);
        }
      /* gear and crank */ const gx = cx + 56,
        gy = 44;
      smCirc(c, gx, gy, 20, '#3a3a44');
      for (let i = 0; i < 20; i++) {
        const a = s.ang * 0.6 + (i / 20) * Math.PI * 2;
        smRR(c, gx + Math.cos(a) * 20 - 2, gy + Math.sin(a) * 20 - 2, 4, 4, 1, '#3a3a44', false);
      }
      smCirc(c, gx, gy, 15, '#5a5a66');
      for (let i = 0; i < 6; i++) {
        const a = s.ang * 0.6 + (i / 6) * Math.PI * 2;
        smLine(
          c,
          [
            [gx, gy],
            [gx + Math.cos(a) * 14, gy + Math.sin(a) * 14],
          ],
          '#3a3a44',
          2
        );
      }
      smCirc(c, gx, gy, 4, '#9a9aa8');
      const ka = s.ang * 0.6,
        hx = gx + Math.cos(ka) * 14,
        hy = gy + Math.sin(ka) * 14;
      smLine(
        c,
        [
          [gx, gy],
          [hx, hy],
        ],
        '#2a2a32',
        3
      );
      smRR(c, hx - 2, hy - 6, 4, 10, 1.5, '#a8703a');
      smGauge(c, 6, 24, 66, s.sp, 0.4, 0.75, 'Crank speed');
      smGauge(c, 184, 58, 66, s.juice, 0, 0, 'Juice in the trough');
    },
  },
  clarify: {
    title: 'Clarify',
    teach:
      'A pinch of lime goes into the juice, then it’s heated. The lime makes the dirt and wax clump together: some sinks as mud, some rises as scum. Skim off the scum and you’re left with clear juice.',
    init(s) {
      s.lime = false;
      s.temp = 80;
      s.scum = [];
      s.skimmed = 0;
      s.mud = 0;
      s.need = 6;
      s.spawn = 0;
    },
    btns: s => [['lime', 'Add a pinch of lime', s.lime]],
    act(s, a) {
      if (a === 'lime' && !s.lime) {
        s.lime = true;
        s.swirl = 1.2;
        s.msg = 'The juice turns milky as the lime stirs in. Now the fire.';
      }
    },
    tap(s, x, y) {
      for (const b of s.scum)
        if (!b.gone && Math.hypot(x - b.x, y - b.y) < 9) {
          b.gone = 0.3;
          s.skimmed++;
          s.paddle = { x: b.x, t: 0.35 };
          return;
        }
    },
    update(s, dt) {
      if (s.lime && s.temp < 205) s.temp += dt * 28;
      if (s.swirl) s.swirl = Math.max(0, s.swirl - dt);
      if (s.temp > 170) {
        s.spawn -= dt;
        if (
          s.spawn <= 0 &&
          s.scum.filter(b => !b.gone).length < 3 &&
          s.skimmed + s.scum.filter(b => !b.gone).length < s.need
        ) {
          s.spawn = 0.7;
          s.scum.push({ x: 96 + Math.random() * 64, y: 56 + Math.random() * 6, r: 3 + Math.random() * 2, t: 0 });
        }
      }
      for (const b of s.scum) {
        b.t += dt;
        if (b.gone) b.gone -= dt;
      }
      s.scum = s.scum.filter(b => !b.gone || b.gone > 0);
      if (s.paddle) s.paddle.t -= dt;
      if (s.temp > 150) s.mud = Math.min(1, s.mud + dt * 0.08);
      s.tt = (s.tt || 0) + dt;
      if (s.skimmed >= s.need && !s.done) {
        s.score = Math.max(0.3, Math.min(1, 1.25 - s.tt / 30));
        s.end = 'Clear, golden-green juice. The mud stays behind in the tank.';
        s.done = 1.2;
      }
    },
    draw(c, s, t) {
      smRoomBg(c, t);
      const cx = 128;
      /* brick firebox */ smRR(c, cx - 50, 84, 100, 22, 2, '#7a3a2a');
      for (let y = 86; y < 106; y += 5)
        for (let x = cx - 50 + ((y / 5) % 2) * 6; x < cx + 50; x += 12) {
          c.fillStyle = '#8a4a3a';
          c.fillRect(x + 0.5, y + 0.5, 11, 4);
        }
      smRR(c, cx - 14, 92, 28, 14, 6, '#1a0a06');
      if (s.lime)
        for (let k = 0; k < 5; k++) {
          const h = 6 + Math.sin(t * 12 + k * 2) * 3;
          smPoly(
            c,
            [
              [cx - 10 + k * 5, 104],
              [cx - 7 + k * 5, 104 - h],
              [cx - 4 + k * 5, 104],
            ],
            k % 2 ? '#ffb02a' : '#ff6a1a',
            false
          );
        }
      /* the tank, cut away */ smRR(c, cx - 46, 40, 92, 46, 4, '#a8582a');
      smRR(c, cx - 42, 44, 84, 40, 3, '#5a2a14', false);
      const clear = s.skimmed / s.need,
        col = smMix('#7a8a3a', '#c8b048', clear);
      c.fillStyle = col;
      c.fillRect(cx - 42, 54, 84, 30);
      c.fillStyle = 'rgba(255,255,255,.18)';
      c.fillRect(cx - 42, 54, 84, 1.5);
      if (s.swirl) {
        c.strokeStyle = `rgba(255,255,255,${0.5 * s.swirl})`;
        c.lineWidth = 1.2;
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          c.arc(cx, 68, 6 + k * 6, t * 4 + k, t * 4 + k + 3);
          c.stroke();
        }
      }
      c.fillStyle = '#5a4428';
      c.fillRect(cx - 42, 84 - 6 * s.mud, 84, 6 * s.mud);
      for (let i = 0; i < 10 * s.mud; i++) {
        c.fillStyle = '#3a2a18';
        c.fillRect(cx - 40 + i * 8, 82 - (i % 3), 3, 1.4);
      }
      if (s.temp > 190)
        for (let k = 0; k < 6; k++) {
          const u = (t * 1.5 + k / 6) % 1;
          smCirc(c, cx - 36 + k * 14, 82 - u * 26, 1 + u, 'rgba(255,255,255,.35)', false);
        }
      for (const b of s.scum) {
        const a = b.gone ? b.gone / 0.3 : 1;
        c.globalAlpha = a;
        smEll(c, b.x, b.y - (b.gone ? (0.3 - b.gone) * 30 : 0), b.r * 1.6, b.r * 0.8, '#d8cc98', '#8a7a4a', 0.5);
        c.fillStyle = '#f0e8c0';
        c.fillRect(b.x - b.r * 0.6, b.y - b.r * 0.4, b.r, 0.8);
        c.globalAlpha = 1;
      }
      if (s.paddle && s.paddle.t > 0) {
        smLine(
          c,
          [
            [s.paddle.x + 6, 30],
            [s.paddle.x, s.paddle.y - 6 || 52],
          ],
          '#a8703a',
          2
        );
        smEll(c, s.paddle.x, 52, 6, 2, '#c8c8d0');
      }
      /* the thermometer */ smRR(c, cx + 56, 30, 10, 62, 4, '#e8e0c8');
      smRR(c, cx + 59, 34, 4, 50, 2, '#f4f0e6', false);
      const f = Math.max(0, Math.min(1, (s.temp - 60) / 160));
      c.fillStyle = '#c83a2a';
      c.fillRect(cx + 60, 84 - 48 * f, 2, 48 * f);
      smCirc(c, cx + 61, 88, 3.6, '#c83a2a');
      smLabel(c, `${Math.round(s.temp)}°F`, cx + 61, 24, '#f4ecd8', 5);
      /* the lime crock */ smRR(c, cx - 82, 72, 20, 18, 4, '#8a7a5a');
      smEll(c, cx - 72, 73, 9, 3, '#f0f0e8');
      smLabel(
        c,
        !s.lime ? 'Add the lime first' : s.temp < 170 ? 'Heating…' : `Tap the scum to skim it (${s.skimmed}/${s.need})`,
        128,
        12,
        '#ffffff',
        6
      );
    },
  },
  boil: {
    title: 'Boil down',
    teach:
      'In the kettle train the juice is ladled from the biggest kettle to the smallest. Water boils off, the juice thickens and darkens from green to gold to amber. The fire is fed with bagasse, so the cane fuels its own cooking.',
    init(s) {
      s.k = 0;
      s.cook = 0;
      s.fire = 0.7;
      s.acc = [];
      s.slosh = 0;
    },
    btns: s => [
      ['ladle', 'Ladle it on →', false],
      ['stoke', 'Feed bagasse', false],
    ],
    act(s, a) {
      if (a === 'stoke') {
        s.fire = Math.min(1, s.fire + 0.3);
        s.puff = 0.5;
      }
      if (a === 'ladle' && s.k < 3) {
        const err = Math.abs(s.cook - 0.62);
        s.acc.push(Math.max(0, 1 - err * 3));
        s.msg =
          err < 0.13
            ? 'Just right. On to the next kettle.'
            : s.cook < 0.62
              ? 'A bit soon; the next kettle has more work to do.'
              : 'A bit late; it caught on the bottom.';
        s.k++;
        s.cook = 0;
        s.slosh = 0.6;
        if (s.k >= 3 && !s.done) {
          s.score = s.acc.reduce((x, y) => x + y, 0) / s.acc.length;
          s.end = 'Thick amber syrup in the last kettle, the teache. Time to find the strike.';
          s.done = 1.4;
        }
      }
    },
    update(s, dt) {
      s.fire = Math.max(0, s.fire - dt * 0.08);
      const heat = 0.25 + s.fire * 0.75;
      if (s.k < 3) s.cook = Math.min(1.05, s.cook + dt * 0.12 * heat);
      if (s.slosh) s.slosh = Math.max(0, s.slosh - dt);
      if (s.puff) s.puff -= dt;
    },
    draw(c, s, t) {
      smRoomBg(c, t);
      const y0 = 74;
      /* chimney at the big end, furnace, firebox at the small end */ smRR(c, 14, 4, 16, 74, 1, '#7a3a2a');
      for (let y = 6; y < 78; y += 5) {
        c.fillStyle = '#8a4a3a';
        c.fillRect(15, y, 14, 4);
      }
      smRR(c, 10, y0, 236, 32, 2, '#7a3a2a');
      for (let y = y0 + 2; y < y0 + 32; y += 5)
        for (let x = 10 + ((y / 5) % 2) * 6; x < 246; x += 12) {
          c.fillStyle = '#8a4a3a';
          c.fillRect(x + 0.5, y + 0.5, 11, 4);
        }
      smRR(c, 212, y0 + 12, 24, 18, 6, '#1a0a06');
      const fh = s.fire;
      for (let k = 0; k < 5; k++) {
        const h = 4 + fh * 10 + Math.sin(t * 12 + k * 2) * 2;
        smPoly(
          c,
          [
            [214 + k * 4.4, y0 + 30],
            [216 + k * 4.4, y0 + 30 - h],
            [218.5 + k * 4.4, y0 + 30],
          ],
          k % 2 ? '#ffb02a' : '#ff6a1a',
          false
        );
      }
      if (s.puff > 0)
        for (let k = 0; k < 4; k++)
          smEll(c, 224 + k * 3, y0 + 10 - (0.5 - s.puff) * 20, 3, 2, 'rgba(200,184,120,.7)', false);
      const cols = ['#8aa048', '#b8b048', '#c89a3a', '#b8702a', '#8a4a1e'],
        K = [
          [50, 26],
          [104, 22],
          [154, 18],
          [198, 14],
        ];
      K.forEach(([x, r], i) => {
        smEll(c, x, y0, r + 3, 5, '#3a2418');
        smEll(c, x, y0 + 1, r, 8, '#a8582a');
        c.fillStyle = '#a8582a';
        c.fillRect(x - r, y0 - 8, r * 2, 9);
        smEll(c, x, y0 - 8, r, 4, '#d8843a');
        let col = null,
          lvl = 0;
        if (i < s.k) col = null;
        else if (i === s.k) {
          col = smMix(
            cols[i],
            cols[i + 1],
            Math.min(1, (s.cook / 0.62) * 0.7 + (s.cook > 0.62 ? (s.cook - 0.62) * 1.5 : 0))
          );
          lvl = 1 - s.cook * 0.25;
        }
        if (i === 3 && s.k >= 3) {
          col = cols[4];
          lvl = 0.8;
        }
        if (col) {
          smEll(c, x, y0 - 8, r - 2, 3, col, false);
          for (let k = 0; k < 4; k++) {
            const u = (t * 1.6 + k / 4 + i * 0.3) % 1;
            smCirc(c, x - r * 0.6 + k * r * 0.4, y0 - 8 - u * 1.5, 0.8 + u, 'rgba(255,255,255,.4)', false);
          }
          for (let k = 0; k < 4; k++) {
            const u = (t * 0.6 + k / 4 + i * 0.2) % 1;
            smEll(
              c,
              x - 6 + k * 4 + Math.sin(u * 6 + k) * 3,
              y0 - 14 - u * 30,
              2 + u * 4,
              1.5 + u * 3,
              `rgba(235,235,240,${(0.45 * (1 - u)).toFixed(2)})`,
              false
            );
          }
        } else smEll(c, x, y0 - 8, r - 2, 3, '#5a2a14', false);
        smLabel(c, ['Grande', 'Flambeau', 'Syrup', 'Teache'][i], x, y0 + 40, '#f4ecd8', 4.5);
      });
      if (s.slosh) {
        const x = K[s.k - 1] ? K[s.k - 1][0] + (K[s.k][0] - K[s.k - 1][0]) * (1 - s.slosh / 0.6) : 0;
        smLine(
          c,
          [
            [x - 20, 30],
            [x, y0 - 14],
          ],
          '#a8703a',
          2
        );
        smEll(c, x, y0 - 14, 5, 2.5, '#b8642a');
      }
      /* the cook gauge: ladle when the needle is in the band */ if (s.k < 3) {
        smGauge(c, 62, 22, 132, s.cook, 0.5, 0.74, `Kettle ${s.k + 1}: ladle it on in the green`);
      }
      smGauge(c, 184, 56, 62, s.fire, 0.4, 1, 'Fire');
    },
  },
  strike: {
    title: 'The strike',
    teach:
      'Old sugar makers tested the syrup by dropping a little into cold water. A runny thread: not ready. A soft ball you can squish: the strike! A hard ball, or brittle threads that crack: gone too far. Real candy makers still use these same stages today (soft ball is 235–245°F; the crack stages start near 270°F).',
    init(s) {
      s.temp = 218;
      s.test = null;
      s.tests = 0;
    },
    btns: s => [
      ['test', 'Test a drop', false],
      ['strike', 'Strike! Pour it off', false],
    ],
    act(s, a) {
      if (a === 'test') {
        s.tests++;
        s.test = { t: 0, stage: smStage(s.temp), temp: s.temp };
      }
      if (a === 'strike' && !s.done) {
        const st = smStage(s.temp);
        s.score = st === 2 ? 1 : st === 1 || st === 3 ? 0.55 : 0.25;
        s.end =
          st === 2
            ? `Struck at ${Math.round(s.temp)}°F, right at the soft ball. Perfect.`
            : st < 2
              ? `Struck early at ${Math.round(s.temp)}°F. The sugar will be soft and sticky, with lots of molasses.`
              : `Struck late at ${Math.round(s.temp)}°F. It’s dark and a bit scorched.`;
        s.done = 1.6;
        s.pour = 1;
      }
    },
    update(s, dt) {
      if (!s.done) s.temp += dt * (s.temp < 230 ? 2.6 : 1.6);
      if (s.temp > 290 && !s.done) {
        s.score = 0.15;
        s.end = 'Past soft crack and on toward hard crack: the syrup scorched. Strike sooner next time.';
        s.done = 1.6;
      }
      if (s.test) s.test.t += dt;
      if (s.pour) s.pour = Math.max(0, s.pour - dt * 0.8);
    },
    draw(c, s, t) {
      smRoomBg(c, t);
      const kx = 92,
        ky = 78;
      smRR(c, 36, ky, 112, 30, 2, '#7a3a2a');
      for (let y = ky + 2; y < ky + 30; y += 5)
        for (let x = 36 + ((y / 5) % 2) * 6; x < 148; x += 12) {
          c.fillStyle = '#8a4a3a';
          c.fillRect(x + 0.5, y + 0.5, 11, 4);
        }
      smEll(c, kx, ky + 2, 40, 10, '#a8582a');
      c.fillStyle = '#a8582a';
      c.fillRect(kx - 40, ky - 16, 80, 18);
      smEll(c, kx, ky - 16, 40, 9, '#d8843a');
      const sc = smMix('#c8802a', '#5a2a10', Math.max(0, (s.temp - 225) / 60));
      smEll(c, kx, ky - 15, 36, 7, sc, false);
      for (let k = 0; k < 8; k++) {
        const u = (t * 2 + k / 8) % 1;
        smCirc(c, kx - 28 + k * 8, ky - 15 - Math.sin(u * Math.PI) * 2, 0.8 + u * 1.6, 'rgba(255,220,160,.45)', false);
      }
      if (s.pour) {
        smLine(
          c,
          [
            [kx + 30, ky - 20],
            [kx + 50, ky - 34],
          ],
          '#a8703a',
          2.2
        );
        smEll(c, kx + 30, ky - 20, 6, 3, '#b8642a');
      }
      /* the glass of cold water and the drop in it */ const gx = 196,
        gy = 70;
      smPoly(
        c,
        [
          [gx - 18, gy - 30],
          [gx + 18, gy - 30],
          [gx + 14, gy + 22],
          [gx - 14, gy + 22],
        ],
        'rgba(200,230,250,.35)',
        '#e8f4fc',
        0.8
      );
      c.fillStyle = 'rgba(120,180,230,.4)';
      c.beginPath();
      c.moveTo(gx - 17, gy - 20);
      c.lineTo(gx + 17, gy - 20);
      c.lineTo(gx + 14, gy + 22);
      c.lineTo(gx - 14, gy + 22);
      c.fill();
      if (s.test) {
        const T = s.test,
          u = Math.min(1, T.t * 2),
          dy = gy - 34 + u * 46;
        const col = smMix('#c8802a', '#5a2a10', Math.max(0, (T.temp - 225) / 60));
        if (T.stage <= 1) {
          for (let k = 0; k < (T.stage ? 6 : 3); k++)
            smLine(
              c,
              [
                [gx - 6 + k * 2, gy - 20 + k * 2],
                [gx - 4 + Math.sin(k + T.t * 3) * 6, dy],
              ],
              col,
              0.8
            );
        } else if (T.stage === 2) {
          smEll(c, gx, dy, 6, 5, col);
          c.fillStyle = 'rgba(255,255,255,.4)';
          c.fillRect(gx - 3, dy - 3, 2, 1.4);
        } else {
          smPoly(
            c,
            [
              [gx - 7, dy + 3],
              [gx - 2, dy - 5],
              [gx + 6, dy - 2],
              [gx + 4, dy + 4],
            ],
            col,
            '#ffffff',
            0.5
          );
          smLine(
            c,
            [
              [gx - 2, dy - 5],
              [gx + 1, dy + 3],
            ],
            '#ffffff',
            0.4
          );
        }
        if (T.t > 0.6)
          smLabel(
            c,
            [
              'Melts away. Far from ready.',
              'A thin thread. Not yet.',
              'A soft ball! This is the strike.',
              'A hard ball. Getting late!',
              'Brittle threads that snap: soft crack, too far!',
            ][T.stage],
            gx,
            gy + 34,
            T.stage === 2 ? '#9ae070' : '#ffd8a0',
            5
          );
      }
      smRR(c, 8, 16, 10, 90, 4, '#e8e0c8');
      const f = Math.max(0, Math.min(1, (s.temp - 210) / 80));
      c.fillStyle = '#c83a2a';
      c.fillRect(11.5, 100 - 80 * f, 3, 80 * f);
      smCirc(c, 13, 104, 4, '#c83a2a');
      smLabel(c, `${Math.round(s.temp)}°F`, 22, 10, '#f4ecd8', 6, 'left');
      for (const [v, l] of [
        [230, 'thread'],
        [238, 'soft ball'],
        [255, 'hard ball'],
        [275, 'soft crack'],
      ]) {
        const y = 100 - 80 * ((v - 210) / 80);
        c.fillStyle = '#3a2418';
        c.fillRect(18, y, 4, 0.8);
        smLabel(c, l, 24, y, v === 238 ? '#9ae070' : '#e8dcc0', 4.5, 'left');
      }
    },
  },
  spin: {
    title: 'Grain and spin',
    teach:
      'The struck syrup cools in a trough and grains: sugar crystals grow in it. Then the centrifugal spins it so fast that the dark molasses is flung out through tiny holes, and the crystals stay behind. That’s raw sugar.',
    init(s) {
      s.rpm = 0;
      s.prog = 0;
      s.tot = 0;
      s.inb = 0;
      s.ang = 0;
      s.grain = 0;
    },
    btns: s => [['spin', 'Spin (hold)', s.grain < 1, 1]],
    update(s, dt) {
      if (s.grain < 1) {
        s.grain = Math.min(1, s.grain + dt * 0.5);
        return;
      }
      s.rpm += (s.hold ? 0.7 : -0.55) * dt;
      s.rpm = Math.max(0, Math.min(1, s.rpm));
      s.ang += s.rpm * dt * 18;
      s.tot += dt;
      const ok = s.rpm > 0.55 && s.rpm < 0.85;
      if (ok) {
        s.inb += dt;
        s.prog = Math.min(1, s.prog + dt * 0.16);
      }
      if (s.rpm >= 0.97) s.msg = 'It’s wobbling! Ease off.';
      if (s.prog >= 1 && !s.done) {
        s.score = Math.min(1, (s.inb / Math.max(1, s.tot)) * 1.4);
        s.end = 'Golden-brown crystals in the basket, a pail of molasses underneath.';
        s.done = 1.3;
      }
    },
    draw(c, s, t) {
      smRoomBg(c, t);
      if (s.grain < 1) {
        smRR(c, 40, 70, 176, 24, 3, '#5a3418');
        smRR(c, 44, 72, 168, 18, 2, '#3a2410', false);
        c.fillStyle = '#a8682a';
        c.fillRect(44, 76, 168, 14);
        for (let i = 0; i < s.grain * 120; i++) {
          c.fillStyle = i % 2 ? '#e8c890' : '#d8a868';
          c.fillRect(46 + ((i * 37) % 164), 77 + ((i * 13) % 12), 1.2, 1.2);
        }
        smLabel(c, 'Graining in the cooler…', 128, 50, '#ffffff', 7);
        return;
      }
      const cx = 128,
        cy = 66,
        wob = s.rpm > 0.9 ? Math.sin(t * 40) * 1.5 : 0;
      smRR(c, cx - 50 + wob, 96, 100, 10, 2, '#2a2a32');
      smRR(c, cx - 46 + wob, 34, 92, 64, 6, '#4a4a56');
      smRR(c, cx - 42 + wob, 38, 84, 56, 4, '#2a2a30', false);
      const col = smMix('#6a3a14', '#d8a868', s.prog);
      smRR(c, cx - 32 + wob, 42, 64, 48, 3, '#9a9aa8');
      smRR(c, cx - 28 + wob, 46, 56, 40, 2, col, false);
      for (let i = 0; i < 8; i++) {
        const a = s.ang + (i / 8) * Math.PI * 2,
          x = cx + Math.cos(a) * 30;
        if (Math.sin(a) > 0)
          for (let r = 0; r < 4; r++) {
            c.fillStyle = '#2a2a30';
            c.fillRect(x - 0.6 + wob, 48 + r * 10, 1.2, 1.2);
          }
      }
      if (s.rpm > 0.3)
        for (let k = 0; k < 10; k++) {
          const u = (t * 3 + k / 10) % 1,
            side = k % 2 ? 1 : -1;
          smEll(c, cx + side * (32 + u * 10) + wob, 48 + ((k * 7) % 36) + u * 8, 1.4, 0.9, '#3a1a08', false);
        }
      smCirc(c, cx + wob, 30, 6, '#5a5a66');
      smLine(
        c,
        [
          [cx + wob, 30],
          [cx + 60, 16],
        ],
        '#2a1a10',
        1.2
      );
      smCirc(c, cx + 64, 14, 8, '#6a4220');
      smLine(
        c,
        [
          [cx + 64, 14],
          [cx + 64 + Math.cos(s.ang * 0.5) * 7, 14 + Math.sin(s.ang * 0.5) * 7],
        ],
        '#3a2418',
        2
      );
      smRR(c, cx + 42, 96, 22, 14, 3, '#5a3418');
      smEll(c, cx + 53, 97, 10, 3, '#2a1408');
      c.fillStyle = '#2a1408';
      c.fillRect(cx + 44, 98, 18, 10 * Math.min(1, s.prog + 0.1));
      smGauge(c, 6, 24, 66, s.rpm, 0.55, 0.85, 'Drum speed');
      smGauge(c, 184, 58, 66, s.prog, 0, 0, 'Molasses spun out');
    },
  },
  refine: {
    title: 'Refine',
    teach:
      'For white sugar, the raw sugar is dissolved in hot water and poured slowly through a column of charcoal. The charcoal grabs the brown color, clear syrup drips out the bottom, and it crystallizes white.',
    init(s) {
      s.lvl = 0;
      s.prog = 0;
      s.spill = 0;
    },
    btns: s => [['pour', 'Pour the syrup (hold)', false, 1]],
    update(s, dt) {
      if (s.hold) s.lvl += dt * 0.55;
      s.lvl = Math.max(0, s.lvl - dt * 0.22);
      if (s.lvl > 1) {
        s.lvl = 1;
        s.spill += dt;
        s.msg = 'It’s overflowing! Pour slower.';
      }
      if (s.lvl > 0.15) s.prog = Math.min(1, s.prog + dt * 0.09 * Math.min(1, s.lvl * 1.5));
      s.tt = (s.tt || 0) + dt;
      if (s.prog >= 1 && !s.done) {
        s.score = Math.max(0.3, 1 - s.spill / 4);
        s.end = 'Clear syrup, and then sparkling white crystals.';
        s.done = 1.3;
      }
    },
    draw(c, s, t) {
      smRoomBg(c, t);
      const cx = 118;
      smRR(c, cx - 18, 20, 36, 84, 4, '#6a4220');
      for (let i = 0; i < 7; i++) {
        c.fillStyle = i % 2 ? '#1a1614' : '#d8c898';
        c.fillRect(cx - 14, 34 + i * 9, 28, 9);
      }
      c.fillStyle = 'rgba(90,40,12,.55)';
      c.fillRect(cx - 14, 34, 28, 63 * Math.min(1, s.prog * 1.2 + 0.05));
      for (const y of [28, 60, 96]) smRR(c, cx - 19, y, 38, 3, 1, '#3a3a44');
      smRR(c, cx - 22, 10, 44, 14, 3, '#8a8a96');
      c.fillStyle = '#5a2a10';
      c.fillRect(cx - 18, 22 - 10 * s.lvl, 36, 10 * s.lvl);
      c.fillStyle = '#e05040';
      c.fillRect(cx - 22, 12, 44, 0.8);
      if (s.hold) {
        smRR(c, cx + 16, 0, 30, 10, 3, '#a8582a');
        smLine(
          c,
          [
            [cx + 16, 8],
            [cx + 6, 18],
          ],
          '#5a2a10',
          2
        );
      }
      const drip = (t * 2) % 1;
      smCirc(c, cx, 106 + drip * 8, 1.2, 'rgba(240,240,220,.9)', false);
      smRR(c, cx - 30, 112, 60, 12, 4, '#a8582a');
      smEll(c, cx, 113, 28, 3, smMix('#e8d8b0', '#ffffff', s.prog));
      for (let i = 0; i < s.prog * 30; i++) {
        c.fillStyle = '#ffffff';
        c.fillRect(cx - 24 + ((i * 7) % 48), 112 + (i % 3), 1, 1);
      }
      smGauge(c, 170, 40, 70, s.lvl, 0.2, 0.95, 'Syrup on the char');
      smGauge(c, 170, 80, 70, s.prog, 0, 0, 'Clear syrup');
    },
  },
};
function smStage(T) {
  return T < 228 ? 0 : T < 235 ? 1 : T < 246 ? 2 : T < 268 ? 3 : 4;
}
function smStart() {
  if (SMG) return;
  const F = farm(),
    have = F.crates.sugarcane || 0;
  if (have < 6) return showDialog(['You need at least 6 stalks of cut cane.']);
  const w = document.createElement('div');
  w.id = 'smOv';
  w.innerHTML =
    '<canvas width="768" height="432"></canvas><div class="vbsc"></div><div class="smteach"></div><div class="vbmsg" hidden></div><div class="smbtns"></div><button type="button" class="vbx" aria-label="Leave the mill">✕</button>';
  document.body.appendChild(w);
  const cvs = w.querySelector('canvas'),
    c = cvs.getContext('2d');
  const steps = ['cut', 'crush', 'clarify', 'boil', 'strike', 'spin'].concat(refined() ? ['refine'] : []);
  SMG = {
    w,
    cvs,
    c,
    steps,
    i: -1,
    s: null,
    scores: [],
    t: 0,
    raf: 0,
    cane: Math.min(have, MILL_BATCH),
    fresh: caneFresh(),
  };
  S.smOn = true;
  const place = () => {
    const r = cv.getBoundingClientRect();
    Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  };
  place();
  SMG.place = place;
  addEventListener('resize', place);
  const pt = e => {
    const r = cvs.getBoundingClientRect(),
      sc = Math.min(r.width / 256, r.height / 144),
      ox = r.left + (r.width - 256 * sc) / 2,
      oy = r.top + (r.height - 144 * sc) / 2;
    return { x: (e.clientX - ox) / sc, y: (e.clientY - oy) / sc };
  };
  cvs.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (!SMG || !SMG.s) return;
    if (SMG.over) return smEnd();
    const D = SMG_STEPS[SMG.steps[SMG.i]];
    if (D.tap && !SMG.s.done) {
      const p = pt(e);
      D.tap(SMG.s, p.x, p.y);
    }
  });
  w.querySelector('.vbx').addEventListener('click', () => smEnd(true));
  const bb = w.querySelector('.smbtns');
  const hold = (v, e) => {
    const b = e.target.closest('button');
    if (!b || !SMG || !SMG.s) return;
    if (b.dataset.h) {
      SMG.s.hold = v;
      b.classList.toggle('on', v);
    }
  };
  bb.addEventListener('pointerdown', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || !SMG || !SMG.s) return;
    e.preventDefault();
    if (b.dataset.h) {
      hold(true, e);
      return;
    }
    const D = SMG_STEPS[SMG.steps[SMG.i]];
    if (D.act && !SMG.s.done) D.act(SMG.s, b.dataset.a);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) bb.addEventListener(ev, e => hold(false, e));
  smNext();
  let last = performance.now();
  const loop = now => {
    if (!SMG) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    try {
      smTick(dt);
      smDraw();
    } catch (e) {
      errNote(e, 'sugar:loop');
    }
    SMG.raf = requestAnimationFrame(loop);
  };
  SMG.raf = requestAnimationFrame(loop);
}
function smNext() {
  const G = SMG;
  if (G.s) G.scores.push(G.s.score || 0.5);
  G.i++;
  if (G.i >= G.steps.length) return smFinish();
  const k = G.steps[G.i],
    D = SMG_STEPS[k];
  G.s = {};
  D.init(G.s);
  G.w.querySelector('.vbsc').textContent = `Step ${G.i + 1} of ${G.steps.length} · ${D.title}`;
  G.w.querySelector('.smteach').textContent = D.teach;
  G.lastBtns = '';
  smBtns();
}
function smBtns() {
  const G = SMG,
    D = SMG_STEPS[G.steps[G.i]];
  if (!D) return;
  if (!D.btns) {
    if (G.lastBtns !== '-') {
      G.lastBtns = '-';
      G.w.querySelector('.smbtns').innerHTML = '';
    }
    return;
  }
  const L = D.btns(G.s),
    sig = JSON.stringify(L) + (G.s.done ? 1 : 0);
  if (sig === G.lastBtns) return;
  G.lastBtns = sig;
  G.w.querySelector('.smbtns').innerHTML = L.map(
    ([a, l, dis, h]) =>
      `<button type="button" class="btn" data-a="${a}"${h ? ' data-h="1"' : ''}${dis || G.s.done ? ' disabled' : ''}>${esc(l)}</button>`
  ).join('');
}
function smTick(dt) {
  const G = SMG;
  G.t += dt;
  if (G.over) {
    G.overT = (G.overT || 0) + dt;
    return;
  }
  const s = G.s,
    D = SMG_STEPS[G.steps[G.i]];
  if (!s) return;
  D.update(s, dt);
  if (s.msg) {
    const m = G.w.querySelector('.vbmsg');
    m.textContent = s.msg;
    m.hidden = false;
    s.msgT = 2.6;
    s.msg = null;
  }
  if (s.msgT) {
    s.msgT -= dt;
    if (s.msgT <= 0) {
      s.msgT = 0;
      G.w.querySelector('.vbmsg').hidden = true;
    }
  }
  if (s.done) {
    if (!s.endShown) {
      s.endShown = 1;
      const m = G.w.querySelector('.vbmsg');
      m.textContent = s.end || 'Done.';
      m.hidden = false;
      s.msgT = 0;
    }
    s.done -= dt;
    if (s.done <= 0) {
      G.w.querySelector('.vbmsg').hidden = true;
      smNext();
      return;
    }
  }
  smBtns();
}
function smDraw() {
  const G = SMG,
    c = G.c;
  c.setTransform(3, 0, 0, 3, 0, 0);
  c.imageSmoothingEnabled = true;
  if (G.over) return smDrawSummary(c);
  const D = SMG_STEPS[G.steps[G.i]];
  if (D && G.s) D.draw(c, G.s, G.t);
}
function smFinish() {
  const G = SMG,
    F = farm(),
    M = mill(),
    q = G.scores.reduce((a, b) => a + b, 0) / G.scores.length,
    n = Math.min(G.cane, F.crates.sugarcane || 0);
  F.crates.sugarcane = (F.crates.sugarcane || 0) - n;
  const out = millYield(n, G.fresh, q);
  for (const [k, v] of Object.entries(out)) if (v) F.crates[k] = (F.crates[k] || 0) + v;
  const first = !M.learned;
  M.learned = true;
  M.runs++;
  M.best = Math.max(M.best || 0, q);
  saveGame();
  G.over = { q, out, first, n };
  G.w.querySelector('.vbsc').textContent = first ? 'Your first batch of sugar!' : 'Batch done';
  G.w.querySelector('.smteach').textContent = first
    ? 'From now on the mill can run a batch on its own each day, or a mill hand can run it for you. Come back and do it by hand whenever you like.'
    : 'Hand-made batches turn out a little better than the mill’s usual run.';
  G.w.querySelector('.smbtns').innerHTML =
    '<button type="button" class="btn" data-a="close">Carry it to the crates</button>';
  G.w.querySelector('.smbtns [data-a="close"]').addEventListener('click', () => smEnd());
}
function smDrawSummary(c) {
  const G = SMG,
    O = G.over,
    t = G.t;
  smRoomBg(c, t);
  smRR(c, 40, 20, 176, 96, 6, 'rgba(20,12,16,.82)', '#c8a040', 1);
  const stars = O.q > 0.85 ? 3 : O.q > 0.6 ? 2 : 1;
  for (let i = 0; i < 3; i++) {
    const x = 104 + i * 24,
      y = 36;
    c.save();
    c.translate(x, y);
    smPoly(
      c,
      Array.from({ length: 10 }, (_, k) => {
        const a = -Math.PI / 2 + (k * Math.PI) / 5,
          r = k % 2 ? 3.4 : 8;
        return [Math.cos(a) * r, Math.sin(a) * r];
      }),
      i < stars ? '#ffd34a' : '#4a3a3a',
      '#1b1012',
      0.6
    );
    c.restore();
  }
  smLabel(c, `${O.n} stalks of cane became`, 128, 54, '#f4ecd8', 6);
  let y = 68;
  for (const [k, v] of Object.entries(O.out))
    if (v) {
      smLabel(c, `${v} ${GOODS[k].n}`, 128, y, k === 'molasses' ? '#d8a868' : '#ffffff', 7);
      y += 11;
    }
  for (let i = 0; i < 3; i++) {
    const x = 70 + i * 14;
    smRR(c, x - 6, 96, 12, 14, 4, '#c8b890');
    smRR(c, x - 3, 93, 6, 4, 1, '#b8a880');
  }
  smRR(c, 170, 94, 18, 18, 3, '#5a3418');
  smEll(c, 179, 95, 8, 2.5, '#2a1408');
}
function smEnd(quit) {
  const G = SMG;
  if (!G) return;
  cancelAnimationFrame(G.raf);
  removeEventListener('resize', G.place);
  G.w.remove();
  SMG = null;
  S.smOn = false;
  if (quit && !G.over) say('You leave the batch for another day. The cane is still on the rack.');
  renderMenu();
  try {
    repaintLost();
  } catch (e) {
    errNote(e, 'sugar:end');
  }
}
// #endregion
// #region the world clock waits while you work the mill by hand
/* the world clock waits while you work the mill by hand */
layer('tickClock', 'sugar-minigame', function (next, dt) {
  if (SMG) return;
  return next(dt);
});
{
  const st = document.createElement('style');
  st.textContent = `#smOv{position:fixed;z-index:60;background:#000;touch-action:none}#smOv canvas{width:100%;height:100%;object-fit:contain}
#smOv .vbx{position:absolute;top:6px;right:6px;background:rgba(10,8,14,.75);color:#f0ece0;border:1px solid #6a5a4a;border-radius:6px;font-size:16px;width:32px;height:32px}
#smOv .vbsc{position:absolute;top:8px;left:50%;transform:translateX(-50%);background:rgba(10,8,14,.82);color:#ffd34a;font:bold 13px monospace;padding:4px 10px;border-radius:6px;white-space:nowrap}
#smOv .vbmsg{position:absolute;top:40px;left:50%;transform:translateX(-50%);max-width:80%;background:rgba(10,8,14,.88);color:#f0ece0;font:13px monospace;padding:5px 10px;border-radius:6px;text-align:center}
#smOv .smteach{position:absolute;left:8px;bottom:8px;max-width:46%;background:rgba(244,236,216,.94);color:#2a1a12;font:12px/1.35 Georgia,serif;padding:6px 9px;border-radius:6px;border:1px solid #8a6a3a}
#smOv .smbtns{position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:6px;align-items:flex-end}
#smOv .smbtns .btn{min-height:40px;font-size:14px;padding:6px 14px;user-select:none;-webkit-user-select:none;touch-action:none}#smOv .smbtns .btn.on{background:#5a4a20;color:#ffd34a}`;
  document.head.appendChild(st);
}
// #endregion
