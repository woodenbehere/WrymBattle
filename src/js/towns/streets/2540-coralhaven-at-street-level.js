/* ================= v3.217: Coralhaven at street level — hand-painted street scenes in the style of the old adventure games ================= */
const ST_FLOOR = 98,
  ST_BOT = 141;
const ST_SCENES = {
  quay: {
    name: 'The Quay',
    left: 'north',
    right: 'chapel',
    bottom: 'leave',
    sea: true,
    doors: [
      { k: '4,14', x: 58, kind: 'inn' },
      { k: '10,14', x: 150, kind: 'guild' },
    ],
  },
  chapel: {
    name: 'Chapel Square',
    left: 'quay',
    right: 'south',
    doors: [
      { k: '19,13', x: 52, kind: 'diner' },
      { k: '25,14', x: 176, kind: 'chapel' },
    ],
  },
  north: {
    name: 'North Street',
    right: 'quay',
    doors: [
      { k: '4,6', x: 32, kind: 'weapon' },
      { k: '10,6', x: 94, kind: 'house', v: 0 },
      { k: '19,6', x: 160, kind: 'item' },
      { k: '25,6', x: 224, kind: 'house', v: 1 },
    ],
  },
  south: {
    name: 'South Street',
    left: 'chapel',
    doors: [
      { k: '4,22', x: 32, kind: 'house', v: 2 },
      { k: '10,22', x: 94, kind: 'armor' },
      { k: '19,22', x: 160, kind: 'house', v: 3 },
      { k: '25,22', x: 224, kind: 'magic' },
    ],
  },
};
const ST_OF_NPC = n => n._stS || (n._stS = n.y <= 8 ? 'north' : n.y >= 17 ? 'south' : n.x < 14 ? 'quay' : 'chapel');
const ST = { on: false, scene: 'quay', x: 128, y: 130, cache: {} };
function stActive() {
  return !!(S && S.scene === 'castle' && IM && typeof STOWNS !== 'undefined' && STOWNS[IM.id] && !S.cut);
}
function stDoorPos(k) {
  for (const id in ST_SCENES) {
    if ((ST_SCENES[id].town || 'coralhaven') !== IM.id) continue;
    const d = ST_SCENES[id].doors.find(q => q.k === k);
    if (d) return { id, d };
  }
  return null;
}
// #region painting
/* ---------- painting ---------- */
function stPaint(id) {
  const { sc, cv, g, sh, r } = stPaintCanvas(id);
  const { rect, ell, poly, line, lights, coral } = stPaintHelpers(g, sh, r);
  const { win, port, door, sign } = stPaintWindows(sh, rect, ell, line, lights);
  const { roofTile, chimney, ICON } = stPaintRoofs(sh, rect, ell, poly, line);
  const shop = stPaintTimberHouses(sh, rect, ell, poly, line, coral, win, port, door, sign, roofTile, chimney, ICON);
  /* ---------- per-scene layout ---------- */
  if (id === 'quay') {
    /* the open harbour behind, a pier and the lighthouse */
    stPaintQuay(r, rect, ell, poly, line, shop);
  } else if (id === 'chapel') {
    /* the Hero's Diner and the Chapel of the Tide, with Joseph and Mary among the flowers */
    stPaintChapel(r, rect, ell, poly, line, lights, door, sign, shop);
  } else {
    /* north and south streets: four lots, shops and homes mixed */
    stPaintOther(id, sc, rect, ell, poly, line, lights, shop);
  }
  /* palms at the scene edges */ return stPaintPalmsSceneEdges(id, cv, g, poly, line, lights);
}
/* part of stPaint */
function stPaintCanvas(id) {
  const sc = ST_SCENES[id],
    K = 3,
    cv = document.createElement('canvas');
  cv.width = W * K;
  cv.height = H * K;
  const g = cv.getContext('2d');
  g.setTransform(K, 0, 0, K, 0, 0);
  const sh = pShade;
  const R = dbgRng('st' + id),
    r = (a, b) => a + R() * (b - a);
  return { sc, cv, g, sh, r };
}
/* part of stPaint */
function stPaintHelpers(g, sh, r) {
  const rect = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    ell = (x, y, rx, ry, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 7);
      g.fill();
    },
    poly = (p, c) => {
      g.fillStyle = c;
      g.beginPath();
      p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
    },
    line = (p, w, c) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    };
  const lights = [];
  /* sky */ const sk = g.createLinearGradient(0, 0, 0, 70);
  sk.addColorStop(0, '#5aa8e8');
  sk.addColorStop(1, '#c8ecff');
  g.fillStyle = sk;
  g.fillRect(0, 0, W, ST_FLOOR);
  for (let i = 0; i < 4; i++) {
    const x = r(0, W),
      y = r(6, 26);
    ell(x, y, r(10, 18), r(3, 5), '#ffffff');
    ell(x + 7, y - 2, r(6, 10), r(3, 4), '#f4faff');
  }
  /* the sea glimpsed between buildings */ g.fillStyle = '#3a9ad8';
  g.fillRect(0, 60, W, ST_FLOOR - 60);
  for (let i = 0; i < 40; i++)
    line(
      [
        [r(0, W), r(62, ST_FLOOR - 2)],
        [0, 0],
      ].map((p, j, a) => (j ? [a[0][0] + 4, a[0][1]] : p)),
      0.4,
      'rgba(255,255,255,.5)'
    );
  /* the street: sandy cobbles with perspective */
  rect(0, ST_FLOOR, W, H - ST_FLOOR, '#b09878');
  for (let row = 0; row < 14; row++) {
    const t = row / 14,
      y = ST_FLOOR + 2 + (H - ST_FLOOR) * t * t * 1.02,
      sz = 2.4 + t * 5;
    for (let x = -4 + (row % 2) * sz; x < W + 6; x += sz * 2.1)
      ell(
        x + r(-0.6, 0.6),
        y,
        sz,
        1 + t * 2.2,
        ['#c0a888', '#a08868', '#c8b090', '#b8a080'][(row + Math.floor(x)) % 4]
      );
  }
  for (let i = 0; i < 60; i++) ell(r(0, W), r(ST_FLOOR + 2, H), r(0.4, 1), r(0.3, 0.6), '#e8d8b0');
  const coral = (x, y, w, h, c) => {
    rect(x, y, w, h, c);
    for (let i = 0; i < (w * h) / 30; i++)
      ell(x + r(1, w - 1), y + r(1, h - 1), r(0.8, 2.2), r(0.5, 1.4), sh(c, r(-0.12, 0.06)));
    for (let i = 0; i < (w * h) / 110; i++) ell(x + r(2, w - 2), y + r(2, h - 2), 0.6, 0.6, '#f8e8d8');
  };
  return { rect, ell, poly, line, lights, coral };
}
/* part of stPaint */
function stPaintWindows(sh, rect, ell, line, lights) {
  const win = (x, y, w, h, sh2) => {
    rect(x - 2.6, y, 2.6, h, sh2 || '#2a6a8a');
    rect(x + w, y, 2.6, h, sh2 || '#2a6a8a');
    rect(x - 1, y - 1, w + 2, h + 1, '#6a4428');
    ell(x + w / 2, y, w / 2 + 1, 4, '#6a4428');
    ell(x + w / 2, y, w / 2, 3.2, '#86c8e8');
    rect(x, y, w, h - 1, '#86c8e8');
    line(
      [
        [x + w / 2, y - 3],
        [x + w / 2, y + h],
      ],
      0.7,
      '#6a4428'
    );
    line(
      [
        [x, y + h / 2],
        [x + w, y + h / 2],
      ],
      0.7,
      '#6a4428'
    );
    line(
      [
        [x + 1.5, y + 1.5],
        [x + 4, y + 4],
      ],
      0.7,
      'rgba(255,255,255,.7)'
    );
    rect(x - 2, y + h - 1, w + 4, 2, '#c8b8a0');
    lights.push([x + w / 2, y + h / 2, 14]);
  };
  const port = (x, y) => {
    ell(x, y, 4, 4, '#8a6a42');
    ell(x, y, 3, 3, '#86c8e8');
    ell(x - 1, y - 1, 0.8, 0.8, '#ffffff');
    lights.push([x, y, 10]);
  };
  const door = (x, c = '#7a4a24') => {
    const y = ST_FLOOR;
    rect(x - 8, y - 24, 16, 24, '#5a3418');
    ell(x, y - 24, 8, 5, '#5a3418');
    rect(x - 6, y - 22, 12, 22, c);
    ell(x, y - 22, 6, 3.6, c);
    line(
      [
        [x, y - 25],
        [x, y],
      ],
      0.7,
      sh(c, -0.3)
    );
    ell(x + 3.4, y - 11, 0.9, 0.9, '#ffd34a');
    for (let k = 0; k < 2; k++) rect(x - 10 - k * 2, y + k * 2, 20 + k * 4, 2, sh('#a89880', -k * 0.1));
  };
  const sign = (x, y, draw, c = '#f4e4c0') => {
    line(
      [
        [x - 8, y - 6],
        [x + 8, y - 6],
      ],
      0.9,
      '#2a1a10'
    );
    line(
      [
        [x - 5, y - 6],
        [x - 5, y - 3],
      ],
      0.5,
      '#2a1a10'
    );
    line(
      [
        [x + 5, y - 6],
        [x + 5, y - 3],
      ],
      0.5,
      '#2a1a10'
    );
    rect(x - 7, y - 3, 14, 10, '#6a4428');
    rect(x - 6, y - 2, 12, 8, c);
    draw(x, y + 2);
  };
  return { win, port, door, sign };
}
/* part of stPaint */
function stPaintRoofs(sh, rect, ell, poly, line) {
  const roofTile = (x0, x1, yb, h, c, flat) => {
    poly(
      [
        [x0 - 4, yb],
        [x1 + 4, yb],
        [x1 - 4, yb - h],
        [x0 + 4, yb - h],
      ],
      c
    );
    for (let y = yb - 2; y > yb - h; y -= 2.6)
      line(
        [
          [x0 - 2 + (yb - y) * 0.5, y],
          [x1 + 2 - (yb - y) * 0.5, y],
        ],
        0.5,
        sh(c, -0.18)
      );
    line(
      [
        [x0 - 4, yb],
        [x1 + 4, yb],
      ],
      1,
      sh(c, -0.3)
    );
  };
  const chimney = (x, y) => {
    rect(x, y - 10, 5, 10, '#a87a6a');
    rect(x - 0.6, y - 11, 6.2, 2, '#7a5a4a');
  };
  const ICON = {
    weapon: (x, y) => {
      line(
        [
          [x - 3, y + 3],
          [x + 3, y - 3],
        ],
        1,
        '#8a8a96'
      );
      line(
        [
          [x - 2.4, y + 0.6],
          [x - 0.6, y + 2.4],
        ],
        0.9,
        '#c8a040'
      );
    },
    armor: (x, y) => {
      poly(
        [
          [x - 3, y - 3],
          [x + 3, y - 3],
          [x + 3, y],
          [x, y + 3.4],
          [x - 3, y],
        ],
        '#3858c0'
      );
      line(
        [
          [x, y - 2.6],
          [x, y + 2.6],
        ],
        0.6,
        '#ffd34a'
      );
    },
    item: (x, y) => {
      ell(x, y + 1, 2.6, 2.6, '#e84a6a');
      rect(x - 0.8, y - 3, 1.6, 2.4, '#c8c8d4');
    },
    magic: (x, y) => {
      rect(x - 3, y - 2.4, 6, 5, '#7a3a9a');
      line(
        [
          [x, y - 2.4],
          [x, y + 2.6],
        ],
        0.5,
        '#ffd34a'
      );
    },
    inn: (x, y) => {
      rect(x - 3.6, y - 0.4, 7.2, 2.4, '#a82a2a');
      rect(x - 3.6, y - 2, 2.4, 2, '#ffffff');
    },
    guild: (x, y) => {
      line(
        [
          [x - 3, y - 3],
          [x + 3, y + 3],
        ],
        0.8,
        '#8a8a96'
      );
      line(
        [
          [x + 3, y - 3],
          [x - 3, y + 3],
        ],
        0.8,
        '#8a8a96'
      );
    },
  };
  return { roofTile, chimney, ICON };
}
/* part of stPaint */
function stPaintTimberHouses(sh, rect, ell, poly, line, coral, win, port, door, sign, roofTile, chimney, ICON) {
  const shop = (x0, w, wall, roof, kind, o = {}) => {
    const top = o.top || 26,
      x = x0;
    coral(x, top, w, ST_FLOOR - top, wall);
    rect(x, ST_FLOOR - 3, w, 3, sh(wall, -0.2));
    /* a timber gallery or an overhanging floor */ if (o.gallery) {
      rect(x, top + 28, w, 3, '#6a4428');
      for (let gx = x + 2; gx < x + w; gx += 5) rect(gx, top + 20, 1.4, 8, '#8a5a30');
      rect(x, top + 19, w, 2, '#6a4428');
    } else if (o.jetty) {
      rect(x - 3, top + 24, w + 6, 3, '#6a4428');
      for (let gx = x + 2; gx < x + w; gx += 8)
        line(
          [
            [gx, top + 27],
            [gx + 4, top + 33],
          ],
          1.2,
          '#6a4428'
        );
    }
    roofTile(x, x + w, top, o.roofH || 14, roof);
    if (o.chim) chimney(x + w - 12, top - 6);
    const wy = top + 6;
    if (w > 50) {
      win(x + 8, wy, 9, 9);
      win(x + w - 17, wy, 9, 9);
    } else {
      port(x + w / 2, wy + 4);
    }
    if (o.awning) {
      for (let i = 0; i < w - 6; i += 4)
        poly(
          [
            [x + 3 + i, ST_FLOOR - 31],
            [x + 7 + i, ST_FLOOR - 31],
            [x + 7 + i, ST_FLOOR - 26],
            [x + 3 + i, ST_FLOOR - 26],
          ],
          (i / 4) % 2 ? '#f4f0e6' : o.awning
        );
    }
    if (o.flowers)
      for (const fx of [x + 6, x + w - 14]) {
        rect(fx, ST_FLOOR - 14, 9, 2, '#8a5a30');
        for (let k = 0; k < 4; k++)
          ell(fx + 1 + k * 2.4, ST_FLOOR - 14.6, 1.2, 1.2, ['#e84a6a', '#ffd34a', '#e8a0f0', '#ff8a4a'][k]);
      }
    if (!o.noside && w > 40) {
      for (const fx of [x + 5, x + w - 14]) win(fx + 2, ST_FLOOR - 20, 6, 7);
    }
    door(x + w / 2, o.doorC);
    if (ICON[kind]) sign(x + w / 2 + 16, top + 16, ICON[kind]);
  };
  return shop;
}
/* part of stPaint */
function stPaintQuay(r, rect, ell, poly, line, shop) {
  rect(0, 40, W, ST_FLOOR - 40, '#3a9ad8');
  for (let i = 0; i < 50; i++)
    line(
      [
        [r(100, W), r(42, ST_FLOOR - 2)],
        [0, 0],
      ].map((p, j, a) => (j ? [a[0][0] + 4, a[0][1]] : p)),
      0.4,
      'rgba(255,255,255,.5)'
    );
  ell(240, 40, 60, 4, '#7aa8c8');
  rect(226, 14, 10, 58, '#f4f0e6');
  for (let y = 20; y < 70; y += 10) rect(226, y, 10, 4, '#d84a3a');
  poly(
    [
      [224, 14],
      [238, 14],
      [231, 6],
    ],
    '#3a3a4a'
  );
  rect(227, 8, 8, 6, '#bfefff');
  ST.cacheLH = { x: 231, y: 11 };
  rect(176, 72, 60, 5, '#8a6a42');
  for (let x = 178; x < 236; x += 4)
    line(
      [
        [x, 72],
        [x, 77],
      ],
      0.4,
      '#5a4428'
    );
  for (const x of [180, 200, 220]) rect(x, 77, 2, 8, '#5a4428');
  poly(
    [
      [196, 84],
      [220, 84],
      [216, 90],
      [200, 90],
    ],
    '#a8402a'
  );
  rect(207, 68, 1, 16, '#5a4428');
  poly(
    [
      [208, 69],
      [216, 80],
      [208, 80],
    ],
    '#f4f0e6'
  );
  poly(
    [
      [140, 70],
      [160, 70],
      [157, 75],
      [143, 75],
    ],
    '#3a6aa8'
  );
  rect(150, 60, 1, 10, '#5a4428');
  shop(4, 108, '#f0b0a0', '#c8503a', 'inn', { top: 20, gallery: 1, chim: 1, flowers: 1, doorC: '#7a4a24' });
  shop(120, 60, '#e8a8a0', '#a82a2a', 'guild', { top: 34, jetty: 1, doorC: '#5a3a6a' });
  rect(186, 92, 28, 6, '#8a6a42');
  for (let k = 0; k < 5; k++)
    line(
      [
        [188, 86 + k * 1.4],
        [212, 86 + k * 1.4],
      ],
      0.3,
      '#6a5a3a'
    );
  for (let k = 0; k < 7; k++)
    line(
      [
        [188 + k * 4, 86],
        [188 + k * 4, 92],
      ],
      0.3,
      '#6a5a3a'
    );
  for (const x of [116, 192]) ell(x, ST_FLOOR + 2, 4, 5, '#7a4a24');
}
/* part of stPaint */
function stPaintChapel(r, rect, ell, poly, line, lights, door, sign, shop) {
  shop(4, 96, '#f4c8b0', '#e8906a', 'diner', { top: 30, awning: '#c84a3a', flowers: 1, chim: 1 });
  sign(52 + 16, 46, (x, y) => {
    ell(x, y, 3, 2, '#f4f0e6');
    ell(x, y - 0.4, 2, 1.2, '#e84a3a');
  });
  /* the chapel */ const cx = 176,
    cw = 72;
  rect(cx - cw / 2, 24, cw, ST_FLOOR - 24, '#f4f0e6');
  for (let y = 28; y < ST_FLOOR; y += 5)
    for (let x = cx - cw / 2 + ((y / 5) % 2) * 4; x < cx + cw / 2; x += 8)
      line(
        [
          [x, y],
          [x + 7, y],
        ],
        0.3,
        '#d8d0c0'
      );
  poly(
    [
      [cx - cw / 2 - 4, 24],
      [cx + cw / 2 + 4, 24],
      [cx, 6],
    ],
    '#4a6aa8'
  );
  rect(cx - 6, -4, 12, 30, '#f4f0e6');
  poly(
    [
      [cx - 8, -4],
      [cx + 8, -4],
      [cx, -16],
    ],
    '#3a5a9a'
  );
  line(
    [
      [cx, -26],
      [cx, -16],
    ],
    1,
    '#d8a840'
  );
  line(
    [
      [cx - 3, -22],
      [cx + 3, -22],
    ],
    1,
    '#d8a840'
  );
  for (const wx of [cx - 24, cx + 20]) {
    rect(wx - 4, 40, 9, 20, '#5a5a6a');
    const cols = ['#e84a4a', '#4a8ae8', '#ffd34a', '#5ad85a'];
    for (let i = 0; i < 8; i++) rect(wx - 3 + (i % 2) * 4, 41 + Math.floor(i / 2) * 4.6, 3.4, 4, cols[i % 4]);
    lights.push([wx, 50, 16]);
  }
  ell(cx, 34, 7, 7, '#5a5a6a');
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    poly(
      [
        [cx, 34],
        [cx + Math.cos(a) * 6, 34 + Math.sin(a) * 6],
        [cx + Math.cos(a + 1) * 6, 34 + Math.sin(a + 1) * 6],
      ],
      ['#e84a4a', '#4a8ae8', '#ffd34a', '#5ad85a', '#c84ae8', '#4ad8d8'][k]
    );
  }
  lights.push([cx, 34, 12]);
  door(cx, '#7a4a24');
  /* flower beds and statues */ for (const [bx, bw, cols] of [
    [116, 34, ['#ffffff', '#f4f0e0']],
    [214, 34, ['#e84a4a', '#d8283a']],
  ]) {
    rect(bx, ST_FLOOR - 6, bw, 6, '#7a5a3a');
    for (let i = 0; i < 14; i++) ell(bx + 2 + r(0, bw - 4), ST_FLOOR - 6 - r(0, 4), 1.4, 1.4, cols[i % 2]);
    for (let i = 0; i < 10; i++) ell(bx + 2 + r(0, bw - 4), ST_FLOOR - 4 - r(0, 3), 1.6, 1, '#3a8a3a');
  }
  const statue = (x, robe, mantle) => {
    rect(x - 5, ST_FLOOR - 6, 10, 6, '#c8c0b0');
    rect(x - 3, ST_FLOOR - 26, 6, 20, robe);
    poly(
      [
        [x - 4, ST_FLOOR - 22],
        [x + 4, ST_FLOOR - 22],
        [x + 5, ST_FLOOR - 6],
        [x - 5, ST_FLOOR - 6],
      ],
      mantle
    );
    ell(x, ST_FLOOR - 28, 2.6, 2.8, '#f4ece0');
    ell(x, ST_FLOOR - 30, 3.4, 1, 'rgba(255,220,120,.8)');
  };
}
/* part of stPaint */
function stPaintOther(id, sc, rect, ell, poly, line, lights, shop) {
  const lots = sc.doors,
    roofs = ['#d86a5a', '#4aa8a8', '#7a5ab0', '#e8906a', '#3a7ab8', '#5ab88a', '#c87a4a'],
    walls = ['#f0b8a8', '#f4c8b0', '#e8a8a0', '#f0c0b0'];
  lots.forEach((d, i) => {
    const x0 = d.x - 28,
      w = 56;
    if (d.kind === 'house')
      shop(x0 + 2, w - 4, walls[(i + d.v) % 4], roofs[(i * 3 + d.v) % 7], 'house', {
        top: 36 + (d.v % 2) * 6,
        chim: 1,
        flowers: d.v % 2 === 0,
        noside: d.v % 2 === 1,
      });
    else
      shop(x0 + 1, w - 2, walls[i % 4], roofs[(i * 2 + 1) % 7], d.kind, {
        top: 28,
        awning:
          d.kind === 'weapon' ? '#d84a3a' : d.kind === 'item' ? '#3a9a5a' : d.kind === 'armor' ? '#3a7ab8' : '#7a5ab0',
        jetty: d.kind === 'magic' || d.kind === 'weapon',
      });
  });
  for (const x of [61, 127, 193]) {
    line(
      [
        [x, ST_FLOOR],
        [x, ST_FLOOR - 30],
      ],
      1,
      '#3a3a40'
    );
    rect(x - 2.4, ST_FLOOR - 34, 5.8, 5, '#3a3a40');
    rect(x - 1.6, ST_FLOOR - 33, 4.2, 3.4, '#d8d0b0');
    lights.push([x + 0.5, ST_FLOOR - 31, 26]);
  }
  if (id === 'north') {
    rect(132, ST_FLOOR - 10, 22, 10, '#8a6a42');
    for (let i = 0; i < 22; i += 3)
      poly(
        [
          [132 + i, ST_FLOOR - 16],
          [135 + i, ST_FLOOR - 16],
          [135 + i, ST_FLOOR - 12],
          [132 + i, ST_FLOOR - 12],
        ],
        (i / 3) % 2 ? '#f4f0e6' : '#e84a4a'
      );
    for (let i = 0; i < 6; i++) ell(136 + i * 3, ST_FLOOR - 10, 1.4, 0.9, ['#c8c8d4', '#86b8d8', '#ffb04a'][i % 3]);
  } else {
    for (let k = 0; k < 4; k++)
      line(
        [
          [60, ST_FLOOR - 14 + k * 2],
          [70, ST_FLOOR - 14 + k * 2],
        ],
        0.3,
        '#6a5a3a'
      );
    line(
      [
        [60, ST_FLOOR - 15],
        [70, ST_FLOOR - 15],
      ],
      0.6,
      '#5a4428'
    );
    for (const x of [180, 186]) ell(x, ST_FLOOR + 1, 3.6, 4.4, '#7a4a24');
  }
}
/* part of stPaint */
function stPaintPalmsSceneEdges(id, cv, g, poly, line, lights) {
  const palm = (x, y, h) => {
    line(
      [
        [x, y],
        [x - 2, y - h * 0.5],
        [x + 2, y - h],
      ],
      2.4,
      '#8a6a42'
    );
    for (const [dx, dy] of [
      [-14, 3],
      [14, 4],
      [-10, 9],
      [11, 10],
      [0, -6],
      [-6, -3],
      [7, -2],
    ])
      poly(
        [
          [x + 2, y - h],
          [x + 2 + dx, y - h + dy],
          [x + 2 + dx * 0.7, y - h + 3 + dy],
        ],
        '#3a9a4a'
      );
  };
  if (id !== 'quay') palm(id === 'chapel' ? 252 : 254, ST_FLOOR + 2, 40);
  const vg = g.createLinearGradient(0, ST_FLOOR, 0, H);
  vg.addColorStop(0, 'rgba(0,0,0,.12)');
  vg.addColorStop(0.3, 'rgba(0,0,0,0)');
  g.fillStyle = vg;
  g.fillRect(0, ST_FLOOR, W, H - ST_FLOOR);
  return { cv, lights };
}
// #endregion
// #region entering, moving, drawing
/* ---------- entering, moving, drawing ---------- */
function stPlace(pos) {
  ST.on = true;
  let at = null;
  /* climbing out of a thieves' guild: beside its trapdoor (v3.272; it used to be the town gate) */
  const HT = S.flags.solo && pos && GUILD_HATCH[IM.id] && (IM.id === 'coralhaven' ? ST_HATCH : STOWNS[IM.id].hatch);
  if (HT && Math.floor(pos.x / CT) === GUILD_HATCH[IM.id][0] && Math.abs(Math.floor(pos.y / CT) - GUILD_HATCH[IM.id][1]) <= 1) {
    ST.scene = HT.scene;
    ST.x = HT.x + (HT.x > W / 2 ? -18 : 18);
    ST.y = Math.max(ST_FLOOR + 8, Math.min(ST_BOT - 4, HT.y));
    ST.shown = null;
    return;
  }
  if (pos) {
    const tx = Math.floor(pos.x / CT),
      ty = Math.floor(pos.y / CT) - 1;
    at = stDoorPos(tx + ',' + ty) || stDoorPos(tx + ',' + (ty + 1));
  }
  if (at) {
    ST.scene = at.id;
    ST.x = at.d.x;
    ST.y = ST_FLOOR + 8;
  } else {
    ST.scene = STOWNS[IM.id].entry;
    ST.x = 128;
    ST.y = ST_BOT - 2;
  }
  ST.shown = null;
}
function stGo(to, side) {
  /* Vesh, alone at night, stays in town (v3.272: he could walk out onto the world map, or into the mine) */
  if (S.flags.solo && (to === 'leave' || to.startsWith('link:'))) {
    ST.x = Math.max(10, Math.min(W - 10, ST.x));
    ST.y = Math.min(ST.y, ST_BOT - 2);
    if (performance.now() - (S.soloSayT || 0) > 2500) {
      S.soloSayT = performance.now();
      say('Vesh can’t leave town alone. Choose Return to bed when the night’s work is done.');
    }
    return;
  }
  if (to === 'leave') {
    ST.y = ST_BOT - 6;
    return leaveCastle();
  }
  if (to.startsWith('link:')) {
    const L = IM.links && IM.links[to.slice(5)];
    if (L) {
      ST.y = ST_BOT - 6;
      return enterInterior(L.to, { x: L.x * CT + 8, y: L.y * CT + 8 });
    }
    ST.y = ST_BOT;
    return;
  }
  ST.scene = to;
  ST.x = side < 0 ? W - 8 : 8;
  ST.shown = null;
  say(ST_SCENES[to].name);
}
function stNPCs() {
  return NPCS.filter(n => (!n.when || n.when()) && ST_OF_NPC(n) === ST.scene && !n.guard);
}
function stNpcPos(n) {
  if (n._st && n._st.scene === ST.scene) return n._st;
  const sc = ST_SCENES[ST.scene],
    h = ((n.x * 37 + n.y * 17) % 100) / 100;
  let x, y;
  if (n.mon === 'blank') {
    x = n.x < 25 ? 120 : 232;
    y = ST_FLOOR + 3;
  } else {
    x = 20 + ((n.x * 53 + n.y * 29) % 216);
    y = ST_FLOOR + 10 + h * 24;
    for (const d of sc.doors) if (Math.abs(d.x - x) < 14) x += 20;
  }
  n._st = { scene: ST.scene, x: Math.max(12, Math.min(244, x)), y };
  return n._st;
}
const stScale = y => 1.35 + ((y - ST_FLOOR) / (H - ST_FLOOR)) * 0.9;
/* (v3.217) walking a street scene: left and right along the street, up into doorways, off the ends to the next
   scene; bump into people to talk */
function streetWalk(dt) {
  const w = S.world;
  if (!S.paused && !S.lock) wanderNPCs(dt);
  if (S.paused || S.dlg || S.cut || S.lock) {
    w.moving = false;
    return;
  }
  let vx = 0,
    vy = 0;
  if (keys.arrowleft || keys.a) vx -= 1;
  if (keys.arrowright || keys.d) vx += 1;
  if (keys.arrowup || keys.w) vy -= 1;
  if (keys.arrowdown || keys.s) vy += 1;
  if (steer) {
    const L = Math.hypot(steer.x, steer.y);
    if (L > 5) {
      vx = steer.x / L;
      vy = steer.y / L;
    }
  }
  const L = Math.hypot(vx, vy);
  w.moving = L > 0;
  if (!L) return;
  vx /= L;
  vy /= L;
  const sp = 46 * dt * (stScale(ST.y) / 1.8);
  ST.x += vx * sp;
  ST.y += vy * sp * 0.75;
  w.walkT += dt;
  if (Math.abs(vx) > 0.3) w.face = vx > 0 ? 1 : -1;
  w.view = Math.abs(vy) > Math.abs(vx) ? (vy < 0 ? 'b' : 'f') : 's';
  const sc = ST_SCENES[ST.scene];
  if (ST.x < 3) {
    if (sc.left) return stGo(sc.left, -1);
    ST.x = 3;
  }
  if (ST.x > W - 3) {
    if (sc.right) return stGo(sc.right, 1);
    ST.x = W - 3;
  }
  if (ST.y > ST_BOT) {
    if (sc.bottom) return stGo(sc.bottom, 0);
    ST.y = ST_BOT;
  }
  /* doors: walk up into a doorway */ if (ST.y < ST_FLOOR + 3) {
    ST.y = ST_FLOOR + 3;
    if (vy < -0.3) {
      const d = sc.doors.find(q => Math.abs(q.x - ST.x) < 8);
      if (d) {
        const [tx, ty] = d.k.split(',').map(Number),
          key = 'st' + d.k;
        bumpT += dt;
        if (key !== bumpKey || bumpT > 1.4) {
          bumpKey = key;
          bumpT = 0;
          w.moving = false;
          const DD = (IM.doors || {})[d.k];
          S.cpos = { x: tx * CT + 8, y: (ty + 1) * CT + 8 };
          if (DD && DD.house && !S.flags.solo) return showDialog(DD.house);
          INT.bump = false;
          interact(tx, ty);
          return;
        }
      }
    }
  }
  /* people: bump to talk */ for (const n of stNPCs()) {
    const p = stNpcPos(n);
    if (Math.hypot(p.x - ST.x, (p.y - ST.y) * 1.6) < 9) {
      const key = 'stn' + NPCS.indexOf(n);
      bumpT += dt;
      if (INT.on && (key !== bumpKey || bumpT > 1.4)) {
        bumpKey = key;
        bumpT = 0;
        w.moving = false;
        const lines = n.talk();
        if (lines) showDialog(lines);
      }
      const a = Math.atan2(ST.y - p.y, ST.x - p.x);
      ST.x = p.x + Math.cos(a) * 9;
      ST.y = p.y + (Math.sin(a) * 9) / 1.6;
    }
  }
}
function stFigCtx() {
  const m = ctx.canvas;
  let F = stFigCtx.cv;
  if (!F || F.width !== m.width || F.height !== m.height) {
    F = stFigCtx.cv = document.createElement('canvas');
    F.width = m.width;
    F.height = m.height;
  }
  const f = F.getContext('2d');
  f.setTransform(1, 0, 0, 1, 0, 0);
  f.globalCompositeOperation = 'source-over';
  f.clearRect(0, 0, F.width, F.height);
  f.setTransform(ctx.getTransform());
  f.imageSmoothingEnabled = false;
  return f;
}
{
  layer('castleRender', 'coralhaven@14451', function (cr) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (!stActive()) return cr.apply(this, __A);
    const c = ctx,
      t = S.t,
      n = nightAmt();
    const key = ST.scene + (S.flags.blasted ? '|b' : ''),
      P = ST.cache[key] || (ST.cache[key] = stPaint(ST.scene));
    c.save();
    c.imageSmoothingEnabled = true;
    c.drawImage(P.cv, 0, 0, W, H);
    c.imageSmoothingEnabled = false;
    stAnims(false);
    /* living details: waves, the lighthouse lamp, chimney smoke */
    c.fillStyle = 'rgba(255,255,255,.5)';
    for (let i = 0; i < 8; i++) {
      const x = (i * 37 + t * 6) % W,
        y = 64 + ((i * 13) % 30);
      if (ST.scene === 'quay' || (i % 2 && IM.id === 'coralhaven')) c.fillRect(x, y, 3, 0.5);
    }
    /* dusk and night: the street darkens and windows and lanterns glow, behind the people (v3.233.1) */
    if (n > 0) {
      c.fillStyle = `rgba(10,14,44,${0.62 * n})`;
      c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'lighter';
      for (const [x, y, rr] of P.lights) {
        const gr = c.createRadialGradient(x, y, 0, x, y, rr);
        gr.addColorStop(0, `rgba(255,190,90,${0.5 * n})`);
        gr.addColorStop(1, 'rgba(255,190,90,0)');
        c.fillStyle = gr;
        c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
      if (ST.scene === 'quay') {
        const a = t * 0.8,
          lx = 231,
          ly = 11;
        c.fillStyle = `rgba(255,246,200,${0.18 * n})`;
        c.beginPath();
        c.moveTo(lx, ly);
        c.lineTo(lx + Math.cos(a) * 180, ly + Math.sin(a) * 40 - 10);
        c.lineTo(lx + Math.cos(a + 0.18) * 180, ly + Math.sin(a + 0.18) * 40 + 10);
        c.fill();
        const gr = c.createRadialGradient(lx, ly, 0, lx, ly, 16);
        gr.addColorStop(0, `rgba(255,240,170,${0.8 * n})`);
        gr.addColorStop(1, 'rgba(255,240,170,0)');
        c.fillStyle = gr;
        c.fillRect(lx - 16, ly - 16, 32, 32);
      }
      c.globalCompositeOperation = 'source-over';
    }
    const FC = n > 0 ? stFigCtx() : c;
    const items = [];
    if (!S.flags.solo && typeof stFolk === 'function')
      for (const f of stFolk()) items.push({ y: f.y, f: () => stDrawFolk(FC, f) });
    for (const q of stNPCs()) {
      const p = stNpcPos(q);
      const spr = q.spr ? NPCSPR[q.spr] : null;
      if (!spr) continue;
      items.push({
        y: p.y,
        f: () => {
          const s = stScale(p.y);
          isoPerson(FC, { x0: p.x, y0: p.y, s }, spr, 0, 0, 0, { flip: q.face > 0 });
        },
      });
    }
    const lead = S.flags.solo ? thief() : S.heroes.find(h => !h.ko) || S.heroes[0];
    items.push({
      y: ST.y,
      f: () => {
        const s = stScale(ST.y);
        const [px, py] = isoPerson(FC, { x0: ST.x, y0: ST.y, s }, heroSpr(lead), 0, 0, 0, {
          flip: S.world.face > 0,
          pose: heroPoseOf(S.world),
        });
        S.pScreen = { x: px, y: py - 8 * s };
        S.pRaw = S.pScreen;
      },
    });
    items.sort((a, b) => a.y - b.y).forEach(i => i.f());
    /* the people are drawn on their own layer, dimmed for the night, then laid over the lit street: lamplight no longer shines through them */
    if (FC !== c) {
      FC.save();
      FC.setTransform(1, 0, 0, 1, 0, 0);
      FC.globalCompositeOperation = 'source-atop';
      FC.fillStyle = `rgba(10,14,44,${0.62 * n})`;
      FC.fillRect(0, 0, FC.canvas.width, FC.canvas.height);
      FC.restore();
      /* v3.233.2: anyone standing near a lamp or a lit window catches a little of its warm glow */ FC.save();
      FC.globalCompositeOperation = 'source-atop';
      for (const [x, y, rr] of P.lights) {
        const R = rr * 1.25,
          gr = FC.createRadialGradient(x, y, 0, x, y, R);
        gr.addColorStop(0, `rgba(255,196,110,${0.42 * n})`);
        gr.addColorStop(0.6, `rgba(255,180,90,${0.16 * n})`);
        gr.addColorStop(1, 'rgba(255,180,90,0)');
        FC.fillStyle = gr;
        FC.fillRect(x - R, y - R, R * 2, R * 2);
      }
      FC.restore();
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(FC.canvas, 0, 0);
      c.restore();
    }

    if (ST.shown !== ST.scene) {
      ST.shown = ST.scene;
    }
    /* little arrows at the scene edges show where the street goes */ const sc = ST_SCENES[ST.scene];
    c.fillStyle = 'rgba(255,255,255,.6)';
    const bob = Math.sin(t * 3) * 1.5;
    if (sc.left) {
      c.beginPath();
      c.moveTo(3 + bob, 104);
      c.lineTo(8 + bob, 100);
      c.lineTo(8 + bob, 108);
      c.fill();
    }
    if (sc.right) {
      c.beginPath();
      c.moveTo(W - 3 - bob, 104);
      c.lineTo(W - 8 - bob, 100);
      c.lineTo(W - 8 - bob, 108);
      c.fill();
    }
    if (sc.bottom) {
      c.beginPath();
      c.moveTo(128, H - 2 + bob * 0.5);
      c.lineTo(123, H - 7 + bob * 0.5);
      c.lineTo(133, H - 7 + bob * 0.5);
      c.fill();
    }
    c.restore();
    S.camOff = { x: 0, y: 0 };
  });
}
// #endregion
