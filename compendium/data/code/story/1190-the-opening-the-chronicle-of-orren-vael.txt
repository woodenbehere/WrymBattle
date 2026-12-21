/* ---------- v3.51: the opening: the chronicle of Orren Vael ---------- */
const INTRO = [
  {
    s: 'knights',
    t: 'Every child in Valemont knows the Dawn Ballad: how Sir Kael and the Knights of the Dawn rode out, slew the five dragons, and ended the Long Dusk.',
  },
  { s: 'knightsfade', t: 'It is a fine song. Almost none of it is true.' },
  { s: 'fleet', t: 'Before the kingdoms had names, the Sky Folk sailed the clouds in ships of oak and starlight.' },
  { s: 'burn', t: 'Then the Ember Dragon woke, and their fleet fell burning from the sky. One ship escaped.' },
  { s: 'map', t: 'The others woke after it: ice on the high peaks, earth beneath the mines, water in the deep.' },
  { s: 'sink', t: 'And above them all, a fifth dragon dragged a whole island into the sea, and waited.' },
  { s: 'dusk', t: 'Five dragons. A hundred years of fear. Men called it the Long Dusk.' },
  {
    s: 'five',
    t: 'The ones who ended it were not knights. A sellsword without a company. A thief with a price on his head. A healer from a burned village. A sorcerer the academies turned away. A summoner who heard voices in the wind.',
  },
  { s: 'seal', t: 'The crown gave their glory to better-looking men, and the songs forgot them.' },
  {
    s: 'book2',
    t: 'I have spent my life gathering what the songs left out. These are their deeds, set down as they truly happened.',
  },
  { s: 'peak', t: 'It begins at dusk, at the foot of Ember Peak.' },
];
const introOv = document.createElement('div');
introOv.id = 'introOv';
introOv.className = 'sheet';
introOv.hidden = true;
introOv.setAttribute('role', 'dialog');
introOv.setAttribute('aria-label', 'Opening');
introOv.innerHTML =
  '<div class="iin"><div class="ihead">From the chronicle of Orren Vael, archivist of Castle Arcanum</div><canvas id="introCv" width="256" height="144" aria-hidden="true"></canvas><div class="itext" id="introTx" aria-live="polite"></div><div class="ihint" id="introHint">Tap to continue</div></div><button type="button" class="iskip" id="introSkip">Skip &#9656;&#9656;</button>';
document.body.appendChild(introOv);
const icv = $('introCv'),
  ic = icv.getContext('2d');
ic.imageSmoothingEnabled = false;
const IW = 256,
  IH = 144;
const IN = { i: 0, t0: 0, chars: 0, done: null, raf: 0, next: 0 };
const iR = k => {
  const v = Math.sin(k * 91.7 + 7.3) * 43758.5453;
  return v - Math.floor(v);
};
function iSky(a, b, c2) {
  const g = ic.createLinearGradient(0, 0, 0, IH);
  g.addColorStop(0, a);
  g.addColorStop(c2 ? 0.6 : 1, b);
  if (c2) g.addColorStop(1, c2);
  ic.fillStyle = g;
  ic.fillRect(0, 0, IW, IH);
}
function iClouds(t, sp, y0, col, n = 7) {
  ic.fillStyle = col;
  for (let k = 0; k < n; k++) {
    const x = ((k * 61 + 300 - t * sp) % (IW + 90)) - 45,
      y = y0 + iR(k) * 18;
    ell(ic, x, y, 22 + iR(k + 3) * 16, 6 + iR(k + 5) * 4);
    ell(ic, x + 14, y - 4, 14, 6);
  }
}
const iOff = document.createElement('canvas');
iOff.width = 16;
iOff.height = 16;
const ioc = iOff.getContext('2d');
/* iSpr: any sprite at (x, y), its feet there, scaled by o.s, flipped, faded (o.a) or darkened to a silhouette (o.sil);
   iHero: a hero by key, the same way */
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
function iHero(k, x, y, o) {
  iSpr(SPR[k], x, y, o);
}
function iDragon(t, x, y, sc, o) {
  o = o || {};
  const sv = S.dragon;
  S.dragon = { look: o.look || 0, jaw: o.jaw || 0, mouth: 0, charging: false, flash: 0 };
  try {
    drawDragon(t);
  } catch (e) {
    errNote(e, 52);
  }
  S.dragon = sv;
  ic.save();
  ic.imageSmoothingEnabled = false;
  if (o.sil) {
    const tmp = iDragon.c || (iDragon.c = document.createElement('canvas'));
    tmp.width = dc.width;
    tmp.height = dc.height;
    const tc = tmp.getContext('2d');
    tc.drawImage(dc, 0, 0);
    tc.globalCompositeOperation = 'source-atop';
    tc.fillStyle = o.sil;
    tc.fillRect(0, 0, tmp.width, tmp.height);
    ic.globalAlpha = o.a == null ? 1 : o.a;
    ic.drawImage(tmp, x, y, dc.width * sc, dc.height * sc);
  } else {
    ic.globalAlpha = o.a == null ? 1 : o.a;
    ic.drawImage(dc, x, y, dc.width * sc, dc.height * sc);
  }
  ic.restore();
}
function iBook(t, fast) {
  ic.fillStyle = '#1a120a';
  ic.fillRect(0, 0, IW, IH);
  const g = ic.createRadialGradient(70, 60, 4, 70, 60, 120);
  g.addColorStop(0, 'rgba(255,190,90,.28)');
  g.addColorStop(1, 'rgba(255,190,90,0)');
  ic.fillStyle = g;
  ic.fillRect(0, 0, IW, IH);
  ic.fillStyle = '#3a2414';
  ic.fillRect(44, 34, 170, 90);
  ic.fillStyle = '#e8d8b0';
  ic.fillRect(48, 30, 79, 90);
  ic.fillRect(131, 30, 79, 90);
  ic.fillStyle = '#c8b48a';
  ic.fillRect(127, 30, 4, 90);
  ic.fillRect(48, 116, 79, 4);
  ic.fillRect(131, 116, 79, 4);
  ic.fillStyle = '#5a3a1e';
  for (let r = 0; r < 9; r++) {
    const w = 60 - iR(r) * 14;
    ic.fillRect(56, 40 + r * 8, w, 1);
  }
  const sp = fast ? 44 : 26,
    tot = Math.min(9 * 58, t * sp);
  let line = 0,
    left = tot;
  ic.fillStyle = '#3a2414';
  while (left > 0 && line < 9) {
    const w = Math.min(58 - iR(line + 20) * 10, left);
    ic.fillRect(139, 40 + line * 8, Math.round(w), 1);
    left -= 58;
    line++;
  }
  const qx = 139 + Math.min(58, tot % 58),
    qy = 40 + Math.min(8, Math.floor(tot / 58)) * 8 + Math.sin(t * 20);
  ic.fillStyle = '#f2ead8';
  ic.beginPath();
  ic.moveTo(qx, qy);
  ic.lineTo(qx + 16, qy - 22);
  ic.lineTo(qx + 20, qy - 20);
  ic.lineTo(qx + 3, qy - 1);
  ic.fill();
  ic.fillStyle = '#8a7a5a';
  ic.fillRect(Math.round(qx), Math.round(qy) - 1, 2, 2);
  /* candle */ ic.fillStyle = '#e8e0c8';
  ic.fillRect(24, 86, 8, 26);
  ic.fillStyle = '#ffb43a';
  const f = Math.sin(t * 13) * 1.2;
  ic.beginPath();
  ic.ellipse(28, 80 + f * 0.3, 2.4, 5 + f, 0, 0, 7);
  ic.fill();
  ic.fillStyle = '#fff3c4';
  ic.fillRect(27, 80, 2, 3);
}
function iKnights(t, fade) {
  iSky('#3a2a5a', '#f0a860', '#ffd08a');
  ic.fillStyle = '#ffe0a0';
  ic.beginPath();
  ic.arc(128, 104, 22, Math.PI, 0);
  ic.fill();
  ic.fillStyle = '#4a3a2a';
  ic.beginPath();
  ic.moveTo(0, 110);
  ic.quadraticCurveTo(128, 92, 256, 112);
  ic.lineTo(256, 144);
  ic.lineTo(0, 144);
  ic.fill();
  for (let k = 0; k < 5; k++) {
    const a = fade ? Math.max(0, 1 - (t - k * 0.25) / 1.2) : 1;
    if (a <= 0) continue;
    ic.globalAlpha = a;
    const ride = (performance.now() - (IN.k0 || performance.now())) / 1000,
      x = 30 + k * 38 + ride * 10,
      y = 109 - Math.sin((Math.min(256, Math.max(0, x)) / 256) * Math.PI) * 8,
      step = Math.floor(t * 6 + k) % 2;
    ic.fillStyle = '#1e140c';
    ic.fillRect(x - 7, y - 7, 14, 5);
    ic.fillRect(x + 6, y - 10, 4, 4);
    ic.fillRect(x - 6, y - 2, 2, 3 + step);
    ic.fillRect(x + 4, y - 2, 2, 4 - step);
    ic.fillRect(x - 2, y - 14, 5, 7);
    ic.fillRect(x - 1, y - 17, 3, 3);
    ic.fillRect(x + 2, y - 26, 1, 14);
    ic.fillStyle = '#f2ead8';
    const fl = Math.sin(t * 8 + k) * 1.5;
    ic.beginPath();
    ic.moveTo(x + 3, y - 26);
    ic.lineTo(x + 11, y - 23 + fl);
    ic.lineTo(x + 3, y - 20);
    ic.fill();
    ic.fillStyle = '#d8a838';
    ic.fillRect(x + 4, y - 24, 2, 2);
    if (fade && a < 1) {
      for (let p = 0; p < 6; p++) {
        const q = (t * 1.3 + p * 0.17 + k * 0.3) % 1;
        ic.fillStyle = 'rgba(40,24,12,' + (1 - q) * 0.8 + ')';
        ic.fillRect(Math.round(x - 4 + p * 2 + q * 20), Math.round(y - 14 - q * 30), 1, 1);
      }
    }
  }
  ic.globalAlpha = 1;
}
function iFleet(t) {
  iSky('#4a78c8', '#cfe0f0');
  iClouds(t, 6, 100, 'rgba(255,255,255,.85)', 8);
  iClouds(t, 14, 122, '#ffffff', 8);
  for (const [k, x0, y] of [
    [0, 40, 78],
    [1, 120, 58],
    [2, 196, 86],
  ])
    drawShip(ic, x0 + Math.sin(t * 0.6 + k) * 4 + t * 3, y + Math.sin(t * 1.2 + k * 2) * 2, 1, false, false);
}
function iBurn(t) {
  const r = Math.min(1, t / 1.2);
  iSky(`rgb(${Math.round(74 + 150 * r)},${Math.round(120 - 60 * r)},${Math.round(200 - 150 * r)})`, '#f0a050');
  iClouds(t, 6, 108, 'rgba(90,40,30,.7)', 8);
  const rise = Math.min(1, t / 1.6);
  iDragon(t, 24, IH - rise * 120, 1, { jaw: Math.max(0, Math.sin(t * 2)) * 0.4, look: 2 });
  for (const [k, x0, y0] of [
    [0, 150, 46],
    [1, 196, 70],
  ]) {
    const ft = Math.max(0, t - 0.6 - k * 0.4),
      x = x0 + ft * 6,
      y = y0 + ft * ft * 14;
    if (y > IH + 20) continue;
    ic.save();
    ic.translate(x, y);
    ic.rotate(ft * 0.4 * (k ? 1 : -1));
    drawShip(ic, 0, 0, 1, false, false);
    ic.restore();
    for (let p = 0; p < 8; p++) {
      const q = (t * 2 + p / 8) % 1;
      ic.fillStyle = ['#ff7a2a', '#ffd34a', '#ff4a2a'][p % 3];
      ic.globalAlpha = 1 - q;
      ic.fillRect(Math.round(x - 8 + iR(p + k * 9) * 16), Math.round(y - 12 - q * 18), 2, 2);
    }
    ic.globalAlpha = 1;
  }
  const et = Math.max(0, t - 1.4);
  drawShip(ic, 224 + et * 14, 40 - et * 9 + Math.sin(t * 3) * 1.5, 1, false, false);
}
function iMap(t) {
  ic.fillStyle = '#d8c49a';
  ic.fillRect(0, 0, IW, IH);
  ic.fillStyle = '#c8b080';
  for (const [x, y, rx, ry] of [
    [80, 70, 58, 38],
    [150, 52, 40, 26],
    [196, 104, 30, 18],
    [60, 118, 26, 12],
  ])
    ell(ic, x, y, rx, ry);
  ic.strokeStyle = 'rgba(90,60,30,.5)';
  ic.lineWidth = 1;
  ic.strokeRect(6.5, 6.5, IW - 13, IH - 13);
  ic.strokeRect(9.5, 9.5, IW - 19, IH - 19);
  ic.fillStyle = '#8a6a3a';
  for (let k = 0; k < 5; k++) {
    const x = 40 + k * 14,
      y = 54 - (k % 2) * 4;
    ic.beginPath();
    ic.moveTo(x, y);
    ic.lineTo(x + 6, y - 10);
    ic.lineTo(x + 12, y);
    ic.fill();
  }
  const marks = [
    [52, 40, 'fire'],
    [150, 36, 'ice'],
    [96, 82, 'earth'],
    [204, 104, 'water'],
  ];
  marks.forEach(([x, y, kind], i) => {
    const a = Math.min(1, Math.max(0, (t - 0.3 - i * 0.55) / 0.4));
    if (!a) return;
    ic.globalAlpha = a;
    const pul = 1 + Math.sin(t * 4 + i) * 0.15;
    ic.strokeStyle = { fire: '#c83a1a', ice: '#3a7ac8', earth: '#6a4a1a', water: '#1a5aa8' }[kind];
    ic.beginPath();
    ic.arc(x, y, 9 * pul, 0, 7);
    ic.stroke();
    ic.fillStyle = ic.strokeStyle;
    if (kind === 'fire') {
      ic.beginPath();
      ic.moveTo(x, y - 6);
      ic.quadraticCurveTo(x + 5, y, x, y + 4);
      ic.quadraticCurveTo(x - 5, y, x, y - 6);
      ic.fill();
    } else if (kind === 'ice') {
      for (let r = 0; r < 3; r++) {
        ic.save();
        ic.translate(x, y);
        ic.rotate((r * Math.PI) / 3);
        ic.fillRect(-5, 0, 10, 1);
        ic.restore();
      }
    } else if (kind === 'earth') {
      ic.beginPath();
      ic.moveTo(x - 6, y + 4);
      ic.lineTo(x, y - 5);
      ic.lineTo(x + 6, y + 4);
      ic.fill();
    } else {
      for (let r = 0; r < 2; r++) {
        ic.beginPath();
        ic.arc(x - 3 + r * 6, y + r * 2 - 1, 3, Math.PI, 0);
        ic.stroke();
      }
    }
  });
  ic.globalAlpha = 1;
}
function iSink(t) {
  iSky('#1a1e2a', '#3a4458');
  const fl = t % 1.4 < 0.08 || (t + 0.3) % 2.3 < 0.05;
  iDragon(t, 40, -20, 1.1, { sil: '#0e1018', a: 0.75 });
  iClouds(t, 10, 30, 'rgba(30,34,46,.9)', 9);
  const s = Math.min(28, t * 7);
  ic.fillStyle = '#4a5a3a';
  ic.beginPath();
  ic.moveTo(80, 104 + s);
  ic.quadraticCurveTo(128, 70 + s, 176, 104 + s);
  ic.fill();
  ic.fillStyle = '#8a8a9a';
  ic.fillRect(122, 72 + s, 8, 18);
  ic.fillRect(120, 70 + s, 12, 3);
  ic.fillStyle = '#1a2a48';
  ic.fillRect(0, 102, IW, 42);
  ic.fillStyle = 'rgba(140,170,220,.35)';
  for (let k = 0; k < 14; k++) {
    const x = (k * 37 + t * 20) % IW;
    ic.fillRect(Math.round(x), 104 + (k % 4) * 9, 10, 1);
  }
  ic.strokeStyle = 'rgba(180,200,230,.35)';
  for (let k = 0; k < 40; k++) {
    const x = (k * 29 + t * 90) % IW,
      y = (k * 17 + t * 160) % 110;
    ic.beginPath();
    ic.moveTo(x, y);
    ic.lineTo(x - 3, y + 7);
    ic.stroke();
  }
  if (fl) {
    ic.fillStyle = 'rgba(255,255,255,.55)';
    ic.fillRect(0, 0, IW, IH);
    ic.strokeStyle = '#ffffff';
    ic.beginPath();
    ic.moveTo(160, 0);
    ic.lineTo(150, 30);
    ic.lineTo(162, 44);
    ic.lineTo(146, 80);
    ic.stroke();
  }
}
function iDusk(t) {
  iSky('#1a1030', '#8a2a2a', '#e8783a');
  ic.fillStyle = '#ff9a4a';
  ic.beginPath();
  ic.arc(128, 112, 30, Math.PI, 0);
  ic.fill();
  ic.fillStyle = '#120a14';
  ic.fillRect(0, 110, IW, 34);
  for (let k = 0; k < 5; k++) {
    const a = t * 0.5 + k * 1.2566,
      x = 128 + Math.cos(a) * (60 + k * 6),
      y = 58 + Math.sin(a) * 22,
      f = Math.sin(t * 9 + k) * 3;
    ic.fillStyle = '#120a14';
    ic.beginPath();
    ic.moveTo(x - 9, y - f);
    ic.lineTo(x - 2, y);
    ic.lineTo(x, y + 2);
    ic.lineTo(x + 2, y);
    ic.lineTo(x + 9, y - f);
    ic.lineTo(x + 2, y - 2);
    ic.lineTo(x, y - 4);
    ic.lineTo(x - 2, y - 2);
    ic.fill();
  }
}
function iFive(t) {
  ic.fillStyle = '#140e0a';
  ic.fillRect(0, 0, IW, IH);
  const g = ic.createRadialGradient(128, 90, 6, 128, 90, 130);
  g.addColorStop(0, 'rgba(255,190,110,.18)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ic.fillStyle = g;
  ic.fillRect(0, 0, IW, IH);
  ORDER.forEach((k, i) => {
    const at = 0.5 + i * 1.25,
      a = Math.min(1, Math.max(0, (t - at) / 0.6));
    if (!a) return;
    const x = 40 + i * 44,
      y = 112;
    ic.fillStyle = 'rgba(255,220,150,' + 0.12 * a + ')';
    ell(ic, x, y + 1, 14, 3);
    iHero(k, x, y, { s: 2, a, sil: Math.max(0, 1 - (t - at - 0.6) / 0.8) });
  });
}
function iSeal(t) {
  ic.fillStyle = '#d8c49a';
  ic.fillRect(0, 0, IW, IH);
  ic.fillStyle = '#5a3a1e';
  for (let r = 0; r < 7; r++) ic.fillRect(40, 24 + r * 10, 176 - iR(r) * 30, 1);
  ORDER.forEach((k, i) => {
    const a = Math.max(0, 1 - (t - 1.6) / 2.2);
    if (a > 0) iHero(k, 56 + i * 36, 40, { a: a * 0.6, sil: 1, silc: '#5a3a1e' });
  });
  /* the wax, already pressed */
  ic.fillStyle = '#7a1414';
  ell(ic, 128, 100, 20, 15);
  ic.fillStyle = '#a82a2a';
  ell(ic, 128, 98, 16, 12);
  ic.fillStyle = '#c84040';
  ell(ic, 123, 94, 4, 2);
  ic.fillStyle = '#d8a838';
  ic.fillRect(119, 95, 18, 3);
  ic.fillRect(119, 89, 2, 6);
  ic.fillRect(127, 87, 2, 8);
  ic.fillRect(135, 89, 2, 6);
  ic.fillRect(119, 88, 2, 1);
  ic.fillRect(127, 86, 2, 1);
  ic.fillRect(135, 88, 2, 1);
  ic.fillRect(123, 100, 10, 2);
  /* the stamp rests on it, then lifts away */
  const q = Math.min(1, Math.max(0, (t - 0.8) / 1.3)),
    e = q * q * (3 - 2 * q),
    sy = 90 - e * 140;
  if (e > 0.02 && e < 0.6) {
    ic.fillStyle = `rgba(255,240,200,${0.5 * (1 - e / 0.6)})`;
    ell(ic, 128, 96, 24, 4);
  }
  ic.fillStyle = '#2a2018';
  ic.fillRect(124, sy - 58, 8, 20);
  ic.fillStyle = '#3a2e24';
  ic.fillRect(120, sy - 40, 16, 36);
  ic.fillStyle = '#5a4a3a';
  ic.fillRect(113, sy - 4, 30, 18);
  ic.fillStyle = '#4a3a2c';
  ic.fillRect(113, sy + 12, 30, 2);
  ic.fillStyle = `rgba(40,20,10,${0.35 * (1 - e)})`;
  ell(ic, 128, 112, 20, 3);
}
function iPeak(t) {
  iSky('#2a1a4a', '#e8783a', '#ffc070');
  ic.fillStyle = '#ffd08a';
  ic.beginPath();
  ic.arc(70, 96, 16, Math.PI, 0);
  ic.fill();
  ic.fillStyle = '#2a1a1e';
  ic.beginPath();
  ic.moveTo(120, 110);
  ic.lineTo(200, 26);
  ic.lineTo(214, 30);
  ic.lineTo(256, 80);
  ic.lineTo(256, 110);
  ic.fill();
  const gl = 0.5 + 0.5 * Math.sin(t * 3);
  ic.fillStyle = `rgba(255,110,40,${0.5 + 0.3 * gl})`;
  ell(ic, 206, 30, 6, 3);
  for (let k = 0; k < 6; k++) {
    const q = (t * 0.35 + k / 6) % 1;
    ic.fillStyle = `rgba(60,40,50,${(1 - q) * 0.6})`;
    ell(ic, 206 + q * 18 + Math.sin(t + k) * 3, 26 - q * 26, 3 + q * 6, 2 + q * 4);
  }
  ic.fillStyle = '#3a2a20';
  ic.fillRect(0, 108, IW, 36);
  ic.fillStyle = '#4a3626';
  for (let k = 0; k < 20; k++) ic.fillRect(Math.round(iR(k) * IW), 110 + Math.round(iR(k + 4) * 30), 3, 1);
  ORDER.forEach((k, i) => {
    const x = -10 + t * 13 - i * 15,
      b = Math.abs(Math.sin(t * 8 + i)) * 1.5;
    if (x > -12) iHero(k, x, 116 - b, {});
  });
}
const ISCN = {
  book: t => iBook(t),
  knights: t => iKnights(t, false),
  fleet: iFleet,
  burn: iBurn,
  map: iMap,
  sink: iSink,
  dusk: iDusk,
  five: iFive,
  seal: iSeal,
  book2: t => iBook(t, true),
  peak: iPeak,
};
// #region knights scene line 2: the riders fade to ash
/* knights scene line 2: the riders fade to ash */
ISCN.knightsfade = t => iKnights(t, true);
function iFrame(now) {
  if (introOv.hidden) return;
  const L = (IN.list || INTRO)[IN.i],
    t = (now - IN.t0) / 1000;
  ic.save();
  try {
    ic.setTransform(1, 0, 0, 1, 0, 0);
    (ISCN[L.s] || iBook)(t);
  } catch (e) {
    errNote(e, 53);
  }
  ic.restore();
  const v = ic.createRadialGradient(IW / 2, IH / 2, IH * 0.45, IW / 2, IH / 2, IH * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.55)');
  ic.fillStyle = v;
  ic.fillRect(0, 0, IW, IH);
  if (t < 0.35) {
    ic.fillStyle = `rgba(0,0,0,${1 - t / 0.35})`;
    ic.fillRect(0, 0, IW, IH);
  }
  const shown = t > 0.9;
  $('introHint').style.visibility = shown ? 'visible' : 'hidden';
  if (!IN.next) IN.next = IN.t0 + Math.max(3800, 1100 + L.t.split(' ').length * 330);
  if (now > IN.next && !L.hold) introNext();
  IN.raf = requestAnimationFrame(iFrame);
}
function introGo(i) {
  const LST = IN.list || INTRO;
  IN.i = i;
  IN.t0 = performance.now();
  if (LST[i].s === 'knights') IN.k0 = IN.t0;
  IN.next = 0;
  introOv.classList.toggle('color', LST[i].s === 'peak' || !!LST[i].color);
  const box = $('introTx');
  box.querySelectorAll('.iline').forEach(el => {
    if (el.classList.contains('out')) el.remove();
    else {
      el.classList.remove('in');
      el.classList.add('out');
      setTimeout(() => el.remove(), 1000);
    }
  });
  const had = !!box.querySelector('.iline');
  const ln = document.createElement('div');
  ln.className = 'iline' + (had ? ' after' : '');
  ln.textContent = LST[i].t;
  box.appendChild(ln);
  requestAnimationFrame(() => requestAnimationFrame(() => ln.classList.add('in')));
}
function introNext() {
  if (performance.now() - IN.t0 < 500) return;
  if (IN.i + 1 < (IN.list || INTRO).length) introGo(IN.i + 1);
  else introEnd();
}
function introEnd() {
  if (introOv.hidden) return;
  cancelAnimationFrame(IN.raf);
  closeSheet(introOv);
  try {
    localStorage.setItem('ew-intro-seen', '1');
  } catch (e) {
    errNote(e, 54);
  }
  const d = IN.done;
  IN.done = null;
  if (d) d();
}
function playIntro(done) {
  IN.list = INTRO;
  introOv.querySelector('.ihead').textContent = 'From the chronicle of Orren Vael, archivist of Castle Arcanum';
  IN.done = done;
  $('introTx').innerHTML = '';
  openSheet(introOv, $('introSkip'));
  introGo(0);
  cancelAnimationFrame(IN.raf);
  IN.raf = requestAnimationFrame(iFrame);
}
introOv.addEventListener('click', e => {
  if (e.target.closest('#introSkip')) {
    introEnd();
    return;
  }
  introNext();
});
introOv.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    e.preventDefault();
    introEnd();
  } else if (e.key === ' ' || e.key === 'Enter') {
    if (e.target.id !== 'introSkip') {
      e.preventDefault();
      introNext();
    }
  }
});
// #endregion
// #region a new game opens with the chronicle
/* a new game opens with the chronicle */
{
  const st = $('tStart').onclick;
  $('tStart').onclick = () => {
    const free = [1, 2, 3].find(n => !slotInfo(n));
    if (!free && !tArm) {
      st();
      return;
    }
    playIntro(() => st());
  };
}
// #endregion
// #region Options › About: watch it again
/* Options › About: watch it again */
hook(
  'drawOptions',
  'v3.51: Options › About: watch it again',
  dOpt2 =>
    function () {
      dOpt2();
      if (oTab !== 'about' || aboutLog) return;
      const ab = $('optCard').querySelector('.about');
      if (!ab) return;
      const row = document.createElement('div');
      row.innerHTML = optRow(
        'The opening',
        'Watch the chronicle of Orren Vael again.',
        '<button type="button" class="btn sm" data-o="intro">Watch</button>'
      );
      const lt = ab.querySelector('[data-o="latest"]'),
        first = lt ? lt.closest('.orow') : ab.querySelector('.orow');
      if (first) first.after(row.firstElementChild);
      else ab.appendChild(row.firstElementChild);
    }
);
optOv.addEventListener(
  'click',
  e => {
    if (!e.target.closest('[data-o="intro"]')) return;
    e.stopPropagation();
    playIntro(() => {});
  },
  true
);
// #endregion
