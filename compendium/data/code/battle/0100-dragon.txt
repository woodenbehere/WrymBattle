/* ---------- dragon ---------- */
function poly(c, pts) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  c.fill();
}
function ell(c, x, y, rx, ry) {
  if (!(rx > 0 && ry > 0)) return;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.closePath();
  c.fill();
}
function drawDragon(t) {
  const c = dctx,
    d = S.dragon;
  c.clearRect(0, 0, dc.width, H);
  const bob = Math.sin(t * 2.2) * 1.2,
    fl = Math.sin(t * 3.1) * 5,
    j = d.jaw;
  const L2 = d.look === 2;
  let B = L2 ? '#4a1d1a' : '#8e2b1f',
    D = L2 ? '#2a0e0d' : '#5b1712',
    BEL = L2 ? '#ff9a3a' : '#d9a24e',
    BEL2 = L2 ? '#d8541c' : '#a87634',
    MEM = L2 ? '#a3300f' : '#4e1517',
    MEM2 = L2 ? '#d9481a' : '#742420',
    RIB = L2 ? '#ffcf6a' : '#260808',
    RIB2 = L2 ? '#ffb03a' : '#3a0e0c',
    HORN = L2 ? '#3b2a24' : '#e9dcbf',
    EYE = L2 ? '#9fe6ff' : '#ffe14a',
    TOOTH = L2 ? '#ffe9c4' : '#f2ead6',
    SP = L2 ? '#ff7a2a' : '#5b1712';
  if (d.look === 6)
    ({ B, D, BEL, BEL2, MEM, MEM2, RIB, RIB2, HORN, EYE, TOOTH, SP } = {
      B: '#2a6ab8',
      D: '#1a3a78',
      BEL: '#86e0ff',
      BEL2: '#5ab8d8',
      MEM: '#1a8a8a',
      MEM2: '#2ab8a8',
      RIB: '#e8f8ff',
      RIB2: '#bfefff',
      HORN: '#e8e0c8',
      EYE: '#ffe14a',
      TOOTH: '#ffffff',
      SP: '#7ae8c8',
    });
  if (d.look === 5)
    ({ B, D, BEL, BEL2, MEM, MEM2, RIB, RIB2, HORN, EYE, TOOTH, SP } = {
      B: '#e8e8f0',
      D: '#9aaac8',
      BEL: '#fff3c4',
      BEL2: '#e8c068',
      MEM: '#3a8ab8',
      MEM2: '#5ab8d8',
      RIB: '#ffffff',
      RIB2: '#e8f8ff',
      HORN: '#ffd34a',
      EYE: '#ff5a8a',
      TOOTH: '#ffffff',
      SP: '#86e0ff',
    });
  if (d.look === 4)
    ({ B, D, BEL, BEL2, MEM, MEM2, RIB, RIB2, HORN, EYE, TOOTH, SP } = {
      B: '#7a6040',
      D: '#4a3a24',
      BEL: '#c8b080',
      BEL2: '#a08858',
      MEM: '#5a4a30',
      MEM2: '#7a6a48',
      RIB: '#d8c8a0',
      RIB2: '#b8a880',
      HORN: '#e8dcc0',
      EYE: '#7aff5a',
      TOOTH: '#ffffff',
      SP: '#9a9a8a',
    });
  if (d.look === 3)
    ({ B, D, BEL, BEL2, MEM, MEM2, RIB, RIB2, HORN, EYE, TOOTH, SP } = {
      B: '#5a86b8',
      D: '#2a4a78',
      BEL: '#d8f0ff',
      BEL2: '#a8c8e8',
      MEM: '#2e4e80',
      MEM2: '#4a72b0',
      RIB: '#e8f8ff',
      RIB2: '#bfe0f8',
      HORN: '#ffffff',
      EYE: '#ff5a8a',
      TOOTH: '#ffffff',
      SP: '#bfe0f8',
    });
  // far wing
  drawDragonFarWing(t, c, bob, fl, L2, B, D, BEL, BEL2, MEM, RIB, SP);
  // head
  drawDragonHead(t, c, d, bob, fl, j, B, D, MEM2, RIB2, HORN, EYE, TOOTH);
}
/* part of drawDragon */
function drawDragonFarWing(t, c, bob, fl, L2, B, D, BEL, BEL2, MEM, RIB, SP) {
  const sh = [84, 74 + bob];
  c.fillStyle = MEM;
  poly(c, [sh, [66, 30 + fl], [36, 14 + fl * 1.3], [40, 36 + fl], [16, 44 + fl * 0.7], [40, 58], [26, 74], [64, 86]]);
  c.strokeStyle = RIB;
  for (const p of [
    [36, 14 + fl * 1.3],
    [16, 44 + fl * 0.7],
    [26, 74],
  ]) {
    c.beginPath();
    c.moveTo(sh[0], sh[1]);
    c.lineTo(p[0], p[1]);
    c.stroke();
  }
  // tail
  c.strokeStyle = B;
  c.lineCap = 'round';
  c.lineWidth = 12;
  c.beginPath();
  c.moveTo(48, 104 + bob);
  c.quadraticCurveTo(18, 104, 14, 122);
  c.stroke();
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(15, 119);
  c.quadraticCurveTo(12, 132, 28, 135);
  c.stroke();
  c.lineWidth = 1;
  c.fillStyle = D;
  poly(c, [
    [26, 130],
    [40, 135],
    [26, 141],
  ]);
  // back leg
  c.fillStyle = D;
  poly(c, [
    [44, 102 + bob],
    [66, 104 + bob],
    [60, 122],
    [66, 130],
    [42, 130],
    [46, 120],
  ]);
  // body + spines
  c.fillStyle = B;
  ell(c, 68, 100 + bob, 36, 21);
  c.fillStyle = SP;
  for (let i = 0; i < 7; i++) {
    const x = 42 + i * 8,
      y = 100 + bob - 21 * Math.sqrt(Math.max(0, 1 - ((x - 68) / 36) ** 2));
    poly(c, [
      [x - 3, y + 3],
      [x + 1, y - 5],
      [x + 3, y + 3],
    ]);
  }
  c.fillStyle = BEL;
  ell(c, 80, 108 + bob, 22, 10);
  c.fillStyle = BEL2;
  for (let k = 0; k < 6; k++) c.fillRect(64 + k * 6, 101 + bob, 1, 15);
  // neck
  c.strokeStyle = B;
  c.lineCap = 'round';
  c.lineWidth = 15;
  c.beginPath();
  c.moveTo(90, 96 + bob);
  c.quadraticCurveTo(98, 70 + bob, 116, 62 + bob);
  c.stroke();
  c.strokeStyle = BEL;
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(98, 102 + bob);
  c.quadraticCurveTo(105, 78 + bob, 119, 69 + bob);
  c.stroke();
  c.lineWidth = 1;
  if (L2) {
    const g = 0.55 + 0.45 * Math.sin(t * 5);
    c.strokeStyle = `rgba(255,180,70,${g})`;
    for (const z of [
      [
        [46, 96],
        [54, 92],
        [60, 99],
        [68, 93],
      ],
      [
        [72, 90],
        [80, 97],
        [88, 92],
      ],
      [
        [56, 110],
        [64, 104],
        [70, 111],
      ],
      [
        [100, 86],
        [106, 79],
        [104, 72],
        [110, 68],
      ],
    ]) {
      c.beginPath();
      z.forEach((q, i) => (i ? c.lineTo(q[0], q[1] + bob) : c.moveTo(q[0], q[1] + bob)));
      c.stroke();
    }
  }
}
/* part of drawDragon */
function drawDragonHead(t, c, d, bob, fl, j, B, D, MEM2, RIB2, HORN, EYE, TOOTH) {
  const hy = bob,
    sh2 = (x, y) => [x, y + hy + (x - 114) * j * 0.42];
  if (j > 0.05) {
    c.fillStyle = '#2a0606';
    poly(c, [[114, 61 + hy], [148, 60 + hy], sh2(146, 63), sh2(114, 64)]);
  }
  c.fillStyle = B;
  poly(c, [sh2(114, 61), sh2(144, 61), sh2(142, 66), sh2(118, 69)]);
  if (j > 0.15) {
    c.fillStyle = TOOTH;
    for (let x = 124; x < 142; x += 4) {
      const p = sh2(x, 61);
      c.fillRect(p[0], p[1] - 2, 1, 2);
    }
  }
  c.fillStyle = B;
  poly(c, [
    [108, 50 + hy],
    [124, 44 + hy],
    [140, 50 + hy],
    [150, 56 + hy],
    [149, 61 + hy],
    [128, 62 + hy],
    [112, 64 + hy],
  ]);
  c.fillStyle = TOOTH;
  for (let x = 130; x < 148; x += 4) c.fillRect(x, 61 + hy, 1, 2);
  c.fillStyle = D;
  poly(c, [
    [116, 46 + hy],
    [131, 46 + hy],
    [127, 50 + hy],
    [116, 50 + hy],
  ]);
  c.fillStyle = HORN;
  poly(c, [
    [113, 49 + hy],
    [94, 33 + hy],
    [103, 43 + hy],
    [110, 52 + hy],
  ]);
  poly(c, [
    [120, 46 + hy],
    [108, 28 + hy],
    [113, 40 + hy],
    [125, 46 + hy],
  ]);
  c.fillStyle = d.charging ? '#ffffff' : EYE;
  c.fillRect(126, 51 + hy, 3, 2);
  c.fillStyle = '#1b0606';
  c.fillRect(127, 51 + hy, 1, 2);
  c.fillStyle = D;
  c.fillRect(146, 55 + hy, 2, 1);
  // front leg
  c.fillStyle = B;
  poly(c, [
    [88, 106 + bob],
    [104, 108 + bob],
    [104, 123],
    [111, 130],
    [90, 130],
    [93, 120],
  ]);
  c.fillStyle = TOOTH;
  c.fillRect(104, 129, 1, 2);
  c.fillRect(107, 129, 1, 2);
  c.fillRect(110, 129, 1, 2);
  // near wing, folded
  c.fillStyle = MEM2;
  poly(c, [
    [80, 86 + bob],
    [60, 52 + fl * 0.8],
    [46, 44 + fl],
    [50, 62 + fl * 0.6],
    [38, 70],
    [56, 80],
    [50, 92],
    [72, 96 + bob],
  ]);
  c.strokeStyle = RIB2;
  for (const p of [
    [46, 44 + fl],
    [38, 70],
    [50, 92],
  ]) {
    c.beginPath();
    c.moveTo(80, 86 + bob);
    c.lineTo(p[0], p[1]);
    c.stroke();
  }
  d.mouth = { x: 150, y: 62 + bob };
  if (d.charging) {
    const r = 3 + Math.sin(t * 14) * 1.5;
    c.fillStyle = 'rgba(255,160,60,.75)';
    ell(c, 151, 62 + bob, r + 2, r + 2);
    c.fillStyle = '#fff3c4';
    ell(c, 151, 62 + bob, r * 0.5 + 1, r * 0.5 + 1);
  }
  if (d.flash > 0 && Math.floor(t * 30) % 2 === 0) {
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(255,255,255,.9)';
    c.fillRect(0, 0, dc.width, H);
    c.globalCompositeOperation = 'source-over';
  }
}
