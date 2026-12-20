/* v3.149: a rainy (or snowy) night in camp: Senna calls her Golem, it raises an earthen shelter over the party, and they sleep dry */
function campGolem(c, gx, gy, t, rise, lift) {
  /* a squat stone golem; rise 0..1 pulls it up out of the ground, lift 0..1 raises its arms */
  const y = Math.round(gy + (1 - rise) * 30);
  c.save();
  c.beginPath();
  c.rect(gx - 20, gy - 40, 40, 40 + 2);
  c.clip();
  const D = '#5a4030',
    M = '#7a5a3c',
    L = '#9a7a54',
    moss = '#5a7a3a',
    breathe = Math.round(Math.sin(t * 2) * 0.6);
  c.fillStyle = D;
  c.fillRect(gx - 8, y - 8, 6, 8);
  c.fillRect(gx + 2, y - 8, 6, 8); /* legs */
  c.fillStyle = M;
  c.fillRect(gx - 10, y - 22 + breathe, 20, 15);
  c.fillStyle = L;
  c.fillRect(gx - 10, y - 22 + breathe, 20, 3);
  c.fillStyle = D;
  c.fillRect(gx - 3, y - 16 + breathe, 6, 1);
  c.fillRect(gx - 6, y - 12 + breathe, 3, 1);
  c.fillRect(gx + 4, y - 13 + breathe, 2, 1);
  c.fillStyle = moss;
  c.fillRect(gx - 10, y - 22 + breathe, 4, 1);
  c.fillRect(gx + 5, y - 22 + breathe, 3, 1);
  const ay = Math.round(y - 18 - lift * 12 + breathe);
  c.fillStyle = M;
  c.fillRect(gx - 15, ay, 5, 11);
  c.fillRect(gx + 10, ay, 5, 11);
  c.fillStyle = L;
  c.fillRect(gx - 15, ay, 5, 2);
  c.fillRect(gx + 10, ay, 5, 2); /* arms */
  c.fillStyle = M;
  c.fillRect(gx - 5, y - 29 + breathe, 10, 7);
  c.fillStyle = L;
  c.fillRect(gx - 5, y - 29 + breathe, 10, 2); /* head */
  const gl = 0.7 + 0.3 * Math.sin(t * 5);
  c.fillStyle = `rgba(255,211,74,${gl})`;
  c.fillRect(gx - 3, y - 26 + breathe, 2, 2);
  c.fillRect(gx + 1, y - 26 + breathe, 2, 2);
  c.restore();
  if (rise > 0 && rise < 1) {
    c.fillStyle = 'rgba(150,120,90,.6)';
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.28 + t * 3;
      c.fillRect(Math.round(gx + Math.cos(a) * (10 + rise * 6)), Math.round(gy - 1 - Math.abs(Math.sin(a)) * 3), 2, 1);
    }
  }
}
function campShelterScene(c, t, w, a) {
  const snow = season() === 'Winter',
    L0 = 62,
    R0 = 210,
    TOP = 92,
    G = 122;
  const cast = Math.min(1, Math.max(0, (t - 0.3) / 1)),
    rise = Math.min(1, Math.max(0, (t - 1) / 1)),
    pil = Math.min(1, Math.max(0, (t - 1.9) / 0.6)),
    roof = Math.min(1, Math.max(0, (t - 2.4) / 0.9)),
    lift = t < 1.9 ? 0 : t < 3.3 ? 1 : Math.max(0, 1 - (t - 3.3) / 0.6),
    inside = t > 4.2,
    asleep = t > 5.2,
    walkX = t < 3.3 ? 214 : Math.round(214 - Math.min(1, (t - 3.3) / 0.9) * 24),
    tuck = Math.min(1, Math.max(0, (t - 4.4) / 0.6)),
    morrowUp = t > 4.2 && t < 5.2;
  const sleepers = [
    ['fighter', 86, 0],
    ['thief', 108, 0],
    ['white', 148, 1],
  ];
  const scene = () => {
    campFire(c, 128, 126, t, false);
    for (const [k, x, f] of sleepers) campSpr(c, k, x, G - 1, { lie: true, flip: f });
    /* Morrow sits up to tuck Senna in under a blanket, then lies back down */
    if (morrowUp) campSpr(c, 'black', 174, G, {});
    else campSpr(c, 'black', 170, G - 1, { lie: true, flip: 1 });
    if (inside) {
      campSpr(c, 'summoner', 192, G - 1, { lie: true, flip: 1 });
      if (tuck > 0) {
        const bw = Math.round(15 * tuck);
        c.fillStyle = '#5a3a7a';
        c.fillRect(196 - bw, G - 7, bw, 9);
        c.fillStyle = '#7a5a9a';
        c.fillRect(196 - bw, G - 7, bw, 2);
        c.fillStyle = '#4a2e66';
        for (let x = 196 - bw + 2; x < 196; x += 4) c.fillRect(x, G - 4, 1, 5);
        if (morrowUp) {
          c.fillStyle = '#5a3a7a';
          c.fillRect(178, G - 10, Math.max(1, 196 - bw - 178), 2);
        }
      }
    } else if (t >= 3.3) {
      const bob = Math.round(Math.abs(Math.sin(t * 10)));
      campSpr(c, 'summoner', walkX, G - bob, { flip: 1 });
    }
    if (asleep)
      for (let k = 0; k < 3; k++) {
        const ph = (t * 0.6 + k / 3) % 1;
        c.fillStyle = `rgba(220,230,255,${0.8 * (1 - ph)})`;
        c.font = '6px monospace';
        c.fillText('z', 100 + k * 30 + ph * 4, 108 - ph * 10);
      }
  };
  scene();
  /* Senna stands in the rain and calls the Golem */
  if (t < 3.3) {
    const sx = 214;
    campSpr(c, 'summoner', sx, G, { flip: 1 });
    if (cast > 0 && rise < 1) {
      for (let k = 0; k < 10; k++) {
        const a2 = (k / 10) * 6.28 + t * 4,
          r = 6 + cast * 8;
        c.fillStyle = k % 2 ? '#c9a074' : '#ffd34a';
        c.fillRect(Math.round(sx + Math.cos(a2) * r), Math.round(G - 10 + Math.sin(a2) * r * 0.5), 1, 1);
      }
    }
  }
  campGolem(c, 240, G + 2, t, rise, lift);
  campWeather(c, t, w);
  /* under the finished part of the roof it is dry: draw the camp again there, over the rain */
  const left = Math.round(R0 - (R0 - L0) * roof);
  if (roof > 0) {
    c.save();
    c.beginPath();
    c.rect(left, TOP + 6, R0 - left, H - TOP - 6);
    c.clip();
    campBackdrop(c, t, a);
    /* the back wall of the shelter: packed earth and stones */
    c.fillStyle = '#3a2a1e';
    c.fillRect(left, TOP + 7, R0 - left, G - TOP - 13);
    for (let k = 0; k < 40; k++) {
      const x = Math.round(L0 + cRand(k + 1400) * (R0 - L0)),
        y = Math.round(TOP + 9 + cRand(k + 1450) * (G - TOP - 18));
      c.fillStyle = k % 3 ? '#4a3828' : '#5a4632';
      c.fillRect(x, y, 3 + (k % 3), 2);
    }
    c.fillStyle = '#2a1e14';
    c.fillRect(left, G - 7, R0 - left, 1);
    c.fillStyle = 'rgba(30,22,16,.3)';
    c.fillRect(left, G - 6, R0 - left, H);
    scene();
    c.restore();
  }
  /* the earthen pillars and the slab roof the Golem raises */
  const ph = Math.round((G - TOP - 6) * pil);
  for (const px of [L0 + 2, R0 - 8]) {
    if (!ph) break;
    c.fillStyle = '#6a4e36';
    c.fillRect(px, G - ph, 6, ph);
    c.fillStyle = '#8a6a48';
    c.fillRect(px, G - ph, 2, ph);
    c.fillStyle = '#4a3626';
    c.fillRect(px + 5, G - ph, 1, ph);
  }
  if (roof > 0) {
    c.fillStyle = '#6a4e36';
    c.fillRect(left, TOP, R0 - left, 7);
    c.fillStyle = '#8a6a48';
    c.fillRect(left, TOP, R0 - left, 2);
    c.fillStyle = '#4a3626';
    c.fillRect(left, TOP + 6, R0 - left, 1);
    for (let x = left; x < R0; x += 9) {
      c.fillStyle = '#4a3626';
      c.fillRect(x, TOP + 2, 1, 4);
    }
    c.fillStyle = snow ? '#e8eef8' : '#4a7a32';
    for (let x = left; x < R0; x += 3) c.fillRect(x, TOP - 1, 2, snow ? 2 : 1);
    /* rain bursting on the roof and dripping off the eaves */
    if (!snow) {
      c.fillStyle = 'rgba(200,220,255,.85)';
      for (let k = 0; k < 14; k++) {
        const q = (t * 3 + cRand(k + 1200) * 5) % 1,
          x = Math.round(left + cRand(k + 1300) * (R0 - left));
        if (x >= left && q < 0.3) {
          c.fillRect(x - 1, TOP - 2, 1, 1);
          c.fillRect(x + 1, TOP - 2, 1, 1);
          c.fillRect(x, TOP - 3, 1, 1);
        }
      }
      if (roof >= 1)
        for (const ex of [L0, R0])
          for (let k = 0; k < 2; k++) {
            const q = (t * 1.6 + k * 0.5 + ex) % 1;
            c.fillRect(ex + (ex === L0 ? -1 : 0), Math.round(TOP + 7 + q * (G - TOP - 7)), 1, 2);
          }
    }
  }
}
hook(
  'campScene',
  'v3.138: v3.149: a rainy (or snowy) night in camp: Senna…',
  cs1 =>
    function (ms) {
      const outdoors = S.scene === 'map' || (S.scene === 'castle' && IM && OUTDOOR.has(IM.id));
      const w = outdoors ? wxType() : 'clear';
      if ((w !== 'rain' && w !== 'storm') || !campHero('summoner')) return cs1(ms);
      const T0 = S.t,
        snow = season() === 'Winter';
      say(
        `Senna calls her Golem. It heaves up an earthen shelter, and the party sleeps dry while the ${snow ? (w === 'storm' ? 'blizzard howls' : 'snow falls') : w === 'storm' ? 'storm rages' : 'rain drums on the stone'}.`
      );
      return addFx(Math.max(ms || 0, 7200), (c, p) => {
        const a = p < 0.06 ? p / 0.06 : p > 0.94 ? (1 - p) / 0.06 : 1,
          t = S.t - T0;
        c.save();
        zOver();
        c.globalAlpha = a;
        campBackdrop(c, t, a);
        campSky(c, t, w);
        try {
          campShelterScene(c, t, w, a);
        } catch (e) {
          console.warn(e);
        }
        c.globalAlpha = 1;
        c.restore();
      });
    }
);
