/* ================= v3.222.1: the diner floors you buy show in the isometric diners ================= */
for (const id of Object.keys(MAPS)) if (/^diner_/.test(id) && MAPS[id].isoRooms) MAPS[id].isoRooms[0].n = id;
function isoDinerFloor(a, K, W, D, k) {
  const { q } = K,
    sh = pShade,
    T = (x0, z0, x1, z1, c) =>
      q(
        a,
        [
          [x0, 0, z0],
          [x1, 0, z0],
          [x1, 0, z1],
          [x0, 0, z1],
        ],
        c
      ),
    R = hdRand(77);
  if (k === 'A' || k === 'B') {
    const c = k === 'A' ? ['#1e1e24', '#ecebe4'] : ['#b8323a', '#f2e6cf'];
    for (let z = 0, i = 0; z < D; z += 0.5, i++)
      for (let x = 0, j = 0; x < W; x += 0.5, j++) T(x, z, x + 0.5, z + 0.5, c[(i + j) % 2]);
    for (let z = 0; z <= D; z += 0.5) a.L([K.P(0, 0, z), K.P(W, 0, z)], 0.25, k === 'A' ? '#5a5a60' : '#c8a890');
    for (let x = 0; x <= W; x += 0.5) a.L([K.P(x, 0, 0), K.P(x, 0, D)], 0.25, k === 'A' ? '#5a5a60' : '#c8a890');
    return;
  }
  if (k === 'C') {
    T(0, 0, W, D, '#d9cdb8');
    for (let z = 0, i = 0; z < D; z += 0.5, i++)
      for (let x = 0, j = 0; x < W; x += 0.5, j++) {
        const c = ['#b8643c', '#a85a34', '#c06c42'][(i * 7 + j * 3) % 3];
        T(x + 0.04, z + 0.04, x + 0.46, z + 0.46, c);
        T(x + 0.04, z + 0.04, x + 0.46, z + 0.1, sh(c, 0.12));
      }
    return;
  }
  if (k === 'D') {
    T(0, 0, W, D, '#8a5a30');
    for (let z = 0, r = 0; z < D; z += 0.5, r++)
      for (let x = 0, i = 0; x < W; x += 0.25, i++) {
        const c = ['#b07a44', '#a06c3a', '#b8844a'][(i + r) % 3],
          up = i % 2 === 0;
        q(
          a,
          (up
            ? [
                [x, 0, z + 0.5],
                [x + 0.25, 0, z + 0.5],
                [x + 0.5, 0, z],
                [x + 0.25, 0, z],
              ]
            : [
                [x, 0, z],
                [x + 0.25, 0, z],
                [x + 0.5, 0, z + 0.5],
                [x + 0.25, 0, z + 0.5],
              ]
          ).map(p => [Math.min(W, p[0]), p[1], p[2]]),
          c
        );
      }
    for (let z = 0; z <= D; z += 0.5) a.L([K.P(0, 0, z), K.P(W, 0, z)], 0.3, '#6a4222');
    return;
  }
  if (k === 'E') {
    T(0, 0, W, D, '#efe4c8');
    for (let z = 0, i = 0; z < D; z++, i++)
      for (let x = 0, j = 0; x < W; x++, j++) {
        const c = (i + j) % 2 ? '#2a8a82' : '#1f6e68';
        q(
          a,
          [
            [x + 0.5, 0, z + 0.06],
            [x + 0.94, 0, z + 0.5],
            [x + 0.5, 0, z + 0.94],
            [x + 0.06, 0, z + 0.5],
          ],
          c
        );
        q(
          a,
          [
            [x + 0.5, 0, z + 0.2],
            [x + 0.62, 0, z + 0.5],
            [x + 0.5, 0, z + 0.5],
            [x + 0.38, 0, z + 0.5],
          ],
          sh(c, 0.15)
        );
      }
    return;
  }
  if (k === 'F') {
    T(0, 0, W, D, '#4e5056');
    const cols = ['#9a9ca2', '#8a8c92', '#a6a8ae', '#7e8086'];
    for (let z = 0, r = 0; z < D; z += 0.6, r++) {
      let x = -(r % 2) * 0.4;
      while (x < W) {
        const w = 0.6 + R() * 0.7,
          x0 = Math.max(0, x) + 0.04,
          x1 = Math.min(W, x + w) - 0.04,
          z1 = Math.min(D, z + 0.6) - 0.04;
        if (x1 > x0) {
          const c = cols[Math.floor(R() * 4)];
          T(x0, z + 0.04, x1, z1, c);
          T(x0, z + 0.04, x1, z + 0.12, sh(c, 0.12));
        }
        x += w;
      }
    }
    return;
  }
}
hook(
  'isoShell',
  'v3.222.1: the diner floors you buy show in the iso',
  is0 =>
    function (a, K, v, S, o) {
      const r = is0.apply(this, arguments);
      try {
        const t = IM && IM.dinerTown,
          Dn = t && dinerOf(t),
          k = Dn && Dn.floor;
        if (k && k !== 'wood' && ISO_PR && /^diner_/.test(ISO_PR.n)) isoDinerFloor(a, K, v.W, v.D, k);
      } catch (e) {
        errNote(e, 'iso-floor');
      }
      return r;
    }
);
dOv.addEventListener(
  'click',
  e => {
    if (!e.target.closest('[data-dfloor]')) return;
    for (const k in HOMEART) if (/^diner_/.test(k)) delete HOMEART[k];
  },
  true
);
