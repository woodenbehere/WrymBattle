/* v3.108: camping matches the weather: clouds over the stars, rain drumming on the tent, and lightning in a storm */
function campSky(c, t, w) {
  if (w === 'clear') return;
  const heavy = w !== 'cloudy';
  if (heavy) {
    const g = c.createLinearGradient(0, 0, 0, 70);
    g.addColorStop(0, w === 'storm' ? 'rgba(22,24,34,.97)' : 'rgba(34,38,52,.94)');
    g.addColorStop(0.75, w === 'storm' ? 'rgba(22,24,34,.9)' : 'rgba(34,38,52,.82)');
    g.addColorStop(1, 'rgba(34,38,52,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, 70);
  }
  const n = heavy ? 14 : 9;
  for (let k = 0; k < n; k++) {
    const sp = heavy ? 7 : 4,
      x = ((cRand(k + 300) * (W + 80) + t * sp * (1 + cRand(k + 7))) % (W + 80)) - 40,
      y = 4 + cRand(k + 40) * (heavy ? 34 : 40),
      rx = 22 + cRand(k + 11) * 22,
      ry = 6 + cRand(k + 19) * 5;
    c.fillStyle = heavy ? (k % 2 ? '#2a2e3e' : '#343a4c') : k % 2 ? 'rgba(60,66,96,.92)' : 'rgba(78,84,116,.9)';
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, 7);
    c.fill();
    c.fillStyle = heavy ? '#3e4458' : 'rgba(110,116,150,.55)';
    c.beginPath();
    c.ellipse(x - 4, y - 3, rx * 0.6, ry * 0.55, 0, 0, 7);
    c.fill();
  }
  /* the treeline goes back in front of the clouds */
  c.fillStyle = '#0b1a10';
  for (let x = -6; x < W + 10; x += 13) {
    const hh = 18 + cRand(x) * 14;
    c.beginPath();
    c.moveTo(x, 92);
    c.lineTo(x + 7, 92 - hh);
    c.lineTo(x + 14, 92);
    c.fill();
  }
}
function campWeather(c, t, w) {
  if (w !== 'rain' && w !== 'storm') return;
  if (season() === 'Winter') {
    const bl = w === 'storm',
      N = bl ? 150 : 90;
    c.save();
    c.globalAlpha *= 0.9;
    c.fillStyle = '#ffffff';
    for (let k = 0; k < N; k++) {
      const sp = 14 + cRand(k + 500) * 18 * (bl ? 1.6 : 1),
        y = ((cRand(k + 600) * (H + 10) + t * sp) % (H + 10)) - 5,
        x = (cRand(k + 700) * (W + 20) + t * (bl ? -40 : -6) + Math.sin(t * 1.2 + k) * 5) % (W + 20);
      const xx = x < -10 ? x + W + 20 : x,
        s = cRand(k + 800) < 0.3 ? 2 : 1;
      c.fillRect(Math.round(xx), Math.round(y), s, s);
    }
    c.fillStyle = 'rgba(240,246,255,.85)';
    c.fillRect(0, H - 10, W, 10);
    for (let x = 0; x < W; x += 6) c.fillRect(x, H - 11 - Math.round(cRand(x + 1300) * 2), 5, 2);
    c.restore();
    if (bl) {
      c.fillStyle = `rgba(230,238,255,${0.15 + 0.1 * Math.sin(t * 2)})`;
      c.fillRect(0, 0, W, H);
    }
    return;
  }
  const storm = w === 'storm',
    N = storm ? 130 : 80,
    slant = storm ? 0.45 : 0.18,
    len = storm ? 9 : 7,
    v = storm ? 230 : 180;
  c.save();
  c.globalAlpha *= 0.75;
  c.strokeStyle = '#a8c0e8';
  c.lineWidth = 1;
  c.beginPath();
  for (let k = 0; k < N; k++) {
    const y = ((cRand(k + 500) * (H + 20) + t * v * (0.8 + cRand(k + 600) * 0.4)) % (H + 20)) - 10,
      x = (cRand(k + 700) * (W + 40) - t * v * slant) % (W + 40);
    const xx = x < -20 ? x + W + 40 : x;
    c.moveTo(Math.round(xx), Math.round(y));
    c.lineTo(Math.round(xx - len * slant), Math.round(y + len));
  }
  c.stroke();
  c.restore();
  c.fillStyle = 'rgba(190,210,240,.7)';
  for (let k = 0; k < (storm ? 22 : 14); k++) {
    const ph = (t * 3 + cRand(k + 800) * 5) % 1,
      x = Math.round(cRand(k + 900) * W),
      y = Math.round(98 + cRand(k + 950) * 44);
    if (ph < 0.35) {
      const r = 1 + Math.round(ph * 6);
      c.fillRect(x - r, y, 1, 1);
      c.fillRect(x + r, y, 1, 1);
      c.fillRect(x, y - 1, 1, 1);
    }
  }
  if (storm) {
    const P = 2.6,
      cyc = Math.floor(t / P),
      ph = t - cyc * P,
      at = 0.4 + cRand(cyc + 1000) * 1.4;
    if (ph >= at && ph < at + 0.45) {
      const q = (ph - at) / 0.45,
        fl = q < 0.12 ? 1 : q < 0.22 ? 0.2 : q < 0.32 ? 0.8 : Math.max(0, 1 - q) * 0.5;
      c.fillStyle = `rgba(230,236,255,${fl * 0.55})`;
      c.fillRect(0, 0, W, H);
      if (q < 0.35) {
        let x = 40 + cRand(cyc + 1100) * (W - 80),
          y = 0;
        c.strokeStyle = '#ffffff';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x, y);
        while (y < 84) {
          x += (cRand(cyc * 7 + y) - 0.5) * 16;
          y += 8 + cRand(cyc + y) * 6;
          c.lineTo(x, y);
        }
        c.stroke();
        c.lineWidth = 1;
      }
    }
  }
}
hook(
  'campScene',
  'v3.111: v3.108: camping matches the weather: clouds…',
  cs0 =>
    function (ms) {
      const outdoors = S.scene === 'map' || (S.scene === 'castle' && IM && OUTDOOR.has(IM.id));
      const w = outdoors ? wxType() : 'clear';
      if (w === 'clear') return cs0(ms);
      const kind = pick(CAMP_SCENES),
        T0 = S.t;
      say(
        campCaption(kind) +
          ((season() === 'Winter'
            ? {
                cloudy: ' Clouds hide the stars tonight.',
                rain: ' Snow settles softly on the tent.',
                storm: ' A blizzard howls around the camp.',
              }
            : {
                cloudy: ' Clouds hide the stars tonight.',
                rain: ' Rain drums on the tent.',
                storm: ' Thunder rolls over the camp.',
              })[w] || '')
      );
      return addFx(ms || 5600, (c, p) => {
        const a = p < 0.1 ? p / 0.1 : p > 0.9 ? (1 - p) / 0.1 : 1,
          t = S.t - T0;
        c.save();
        zOver();
        c.globalAlpha = a;
        campBackdrop(c, t, a);
        campSky(c, t, w);
        try {
          CAMP_DRAW[kind](c, t);
        } catch (e) {
          errNote(e, 70);
        }
        campWeather(c, t, w);
        c.globalAlpha = 1;
        c.restore();
      });
    }
);
