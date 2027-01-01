/* ================= v3.238: a 3D view of the chessboard — tilt the board into an isometric view with turned wooden pieces, and walk all the
   way round it: rotate in steps with the arrows or drag sideways to spin it to any angle. Toggle it on and off; the choice is remembered. ================= */
const CHI = { ang: 0, target: 0, phi: 0.9, k: 12.4, cx: 128, cy: 74, drag: null };
const chIsoOn = () => !!CHP.iso;
/* how far the board is turned: half the way round more when you have Black, so that your pieces are the near ones (v3.288) */
const chIsoAng = () => CHI.ang + (CHG && CHG.you === 'b' ? Math.PI : 0);
function chIsoProj(bx, bz, y) {
  const a = chIsoAng(),
    X = bx - 4,
    Z = bz - 4,
    x = X * Math.cos(a) - Z * Math.sin(a),
    z = X * Math.sin(a) + Z * Math.cos(a),
    sp = Math.sin(CHI.phi),
    cp = Math.cos(CHI.phi);
  return [CHI.cx + x * CHI.k, CHI.cy + z * CHI.k * sp - (y || 0) * CHI.k * cp, z];
}
function chIsoUnproj(sx, sy) {
  const sp = Math.sin(CHI.phi),
    x = (sx - CHI.cx) / CHI.k,
    z = (sy - CHI.cy) / (CHI.k * sp),
    a = -chIsoAng(),
    X = x * Math.cos(a) - z * Math.sin(a),
    Z = x * Math.sin(a) + z * Math.cos(a);
  return [X + 4, Z + 4];
}
// #region a turned piece: drawn as a solid of revolution from a profile…
/* a turned piece: drawn as a solid of revolution from a profile [[radius,height],…], lit from the upper left */
const CHI_PROF = {
  p: [
    [0.3, 0],
    [0.3, 0.06],
    [0.24, 0.1],
    [0.13, 0.16],
    [0.1, 0.34],
    [0.16, 0.38],
    [0.1, 0.42],
    [0.17, 0.52],
    [0.15, 0.62],
    [0.06, 0.68],
    [0, 0.69],
  ],
  r: [
    [0.32, 0],
    [0.32, 0.07],
    [0.25, 0.12],
    [0.2, 0.2],
    [0.18, 0.52],
    [0.24, 0.56],
    [0.24, 0.74],
    [0, 0.74],
  ],
  n: [
    [0.32, 0],
    [0.32, 0.07],
    [0.25, 0.12],
    [0.18, 0.2],
    [0.16, 0.34],
    [0, 0.34],
  ],
  b: [
    [0.31, 0],
    [0.31, 0.07],
    [0.24, 0.11],
    [0.14, 0.2],
    [0.1, 0.5],
    [0.17, 0.56],
    [0.1, 0.6],
    [0.16, 0.72],
    [0.13, 0.84],
    [0.05, 0.92],
    [0.03, 0.96],
    [0, 0.98],
  ],
  q: [
    [0.33, 0],
    [0.33, 0.07],
    [0.26, 0.12],
    [0.15, 0.22],
    [0.1, 0.62],
    [0.2, 0.7],
    [0.12, 0.74],
    [0.18, 0.9],
    [0.2, 0.98],
    [0.08, 0.98],
    [0, 1.02],
  ],
  k: [
    [0.34, 0],
    [0.34, 0.07],
    [0.27, 0.12],
    [0.16, 0.22],
    [0.11, 0.66],
    [0.21, 0.74],
    [0.13, 0.78],
    [0.17, 0.94],
    [0.08, 1.0],
    [0, 1.0],
  ],
};
function chIsoPiece(c, p, bx, bz, t, lift) {
  const w = chW(p),
    ty = p.toLowerCase(),
    P = CHI_PROF[ty],
    sp = Math.sin(CHI.phi),
    cp = Math.cos(CHI.phi),
    K = CHI.k * 1.08;
  const { sx, Y, base, dark, hi, ink } = chIsoPieceBase(c, bx, bz, lift, w, sp, K);
  /* body: the outline from the profile, each side mirrored, filled with a soft left-to-right shade */
  const topY = chIsoPieceBody(c, w, ty, P, sp, cp, K, sx, Y, base, dark, hi, ink);
  return chIsoPieceTop(c, ty, sp, cp, K, sx, Y, base, hi, ink, topY);
}
/* part of chIsoPiece */
function chIsoPieceBase(c, bx, bz, lift, w, sp, K) {
  const [sx, sy] = chIsoProj(bx, bz, 0),
    Y = sy - (lift || 0) * K;
  /* the boxwood set has colors of its own; the others are shaded from the ones they have on the flat board (v3.287) */
  const own = CHP.look.set !== 'box' && CH_SETS[CHP.look.set],
    fill = own && own[w ? 'w' : 'b'][0],
    base = fill || (w ? '#efe4cc' : '#3a2620'),
    dark = fill ? pShade(fill, -0.45) : w ? '#b89a70' : '#1a100c',
    hi = fill ? pShade(fill, 0.45) : w ? '#fffaf0' : '#6a4a3a',
    ink = fill ? pShade(fill, -0.75) : w ? '#5a4030' : '#0a0605';
  /* shadow */ c.fillStyle = 'rgba(0,0,0,.28)';
  c.beginPath();
  c.ellipse(sx + 2, sy + 1, 0.36 * K, 0.36 * K * sp, 0, 0, 7);
  c.fill();
  return { sx, Y, base, dark, hi, ink };
}
/* part of chIsoPiece */
function chIsoPieceBody(c, w, ty, P, sp, cp, K, sx, Y, base, dark, hi, ink) {
  const pts = P.map(([r, h]) => [r * K, h * K * cp]);
  const g = c.createLinearGradient(sx - 0.35 * K, 0, sx + 0.35 * K, 0);
  g.addColorStop(0, hi);
  g.addColorStop(0.35, base);
  g.addColorStop(1, dark);
  c.beginPath();
  pts.forEach(([r, h], i) => {
    const x = sx - r,
      y = Y - h;
    i ? c.lineTo(x, y) : c.moveTo(x, Y - h + r * sp * 0);
  });
  for (let i = pts.length - 1; i >= 0; i--) {
    const [r, h] = pts[i];
    c.lineTo(sx + r, Y - h);
  }
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 0.45;
  c.stroke();
  /* the rounded bottom rim and the rings where the profile turns */ c.beginPath();
  c.ellipse(sx, Y, pts[0][0], pts[0][0] * sp, 0, 0, Math.PI);
  c.fillStyle = g;
  c.fill();
  c.stroke();
  for (let i = 1; i < pts.length - 1; i++) {
    const [r, h] = pts[i],
      [r2] = pts[i + 1],
      [r0] = pts[i - 1];
    if (r > r2 + 0.01 * K && r >= r0 - 0.001) {
      c.beginPath();
      c.ellipse(sx, Y - h, r, r * sp * 0.9, 0, 0, Math.PI);
      c.strokeStyle = w ? 'rgba(120,90,60,.45)' : 'rgba(140,100,80,.5)';
      c.lineWidth = 0.35;
      c.stroke();
    }
  }
  const top = pts[pts.length - 1],
    topY = Y - top[1];
  if (ty === 'r') {
    const r = 0.24 * K,
      h = 0.74 * K * cp;
    c.beginPath();
    c.ellipse(sx, Y - h, r, r * sp, 0, 0, 7);
    c.fillStyle = dark;
    c.fill();
    c.strokeStyle = ink;
    c.stroke();
    c.beginPath();
    c.ellipse(sx, Y - h, r * 0.62, r * 0.62 * sp, 0, 0, 7);
    c.fillStyle = w ? '#a8885a' : '#120a08';
    c.fill();
    for (let i = 0; i < 4; i++) {
      const a = chIsoAng() + (i * Math.PI) / 2 + Math.PI / 4,
        dx = Math.cos(a) * r * 0.8,
        dy = Math.sin(a) * r * 0.8 * sp;
      if (Math.sin(a) < -0.2) continue;
      c.fillStyle = base;
      c.fillRect(sx + dx - 1.1, Y - h + dy - 1.8, 2.2, 2);
      c.strokeStyle = ink;
      c.strokeRect(sx + dx - 1.1, Y - h + dy - 1.8, 2.2, 2);
    }
  }
  if (ty === 'n') {
    /* the horse's head, carved in profile, turned to face across the board */ const dx =
        Math.sin(chIsoAng()) * (w ? 1 : -1),
      f = Math.abs(dx) > 0.2 ? Math.sign(dx) : w ? -1 : 1,
      h0 = Y - 0.34 * K * cp,
      s = K / 12;
    c.save();
    c.translate(sx, h0);
    c.scale(f * s, s);
    c.beginPath();
    c.moveTo(-3.4, 0);
    c.lineTo(-3.8, -4);
    c.quadraticCurveTo(-4.2, -9, -1.4, -11.4);
    c.lineTo(-0.6, -13.4);
    c.lineTo(0.6, -11.6);
    c.quadraticCurveTo(3.4, -10.6, 5.6, -7.2);
    c.lineTo(5.4, -5.6);
    c.quadraticCurveTo(3.6, -5.4, 1.6, -6.4);
    c.quadraticCurveTo(1.4, -3, 3.6, 0);
    c.closePath();
    const g2 = c.createLinearGradient(-4, 0, 5, 0);
    g2.addColorStop(0, hi);
    g2.addColorStop(0.5, base);
    g2.addColorStop(1, dark);
    c.fillStyle = g2;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 0.45 / s;
    c.stroke();
    c.beginPath();
    c.arc(1.6, -8.6, 0.6, 0, 7);
    c.fillStyle = ink;
    c.fill();
    c.beginPath();
    c.moveTo(-3.6, -6);
    c.quadraticCurveTo(-2.6, -10, -0.8, -11.8);
    c.strokeStyle = w ? '#a88a60' : '#5a3a2a';
    c.lineWidth = 1.2 / s;
    c.stroke();
    c.restore();
  }
  return topY;
}
/* part of chIsoPiece */
function chIsoPieceTop(c, ty, sp, cp, K, sx, Y, base, hi, ink, topY) {
  if (ty === 'b') {
    c.strokeStyle = ink;
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(sx - 0.05 * K, topY + 0.2 * K * cp);
    c.lineTo(sx + 0.08 * K, topY + 0.06 * K * cp);
    c.stroke();
    c.beginPath();
    c.arc(sx, topY - 1, 1, 0, 7);
    c.fillStyle = base;
    c.fill();
    c.stroke();
  }
  if (ty === 'q') {
    for (let i = 0; i < 7; i++) {
      const a = chIsoAng() + (i / 7) * Math.PI * 2,
        dx = Math.cos(a) * 0.17 * K,
        dy = Math.sin(a) * 0.17 * K * sp;
      if (Math.sin(a) < -0.3) continue;
      c.beginPath();
      c.arc(sx + dx, topY + 0.04 * K * cp + dy - 1.6, 0.9, 0, 7);
      c.fillStyle = hi;
      c.fill();
      c.strokeStyle = ink;
      c.stroke();
    }
    c.beginPath();
    c.arc(sx, topY - 1.4, 1.2, 0, 7);
    c.fillStyle = base;
    c.fill();
    c.stroke();
  }
  if (ty === 'k') {
    c.fillStyle = base;
    c.strokeStyle = ink;
    c.lineWidth = 0.45;
    c.fillRect(sx - 0.8, topY - 6, 1.6, 6);
    c.strokeRect(sx - 0.8, topY - 6, 1.6, 6);
    c.fillRect(sx - 2.4, topY - 4.6, 4.8, 1.6);
    c.strokeRect(sx - 2.4, topY - 4.6, 4.8, 1.6);
  }
  return [sx, Y, topY];
}
function chDrawIso() {
  const H = CHG,
    c = H.c,
    B = H.G.B,
    look = chBoardNow(),
    tip = chTipOn(H),
    t = H.t / 60;
  CHI.ang += (CHI.target - CHI.ang) * 0.18;
  /* upright there's only the middle of the picture to draw in: as large as the board can be at this angle (v3.289) */
  CHI.k = H.tall ? Math.min(15.4, 142 / (8.9 * (Math.abs(Math.cos(CHI.ang)) + Math.abs(Math.sin(CHI.ang))))) : 12.4;
  c.setTransform(3, 0, 0, 3, 0, 0);
  c.imageSmoothingEnabled = true;
  c.fillStyle = '#24180f';
  c.fillRect(0, 0, 256, 144);
  const lg = c.createRadialGradient(128, 70, 10, 128, 70, 150);
  lg.addColorStop(0, 'rgba(255,210,140,.22)');
  lg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = lg;
  c.fillRect(0, 0, 256, 144);
  /* the table under the board */ c.fillStyle = '#3a2416';
  c.beginPath();
  c.ellipse(CHI.cx, CHI.cy + 6, 118, 118 * Math.sin(CHI.phi) * 0.62, 0, 0, 7);
  c.fill();
  /* the board: a raised slab with a frame */ const corner = [
      [-0.45, -0.45],
      [8.45, -0.45],
      [8.45, 8.45],
      [-0.45, 8.45],
    ],
    th = 0.35;
  const top = corner.map(([x, z]) => chIsoProj(x, z, 0)),
    bot = corner.map(([x, z]) => chIsoProj(x, z, -th));
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const mid = (top[i][2] + top[j][2]) / 2;
    if (mid < 0) continue;
    c.beginPath();
    c.moveTo(top[i][0], top[i][1]);
    c.lineTo(top[j][0], top[j][1]);
    c.lineTo(bot[j][0], bot[j][1]);
    c.lineTo(bot[i][0], bot[i][1]);
    c.closePath();
    c.fillStyle = pShade(look.edge, i % 2 ? -0.15 : 0);
    c.fill();
    c.strokeStyle = '#1a0e08';
    c.lineWidth = 0.5;
    c.stroke();
  }
  c.beginPath();
  top.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = look.rim;
  c.fill();
  c.strokeStyle = '#2a1608';
  c.stroke();
  const chkK = chCheck(H.G) ? B.indexOf(H.G.turn === 'w' ? 'K' : 'k') : -1,
    sq = (f, r, col) => {
      const q = [
        [f, r],
        [f + 1, r],
        [f + 1, r + 1],
        [f, r + 1],
      ].map(([x, z]) => chIsoProj(x, z, 0));
      c.beginPath();
      q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fillStyle = col;
      c.fill();
    };
  for (let s = 0; s < 64; s++) {
    const r = s >> 3,
      f = s & 7;
    sq(f, r, (r + f) % 2 ? look.dark : look.light);
    if (H.last && (s === H.last.f || s === H.last.t)) sq(f, r, 'rgba(240,200,60,.45)');
    if (tip.includes(s)) sq(f, r, 'rgba(70,150,230,.6)');
    if (s === H.sel) sq(f, r, 'rgba(90,170,90,.65)');
    if (s === chkK) sq(f, r, 'rgba(220,60,50,.6)');
  }
  for (const m of H.moves) {
    const f = m.t & 7,
      r = m.t >> 3,
      [x, y] = chIsoProj(f + 0.5, r + 0.5, 0);
    c.fillStyle = 'rgba(40,110,40,.8)';
    c.beginPath();
    c.ellipse(x, y, B[m.t] ? 0.42 * CHI.k : 0.16 * CHI.k, (B[m.t] ? 0.42 : 0.16) * CHI.k * Math.sin(CHI.phi), 0, 0, 7);
    if (B[m.t]) {
      c.lineWidth = 1;
      c.strokeStyle = 'rgba(60,160,60,.9)';
      c.stroke();
    } else c.fill();
  }
  /* file and rank letters on the frame */ c.font = 'bold 5px monospace';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#e8d0a0';
  for (let i = 0; i < 8; i++) {
    for (const [x, z, l] of [
      [i + 0.5, 8.23, 'abcdefgh'[i]],
      [-0.23, i + 0.5, String(8 - i)],
    ]) {
      const [px, py, pz] = chIsoProj(x, z, 0);
      if (pz > -1.5) c.fillText(l, px, py);
    }
  }
  /* pieces, back to front */ H.hits = [];
  const L = [];
  for (let s = 0; s < 64; s++)
    if (B[s]) {
      const f = s & 7,
        r = s >> 3,
        [, , z] = chIsoProj(f + 0.5, r + 0.5, 0);
      L.push({ s, f, r, z });
    }
  L.sort((a, b) => a.z - b.z);
  for (const q of L) {
    const lift = q.s === H.sel ? 0.15 + 0.04 * Math.sin(t * 6) : 0,
      [x, y, ty] = chIsoPiece(c, B[q.s], q.f + 0.5, q.r + 0.5, t, lift);
    H.hits.push({ s: q.s, x0: x - 0.36 * CHI.k, x1: x + 0.36 * CHI.k, y0: ty - 3, y1: y + 2, z: q.z });
  }
  /* the players, either side */ if (!H.pB) {
    H.pB = new Image();
    H.pB.src = drawBobbyPortrait();
    H.pH = new Image();
    H.pH.src = drawPortrait(H.lead);
  }
  c.imageSmoothingEnabled = false;
  for (const [img, px] of [
    [H.pB, 14],
    [H.pH, 210],
  ]) {
    c.fillStyle = '#c8a060';
    c.fillRect(px - 1, 23, 34, 34);
    if (img.complete) c.drawImage(img, px, 24, 32, 32);
  }
  c.imageSmoothingEnabled = true;
  /* a compass so you know which side is whose */ const [wx, wy] = chIsoProj(4, 9.4, 0);
  const who = w => (w === (H.you === 'w') ? 'you' : H.opp ? H.opp.n.split(' ').pop() : 'Bobby');
  if (wy < 144 && wy > 4) smLabel(c, `White (${who(true)})`, wx, Math.min(140, wy), '#f4ecd8', 4.5);
  const [bx2, by2] = chIsoProj(4, -1.4, 0);
  if (by2 > 4 && by2 < 144) smLabel(c, `Black (${who(false)})`, bx2, Math.min(140, Math.max(6, by2)), '#d8c0a0', 4.5);
  if (H.state === 'bobby') {
    const k = Math.floor(H.t / 20) % 4;
    c.fillStyle = 'rgba(10,8,14,.75)';
    c.fillRect(20, 12, 20, 8);
    c.fillStyle = '#f0ece0';
    for (let i = 0; i < 3; i++) if (i < k) c.fillRect(23 + i * 5, 14, 3, 3);
  }
}
hook(
  'chDraw',
  'v3.238: a turned piece: drawn as a solid of revolution…',
  cd =>
    function () {
      const H = CHG;
      if (H && H.cvs.width !== 768) {
        H.cvs.width = 768;
        H.cvs.height = 432;
      }
      chIsoUi();
      if (chIsoOn()) {
        chDrawIso();
        H.c.setTransform(1, 0, 0, 1, 0, 0);
        /* the parts of the flat drawing that aren't the board: names, score line, message */ const c = H.c;
        const keep = c.fillRect;
        try {
          H.c.fillRect = () => {};
          H.c.drawImage = () => {};
          H.c.fillText = () => {};
          H.c.fill = () => {};
          cd.apply(this, arguments);
        } finally {
          delete H.c.fillRect;
          delete H.c.drawImage;
          delete H.c.fillText;
          delete H.c.fill;
        }
        return;
      }
      H.c.setTransform(3, 0, 0, 3, 0, 0);
      H.c.imageSmoothingEnabled = false;
      return cd.apply(this, arguments);
    }
);
function chIsoUi() {
  const H = CHG;
  if (!H || H.isoUi) return;
  H.isoUi = 1;
  const d = document.createElement('div');
  d.className = 'chiso';
  d.innerHTML =
    '<button type="button" data-c="tog"></button><button type="button" data-c="l" aria-label="Turn the board left">⟲</button><button type="button" data-c="r" aria-label="Turn the board right">⟳</button>';
  H.wrap.querySelector('.chside').prepend(d);
  const sync = () => {
    d.querySelector('[data-c="tog"]').textContent = chIsoOn() ? 'Flat view' : '3D view';
    for (const b of d.querySelectorAll('[data-c="l"],[data-c="r"]')) b.hidden = !chIsoOn();
  };
  sync();
  d.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = b.dataset.c;
    if (k === 'tog') {
      CHP.iso = !chIsoOn();
      if (CHP.iso) {
        CHI.ang = CHI.target = CHP.ang || 0;
      }
      chSave();
      sync();
    }
    if (k === 'l' || k === 'r') {
      CHI.target = Math.round(CHI.target / (Math.PI / 4)) * (Math.PI / 4) + ((k === 'l' ? -1 : 1) * Math.PI) / 4;
      CHP.ang = CHI.target;
    }
  });
  CHI.ang = CHI.target = CHP.ang || 0;
  /* in 3D, a tap picks the piece or square under your finger; a sideways drag spins the board */
  const cvs = H.cvs,
    pt = e => {
      const r = cvs.getBoundingClientRect(),
        s = Math.min(r.width / 256, r.height / 144),
        ox = r.left + (r.width - 256 * s) / 2,
        oy = r.top + (r.height - 144 * s) / 2;
      return { x: (e.clientX - ox) / s, y: (e.clientY - oy) / s };
    };
  H.wrap.addEventListener(
    'pointerdown',
    e => {
      if (!chIsoOn() || e.target !== cvs || !CHG) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      if (CHG.over) {
        chEnd();
        return;
      }
      const p = pt(e);
      CHI.drag = { x: p.x, y: p.y, a0: CHI.target, moved: false };
      cvs.setPointerCapture(e.pointerId);
    },
    true
  );
  cvs.addEventListener('pointermove', e => {
    if (!chIsoOn() || !CHI.drag) return;
    const p = pt(e),
      dx = p.x - CHI.drag.x;
    if (Math.abs(dx) > 6) CHI.drag.moved = true;
    if (CHI.drag.moved) {
      CHI.target = CHI.drag.a0 + dx * 0.025;
      CHI.ang = CHI.target;
    }
  });
  cvs.addEventListener('pointerup', e => {
    if (!chIsoOn() || !CHI.drag || !CHG) return;
    const D = CHI.drag;
    CHI.drag = null;
    if (D.moved) {
      CHP.ang = CHI.target;
      return;
    }
    /* the square under your finger first; if it’s empty, a piece standing tall in front of it */ let s = -1;
    {
      const [bx, bz] = chIsoUnproj(D.x, D.y);
      if (bx >= 0 && bx < 8 && bz >= 0 && bz < 8) s = Math.floor(bz) * 8 + Math.floor(bx);
    }
    if (s < 0 || !CHG.G.B[s]) {
      const hit = (CHG.hits || [])
        .filter(h => D.x >= h.x0 && D.x <= h.x1 && D.y >= h.y0 && D.y <= h.y1)
        .sort((a, b) => b.z - a.z)[0];
      if (hit && !(s >= 0 && CHG.moves.some(m => m.t === s))) s = hit.s;
    }
    if (s >= 0) {
      /* tapping an enemy piece you can capture counts as the capture */ chTap(s);
    }
  });
}
{
  const st = document.createElement('style');
  st.textContent = `#chOv canvas{image-rendering:auto}#chOv .chiso{position:absolute;left:1%;top:32px;display:flex;gap:4px}#chOv .chiso button{background:rgba(10,8,14,.8);color:#f0ece0;border:1px solid #6a5a4a;border-radius:6px;font:13px monospace;min-width:34px;height:26px;padding:0 8px}#chOv .chiso button[hidden]{display:none}`;
  document.head.appendChild(st);
}
// #endregion
