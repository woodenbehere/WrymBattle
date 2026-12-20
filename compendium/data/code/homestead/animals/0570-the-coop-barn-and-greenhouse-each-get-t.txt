/* v3.125: the coop, barn and greenhouse each get their own look, spaced apart on the homestead */
function drawFarmBuilding(c, b) {
  const X = b.x * CT,
    Y = b.y * CT,
    w = b.w * CT,
    h = b.h * CT,
    f = (col, x, y, ww = 1, hh = 1) => {
      c.fillStyle = col;
      c.fillRect(X + x, Y + y, ww, hh);
    },
    dx = (b.door - b.x) * CT;
  f('#48a838', 0, 0, w, h);
  for (let k = 0; k < (w * h) / 90; k++) {
    const x = (k * 37) % (w - 3),
      y = (k * 53) % (h - 2);
    f('#2f7c24', x, y);
    f('#2f7c24', x + 2, y);
    f('#2f7c24', x + 1, y + 1);
  }
  if (b.farmb === 'coop') {
    const ry = 20;
    for (let y = 0; y <= ry; y++) {
      const ins = Math.round((ry - y) * 1.1) + 2;
      f(y % 4 === 3 ? '#8a4418' : '#b8642a', ins, y + 2, w - 2 * ins, 1);
    }
    f('#e8a050', w / 2 - 1, 2, 2, 2);
    f('#3a2418', 1, ry + 1, w - 2, h - ry - 1);
    for (let x = 2; x < w - 2; x++) f(x % 4 === 0 ? '#a87a3a' : '#c89a5a', x, ry + 2, 1, h - ry - 3);
    f('#8a5a2a', 2, ry + 2, w - 4, 1);
    f('#3a2418', dx + 2, 30, 12, h - 30);
    f('#6a4220', dx + 3, 31, 10, h - 31);
    f('#8a5a2a', dx + 4, 32, 3, h - 32);
    f('#ffd34a', dx + 11, 40, 1, 2);
    f('#f0e8d0', dx - 1, 22, 18, 7);
    f('#3a2418', dx - 1, 22, 18, 1);
    f('#f8f8f0', dx + 3, 24, 4, 3);
    f('#e83a3a', dx + 4, 23, 2, 1);
    f('#f0b030', dx + 2, 25, 1, 1);
    f('#f8f4e8', dx + 10, 24, 3, 4);
    f('#e8d8b8', dx + 12, 26, 1, 2);
    f('#3a2418', 40, 24, 10, 8);
    f('#86b8e8', 41, 25, 8, 6);
    f('#3a2418', 45, 25, 1, 6);
    f('#3a2418', 41, 28, 8, 1);
    f('#3a2418', 46, 39, 8, h - 39);
    f('#1a1008', 47, 40, 6, h - 40);
    f('#f8f8f0', 48, 44, 3, 2);
    f('#e83a3a', 49, 43, 1, 1);
    for (let k = 0; k < 9; k++) {
      f('#8a5a2a', 54 + k, 40 + Math.round(k * 0.8), 1, 2);
      if (k % 3 === 1) f('#5a3a1e', 54 + k, 40 + Math.round(k * 0.8), 1, 1);
    }
    return;
  }
  if (b.farmb === 'barn') {
    const ry = 26;
    for (let y = 0; y <= ry; y++) {
      const ins = y < 10 ? Math.round(16 - y * 0.5) : Math.round(((ry - y) * 11) / 16);
      f(y % 4 === 1 ? '#3a3a48' : '#5a5a6a', ins, y, w - 2 * ins, 1);
      f('#f0ece0', ins, y, 1, 1);
      f('#f0ece0', w - ins - 1, y, 1, 1);
    }
    f('#f0ece0', 0, ry, w, 2);
    f('#3a2418', 0, ry + 2, w, h - ry - 2);
    for (let x = 1; x < w - 1; x++) f(x % 5 === 0 ? '#8a2018' : '#b8302a', x, ry + 2, 1, h - ry - 3);
    f('#f0ece0', 1, ry + 2, 2, h - ry - 3);
    f('#f0ece0', w - 3, ry + 2, 2, h - ry - 3);
    const hx = w / 2 - 7;
    f('#f0ece0', hx, 5, 14, 13);
    f('#2a1810', hx + 2, 7, 10, 9);
    f('#e8c870', hx + 2, 12, 10, 4);
    f('#c8a04a', hx + 3, 13, 8, 1);
    for (let k = 0; k < 10; k++) {
      f('#f0ece0', hx + 2 + k, 7 + Math.round(k * 0.9), 1, 1);
    }
    const gx = dx - 8,
      gy = 40;
    f('#f0ece0', gx, gy, 32, h - gy);
    f('#a8281f', gx + 2, gy + 2, 13, h - gy - 2);
    f('#a8281f', gx + 17, gy + 2, 13, h - gy - 2);
    for (const ox of [gx + 2, gx + 17])
      for (let k = 0; k < 13; k++) {
        const yy = Math.round((k * (h - gy - 3)) / 12);
        f('#f0ece0', ox + k, gy + 2 + yy, 1, 1);
        f('#f0ece0', ox + 12 - k, gy + 2 + yy, 1, 1);
      }
    f('#f0ece0', gx + 2, gy + 12, 28, 1);
    f('#ffd34a', gx + 14, gy + 12, 1, 2);
    f('#ffd34a', gx + 17, gy + 12, 1, 2);
    for (const wx of [6, w - 14]) {
      f('#f0ece0', wx, ry + 6, 8, 8);
      f('#2a3a5a', wx + 1, ry + 7, 6, 6);
      f('#f0ece0', wx + 3, ry + 7, 1, 6);
      f('#f0ece0', wx + 1, ry + 9, 6, 1);
    }
    return;
  }
  if (b.farmb === 'rabbitry') {
    const ry = 18;
    for (let y = 0; y <= ry; y++) {
      const ins = Math.round((ry - y) * 1.2) + 2;
      f(y % 4 === 2 ? '#5a7a3a' : '#7a9a4a', ins, y + 1, w - 2 * ins, 1);
    }
    f('#a8c870', w / 2 - 1, 1, 2, 2);
    f('#3a2418', 1, ry + 1, w - 2, h - ry - 1);
    for (let x = 2; x < w - 2; x++) f(x % 5 === 0 ? '#8a6a3a' : '#b08a52', x, ry + 2, 1, h - ry - 3);
    for (const hx of [3, 40]) {
      f('#3a2418', hx, ry + 5, 20, 13);
      f('#d8d8e0', hx + 1, ry + 6, 18, 11);
      for (let k = 0; k < 18; k += 3) f('#9a9aa8', hx + 1 + k, ry + 6, 1, 11);
      for (let k = 0; k < 11; k += 3) f('#9a9aa8', hx + 1, ry + 6 + k, 18, 1);
      f('#f0ece8', hx + 6, ry + 12, 5, 3);
      f('#f0ece8', hx + 7, ry + 9, 1, 3);
      f('#f0ece8', hx + 9, ry + 9, 1, 3);
      f('#e08a9a', hx + 7, ry + 10, 1, 1);
      f('#1b1012', hx + 8, ry + 13, 1, 1);
    }
    f('#3a2418', dx + 2, 30, 12, h - 30);
    f('#6a4220', dx + 3, 31, 10, h - 31);
    f('#ffd34a', dx + 11, 40, 1, 2);
    f('#f0e8d0', dx - 1, ry + 1, 18, 8);
    f('#3a2418', dx - 1, ry + 1, 18, 1);
    f('#f08a2a', dx + 4, ry + 4, 6, 2);
    f('#f08a2a', dx + 5, ry + 6, 3, 1);
    f('#4aa83a', dx + 10, ry + 3, 2, 2);
    f('#4aa83a', dx + 11, ry + 2, 1, 1);
    return;
  }
  if (b.farmb === 'aviary') {
    const ry = 16;
    for (let y = 0; y <= ry; y++) {
      const ins = Math.round((ry - y) * 1.4) + 2;
      f(y % 4 === 1 ? '#3a3a48' : '#5a5a6a', ins, y, w - 2 * ins, 1);
    }
    f('#8a8a9a', w / 2 - 1, 0, 2, 3);
    f('#2a2a34', 1, ry, w - 2, h - ry);
    f('#4a4a58', 2, ry + 1, w - 4, h - ry - 2);
    for (let x = 3; x < w - 2; x += 4) f('#9a9aa8', x, ry + 1, 1, h - ry - 2);
    f('#9a9aa8', 2, ry + 1, w - 4, 1);
    f('#9a9aa8', 2, ry + 12, w - 4, 1);
    for (const hx of [8, 52]) {
      f('#8ab8e8', hx, ry + 5, 6, 4);
      f('#3a5a8a', hx - 2, ry + 4, 2, 3);
      f('#3a5a8a', hx + 6, ry + 4, 2, 3);
      f('#eabf98', hx + 2, ry + 3, 2, 2);
      f('#ffd34a', hx + 1, ry + 9, 1, 2);
      f('#ffd34a', hx + 4, ry + 9, 1, 2);
    }
    f('#2a1810', dx + 2, 32, 12, h - 32);
    f('#6a6a7a', dx + 3, 33, 10, h - 33);
    for (let x = dx + 4; x < dx + 13; x += 3) f('#2a2a34', x, 33, 1, h - 33);
    f('#ffd34a', dx + 11, 42, 1, 2);
    f('#f0e8d0', dx - 1, ry + 1, 18, 7);
    f('#3a2418', dx - 1, ry + 1, 18, 1);
    f('#8ab8e8', dx + 3, ry + 3, 10, 3);
    f('#3a5a8a', dx + 1, ry + 2, 3, 2);
    f('#3a5a8a', dx + 12, ry + 2, 3, 2);
    return;
  }
  if (b.farmb === 'glass') {
    const ry = 16;
    f('#4a8a3a', 2, ry, w - 4, h - ry - 8);
    for (let k = 0; k < 14; k++)
      f(k % 2 ? '#6ab84a' : '#3a7a2a', 4 + ((k * 13) % (w - 12)), ry + 6 + ((k * 7) % 14), 5, 4);
    for (let k = 0; k < 6; k++) f('#e85a7a', 6 + k * 12, ry + 8 + (k % 3) * 4, 2, 2);
    for (let y = 0; y <= ry; y++) {
      const ins = Math.round((ry - y) * 1.6) + 2;
      f(y === 0 || y === ry ? '#f0f8ff' : '#bfe0f8', ins, y, w - 2 * ins, 1);
      f('#f0f8ff', ins, y, 1, 1);
      f('#f0f8ff', w - ins - 1, y, 1, 1);
    }
    for (let x = 6; x < w - 4; x += 8) {
      const top = Math.max(0, ry - Math.round(Math.min(x, w - x) / 1.6));
      f('#f0f8ff', x, top, 1, ry - top);
    }
    c.save();
    c.globalAlpha = 0.4;
    f('#bfe0f8', 2, ry, w - 4, h - ry - 8);
    c.restore();
    f('#f0f8ff', 1, ry, w - 2, 2);
    for (let x = 1; x < w; x += 10) f('#f0f8ff', x, ry, 1, h - ry - 8);
    f('#f0f8ff', 1, ry + 11, w - 2, 1);
    f('#ffffff', 5, ry + 3, 2, 1);
    f('#ffffff', 25, ry + 3, 2, 1);
    f('#ffffff', 55, ry + 3, 2, 1);
    f('#6a6a7a', 0, h - 8, w, 8);
    for (let x = 0; x < w; x += 6) {
      const xx = x + (Math.floor(x / 6) % 2) * 3;
      f('#8a8a9a', xx, h - 7, Math.min(5, w - 1 - xx), 3);
    }
    f('#5a5a6a', 0, h - 8, w, 1);
    f('#f0f8ff', dx + 2, ry + 4, 12, h - ry - 4);
    f('#a8d0f0', dx + 3, ry + 5, 10, h - ry - 5);
    f('#4a8a3a', dx + 4, ry + 14, 8, h - ry - 14);
    c.save();
    c.globalAlpha = 0.45;
    f('#bfe0f8', dx + 3, ry + 5, 10, h - ry - 5);
    c.restore();
    f('#f0f8ff', dx + 8, ry + 5, 1, h - ry - 5);
    f('#ffd34a', dx + 11, ry + 20, 1, 2);
    return;
  }
}
hook(
  'drawOverlays',
  'v3.8: v3.125: the coop, barn and greenhouse each get…',
  dov3 =>
    function (c) {
      if (!IM || !(IM.buildings || []).some(b => b.farmb)) return dov3(c);
      const all = IM.buildings;
      IM.buildings = all.filter(b => !b.farmb);
      try {
        dov3(c);
      } finally {
        IM.buildings = all;
      }
      for (const b of all) if (b.farmb) drawFarmBuilding(c, b);
    }
);
