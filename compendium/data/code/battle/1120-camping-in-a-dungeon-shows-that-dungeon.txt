/* ---------- v3.58: camping in a dungeon shows that dungeon (and floor) ---------- */
function dcTheme() {
  const id = (IM && IM.id) || '';
  if (id === 'mt3') return 'summit';
  if (/^mt/.test(id)) return 'ice';
  if (id === 'dd1') return 'mine';
  if (id === 'dd2') return 'crystal';
  if (id === 'dd3') return 'skyroad';
  if (id === 'dd4') return 'fungal';
  if (id === 'dd5') return 'magma';
  if (/^tw\d+/.test(id)) {
    const n = +id.slice(2);
    return ['cloud', 'storm', 'thunder', 'star', 'void'][Math.min(4, Math.floor((n - 1) / 20))];
  }
  if (/^bw\d+/.test(id) || id === 'umbra') return 'gloam';
  return 'cave';
}
const DC_TEXT = {
  ice: 'Frost rimes the cave walls. Everyone huddles close to the fire.',
  summit: 'Wind screams over the summit. The fire gutters but holds.',
  mine: 'Old timbers creak overhead. A lantern sways on its hook.',
  crystal: 'The crystals hum and glow in time with the fire.',
  skyroad: 'Sky Folk carvings glimmer along the old road walls.',
  fungal: 'Glowing mushrooms tower over the camp. Spores drift like snow.',
  magma: 'Lava churns past the save circle. Nobody needs a blanket tonight.',
  cloud: 'Clouds drift past the open arches of the tower.',
  storm: 'Rain lashes the arches. Thunder shakes the stones.',
  thunder: 'Lightning crawls along the tower’s iron rods.',
  star: 'Stars wheel past the windows, close enough to touch.',
  void: 'Beyond the arches there is nothing at all. The fire feels very small.',
  gloam: 'Violet flames drift through the dark around the camp.',
  cave: 'The party rests in the quiet of the cave.',
};
function dcParty(c, t, o) {
  o = o || {};
  const fy = 118,
    sw = k => (o.sway ? Math.round(Math.sin(t * 3 + k) * 1) : 0);
  campSpr(c, 'summoner', 128, 104 + sw(0), {});
  campSpr(c, 'fighter', 94, 118, {});
  campSpr(c, 'black', 162, 118 + sw(1), { flip: true });
  campSpr(c, 'thief', 108, 126, {});
  campSpr(c, 'white', 148, 126, { flip: true });
  if (o.breath)
    for (let k = 0; k < 5; k++) {
      const ph = (t * 0.6 + k * 0.2) % 1,
        x = [128, 94, 162, 108, 148][k] + (k % 2 ? -3 : 3) + ph * 4,
        y = [92, 106, 106, 114, 114][k] - ph * 8;
      c.fillStyle = `rgba(230,240,255,${0.5 * (1 - ph)})`;
      c.fillRect(Math.round(x), Math.round(y), 2, 1);
    }
}
function dcCave(c, t, top, bot, rock) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.fillStyle = rock;
  for (let k = 0; k < 14; k++) {
    const x = k * 20 + cRand(k) * 10,
      h = 10 + cRand(k + 3) * 22;
    c.beginPath();
    c.moveTo(x - 12, 0);
    c.lineTo(x, h);
    c.lineTo(x + 12, 0);
    c.fill();
  }
  c.fillStyle = rock;
  c.fillRect(0, 100, W, 44);
  c.fillStyle = 'rgba(0,0,0,.25)';
  for (let k = 0; k < 30; k++) c.fillRect(Math.round(cRand(k + 40) * W), 102 + Math.round(cRand(k + 80) * 40), 3, 1);
}
function dcArches(c, t, inside, sky) {
  /* white tower stone with three open arches showing the sky */
  for (const [ax] of [[30], [104], [178]]) {
    c.save();
    c.beginPath();
    c.rect(ax, 18, 48, 72);
    c.clip();
    sky(c, t, ax);
    c.restore();
  }
  c.fillStyle = inside;
  c.fillRect(0, 0, W, 18);
  c.fillRect(0, 0, 30, 100);
  c.fillRect(78, 0, 26, 100);
  c.fillRect(152, 0, 26, 100);
  c.fillRect(226, 0, 30, 100);
  c.fillStyle = 'rgba(0,0,0,.18)';
  for (const ax of [30, 104, 178]) {
    c.fillRect(ax - 3, 18, 3, 82);
    c.fillRect(ax + 48, 18, 3, 82);
  }
  c.fillStyle = inside;
  for (const ax of [30, 104, 178]) {
    c.beginPath();
    c.moveTo(ax, 18);
    c.lineTo(ax, 32);
    c.quadraticCurveTo(ax + 24, 4, ax + 48, 32);
    c.lineTo(ax + 48, 18);
    c.fill();
  }
  c.fillStyle = '#b8b8c8';
  c.fillRect(0, 100, W, 44);
  c.fillStyle = '#a0a0b0';
  for (let x = 0; x < W; x += 16) c.fillRect(x, 100, 1, 44);
  for (let y = 108; y < H; y += 10) c.fillRect(0, y, W, 1);
}
const DC_DRAW = {
  ice(c, t) {
    dcCave(c, t, '#2a3a5a', '#5a7aa0', '#8ab0d8');
    c.fillStyle = '#d8f0ff';
    for (let k = 0; k < 16; k++) {
      const x = 8 + k * 16,
        h = 6 + cRand(k + 9) * 12;
      c.beginPath();
      c.moveTo(x - 3, 0);
      c.lineTo(x, h);
      c.lineTo(x + 3, 0);
      c.fill();
    }
    c.fillStyle = '#c8e0f0';
    c.fillRect(0, 100, W, 44);
    campFire(c, 128, 118, t, true);
    dcParty(c, t, { breath: true });
    for (let k = 0; k < 30; k++) {
      const x = (cRand(k) * W + t * 6 + Math.sin(t + k) * 6) % W,
        y = (cRand(k + 5) * 100 + t * 14) % 100;
      c.fillStyle = 'rgba(255,255,255,.7)';
      c.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  },
  summit(c, t) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0e1428');
    g.addColorStop(1, '#4a5a7a');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#3a4a64';
    for (const [x, h] of [
      [30, 40],
      [90, 60],
      [170, 50],
      [230, 44],
    ]) {
      c.beginPath();
      c.moveTo(x - 50, 100);
      c.lineTo(x, 100 - h);
      c.lineTo(x + 50, 100);
      c.fill();
    }
    c.fillStyle = '#e8f0f8';
    for (const [x, h] of [
      [30, 40],
      [90, 60],
      [170, 50],
      [230, 44],
    ]) {
      c.beginPath();
      c.moveTo(x - 10, 100 - h + 10);
      c.lineTo(x, 100 - h);
      c.lineTo(x + 10, 100 - h + 10);
      c.fill();
    }
    c.fillStyle = '#d8e4f0';
    c.fillRect(0, 100, W, 44);
    campFire(c, 128, 118, t + Math.sin(t * 5) * 0.3, true);
    dcParty(c, t, { breath: true });
    for (let k = 0; k < 60; k++) {
      const x = W - ((cRand(k) * W + t * 90) % (W + 20)),
        y = (cRand(k + 7) * H + t * 20) % H;
      c.fillStyle = 'rgba(255,255,255,.8)';
      c.fillRect(Math.round(x), Math.round(y), 2, 1);
    }
  },
  mine(c, t) {
    dcCave(c, t, '#1e140c', '#4a3420', '#3a2a1a');
    c.fillStyle = '#6a4a24';
    for (const x of [40, 210]) {
      c.fillRect(x, 20, 6, 80);
    }
    c.fillRect(34, 18, 184, 6);
    c.fillStyle = '#4a3218';
    c.fillRect(34, 24, 184, 2);
    const sw = Math.sin(t * 1.6) * 0.25;
    c.save();
    c.translate(128, 24);
    c.rotate(sw);
    c.fillStyle = '#2a2a2a';
    c.fillRect(-0.5, 0, 1, 12);
    c.fillStyle = '#ffd34a';
    c.fillRect(-3, 12, 6, 6);
    c.fillStyle = '#3a3a3a';
    c.fillRect(-4, 11, 8, 1);
    c.fillRect(-4, 18, 8, 1);
    c.restore();
    const lx = 128 + Math.sin(sw) * -15;
    const gl = c.createRadialGradient(lx, 38, 2, lx, 38, 50);
    gl.addColorStop(0, 'rgba(255,210,110,.25)');
    gl.addColorStop(1, 'rgba(255,210,110,0)');
    c.fillStyle = gl;
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#5a5a62';
    c.fillRect(196, 96, 60, 2);
    c.fillRect(196, 100, 60, 2);
    c.fillStyle = '#6a4a2a';
    c.fillRect(214, 84, 26, 12);
    c.fillStyle = '#3a3a3a';
    c.fillRect(216, 96, 4, 4);
    c.fillRect(234, 96, 4, 4);
    c.fillStyle = '#8a8a92';
    c.fillRect(216, 80, 22, 4);
    campFire(c, 128, 118, t, true);
    dcParty(c, t, {});
    for (let k = 0; k < 12; k++) {
      const x = cRand(k) * W + Math.sin(t * 0.7 + k) * 10,
        y = (cRand(k + 3) * 90 + t * 4) % 90;
      c.fillStyle = 'rgba(255,230,180,.35)';
      c.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  },
  crystal(c, t) {
    dcCave(c, t, '#0e1430', '#22305a', '#1a2448');
    for (let k = 0; k < 9; k++) {
      const x = 12 + k * 30 + cRand(k) * 10,
        y = 60 + cRand(k + 2) * 40,
        h = 14 + cRand(k + 4) * 20,
        p = 0.6 + 0.4 * Math.sin(t * 2 + k),
        col = k % 3 ? `rgba(134,224,255,${p})` : `rgba(196,140,255,${p})`;
      const gl = c.createRadialGradient(x, y - h / 2, 1, x, y - h / 2, h);
      gl.addColorStop(0, k % 3 ? 'rgba(134,224,255,.25)' : 'rgba(196,140,255,.25)');
      gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gl;
      c.fillRect(x - h, y - h * 1.5, h * 2, h * 2);
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x - 4, y);
      c.lineTo(x - 2, y - h);
      c.lineTo(x + 2, y - h - 3);
      c.lineTo(x + 4, y);
      c.fill();
      c.beginPath();
      c.moveTo(x + 3, y);
      c.lineTo(x + 7, y - h * 0.6);
      c.lineTo(x + 9, y);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.7)';
      c.fillRect(x - 1, y - h + 2, 1, h * 0.5);
    }
    campFire(c, 128, 118, t, true);
    dcParty(c, t, {});
    for (let k = 0; k < 14; k++) {
      const ph = (t * 0.5 + k / 14) % 1;
      c.fillStyle = `rgba(200,240,255,${Math.sin(ph * Math.PI)})`;
      c.fillRect(Math.round(cRand(k) * W), Math.round(20 + cRand(k + 9) * 70 - ph * 10), 1, 1);
    }
  },
  skyroad(c, t) {
    dcCave(c, t, '#24201c', '#4a4036', '#3a332a');
    c.fillStyle = '#5a5246';
    c.fillRect(20, 26, 216, 64);
    c.strokeStyle = '#2a241e';
    c.lineWidth = 1;
    for (let x = 20; x < 236; x += 36) c.strokeRect(x + 0.5, 26.5, 36, 64);
    for (let k = 0; k < 6; k++) {
      const x = 26 + k * 36,
        p = 0.5 + 0.5 * Math.sin(t * 1.5 + k);
      c.fillStyle = `rgba(134,200,255,${0.35 + 0.4 * p})`;
      for (let r = 0; r < 5; r++)
        for (let q = 0; q < 4; q++) if (cRand(k * 31 + r * 7 + q) > 0.45) c.fillRect(x + 3 + q * 6, 32 + r * 10, 4, 2);
    }
    c.globalAlpha = 0.55;
    drawShip(c, 128, 64, 1, false, false);
    c.globalAlpha = 1;
    campFire(c, 128, 118, t, true);
    dcParty(c, t, {});
  },
  fungal(c, t) {
    dcCave(c, t, '#0e1a12', '#1e3a26', '#16301e');
    for (const [x, h, cap, col] of [
      [30, 46, 22, '#3ab8a8'],
      [70, 30, 14, '#a86ad8'],
      [200, 52, 26, '#3ab8a8'],
      [236, 34, 16, '#d86aa8'],
      [168, 24, 12, '#a86ad8'],
    ]) {
      const p = 0.7 + 0.3 * Math.sin(t * 1.7 + x);
      const gl = c.createRadialGradient(x, 100 - h, 2, x, 100 - h, cap * 1.6);
      gl.addColorStop(0, `rgba(140,255,220,${0.22 * p})`);
      gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gl;
      c.fillRect(x - cap * 2, 100 - h - cap * 2, cap * 4, cap * 4);
      c.fillStyle = '#d8e0c8';
      c.fillRect(x - 2, 100 - h, 4, h);
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, 100 - h, cap, cap * 0.5, 0, Math.PI, 0);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.6)';
      for (let k = 0; k < 3; k++) c.fillRect(x - cap * 0.6 + k * cap * 0.5, 100 - h - cap * 0.3, 2, 1);
    }
    c.fillStyle = '#1a2a1a';
    c.fillRect(0, 100, W, 44);
    campFire(c, 128, 118, t, true);
    dcParty(c, t, { sway: true });
    for (let k = 0; k < 26; k++) {
      const ph = (t * 0.12 + cRand(k)) % 1,
        x = cRand(k + 2) * W + Math.sin(t + k) * 6,
        y = 110 - ph * 110;
      c.fillStyle =
        k % 2
          ? `rgba(160,255,220,${Math.sin(ph * Math.PI) * 0.8})`
          : `rgba(220,160,255,${Math.sin(ph * Math.PI) * 0.8})`;
      c.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  },
  magma(c, t) {
    dcCave(c, t, '#1a0806', '#4a1408', '#2a0e0a');
    const g = c.createLinearGradient(0, 78, 0, 96);
    g.addColorStop(0, '#ff8a2a');
    g.addColorStop(1, '#c83a1a');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 82);
    for (let x = 0; x <= W; x += 8) c.lineTo(x, 82 + Math.sin(x * 0.05 + t * 1.5) * 2);
    c.lineTo(W, 96);
    c.lineTo(0, 96);
    c.fill();
    for (let k = 0; k < 6; k++) {
      const ph = (t * 0.7 + k / 6) % 1;
      c.fillStyle = `rgba(255,220,120,${1 - ph})`;
      c.beginPath();
      c.arc(20 + k * 42 + cRand(k) * 10, 88, 1 + ph * 3, 0, 7);
      c.fill();
    }
    const hg = c.createLinearGradient(0, 60, 0, 100);
    hg.addColorStop(0, 'rgba(255,90,30,0)');
    hg.addColorStop(1, 'rgba(255,90,30,.35)');
    c.fillStyle = hg;
    c.fillRect(0, 60, W, 40);
    c.fillStyle = '#2a1410';
    c.fillRect(0, 96, W, 48);
    campFire(c, 128, 118, t, false);
    dcParty(c, t, {});
    for (let k = 0; k < 20; k++) {
      const ph = (t * 0.4 + k / 20) % 1;
      c.fillStyle = `rgba(255,${120 + ((k * 40) % 120)},40,${1 - ph})`;
      c.fillRect(Math.round(cRand(k) * W + Math.sin(t * 2 + k) * 4), Math.round(96 - ph * 96), 1, 1);
    }
  },
  cloud(c, t) {
    dcArches(c, t, '#d8d8e4', (c, t, ax) => {
      const g = c.createLinearGradient(0, 18, 0, 90);
      g.addColorStop(0, '#5a9ae8');
      g.addColorStop(1, '#cfe6f8');
      c.fillStyle = g;
      c.fillRect(ax, 18, 48, 72);
      c.fillStyle = 'rgba(255,255,255,.9)';
      for (let k = 0; k < 4; k++) {
        const x = ax + ((k * 30 + t * 10 + ax) % 80) - 16,
          y = 40 + k * 12;
        ell(c, x, y, 12, 4);
        ell(c, x + 8, y - 3, 8, 4);
      }
    });
    campFire(c, 128, 118, t, true);
    dcParty(c, t, {});
  },
  storm(c, t) {
    const fl = t % 2.2 < 0.08;
    dcArches(c, t, '#9a9aac', (c, t, ax) => {
      c.fillStyle = fl ? '#c8d0e8' : '#2a3044';
      c.fillRect(ax, 18, 48, 72);
      c.strokeStyle = 'rgba(160,180,220,.6)';
      for (let k = 0; k < 10; k++) {
        const x = ax + ((k * 13 + t * 60) % 56) - 4,
          y = 18 + ((k * 23 + t * 120) % 72);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - 3, y + 7);
        c.stroke();
      }
      if (fl) {
        c.strokeStyle = '#fff';
        c.beginPath();
        c.moveTo(ax + 30, 18);
        c.lineTo(ax + 22, 44);
        c.lineTo(ax + 30, 52);
        c.lineTo(ax + 20, 90);
        c.stroke();
      }
    });
    campFire(c, 128, 118, t, true);
    dcParty(c, t, {});
    if (fl) {
      c.fillStyle = 'rgba(255,255,255,.18)';
      c.fillRect(0, 0, W, H);
    }
  },
  thunder(c, t) {
    dcArches(c, t, '#8a8aa0', (c, t, ax) => {
      c.fillStyle = '#2a1e44';
      c.fillRect(ax, 18, 48, 72);
      c.fillStyle = '#3a3a44';
      c.fillRect(ax + 22, 30, 3, 60);
      if ((t * 3 + ax) % 1 < 0.5) {
        c.strokeStyle = '#e0c8ff';
        c.beginPath();
        let x = ax + 23,
          y = 30;
        c.moveTo(x, y);
        for (let k = 0; k < 5; k++) {
          x += (cRand(k + Math.floor(t * 6)) - 0.5) * 10;
          y -= 4;
          c.lineTo(x, y);
        }
        c.stroke();
      }
    });
    campFire(c, 128, 118, t, true);
    dcParty(c, t, {});
    for (let k = 0; k < 6; k++) {
      if (cRand(k + Math.floor(t * 8)) > 0.6) {
        c.fillStyle = '#ffe14a';
        c.fillRect(Math.round(cRand(k * 3) * W), Math.round(20 + cRand(k * 5) * 70), 1, 1);
      }
    }
  },
  star(c, t) {
    dcArches(c, t, '#6a6a88', (c, t, ax) => {
      c.fillStyle = '#08081a';
      c.fillRect(ax, 18, 48, 72);
      for (let k = 0; k < 26; k++) {
        const x = ax + ((cRand(k + ax) * 48 + t * 3) % 48),
          y = 18 + cRand(k * 7 + ax) * 72,
          b = 0.5 + 0.5 * Math.sin(t * 3 + k);
        c.fillStyle = `rgba(255,255,240,${b})`;
        c.fillRect(Math.round(x), Math.round(y), 1, 1);
      }
      const gl = c.createRadialGradient(ax + 24, 50, 2, ax + 24, 50, 26);
      gl.addColorStop(0, 'rgba(180,120,255,.35)');
      gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gl;
      c.fillRect(ax, 18, 48, 72);
    });
    campFire(c, 128, 118, t, true);
    dcParty(c, t, {});
  },
  void(c, t) {
    dcArches(c, t, '#4a4a5a', (c, t, ax) => {
      c.fillStyle = '#000';
      c.fillRect(ax, 18, 48, 72);
      c.strokeStyle = 'rgba(160,90,220,.6)';
      c.beginPath();
      for (let k = 0; k < 40; k++) {
        const a = k * 0.4 + t,
          r = k * 0.5;
        const x = ax + 24 + Math.cos(a) * r,
          y = 54 + Math.sin(a) * r * 0.7;
        k ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
      c.fillStyle = '#2a2a34';
      for (let k = 0; k < 3; k++) {
        c.fillRect(Math.round(ax + 8 + k * 14), Math.round(40 + Math.sin(t + k + ax) * 6), 5, 4);
      }
    });
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.fillRect(0, 0, W, H);
    campFire(c, 128, 118, t, true);
    dcParty(c, t, {});
  },
  gloam(c, t) {
    dcCave(c, t, '#120c1a', '#2a1e3a', '#241c30');
    c.fillStyle = '#1a1424';
    for (const [x, h] of [
      [20, 30],
      [60, 40],
      [200, 36],
      [240, 28],
    ]) {
      c.fillRect(x - 10, 100 - h, 20, h);
      c.beginPath();
      c.moveTo(x - 12, 100 - h);
      c.lineTo(x, 100 - h - 16);
      c.lineTo(x + 12, 100 - h);
      c.fill();
      c.fillStyle = '#ffd34a';
      c.fillRect(x - 2, 100 - h + 8, 3, 4);
      c.fillStyle = '#1a1424';
    }
    c.fillStyle = '#241c30';
    c.fillRect(0, 100, W, 44);
    campFire(c, 128, 118, t, true);
    dcParty(c, t, {});
    for (let k = 0; k < 8; k++) {
      const ph = (t * 0.15 + k / 8) % 1,
        x = cRand(k) * W + Math.sin(t * 0.8 + k) * 10,
        y = 96 - ph * 90;
      c.fillStyle = `rgba(180,140,255,${Math.sin(ph * Math.PI)})`;
      c.beginPath();
      c.ellipse(x, y, 1.5, 3, 0, 0, 7);
      c.fill();
      c.fillStyle = `rgba(240,220,255,${Math.sin(ph * Math.PI)})`;
      c.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  },
  cave(c, t) {
    dcCave(c, t, '#1a1a22', '#3a3a44', '#2a2a34');
    campFire(c, 128, 118, t, true);
    dcParty(c, t, {});
  },
};
function dungeonCampScene(ms) {
  const th = dcTheme(),
    T0 = S.t;
  S._dcText = DC_TEXT[th];
  return addFx(ms || 5600, (c, p) => {
    const a = p < 0.1 ? p / 0.1 : p > 0.9 ? (1 - p) / 0.1 : 1,
      t = S.t - T0;
    c.save();
    zOver();
    c.globalAlpha = a;
    try {
      DC_DRAW[th](c, t);
    } catch (e) {
      errNote(e, 42);
    }
    c.globalAlpha = 1;
    c.restore();
  });
}
