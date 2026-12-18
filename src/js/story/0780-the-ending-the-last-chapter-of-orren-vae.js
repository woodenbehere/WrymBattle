/* ---------- v3.97: the ending: the last chapter of Orren Vael's chronicle ---------- */
function iSpr(spr, x, y, o) {
  o = o || {};
  ioc.clearRect(0, 0, 16, 16);
  drawSprite(ioc, spr, 8, 15, { flip: o.flip });
  if (o.sil != null) {
    ioc.save();
    ioc.globalCompositeOperation = 'source-atop';
    ioc.globalAlpha = o.sil;
    ioc.fillStyle = o.silc || '#120c08';
    ioc.fillRect(0, 0, 16, 16);
    ioc.restore();
  }
  const s = o.s || 1;
  ic.save();
  ic.globalAlpha = o.a == null ? 1 : o.a;
  ic.imageSmoothingEnabled = false;
  ic.drawImage(iOff, Math.round(x - 8 * s), Math.round(y - 15 * s), 16 * s, 16 * s);
  ic.restore();
}
const eHeroSpr = k => (promoted(k) && SPR[k + 'P'] ? SPR[k + 'P'] : SPR[k]);
const eEase = q => {
  q = Math.max(0, Math.min(1, q));
  return q * q * (3 - 2 * q);
};
// #region a horse with a rider: Kael gets a gold plume and the Dawn banner
/* a horse with a rider: Kael gets a gold plume and the Dawn banner */
function eRider(x, y, t, o) {
  o = o || {};
  const step = Math.floor(t * 8) % 2,
    f = o.flip ? -1 : 1;
  ic.fillStyle = o.horse || '#6a4a2a';
  ic.fillRect(x - 9, y - 9, 18, 6);
  ic.fillRect(x + f * 8 - (f < 0 ? 4 : 0), y - 13, 4, 5);
  ic.fillRect(x - 8, y - 3, 2, 4 + step);
  ic.fillRect(x + 6, y - 3, 2, 5 - step);
  ic.fillRect(x - 4, y - 3, 2, 5 - step);
  ic.fillRect(x + 2, y - 3, 2, 4 + step);
  ic.fillStyle = '#3a2a1a';
  ic.fillRect(x - 10 * f - (f < 0 ? -9 : 1), y - 9, 2, 4);
  iSpr(NPCSPR.guard, x, y - 5, { flip: o.flip });
  if (o.kael) {
    ic.fillStyle = '#ffd34a';
    ic.fillRect(x - 1, y - 21, 3, 2);
    ic.fillRect(x, y - 23, 2, 2);
    ic.fillStyle = '#e8402a';
    ic.fillRect(x - 6 * f - (f < 0 ? 1 : 0), y - 14, 2, 6);
  }
  if (o.banner) {
    const bx = x + 5 * f,
      fl = Math.sin(t * 7) * 1.5;
    ic.fillStyle = '#5a3a1e';
    ic.fillRect(bx, y - 34, 1, 22);
    ic.fillStyle = '#f0e0b0';
    ic.beginPath();
    ic.moveTo(bx, y - 34);
    ic.lineTo(bx + 12 * f, y - 31 + fl);
    ic.lineTo(bx, y - 26);
    ic.fill();
    ic.fillStyle = '#ffb43a';
    ic.fillRect(bx + (f > 0 ? 2 : -4), y - 31, 3, 2);
  }
}
// #endregion
// #region Valemont's square: roofs, bunting and cobbles
/* Valemont's square: roofs, bunting and cobbles */
function eTown(t, dim) {
  iSky(dim ? '#3a4a7a' : '#6aa0e8', dim ? '#e8a070' : '#d8ecf8');
  iClouds(t, 4, 30, 'rgba(255,255,255,.7)', 6);
  const roofs = [
    ['#a84a3a', 0],
    ['#3a6a8a', 46],
    ['#8a6a3a', 92],
    ['#a84a3a', 150],
    ['#5a7a3a', 200],
  ];
  for (const [c, x] of roofs) {
    ic.fillStyle = '#e8d8b8';
    ic.fillRect(x + 4, 62, 42, 40);
    ic.fillStyle = c;
    ic.beginPath();
    ic.moveTo(x, 64);
    ic.lineTo(x + 25, 40);
    ic.lineTo(x + 50, 64);
    ic.fill();
    ic.fillStyle = '#5a3a24';
    ic.fillRect(x + 20, 84, 10, 18);
    ic.fillStyle = '#86b8e8';
    ic.fillRect(x + 9, 72, 7, 6);
    ic.fillRect(x + 34, 72, 7, 6);
  }
  ic.strokeStyle = '#5a3a24';
  ic.beginPath();
  ic.moveTo(0, 50);
  ic.quadraticCurveTo(128, 72, 256, 50);
  ic.stroke();
  const flags = ['#e8402a', '#ffd34a', '#3a8ad8', '#5ab04a'];
  for (let k = 0; k < 16; k++) {
    const x = 8 + k * 16,
      y = 50 + Math.sin((k / 15) * Math.PI) * 11 + 0.5;
    ic.fillStyle = flags[k % 4];
    ic.beginPath();
    ic.moveTo(x, y);
    ic.lineTo(x + 6, y);
    ic.lineTo(x + 3, y + 6 + Math.sin(t * 4 + k) * 0.8);
    ic.fill();
  }
  ic.fillStyle = '#a89878';
  ic.fillRect(0, 102, IW, 42);
  ic.fillStyle = '#968668';
  for (let k = 0; k < 40; k++) ic.fillRect(Math.round(iR(k) * IW), 104 + Math.round(iR(k + 9) * 38), 5, 2);
}
function eCrowd(t, cheer, still) {
  const C = ['man', 'woman', 'woman2', 'kid', 'farmer', 'maid', 'kid2', 'adventurer', 'elder', 'ranger'];
  C.forEach((k, i) => {
    const x = 10 + i * 25,
      j = still ? 0 : cheer ? Math.abs(Math.sin(t * 9 + i * 1.7)) * 3 : 0;
    iSpr(NPCSPR[k], x, 141 - j, { s: 1.4, flip: i % 2 === 1 });
  });
}
const ESCN = {
  estorm(t) {
    const r = eEase(t / 3.2);
    iSky(r < 0.5 ? '#1a1e2a' : '#4a78c8', r < 0.5 ? '#3a4458' : '#ffd08a');
    const sy = 104 - r * 30;
    ic.fillStyle = `rgba(255,220,140,${r})`;
    ic.beginPath();
    ic.arc(128, sy, 26, 0, 7);
    ic.fill();
    ic.fillStyle = '#4a5a3a';
    ic.beginPath();
    ic.moveTo(70, 112);
    ic.quadraticCurveTo(128, 88, 186, 112);
    ic.fill();
    ic.fillStyle = '#e8eef8';
    ic.fillRect(122, 46, 12, 56);
    ic.fillStyle = '#b8c4d8';
    ic.fillRect(130, 46, 4, 56);
    ic.fillStyle = '#ffd34a';
    ic.beginPath();
    ic.moveTo(120, 46);
    ic.lineTo(128, 32);
    ic.lineTo(136, 46);
    ic.fill();
    const fy = -30 + t * t * 16;
    if (fy < IH) iDragon(t, 150, fy, 0.8, { sil: '#0e1018', a: Math.max(0, 1 - t / 3.5) });
    for (let k = 0; k < 9; k++) {
      const x = 128 + (k - 4) * 34 + (k < 4 ? -1 : 1) * t * 40,
        y = 26 + iR(k) * 20;
      ic.fillStyle = `rgba(40,44,60,${Math.max(0, 0.9 - r)})`;
      ell(ic, x, y, 30, 10);
    }
    ic.fillStyle = '#2a5a9a';
    ic.fillRect(0, 110, IW, 34);
    ic.fillStyle = 'rgba(255,230,170,.35)';
    for (let k = 0; k < 12; k++) ic.fillRect(Math.round((k * 29 + t * 12) % IW), 114 + (k % 4) * 7, 10, 1);
  },
  ewall(t) {
    iSky('#5a90e0', '#e0f0ff');
    iClouds(t, 5, 24, 'rgba(255,255,255,.8)', 6);
    ic.fillStyle = '#4a5a3a';
    ic.beginPath();
    ic.moveTo(80, 104);
    ic.quadraticCurveTo(128, 78, 176, 104);
    ic.fill();
    ic.fillStyle = '#e8eef8';
    ic.fillRect(123, 52, 10, 46);
    ic.fillStyle = '#ffd34a';
    ic.beginPath();
    ic.moveTo(121, 52);
    ic.lineTo(128, 40);
    ic.lineTo(135, 52);
    ic.fill();
    ic.fillStyle = '#2a6ab8';
    ic.fillRect(0, 102, IW, 42);
    const hgt = Math.max(0, 40 * (1 - eEase(t / 2.4)));
    for (let x = 20; x < 236; x += 2) {
      const d = (x - 128) / 108,
        e = Math.sqrt(Math.max(0, 1 - d * d)),
        by = 106 + 12 * e,
        hh = hgt * (0.7 + 0.3 * e);
      if (hh > 1) {
        ic.fillStyle = 'rgba(90,170,240,.6)';
        ic.fillRect(x, Math.round(by - hh), 2, Math.round(hh));
        ic.fillStyle = '#e8f8ff';
        ic.fillRect(x, Math.round(by - hh), 2, 1);
      }
    }
    if (hgt < 20)
      for (let k = 0; k < 20; k++) {
        const q = (t * 1.2 + k * 0.05) % 1;
        ic.fillStyle = `rgba(255,255,255,${1 - q})`;
        ic.fillRect(Math.round(20 + k * 11), Math.round(116 - q * 16), 2, 2);
      }
    drawShip(ic, 250 - t * 22, 118 + Math.sin(t * 2) * 1.5, 1, true, false);
  },
  eparade(t) {
    eTown(t);
    eCrowd(t, true);
    for (let k = 0; k < 4; k++) {
      const x = -30 + t * 30 - k * 28;
      if (x > -20 && x < 290) eRider(x, 108, t + k, { kael: k === 0, banner: k === 0 });
    }
    ORDER.forEach((k, i) => iSpr(eHeroSpr(k), 214 + i * 8, 112 - (i % 2) * 4, { flip: true }));
  },
  eclaim(t) {
    eTown(t);
    for (let k = 0; k < 30; k++) {
      const q = (t * 0.5 + iR(k)) % 1;
      ic.fillStyle = ['#e8402a', '#ffd34a', '#3a8ad8', '#5ab04a'][k % 4];
      ic.fillRect(Math.round(iR(k + 3) * IW), Math.round(q * 110), 2, 2);
    }
    eCrowd(t, true);
    const lift = eEase(t / 1.2);
    iSpr(NPCSPR.guard, 128, 104, { s: 3 });
    ic.fillStyle = '#ffd34a';
    ic.fillRect(125, 52, 9, 6);
    ic.fillRect(127, 48, 5, 4);
    ic.fillStyle = '#d8d8e0';
    ic.fillRect(146, 78 - lift * 30, 3, 26);
    ic.fillStyle = '#ffd34a';
    ic.fillRect(143, 102 - lift * 30, 9, 3);
    if (lift > 0.9) {
      ic.fillStyle = `rgba(255,250,200,${0.5 + 0.5 * Math.sin(t * 10)})`;
      ic.fillRect(147, 46, 1, 3);
      ic.fillRect(145, 48, 5, 1);
    }
  },
  ehorn(t) {
    eTown(t);
    eCrowd(t, false, true);
    eRider(60, 108, t, { kael: true, banner: true });
    const wx = Math.max(150, 240 - t * 45);
    iSpr(eHeroSpr('fighter'), wx, 112, { flip: true, s: 1.4 });
    const dropT = Math.max(0, t - 2),
      hy = Math.min(110, 70 + dropT * dropT * 120);
    if (t > 1.8) {
      ic.fillStyle = '#e8d090';
      ic.beginPath();
      ic.moveTo(108, hy);
      ic.quadraticCurveTo(96, hy - 26, 120, hy - 36);
      ic.quadraticCurveTo(108, hy - 22, 120, hy);
      ic.fill();
      ic.fillStyle = '#c8a860';
      ic.fillRect(108, hy - 2, 12, 3);
      for (let k = 0; k < 5; k++) {
        if (Math.sin(t * 20 + k * 2) > 0.3) {
          ic.strokeStyle = '#bfefff';
          ic.beginPath();
          const sx = 104 + k * 4,
            sy = hy - 30 + k * 5;
          ic.moveTo(sx, sy);
          ic.lineTo(sx + 3, sy + 3);
          ic.lineTo(sx, sy + 5);
          ic.lineTo(sx + 4, sy + 9);
          ic.stroke();
        }
      }
    }
    if (t > 2.4) {
      ic.fillStyle = '#ffffff';
      ic.fillRect(30, 72, 10, 10);
      ic.fillStyle = '#120c08';
      ic.font = 'bold 9px monospace';
      ic.fillText('!', 33, 81);
    }
  },
  eking(t) {
    ic.fillStyle = '#2a1e2a';
    ic.fillRect(0, 0, IW, IH);
    for (const x of [20, 70, 186, 236]) {
      ic.fillStyle = '#4a3a4a';
      ic.fillRect(x - 6, 10, 12, 100);
      ic.fillStyle = '#5a4a5a';
      ic.fillRect(x - 6, 10, 3, 100);
    }
    ic.fillStyle = '#8a1a2a';
    ic.fillRect(110, 60, 36, 84);
    ic.fillStyle = '#ffd34a';
    ic.fillRect(110, 60, 36, 2);
    ic.fillStyle = '#6a4a2a';
    ic.fillRect(96, 44, 64, 18);
    ic.fillStyle = '#8a6a3a';
    ic.fillRect(96, 44, 64, 3);
    iSpr(NPCSPR.king, 128, 62, { s: 2 });
    iSpr(NPCSPR.guard, 70, 124, { s: 2 });
    ic.fillStyle = '#ffd34a';
    ic.fillRect(68, 92, 4, 3);
    ORDER.forEach((k, i) => iSpr(eHeroSpr(k), 172 + i * 14, 126 - (i % 2) * 6, { s: 1.5, flip: true }));
    if (t > 1.2) {
      for (let k = 0; k < 3; k++) {
        const q = (t * 1.4 + k * 0.33) % 1;
        ic.fillStyle = `rgba(140,200,255,${1 - q})`;
        ic.fillRect(84 + k * 3, 96 + q * 14, 2, 3);
      }
    }
    if (t > 2.2) {
      const a = Math.min(1, (t - 2.2) / 0.4);
      ic.globalAlpha = a;
      ic.fillStyle = '#f2e6cc';
      ell(ic, 74, 76, 10, 8);
      ic.fillStyle = '#2a1e2a';
      ic.font = 'bold 11px monospace';
      ic.fillText('?', 71, 80);
      ic.globalAlpha = 1;
    }
  },
  eflee(t) {
    eTown(t);
    const x = 70 - t * t * 8;
    if (x > -30) {
      eRider(x, 108, t * 1.6, { kael: true, flip: true });
      for (let k = 0; k < 6; k++) {
        const q = (t * 2 + k * 0.2) % 1;
        ic.fillStyle = `rgba(160,140,110,${1 - q})`;
        ell(ic, x + 14 + q * 20, 110 - q * 6, 3 + q * 3, 2);
      }
    }
    for (let k = 0; k < 3; k++) {
      const kx = 118 - t * t * 7 - k * 24;
      if (kx > -30) eRider(kx, 112, t * 1.5 + k, { flip: true });
    }
    for (let k = 0; k < 8; k++) {
      const st = k * 0.35,
        q = ((t - st) % 1.6) / 1.6;
      if (t < st) continue;
      const sx = 40 + k * 25,
        ex = Math.max(-10, x + (k % 3) * 6),
        px = sx + (ex - sx) * q,
        py = 136 - Math.sin(q * Math.PI) * 60;
      ic.fillStyle = k % 3 === 0 ? '#5ab04a' : '#e8402a';
      ic.fillRect(Math.round(px), Math.round(py), 3, 3);
    }
    ic.save();
    ic.translate(150, 118);
    ic.rotate(-1.2);
    ic.fillStyle = '#5a3a1e';
    ic.fillRect(0, -1, 26, 1);
    ic.fillStyle = '#d8c890';
    ic.fillRect(18, 0, 8, 6);
    ic.restore();
    ic.fillStyle = '#5a4a30';
    ell(ic, 160, 124, 16, 3);
    eCrowd(t, true);
  },
  ekneel(t) {
    ic.fillStyle = '#1e1622';
    ic.fillRect(0, 0, IW, IH);
    for (let k = 0; k < 5; k++) {
      ic.fillStyle = `rgba(255,220,150,${0.06 + 0.03 * Math.sin(t * 2 + k)})`;
      ic.beginPath();
      ic.moveTo(40 + k * 44, 0);
      ic.lineTo(60 + k * 44, 0);
      ic.lineTo(80 + k * 40, IH);
      ic.lineTo(40 + k * 40, IH);
      ic.fill();
    }
    ic.fillStyle = '#8a1a2a';
    ic.fillRect(0, 110, IW, 34);
    ic.fillStyle = '#ffd34a';
    ic.fillRect(0, 110, IW, 1);
    iSpr(NPCSPR.king, 56, 112, { s: 2.2 });
    const sw = eEase(Math.min(1, t / 1.6)),
      tap = t > 1.6 ? Math.abs(Math.sin((t - 1.6) * 2.2)) : 0;
    ic.save();
    ic.translate(70, 72);
    ic.rotate(-0.9 + sw * 1.3 + tap * 0.12);
    ic.fillStyle = '#d8d8e0';
    ic.fillRect(0, -1, 34, 2);
    ic.fillStyle = '#ffd34a';
    ic.fillRect(-3, -3, 3, 6);
    ic.restore();
    ORDER.forEach((k, i) => {
      const x = 104 + i * 30;
      ic.fillStyle = 'rgba(0,0,0,.3)';
      ell(ic, x, 125, 10, 2);
      iSpr(eHeroSpr(k), x, 128, { s: 2, flip: true });
    });
  },
  ehero(t, k) {
    const BG = {
      fighter: ['#2a3a6a', '#6a8ad8'],
      thief: ['#2a3a2a', '#6aa04a'],
      white: ['#4a4a5a', '#e8e0d0'],
      black: ['#1a1a24', '#4a5a6a'],
      summoner: ['#1a3a3a', '#5ab8a8'],
    }[k];
    iSky(BG[0], BG[1]);
    ic.fillStyle = 'rgba(0,0,0,.25)';
    ell(ic, 128, 124, 30, 5);
    for (let n = 0; n < 14; n++) {
      const q = (t * 0.4 + iR(n + k.length)) % 1,
        x = 128 + Math.cos(n * 2.4 + t * 0.5) * (40 + q * 60),
        y = 78 + Math.sin(n * 2.4 + t * 0.5) * (26 + q * 30);
      ic.globalAlpha = 1 - q;
      ic.fillStyle = { fighter: '#ffd34a', thief: '#ffe08a', white: '#ffffff', black: '#4ae86a', summoner: '#bff0ff' }[
        k
      ];
      ic.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    ic.globalAlpha = 1;
    iSpr(eHeroSpr(k), 128, 122 + Math.sin(t * 2) * 1.5, { s: 4 });
  },
  ehob(t) {
    iSky('#2a2050', '#e88a4a', '#ffc070');
    ic.fillStyle = '#ffd08a';
    ic.beginPath();
    ic.arc(200, 102, 14, Math.PI, 0);
    ic.fill();
    ic.fillStyle = '#e8d8b8';
    ic.fillRect(18, 62, 60, 44);
    ic.fillStyle = '#8a3a2a';
    ic.beginPath();
    ic.moveTo(12, 64);
    ic.lineTo(48, 38);
    ic.lineTo(84, 64);
    ic.fill();
    ic.fillStyle = '#ffd34a';
    ic.fillRect(30, 76, 8, 8);
    ic.fillRect(58, 76, 8, 8);
    ic.fillStyle = '#5a3a24';
    ic.fillRect(44, 84, 10, 22);
    ic.fillStyle = '#3a5a2a';
    ic.fillRect(0, 104, IW, 40);
    ic.fillStyle = '#6a4a2a';
    ic.fillRect(96, 110, 124, 6);
    ic.fillRect(100, 116, 3, 12);
    ic.fillRect(214, 116, 3, 12);
    ic.fillStyle = '#f0ecd8';
    ic.fillRect(96, 110, 124, 2);
    ic.fillStyle = '#ffd34a';
    ic.fillRect(156, 96, 4, 6);
    ic.fillStyle = `rgba(255,200,90,${0.25 + 0.1 * Math.sin(t * 6)})`;
    ell(ic, 158, 104, 40, 16);
    const who = [...ORDER.slice(0, 3), 'hob', ...ORDER.slice(3)];
    who.forEach((k, i) => {
      const x = 104 + i * 19,
        y = 110 + (t > 1 && Math.sin(t * 3) > 0.85 ? -3 : 0);
      if (k === 'hob') iSpr(NPCSPR.bobby, x, y);
      else iSpr(eHeroSpr(k), x, y, { flip: x > 158 });
    });
    for (let k = 0; k < 10; k++) {
      const x = (k * 37 + Math.sin(t * 0.7 + k) * 20) % IW,
        y = 70 + Math.sin(t * 1.3 + k * 2) * 14 + iR(k) * 20;
      ic.fillStyle = `rgba(255,250,150,${0.4 + 0.6 * Math.abs(Math.sin(t * 2 + k))})`;
      ic.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  },
  eclose(t) {
    const q = eEase((t - 1.2) / 1.2);
    if (q < 1) {
      iBook(9, true);
      if (q > 0) {
        const w = Math.round(83 * q);
        ic.fillStyle = '#4a2a14';
        ic.fillRect(211 - w, 28, w, 94);
        ic.fillStyle = '#6a3a1e';
        ic.fillRect(213 - w, 30, Math.max(0, w - 4), 90);
      }
      return;
    }
    ic.fillStyle = '#1a120a';
    ic.fillRect(0, 0, IW, IH);
    const g = ic.createRadialGradient(70, 60, 4, 70, 60, 120);
    g.addColorStop(0, 'rgba(255,190,90,.28)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ic.fillStyle = g;
    ic.fillRect(0, 0, IW, IH);
    ic.fillStyle = '#e8d8b0';
    ic.fillRect(90, 33, 86, 89);
    ic.fillStyle = '#4a2a14';
    ic.fillRect(84, 28, 88, 96);
    ic.fillStyle = '#6a3a1e';
    ic.fillRect(88, 30, 82, 92);
    ic.fillStyle = '#3a2010';
    ic.fillRect(84, 28, 6, 96);
    ic.fillStyle = '#ffd34a';
    ic.fillRect(104, 54, 52, 1);
    ic.fillRect(104, 96, 52, 1);
    ic.textAlign = 'center';
    ic.font = 'bold 10px serif';
    ic.fillText('THE FIVE', 130, 72);
    ic.font = '7px serif';
    ic.fillText('a true chronicle', 130, 86);
    ic.textAlign = 'left';
    ic.fillStyle = '#e8e0c8';
    ic.fillRect(24, 86, 8, 26);
    ic.fillStyle = '#ffb43a';
    const fl = Math.sin(t * 13) * 1.2;
    ic.beginPath();
    ic.ellipse(28, 80 + fl * 0.3, 2.4, 5 + fl, 0, 0, 7);
    ic.fill();
  },
  eend(t) {
    ic.fillStyle = '#000';
    ic.fillRect(0, 0, IW, IH);
    const a = Math.min(1, t / 1.2);
    ic.globalAlpha = a;
    ic.textAlign = 'center';
    ic.fillStyle = '#ffd34a';
    ic.font = 'bold 20px serif';
    ic.fillText('The End', 128, 42);
    ic.fillStyle = '#e8dcc0';
    ic.font = '9px monospace';
    const L = endStats();
    L.forEach((l, i) => {
      const b = Math.min(1, Math.max(0, (t - 1 - i * 0.25) / 0.5));
      ic.globalAlpha = b;
      ic.fillText(l, 128, 66 + i * 12);
    });
    ic.globalAlpha = Math.min(1, Math.max(0, (t - 3) / 0.8));
    ic.fillStyle = '#c8a46a';
    ic.font = 'italic 8px serif';
    ic.fillText('Drakes of Dusk and Dawn · Parden Web Apps', 128, 134);
    ic.globalAlpha = 1;
    ic.textAlign = 'left';
    ORDER.forEach((k, i) => iSpr(eHeroSpr(k), 40 + i * 44, 26 + Math.sin(t * 3 + i) * 1.2, { a: Math.min(1, t / 2) }));
  },
};
for (const k of ORDER) ESCN['ehero_' + k] = t => ESCN.ehero(t, k);
Object.assign(ISCN, ESCN);
function endStats() {
  const day = S.flags.day || 1,
    D = Object.keys(S.flags.diners || {}).length,
    slain = Object.values(S.kills || {}).reduce((a, b) => a + (+b || 0), 0),
    lv = Math.max(...S.heroes.map(h => h.lv || 1));
  const L = [`Days on the road: ${day}`, `Party level: ${lv}`, `Gold: ${fmtG(S.gil)}`];
  if (D) L.push(`Hero’s Diners: ${D}`);
  if (slain) L.push(`Monsters defeated: ${slain.toLocaleString()}`);
  return L.slice(0, 5);
}
function endingScript() {
  const D = Object.keys(S.flags.diners || {}).length;
  return [
    {
      s: 'estorm',
      color: 1,
      t: 'Zephyrion fell from the storm, and for the first time in a thousand years the sky above the Isle of Aether turned clear and blue.',
    },
    {
      s: 'ewall',
      color: 1,
      t: 'The great wall of water sank back into the sea. Ships could reach the island again. So could the news.',
    },
    {
      s: 'eparade',
      color: 1,
      t: 'Three days later, Sir Kael and the Knights of the Dawn rode into Valemont to claim the victory, as they always had.',
    },
    { s: 'eclaim', color: 1, t: '“Rejoice!” cried Sir Kael. “The Knights of the Dawn have slain the last dragon!”' },
    {
      s: 'ehorn',
      color: 1,
      t: 'Then a sellsword stepped out of the crowd and dropped a horn at his horse’s feet. It was still crackling with lightning.',
    },
    {
      s: 'eking',
      color: 1,
      t: 'King Aldous leaned forward. “A fine trophy, Sir Kael. Tell us: how many eyes did the Sky Dragon have?” Sir Kael said two. Zephyrion had three.',
    },
    {
      s: 'eflee',
      color: 1,
      t: 'The crowd did the rest. Sir Kael left Valemont faster than he had ever ridden toward a dragon, and his banner stayed behind in the mud.',
    },
    {
      s: 'ekneel',
      color: 1,
      t: 'That night the king struck the Dawn Ballad from the royal songbook, and asked the real five to kneel.',
    },
    {
      s: 'ehero_fighter',
      color: 1,
      t: 'Garrick founded a company of his own, and never turned anyone away for being poor.',
    },
    {
      s: 'ehero_thief',
      color: 1,
      t: 'Vesh was pardoned in the morning and caught in the royal treasury by noon. He was pardoned again. He still has Sir Kael’s medal.',
    },
    {
      s: 'ehero_white',
      color: 1,
      t: 'Ilse went home and rebuilt her village stone by stone, then trained a hundred healers to keep it standing.',
    },
    {
      s: 'ehero_black',
      color: 1,
      t: promoted('black')
        ? 'The academies that turned Morrow away begged him to teach. He agreed, on one condition: nobody asks about the hat.'
        : 'The academies that turned Morrow away begged him to teach. He agreed, and never once lowered his hood.',
    },
    {
      s: 'ehero_summoner',
      color: 1,
      t: 'Senna still hears voices in the wind. These days, she says, they are mostly laughing.',
    },
    {
      s: 'ehob',
      color: 1,
      t:
        'Every year, on the day the storm broke, all five came home to Bobby’s farm for supper.' +
        (D
          ? ` By then there was a Hero’s Diner in ${D === 1 ? 'one town' : D + ' towns'}, and the food was better than anything in the songs.`
          : ''),
    },
    {
      s: 'eclose',
      t: 'I am Orren Vael, archivist of Castle Arcanum. I followed them from the foot of Ember Peak to the top of the tower. This time, the songs will get it right.',
    },
    { s: 'eend', color: 1, hold: 1, t: 'Thank you for playing.' },
  ];
}
function playEnding(done) {
  IN.list = endingScript();
  introOv.querySelector('.ihead').textContent = 'From the chronicle of Orren Vael · The last chapter';
  IN.done = done;
  $('introTx').innerHTML = '';
  openSheet(introOv, $('introSkip'));
  introGo(0);
  cancelAnimationFrame(IN.raf);
  IN.raf = requestAnimationFrame(iFrame);
}
// #endregion
// #region Zephyrion's fall plays the ending, then returns you to the world to keep…
/* Zephyrion's fall plays the ending, then returns you to the world to keep exploring */
hook(
  'showOver',
  'v3.97: Zephyrion’s fall plays the ending, then returns…',
  so4 =>
    function (win) {
      so4(win);
      const d = S.foes && S.foes[0];
      if (!(win && d && d.kind === 'wyrm' && d.variant === 'sky')) return;
      $('overP').textContent = $('overP').textContent.replace(' Thank you for playing Ember Dragon!', '');
      const cont = S.onContinue;
      S.onContinue = () => {
        S.flags.ending = true;
        saveGame();
        playEnding(() => {
          if (cont) cont();
          setTimeout(() => say('The storm is over, but the world is still yours to explore.'), 600);
        });
      };
    }
);
// #endregion
// #region Options › About: watch the ending again, once you've earned it
/* Options › About: watch the ending again, once you've earned it */
hook(
  'drawOptions',
  'v3.97: Options › About: watch the ending again, once…',
  dOpt3 =>
    function () {
      dOpt3();
      if (oTab !== 'about' || aboutLog || !S.flags || !S.flags.skyWyrm) return;
      const ab = $('optCard').querySelector('.about');
      if (!ab) return;
      const row = document.createElement('div');
      row.innerHTML = optRow(
        'The ending',
        'Watch the last chapter of the chronicle again.',
        '<button type="button" class="btn sm" data-o="ending">Watch</button>'
      );
      const op = ab.querySelector('[data-o="intro"]'),
        after = op ? op.closest('.orow') : ab.querySelector('.orow');
      if (after) after.after(row.firstElementChild);
      else ab.appendChild(row.firstElementChild);
    }
);
optOv.addEventListener(
  'click',
  e => {
    if (!e.target.closest('[data-o="ending"]')) return;
    e.stopPropagation();
    playEnding(() => {});
  },
  true
);
// #endregion
