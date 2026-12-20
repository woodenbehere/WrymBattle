/* v3.56.1: a battle on the world map uses the ground you were standing on, not the monster's home turf */
Object.assign(BGS, {
  beach: { sky: ['#4a86d8', '#bfe0f4'], far: '#3a78c0', g: ['#e8d49a', '#b89a5a'], spk: ['#f4e6b8', '#c8a868'] },
});
function landBg(b) {
  const LAND = { plains: 1, forest: 1, desert: 1, hills: 1, ash: 1 };
  if (!LAND[b] || !S || S.battleReturn !== 'map' || !S.world || !WORLD || !WORLD.at) return b;
  if (S.flags && ((S.flags.ship && S.flags.ship.boarded) || (S.flags.boat && S.flags.boat.boarded))) return b;
  const t = WORLD.at(Math.floor(S.world.x / TS), Math.floor(S.world.y / TS));
  return t === T_GRASS
    ? 'plains'
    : t === T_FOREST
      ? 'forest'
      : t === T_DESERT
        ? 'desert'
        : t === T_SAND
          ? 'beach'
          : t === T_HILLS
            ? 'hills'
            : t === T_ASH
              ? 'ash'
              : b;
}
function makeFieldBg(theme) {
  const T = BGS[theme],
    b = bg.getContext('2d');
  let g = b.createLinearGradient(0, 0, 0, 50);
  g.addColorStop(0, T.sky[0]);
  g.addColorStop(1, T.sky[1]);
  b.fillStyle = g;
  b.fillRect(0, 0, W, 50);
  if (!T.cave) {
    b.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 5; i++) {
      const x = rnd(0, W),
        y = rnd(4, 26);
      b.fillRect(x | 0, y | 0, rnd(14, 30) | 0, 2);
      b.fillRect((x + 4) | 0, (y - 1) | 0, rnd(6, 14) | 0, 1);
    }
  }
  b.fillStyle = T.far;
  b.beginPath();
  b.moveTo(0, 50);
  for (let x = 0; x <= W; x += 4) b.lineTo(x, 44 - Math.abs(Math.sin(x * 0.04 + 1)) * 8 - Math.sin(x * 0.13) * 2);
  b.lineTo(W, 50);
  b.closePath();
  b.fill();
  if (theme === 'forest') {
    b.fillStyle = '#10261a';
    for (let x = -4; x < W; x += 9) {
      const hgt = rnd(12, 22);
      b.beginPath();
      b.moveTo(x, 48);
      b.lineTo(x + 5, 48 - hgt);
      b.lineTo(x + 10, 48);
      b.closePath();
      b.fill();
    }
  }
  if (T.cave) {
    for (let x = -2; x < W; x += rnd(5, 12)) {
      const hh = rnd(6, 22),
        ww = rnd(3, 6);
      b.fillStyle = T.far;
      b.beginPath();
      b.moveTo(x, 0);
      b.lineTo(x + ww, 0);
      b.lineTo(x + ww / 2, hh);
      b.closePath();
      b.fill();
    }
    for (let i = 0; i < 14; i++) {
      b.fillStyle = pick(T.spk);
      b.fillRect(rnd(0, W) | 0, rnd(2, 40) | 0, 1, 1);
    }
  }
  g = b.createLinearGradient(0, 46, 0, H);
  g.addColorStop(0, T.g[0]);
  g.addColorStop(1, T.g[1]);
  b.fillStyle = g;
  b.fillRect(0, 46, W, H - 46);
  for (let i = 0; i < 380; i++) {
    const y = rnd(48, H),
      x = rnd(0, W);
    b.fillStyle = pick(T.spk);
    b.fillRect(x | 0, y | 0, 1 + (((y - 46) / 40) | 0), 1);
  }
  if (theme === 'desert') {
    b.strokeStyle = '#c49a50';
    for (let k = 0; k < 6; k++) {
      const y = rnd(60, H);
      b.beginPath();
      for (let x = 0; x <= W; x += 6) b.lineTo(x, y + Math.sin(x * 0.05 + k) * 3);
      b.stroke();
    }
  }
  if (theme === 'hills') {
    for (let k = 0; k < 10; k++) {
      const x = rnd(0, W),
        y = rnd(56, H),
        r = rnd(2, 5);
      b.fillStyle = '#55554a';
      b.fillRect(x | 0, y | 0, (r * 2) | 0, r | 0);
      b.fillStyle = '#9a9a88';
      b.fillRect(x | 0, y | 0, (r * 2) | 0, 1);
    }
  }
}
