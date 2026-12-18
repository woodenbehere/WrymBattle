/* ---------- v3.60: Deepdelve battles look like the mine level you're on ---------- */
const MINE_BASE = { dd1: 'deep', dd2: 'crystal', dd3: 'deep', dd4: 'deep', dd5: 'magma' };
function mCrystal(b, x, y, h, col, lite) {
  const g = b.createRadialGradient(x, y - h * 0.6, 1, x, y - h * 0.6, h * 1.4);
  g.addColorStop(0, col.replace(')', ',.35)').replace('rgb', 'rgba'));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  b.fillStyle = g;
  b.fillRect(x - h * 1.5, y - h * 2, h * 3, h * 2.4);
  b.fillStyle = col;
  b.beginPath();
  b.moveTo(x - 3, y);
  b.lineTo(x - 1, y - h);
  b.lineTo(x + 2, y - h - 2);
  b.lineTo(x + 3, y);
  b.fill();
  b.beginPath();
  b.moveTo(x + 2, y);
  b.lineTo(x + 6, y - h * 0.55);
  b.lineTo(x + 7, y);
  b.fill();
  b.beginPath();
  b.moveTo(x - 2, y);
  b.lineTo(x - 6, y - h * 0.45);
  b.lineTo(x - 5, y);
  b.fill();
  b.fillStyle = lite;
  b.fillRect(x - 1, y - h + 2, 1, Math.max(2, h * 0.5));
}
function mRails(b, y, broken) {
  b.fillStyle = '#3a2a1a';
  for (let x = -4; x < W; x += 9) {
    if (broken && broken(x)) continue;
    b.fillRect(x, y - 1, 5, 4);
  }
  b.fillStyle = '#7a7a86';
  for (const dy of [0, 3]) {
    for (let x = 0; x < W; x += 1) {
      if (broken && broken(x)) continue;
      b.fillRect(x, y + dy - 1, 1, 1);
    }
  }
  b.fillStyle = '#a8a8b4';
  for (let x = 0; x < W; x += 4) {
    if (broken && broken(x)) continue;
    b.fillRect(x, y - 1, 2, 1);
  }
}
function mCart(b, x, y, tip, load) {
  b.save();
  b.translate(x, y);
  b.rotate(tip);
  b.fillStyle = '#4a3a2a';
  b.fillRect(-10, -10, 20, 9);
  b.fillStyle = '#6a5236';
  b.fillRect(-10, -10, 20, 2);
  b.fillStyle = '#3a2a1a';
  b.fillRect(-10, -4, 20, 1);
  b.fillStyle = '#5a5a62';
  b.fillRect(-11, -11, 1, 10);
  b.fillRect(10, -11, 1, 10);
  if (load) {
    for (let k = 0; k < 5; k++) {
      b.fillStyle = load[k % load.length];
      b.fillRect(-8 + k * 3, -13 + (k % 2), 3, 3);
    }
  }
  b.fillStyle = '#2a2a30';
  b.beginPath();
  b.arc(-6, 0, 2.5, 0, 7);
  b.fill();
  b.beginPath();
  b.arc(6, 0, 2.5, 0, 7);
  b.fill();
  b.fillStyle = '#8a8a96';
  b.fillRect(-7, -1, 2, 2);
  b.fillRect(5, -1, 2, 2);
  b.restore();
}
function mBeam(b, x) {
  b.fillStyle = '#5a4024';
  b.fillRect(x, 6, 5, 44);
  b.fillStyle = '#3a2a16';
  b.fillRect(x + 4, 6, 1, 44);
}
function decorateMine(id) {
  const b = bg.getContext('2d'),
    glow = [];
  const C1 = 'rgb(134,224,255)',
    C2 = 'rgb(196,140,255)',
    C3 = 'rgb(255,120,60)',
    C4 = 'rgb(140,255,200)';
  const add = (x, y, h, col, lite) => {
    mCrystal(b, x, y, h, col, lite);
    glow.push({ x, y: y - h * 0.6, r: h * 1.2, col, tip: { x: x + 1, y: y - h - 1 } });
  };
  if (id === 'dd1') {
    for (const x of [18, 232]) {
      mBeam(b, x);
    }
    b.fillStyle = '#5a4024';
    b.fillRect(14, 4, 228, 5);
    b.fillStyle = '#3a2a16';
    b.fillRect(14, 8, 228, 1);
    b.fillStyle = '#2a2a2a';
    b.fillRect(127, 9, 1, 8);
    b.fillStyle = '#ffd34a';
    b.fillRect(125, 17, 5, 5);
    glow.push({ x: 127, y: 20, r: 26, col: 'rgb(255,210,110)' });
    mRails(b, 52, x => x > 150 && x < 164);
    mCart(b, 196, 50, 0.5, null);
    mCart(b, 70, 51, 0, ['#8a8a96', '#b8b0a0', '#6a6a76']);
    add(44, 46, 10, C1, '#e8faff');
    add(160, 45, 8, C1, '#e8faff');
    add(244, 47, 12, C1, '#e8faff');
  } else if (id === 'dd2') {
    for (const [x, h, c] of [
      [10, 18, C1],
      [34, 12, C2],
      [58, 22, C1],
      [96, 14, C2],
      [140, 20, C1],
      [170, 12, C2],
      [200, 24, C1],
      [236, 16, C2],
    ])
      add(x, 47, h, c, '#ffffff');
    for (const [x, h, c] of [
      [22, 6, C2],
      [120, 8, C1],
      [214, 7, C2],
    ]) {
      b.save();
      b.translate(x, 6);
      b.scale(1, -1);
      mCrystal(b, 0, 0, h, c, '#ffffff');
      b.restore();
    }
    mRails(b, 54, x => x > 100 && x < 126);
    mCart(b, 112, 54, -0.35, ['#86e0ff', '#c48cff', '#e8faff']);
  } else if (id === 'dd3') {
    b.fillStyle = '#4a4238';
    b.fillRect(30, 14, 196, 32);
    b.strokeStyle = '#2a241e';
    for (let x = 30; x < 226; x += 28) b.strokeRect(x + 0.5, 14.5, 28, 31);
    b.fillStyle = 'rgba(134,200,255,.75)';
    for (let k = 0; k < 7; k++)
      for (let r = 0; r < 4; r++)
        for (let q = 0; q < 3; q++)
          if (cRand(k * 17 + r * 5 + q) > 0.5) b.fillRect(34 + k * 28 + q * 7, 18 + r * 7, 4, 2);
    for (let k = 0; k < 7; k++) glow.push({ x: 44 + k * 28, y: 30, r: 16, col: 'rgb(134,200,255)' });
    mRails(b, 54, x => x < 30 || (x > 200 && x < 214));
    mCart(b, 214, 53, 1.1, null);
    add(12, 47, 10, C1, '#e8faff');
    add(242, 47, 9, C1, '#e8faff');
  } else if (id === 'dd4') {
    for (const [x, h, cap, col] of [
      [22, 30, 14, '#3ab8a8'],
      [60, 18, 9, '#a86ad8'],
      [200, 34, 16, '#3ab8a8'],
      [238, 20, 10, '#d86aa8'],
    ]) {
      b.fillStyle = '#d8e0c8';
      b.fillRect(x - 2, 47 - h, 4, h);
      b.fillStyle = col;
      b.beginPath();
      b.ellipse(x, 47 - h, cap, cap * 0.5, 0, Math.PI, 0);
      b.fill();
      glow.push({ x, y: 47 - h, r: cap * 1.6, col: 'rgb(140,255,220)' });
    }
    mRails(b, 54, x => (x > 80 && x < 110) || (x > 150 && x < 160));
    mCart(b, 128, 52, -0.6, ['#3ab8a8', '#a86ad8']);
    add(100, 46, 9, C4, '#e8fff4');
    add(170, 46, 11, C2, '#ffffff');
  } else if (id === 'dd5') {
    b.strokeStyle = '#ff7a2a';
    b.lineWidth = 1;
    for (let k = 0; k < 7; k++) {
      let x = rnd(0, W),
        y = rnd(60, H);
      b.beginPath();
      b.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += rnd(-10, 10);
        y += rnd(2, 8);
        b.lineTo(x, y);
      }
      b.stroke();
    }
    const g = b.createLinearGradient(0, 38, 0, 48);
    g.addColorStop(0, '#ff8a2a');
    g.addColorStop(1, '#a82a0a');
    b.fillStyle = g;
    b.fillRect(0, 40, W, 7);
    glow.push({ x: 60, y: 44, r: 40, col: 'rgb(255,120,40)' }, { x: 190, y: 44, r: 40, col: 'rgb(255,120,40)' });
    mRails(b, 54, x => x > 60 && x < 96);
    b.save();
    mCart(b, 78, 56, 0.25, null);
    b.restore();
    b.fillStyle = 'rgba(255,120,40,.35)';
    b.fillRect(66, 50, 26, 6);
    add(20, 47, 10, C3, '#ffe0a0');
    add(236, 47, 12, C3, '#ffe0a0');
  }
  S.mineGlow = glow;
}
hook(
  'startBattle',
  'v3.60: deepdelve battles look like the mine lev',
  sbM =>
    function (kind) {
      const r = sbM(kind);
      const id = S.battleReturn !== 'map' && IM ? IM.id : null;
      try {
        S.mineGlow = null;
        if (id && MINE_BASE[id] && !S.sim) {
          const k0 = Array.isArray(kind) ? kind[0] : kind;
          if (k0 !== 'earthwyrm') {
            makeFieldBg(MINE_BASE[id]);
            decorateMine(id);
          }
        }
      } catch (e) {
        errNote(e, 45);
      }
      return r;
    }
);
hook(
  'battleRender',
  'v3.60: deepdelve battles look like the mine lev',
  brM =>
    function (dt) {
      brM(dt);
      if (!S.mineGlow || S.scene !== 'battle') return;
      const t = performance.now() / 1000;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      S.mineGlow.forEach((g, i) => {
        const p = 0.5 + 0.5 * Math.sin(t * 1.8 + i * 1.3);
        const gr = ctx.createRadialGradient(g.x, g.y, 1, g.x, g.y, g.r);
        gr.addColorStop(0, g.col.replace(')', `,${0.1 + 0.1 * p})`).replace('rgb', 'rgba'));
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr;
        ctx.fillRect(g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
        if (g.tip && p > 0.85) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(g.tip.x, g.tip.y, 1, 1);
        }
      });
      ctx.restore();
    }
);
