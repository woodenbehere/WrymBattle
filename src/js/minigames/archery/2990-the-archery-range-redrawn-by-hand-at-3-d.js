/* ================= v3.246: the archery range redrawn by hand, at 3× detail with the summon-style finish ================= */
function arTreeline(c, dark, mix, t) {
  const far = mix('#7aa8c8', '#1a2440', dark * 0.9),
    far2 = mix('#5e9a7a', '#14261e', dark * 0.85);
  /* clouds drifting */ for (let k = 0; k < 4; k++) {
    const x = ((k * 71 + t * 0.02 * (k + 1)) % 300) - 30,
      y = 10 + ((k * 7) % 20);
    const W = mix('#ffffff', '#5a6488', dark),
      Sh = mix('#d8e4f0', '#3a4466', dark);
    for (const [dx, dy, r] of [
      [0, 0, 6],
      [7, -2, 7],
      [14, 0, 6],
      [7, 2, 6],
      [20, 1, 4],
    ]) {
      c.fillStyle = Sh;
      c.beginPath();
      c.arc(x + dx, y + dy + 1.4, r, 0, 7);
      c.fill();
    }
    for (const [dx, dy, r] of [
      [0, -0.6, 5.4],
      [7, -2.8, 6.4],
      [14, -0.6, 5.4],
      [20, 0.4, 3.4],
    ]) {
      c.fillStyle = W;
      c.beginPath();
      c.arc(x + dx, y + dy, r, 0, 7);
      c.fill();
    }
  }
  /* two layers of hills */ c.fillStyle = far;
  c.beginPath();
  c.moveTo(0, 62);
  for (let x = 0; x <= 256; x += 8) c.lineTo(x, 54 - Math.sin(x * 0.03) * 5 - Math.sin(x * 0.071 + 1) * 3);
  c.lineTo(256, 72);
  c.lineTo(0, 72);
  c.fill();
  c.fillStyle = far2;
  c.beginPath();
  c.moveTo(0, 64);
  for (let x = 0; x <= 256; x += 8) c.lineTo(x, 60 - Math.sin(x * 0.05 + 2) * 3);
  c.lineTo(256, 72);
  c.lineTo(0, 72);
  c.fill();
  /* the treeline: round oaks and a few pines, lit from the left */ const L = mix('#6aa84a', '#1e3a26', dark * 0.85),
    M = mix('#4a8a3a', '#16301e', dark * 0.85),
    D = mix('#2e6a2e', '#0e2216', dark * 0.85),
    Tr = mix('#5a3a1e', '#1e1410', dark * 0.8);
  for (let i = 0; i < 22; i++) {
    const x = i * 12.4 - 6 + ((i * 37) % 5),
      h = 8 + ((i * 53) % 7),
      pine = i % 5 === 2;
    if (Math.abs(x - TCX) < 24 && h < 12) continue;
    const base = 70;
    c.fillStyle = Tr;
    c.fillRect(x - 0.8, base - 4, 1.6, 4);
    if (pine) {
      c.fillStyle = D;
      c.beginPath();
      c.moveTo(x, base - h - 8);
      c.lineTo(x + 6, base - 3);
      c.lineTo(x - 6, base - 3);
      c.fill();
      c.fillStyle = M;
      c.beginPath();
      c.moveTo(x, base - h - 8);
      c.lineTo(x - 1, base - 4);
      c.lineTo(x - 6, base - 3);
      c.fill();
      continue;
    }
    c.fillStyle = D;
    c.beginPath();
    c.arc(x + 1, base - h + 1, 7, 0, 7);
    c.fill();
    c.fillStyle = M;
    c.beginPath();
    c.arc(x, base - h, 6.4, 0, 7);
    c.fill();
    c.fillStyle = L;
    c.beginPath();
    c.arc(x - 2, base - h - 2, 3.6, 0, 7);
    c.fill();
    c.fillStyle = mix('#8ac85a', '#2a4a2e', dark * 0.85);
    c.fillRect(x - 4, base - h - 4, 2, 1);
  }
}
function arGround(c, dark, mix, G) {
  /* mowed grass in bands, fence rails down both sides, the shooting lane, distance stakes */
  const g1 = mix('#6aa84a', '#1e3424', dark * 0.85),
    g2 = mix('#7ab858', '#24402a', dark * 0.85),
    gd = mix('#4a8a3a', '#142a1c', dark * 0.85);
  c.fillStyle = g1;
  c.fillRect(0, 70, 256, 74);
  for (let k = 0; k < 7; k++) {
    const y0 = 70 + Math.pow(k / 7, 1.6) * 74,
      y1 = 70 + Math.pow((k + 1) / 7, 1.6) * 74;
    if (k % 2) {
      c.fillStyle = g2;
      c.fillRect(0, y0, 256, y1 - y0);
    }
  }
  /* the lane, perspective toward the butt */ const lane = mix('#c8aa70', '#3a3428', dark * 0.6),
    laneD = mix('#a88a52', '#2e2a20', dark * 0.6),
    laneL = mix('#e0c88e', '#4a4232', dark * 0.6);
  c.fillStyle = lane;
  c.beginPath();
  c.moveTo(TCX - 14, 72);
  c.lineTo(TCX + 14, 72);
  c.lineTo(200, 144);
  c.lineTo(-10, 144);
  c.closePath();
  c.fill();
  c.fillStyle = laneD;
  for (let k = 0; k < 26; k++) {
    const p = ((k * 37) % 100) / 100,
      y = 72 + p * p * 72,
      w = 28 + p * 210,
      x = TCX - 14 - p * 110 + (((k * 53) % 100) / 100) * w;
    c.fillRect(x, y, 1 + p * 3, 0.6 + p * 0.8);
  }
  c.fillStyle = laneL;
  for (let k = 0; k < 16; k++) {
    const p = ((k * 61) % 100) / 100,
      y = 72 + p * p * 72,
      w = 28 + p * 210,
      x = TCX - 14 - p * 110 + (((k * 29) % 100) / 100) * w;
    c.fillRect(x, y, 1 + p * 2, 0.5 + p * 0.5);
  }
  /* chalk lines for the distances */ c.fillStyle = mix('#f4f0e6', '#5a5a60', dark * 0.6);
  for (const p of [0.3, 0.62]) {
    const q = p * p,
      y = 72 + q * 72,
      xl = TCX - 14 + (-10 - (TCX - 14)) * q,
      xr = TCX + 14 + (200 - (TCX + 14)) * q;
    c.fillRect(xl, y, xr - xl, 0.8 + p);
  }
  /* tufts and a few wildflowers in the grass */ for (let k = 0; k < 60; k++) {
    const p = ((k * 43) % 100) / 100,
      y = 74 + p * p * 70,
      x = (k * 97) % 256,
      inLane = x > TCX - 14 - p * 110 && x < TCX + 14 + p * 100;
    if (inLane) continue;
    const s = 0.6 + p * 1.6;
    c.fillStyle = gd;
    c.fillRect(x, y - s * 2, s * 0.6, s * 2);
    c.fillRect(x + s, y - s * 1.4, s * 0.6, s * 1.4);
    if (k % 9 === 0) {
      c.fillStyle = ['#f8d84a', '#ffffff', '#e86a8a'][k % 3];
      c.fillRect(x + s * 0.3, y - s * 2.6, s, s);
    }
  }
  /* fences: posts and two rails, converging to the far end */ const post = mix('#8a5a2e', '#2a1c12', dark * 0.7),
    postL = mix('#b07a44', '#3a2818', dark * 0.7),
    postD = mix('#5a3a1e', '#1a120c', dark * 0.7);
  for (const side of [-1, 1]) {
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const p = k / 6,
        q = p * p,
        y = 70 + q * 76,
        x = side < 0 ? TCX - 40 - q * (TCX + 26) : TCX + 40 + q * (256 - TCX - 14);
      pts.push([x, y, 0.5 + q * 4.5]);
    }
    for (const hh of [0.55, 0.25]) {
      c.strokeStyle = postD;
      c.lineWidth = 1.6;
      c.beginPath();
      pts.forEach(([x, y, s], i) => {
        const Y = y - s * 7 * hh * 2;
        i ? c.lineTo(x, Y) : c.moveTo(x, Y);
      });
      c.stroke();
      c.strokeStyle = postL;
      c.lineWidth = 0.6;
      c.beginPath();
      pts.forEach(([x, y, s], i) => {
        const Y = y - s * 7 * hh * 2 - 0.6;
        i ? c.lineTo(x, Y) : c.moveTo(x, Y);
      });
      c.stroke();
    }
    for (const [x, y, s] of pts) {
      c.fillStyle = post;
      c.fillRect(x - s * 0.7, y - s * 7, s * 1.4, s * 7);
      c.fillStyle = postL;
      c.fillRect(x - s * 0.7, y - s * 7, s * 0.4, s * 7);
      c.fillStyle = postD;
      c.fillRect(x - s * 0.8, y - s * 7 - s * 0.4, s * 1.6, s * 0.5);
    }
  }
  /* hay bales either side of the target */ for (const [x, y, s] of [
    [TCX - 44, 78, 1],
    [TCX + 38, 77, 0.9],
    [TCX + 52, 80, 1.1],
  ]) {
    const H = mix('#e0c060', '#3e3622', dark * 0.7),
      HD = mix('#b0903a', '#2a2418', dark * 0.7),
      HL = mix('#f8e08a', '#4a4230', dark * 0.7);
    c.fillStyle = HD;
    c.fillRect(x - 7 * s, y - 6 * s, 14 * s, 7 * s);
    c.fillStyle = H;
    c.fillRect(x - 7 * s, y - 7 * s, 14 * s, 6 * s);
    c.fillStyle = HL;
    c.fillRect(x - 7 * s, y - 7 * s, 14 * s, 1.4 * s);
    c.fillStyle = HD;
    c.fillRect(x - 3 * s, y - 7 * s, 0.8 * s, 7 * s);
    c.fillRect(x + 3 * s, y - 7 * s, 0.8 * s, 7 * s);
    for (let k = 0; k < 6; k++) {
      c.fillStyle = HL;
      c.fillRect(x - 6 * s + k * 2.2 * s, y - 5 * s + (k % 2) * 2 * s, 1.2 * s, 0.5 * s);
    }
  }
}
function arButt(c, cx, cy, r, dark, mix) {
  /* a round straw boss bound with rope, on an A-frame easel, the painted face pinned on it */
  const wood = mix('#8a5a2e', '#2a1c12', dark * 0.6),
    woodL = mix('#b07a44', '#3a2818', dark * 0.6),
    woodD = mix('#5a3a1e', '#1a120c', dark * 0.6),
    R = r + 7;
  c.fillStyle = 'rgba(20,30,10,.35)';
  c.beginPath();
  c.ellipse(cx, cy + R + 12, R * 0.9, 3, 0, 0, 7);
  c.fill();
  for (const [x0, x1] of [
    [cx - R * 0.55, cx - R * 0.85],
    [cx + R * 0.55, cx + R * 0.85],
  ]) {
    c.strokeStyle = woodD;
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(x0, cy - R * 0.6);
    c.lineTo(x1, cy + R + 12);
    c.stroke();
    c.strokeStyle = woodL;
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(x0 - 0.6, cy - R * 0.6);
    c.lineTo(x1 - 0.6, cy + R + 12);
    c.stroke();
  }
  c.strokeStyle = woodD;
  c.lineWidth = 2.6;
  c.beginPath();
  c.moveTo(cx + R * 0.2, cy);
  c.lineTo(cx + R * 0.5, cy + R + 11);
  c.stroke();
  c.fillStyle = wood;
  c.fillRect(cx - R * 0.8, cy + R * 0.86, R * 1.6, 2.4);
  c.fillStyle = woodL;
  c.fillRect(cx - R * 0.8, cy + R * 0.86, R * 1.6, 0.8);
  /* straw boss */ const st = mix('#d8b858', '#4a4028', dark * 0.5),
    stD = mix('#a8883a', '#33301e', dark * 0.5),
    stL = mix('#f0d88a', '#5a5034', dark * 0.5);
  c.fillStyle = stD;
  c.beginPath();
  c.arc(cx + 1, cy + 1.4, R, 0, 7);
  c.fill();
  c.fillStyle = st;
  c.beginPath();
  c.arc(cx, cy, R, 0, 7);
  c.fill();
  for (let k = 0; k < 4; k++) {
    c.strokeStyle = k % 2 ? stD : stL;
    c.lineWidth = 0.7;
    c.beginPath();
    c.arc(cx, cy, R - 1.4 - k * 1.6, 0, 7);
    c.stroke();
  }
  for (let k = 0; k < 40; k++) {
    const a = k * 0.157 * 4,
      rr = R - 0.8 - ((k * 7) % 4);
    c.fillStyle = k % 2 ? stL : stD;
    c.fillRect(cx + Math.cos(a) * rr - 0.6, cy + Math.sin(a) * rr - 0.3, 1.4, 0.6);
  }
  /* rope bindings */ c.strokeStyle = mix('#8a6a3a', '#2a2216', dark * 0.5);
  c.lineWidth = 1.2;
  for (const a of [0.5, 2.6, 4.6]) {
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * (R - 0.5), cy + Math.sin(a) * (R - 0.5));
    c.lineTo(cx + Math.cos(a) * (R - 5), cy + Math.sin(a) * (R - 5));
    c.stroke();
  }
  /* the face: paper rings with thin dark separators, a little lit from the left */
  for (const [f, col] of [
    [1, '#f4f0e6'],
    [0.8, '#2a2a30'],
    [0.6, '#3a6ac8'],
    [0.4, '#c8302a'],
    [0.2, '#ffd34a'],
  ]) {
    c.fillStyle = mix(col, '#101018', dark * 0.35);
    c.beginPath();
    c.arc(cx, cy, r * f, 0, 7);
    c.fill();
  }
  c.strokeStyle = mix('#1a1a20', '#000000', dark);
  c.lineWidth = 0.45;
  for (let i = 1; i <= 10; i++) {
    c.beginPath();
    c.arc(cx, cy, (r * i) / 10, 0, 7);
    c.stroke();
  }
  c.fillStyle = 'rgba(255,255,255,.35)';
  c.beginPath();
  c.arc(cx, cy, r, 3.5, 4.6);
  c.arc(cx, cy, r - 1.4, 4.6, 3.5, true);
  c.fill();
  c.fillStyle = '#1a1a20';
  c.fillRect(cx - 0.4, cy - 0.4, 0.8, 0.8);
  /* pins */ for (const a of [-2.4, -0.7, 0.8, 2.3]) {
    c.fillStyle = '#b0b0bc';
    c.fillRect(cx + Math.cos(a) * r * 0.97 - 0.6, cy + Math.sin(a) * r * 0.97 - 0.6, 1.2, 1.2);
  }
}
function arHit(c, H, cx, cy) {
  /* an arrow stuck in the target: the shaft angled a little, with its fletching */ const x = H.x,
    y = H.y,
    ax = (x - cx) * 0.06 + 1.6,
    ay = -2.6;
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.fillRect(x - 0.6, y - 0.4, 1.4, 1.2);
  c.strokeStyle = '#5a3a1e';
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + ax * 3, y + ay * 3);
  c.stroke();
  c.strokeStyle = '#8a5a2a';
  c.lineWidth = 0.4;
  c.beginPath();
  c.moveTo(x, y - 0.2);
  c.lineTo(x + ax * 3, y + ay * 3 - 0.2);
  c.stroke();
  const fx = x + ax * 3,
    fy = y + ay * 3;
  c.fillStyle = '#e85a3a';
  c.beginPath();
  c.moveTo(fx, fy);
  c.lineTo(fx - 1.6, fy - 0.6);
  c.lineTo(fx - ax * 0.9 - 1.2, fy - ay * 0.9 + 0.2);
  c.fill();
  c.fillStyle = '#f4f0e6';
  c.beginPath();
  c.moveTo(fx, fy);
  c.lineTo(fx + 1.6, fy - 0.4);
  c.lineTo(fx - ax * 0.9 + 1.2, fy - ay * 0.9 + 0.2);
  c.fill();
}
function arFlag(c, G, dark, mix) {
  /* the wind pennant on a tall pole */ const x = 226,
    wf = G.wind / 1.7,
    t = G.t;
  c.fillStyle = mix('#5a3a1e', '#1a120c', dark * 0.7);
  c.fillRect(x - 0.8, 18, 1.8, 52);
  c.fillStyle = mix('#8a5a2e', '#2a1c12', dark * 0.7);
  c.fillRect(x - 0.8, 18, 0.6, 52);
  c.fillStyle = '#c8a050';
  c.beginPath();
  c.arc(x, 17, 1.6, 0, 7);
  c.fill();
  const L = 6 + Math.abs(wf) * 20,
    dir = wf >= 0 ? 1 : -1,
    droop = (1 - Math.min(1, Math.abs(wf))) * 6;
  const pts = [];
  for (let k = 0; k <= 8; k++) {
    const p = k / 8,
      X = x + dir * L * p,
      Y = 20 + droop * p * p + Math.sin(t * 0.3 - p * 4) * 1.4 * p;
    pts.push([X, Y]);
  }
  for (let s = 0; s < 3; s++) {
    c.fillStyle = s === 1 ? '#f4f0e6' : '#e85a3a';
    c.beginPath();
    pts.forEach(([X, Y], i) => {
      const hh = (1 - i / 8) * 8;
      const y0 = Y + (hh * s) / 3,
        i2 = i;
      i ? c.lineTo(X, y0) : c.moveTo(X, y0);
    });
    for (let i = 8; i >= 0; i--) {
      const [X, Y] = pts[i],
        hh = (1 - i / 8) * 8;
      c.lineTo(X, Y + (hh * (s + 1)) / 3);
    }
    c.closePath();
    c.fill();
  }
}
// #region swap the old blocky scenery for the hand-drawn pieces; everything else in…
/* swap the old blocky scenery for the hand-drawn pieces; everything else in the draw stays as it was */
// #endregion
// #region (v3.254: the hand-drawn range used to be patched into the old draw function…
/* (v3.254: the hand-drawn range used to be patched into the old draw function at load time; this is the finished function) */
arDraw = function arDraw() {
  const G = AG,
    c = G.c,
    D = AR_DIST[G.round];
  G.place();
  c.setTransform(3, 0, 0, 3, 0, 0);
  /* sky, treeline, the lane, and the butt with its target face */
  /* the sky follows the clock: dawn, day, dusk and night */
  const mn = clockMin(),
    dark = Math.round(nightAmt() * 16) / 16,
    mix = (p, q, t) => {
      const rgb = s =>
          s[0] === '#'
            ? [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]
            : s.match(/\d+/g).map(Number),
        A = rgb(p),
        B = rgb(q);
      return `rgb(${A.map((v, i) => Math.round(v * (1 - t) + B[i] * t)).join(',')})`;
    };
  const glow =
    Math.max(0, 1 - Math.abs(mn - 6 * 60) / 80) + Math.max(0, 1 - Math.abs(mn - 19 * 60) / 80); /* sunrise and sunset */
  const top = mix(mix('#6aaee8', '#0e1430', dark), '#d86a4a', Math.min(1, glow) * 0.55),
    low = mix(mix('#b8dcf8', '#1e2848', dark), '#f8b060', Math.min(1, glow) * 0.75);
  const grd = c.createLinearGradient(0, 0, 0, 70);
  grd.addColorStop(0, top);
  grd.addColorStop(1, low);
  c.fillStyle = grd;
  c.fillRect(0, 0, 256, 70);
  if (dark > 0.3) {
    c.fillStyle = `rgba(255,255,240,${(dark - 0.3).toFixed(2)})`;
    for (let i = 0; i < 40; i++) {
      const x = (i * 97) % 256,
        y = (i * 53) % 56;
      if ((i + Math.floor(G.t / 40)) % 7) c.fillRect(x, y, 1, 1);
    }
  }
  /* the sun crosses the sky from 6 AM to 7 PM; the moon rises after */
  const dayP = (mn - 6 * 60) / (13 * 60);
  if (dayP > -0.05 && dayP < 1.05) {
    const sx = 20 + dayP * 216,
      sy = 62 - Math.sin(Math.max(0, Math.min(1, dayP)) * Math.PI) * 50;
    c.fillStyle = glow > 0.3 ? '#ffb060' : '#fff0a0';
    c.beginPath();
    c.arc(sx, sy, 6, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(255,240,160,.25)';
    c.beginPath();
    c.arc(sx, sy, 10, 0, 7);
    c.fill();
  } else {
    const nm = ((mn - 19 * 60 + 1440) % 1440) / (11 * 60),
      mx = 20 + nm * 216,
      my = 60 - Math.sin(Math.min(1, nm) * Math.PI) * 46;
    c.fillStyle = '#f0ecd8';
    c.beginPath();
    c.arc(mx, my, 5, 0, 7);
    c.fill();
    c.fillStyle = top;
    c.beginPath();
    c.arc(mx + 2, my - 1, 4, 0, 7);
    c.fill();
  }
  arTreeline(c, dark, mix, G.t);
  arGround(c, dark, mix, G);

  const cx = TCX,
    cy = 62,
    r = D.r;
  arButt(c, cx, cy, r, dark, mix);
  for (const H of G.hits) arHit(c, H, cx, cy);
  if (dark > 0) {
    c.fillStyle = `rgba(8,12,34,${(dark * 0.5).toFixed(2)})`;
    c.fillRect(0, 70, 256, 74);
    c.save();
    c.beginPath();
    c.rect(0, 0, 256, 70);
    c.clip();
    c.beginPath();
    c.arc(cx, cy, r + 7.5, 0, 7);
    c.fill();
    c.restore();
  }
  if (dark > 0.5) {
    const lg = c.createRadialGradient(cx, cy, 2, cx, cy, r + 24);
    lg.addColorStop(0, 'rgba(255,200,120,.28)');
    lg.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = lg;
    c.fillRect(cx - r - 30, cy - r - 30, (r + 30) * 2, (r + 30) * 2);
  } /* a lantern lights the target after dark */
  /* wind flag */
  arFlag(c, G, dark, mix); /* the arrow in flight */
  if (G.state === 'fly') {
    const F = G.fly,
      p = F.t,
      x = F.x0 + (F.x - F.x0) * p,
      y = F.y0 + (F.y - F.y0) * p - Math.sin(p * Math.PI) * 18,
      s = 1 - p * 0.75;
    c.fillStyle = '#8a5a2a';
    c.fillRect(Math.round(x) - 1, Math.round(y), 2, Math.max(2, Math.round(22 * s)));
    c.fillStyle = '#e8e0d0';
    c.fillRect(Math.round(x) - 2, Math.round(y + 20 * s), 4, 2);
  }
  /* sight */
  if (G.state === 'aim') {
    const sw = arSway(),
      sx = G.aim.x + sw.x,
      sy = G.aim.y + sw.y;
    c.strokeStyle = G.draw > 0.86 ? '#ffd34a' : '#ffffff';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(sx, sy, 6, 0, 7);
    c.stroke();
    c.fillStyle = c.strokeStyle;
    c.fillRect(Math.round(sx) - 10, Math.round(sy), 6, 1);
    c.fillRect(Math.round(sx) + 5, Math.round(sy), 6, 1);
    c.fillRect(Math.round(sx), Math.round(sy) - 10, 1, 6);
    c.fillRect(Math.round(sx), Math.round(sy) + 5, 1, 6);
  }
  /* the bow, bending as you draw */
  /* first-person: the bow stands just right of centre, and the arrow runs from the bottom-right corner across the rest toward the target */
  const bend = G.drawing ? G.draw : 0,
    gx = 150,
    gy = 104,
    skin = (heroSpr(G.lead).pal || {}).s || '#c48a5e';
  /* limbs, flexing as you draw */
  const limb = (x0, y0, x1, y1, qx, qy) => {
    c.strokeStyle = '#3a2410';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(qx, qy, x1, y1);
    c.stroke();
    c.strokeStyle = '#e8dcc0';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(qx, qy, x1, y1);
    c.stroke();
    c.strokeStyle = '#ffffff';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x0 - 1, y0);
    c.quadraticCurveTo(qx - 1, qy, x1 - 1, y1);
    c.stroke();
  };
  limb(156, 52, 170 + bend * 8, -12, 158 + bend * 2, 18);
  limb(146, 150, 140 - bend * 4, 176, 144, 162);
  /* the riser: a carved grip of dark wood with a red-lacquered sight window */
  c.fillStyle = '#2a160a';
  c.beginPath();
  c.moveTo(152, 48);
  c.lineTo(160, 48);
  c.lineTo(152, 152);
  c.lineTo(143, 152);
  c.closePath();
  c.fill();
  c.fillStyle = '#b8302a';
  c.beginPath();
  c.moveTo(153, 50);
  c.lineTo(159, 50);
  c.lineTo(156, 92);
  c.lineTo(150, 92);
  c.closePath();
  c.fill();
  c.fillStyle = '#e8584a';
  c.fillRect(154, 52, 1, 36);
  c.fillStyle = '#6a3a1e';
  c.beginPath();
  c.moveTo(150, 92);
  c.lineTo(156, 92);
  c.lineTo(152, 150);
  c.lineTo(145, 150);
  c.closePath();
  c.fill();
  c.fillStyle = '#c8a050';
  c.fillRect(148, 95, 8, 3); /* the arrow rest */
  /* the arrow, shaft tinted by the arrow type */
  const A = ARROWS[S.quiver && arrowsHave()[S.quiver] > 0 ? S.quiver : 'plain'],
    rx = 147,
    ry = 96,
    nx2 = 262,
    ny2 = 176,
    ux = rx - nx2,
    uy = ry - ny2,
    L = Math.hypot(ux, uy),
    dx = ux / L,
    dy = uy / L;
  if (G.state === 'aim') {
    const ext = (1 - bend) * 22 + 5,
      hx = rx + dx * ext,
      hy = ry + dy * ext,
      shaft = A === ARROWS.plain ? '#8a5a2a' : A.col;
    c.strokeStyle = '#1e1410';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(nx2, ny2);
    c.lineTo(hx, hy);
    c.stroke();
    c.strokeStyle = shaft;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(nx2, ny2);
    c.lineTo(hx, hy);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.45)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(nx2, ny2 - 1);
    c.lineTo(hx, hy - 1);
    c.stroke();
    c.fillStyle = '#d0d0d8';
    c.beginPath();
    c.moveTo(hx + dx * 7, hy + dy * 7);
    c.lineTo(hx - dy * 3, hy + dx * 3);
    c.lineTo(hx + dy * 3, hy - dx * 3);
    c.closePath();
    c.fill();
    c.fillStyle = '#ffffff';
    c.fillRect(Math.round(hx + dx * 3), Math.round(hy + dy * 3), 1, 1);
  }
  /* draw meter: gold zone is full draw */
  c.fillStyle = 'rgba(10,8,14,.7)';
  c.fillRect(8, 40, 10, 74);
  c.fillStyle = '#c8a050';
  c.fillRect(9, 41, 8, Math.round(72 * 0.14));
  c.fillStyle = G.holdT > 2.2 ? '#e85a3a' : '#9df29a';
  const hh = Math.round(72 * G.draw);
  c.fillRect(10, 113 - hh, 6, hh);
  c.strokeStyle = '#ffd34a';
  c.lineWidth = 1;
  c.strokeRect(8.5, 40.5, 9, Math.round(72 * 0.14) + 1);
  c.fillStyle = '#e8e8f0';
  c.fillRect(8, 41 + Math.round(72 * 0.14), 10, 1);
  const wn = Math.round((Math.abs(G.wind) / AR_DIST[2].wind) * 3),
    wa = wn ? (G.wind < 0 ? '←' : '→').repeat(wn) : 'calm',
    sc = `${G.lead.name} · ${D.n} · arrow ${Math.min(9, G.shot + 1)} of 9 · wind ${wa} · ${G.score} pts`;
  if (G._sc !== sc) {
    G._sc = sc;
    G.w.querySelector('.vbsc').textContent = sc;
  }
  const m = G.msgT > 0 ? G.msg : '';
  if (G._m !== m) {
    G._m = m;
    const e = G.w.querySelector('.vbmsg');
    e.textContent = m;
    e.hidden = !m;
  }
};
// #endregion
// #region the range canvas at 3× detail, finished like the summons
/* the range canvas at 3× detail, finished like the summons */
hook(
  'arStart',
  'v3.246: the range canvas at 3× detail, finished like…',
  as =>
    function () {
      hdmgReset();
      const r = as.apply(this, arguments);
      if (AG) {
        AG.cvs.width = 768;
        AG.cvs.height = 432;
        AG.c = hdmgCtx(AG.cvs.getContext('2d', { willReadFrequently: true }));
        AG.c.imageSmoothingEnabled = false;
      }
      return r;
    }
);
hook(
  'arDraw',
  'v3.246: the range canvas at 3× detail, finished like…',
  ad =>
    function () {
      hdmgTrim();
      const r = ad.apply(this, arguments);
      if (AG && AG.cvs.width === 768) {
        AG.c.setTransform(1, 0, 0, 1, 0, 0);
        try {
          hdmgFinish(AG.c, 768, 432);
        } catch (e) {
          errNote(e, 'ar-hd');
        }
      }
      return r;
    }
);
// #endregion
