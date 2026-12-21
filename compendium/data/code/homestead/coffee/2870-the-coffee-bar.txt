/* ================= v3.237: the coffee bar — a barista minigame at every Hero's Diner. Customers order at the counter; grind, brew, pull
   shots, steam milk and pour latte art. Drinks unlock as you go: coffee with cream and sugar first, then espresso, latte, cappuccino and mocha.
   Your own roasted coffee (and milk and sugar) from the diner's stock earns bigger tips. ================= */
const BA_DRINKS = {
  reg: { n: 'Cup of Coffee', steps: ['grind', 'pour', 'addins'], grind: 'coarse', price: 60, unlock: 0 },
  esp: { n: 'Espresso', steps: ['grind', 'tamp', 'pull', 'serve'], grind: 'fine', price: 80, unlock: 5 },
  lat: {
    n: 'Café Latte',
    steps: ['grind', 'tamp', 'pull', 'steam', 'art'],
    grind: 'fine',
    price: 120,
    unlock: 10,
    foam: 0.3,
  },
  cap: {
    n: 'Cappuccino',
    steps: ['grind', 'tamp', 'pull', 'steam', 'art'],
    grind: 'fine',
    price: 120,
    unlock: 20,
    foam: 0.65,
  },
  moc: {
    n: 'Mocha',
    steps: ['grind', 'tamp', 'pull', 'choc', 'steam', 'whip'],
    grind: 'fine',
    price: 140,
    unlock: 30,
    foam: 0.3,
  },
};
const BA_DIFF = {
  easy: { band: 1.6, pat: 0, name: 'Easy', txt: 'Wide targets and patient customers. Great for learning.' },
  medium: { band: 1, pat: 60, name: 'Medium', txt: 'The usual coffee-bar rush.' },
  hard: { band: 0.6, pat: 38, name: 'Hard', txt: 'Tight targets and customers in a hurry. Bigger tips.' },
};
const baK = () => (BA_DIFF[S.flags && S.flags.baDiff] ? S.flags.baDiff : 'easy'),
  baD = () => BA_DIFF[baK()];
function baRec() {
  return S.flags.barista || (S.flags.barista = { served: 0, tips: 0, shifts: 0, best: 0, by: {}, art: 0 });
}
const baUnlocked = () => Object.keys(BA_DRINKS).filter(k => baRec().served >= BA_DRINKS[k].unlock);
let BA = null;
// #region the diner gets an espresso machine on the counter
/* ---------- the diner gets an espresso machine on the counter ---------- */
for (const t of Object.keys(DINER_TOWNS)) {
  const M = MAPS['diner_' + t];
  if (!M) continue;
  const b0 = M.build;
  M.build = function () {
    const g = b0.call(this);
    if (g[2][9] === 'δ') g[2][9] = 'ჩ';
    return g;
  };
}
C_BLOCK.add('ჩ');
BUMP_EXTRA.add('ჩ');
HOME_TILE['ჩ'] = (a, K, X, Z, nb) => {
  HOME_TILE['δ'](a, K, X, Z, nb);
  const B = K.box,
    P = K.P; /* a two-group espresso machine in chrome and red, a grinder beside it, cups warming on top */
  B(a, X + 0.12, X + 0.82, 0.98, 1.55, Z + 0.12, Z + 0.62, '#a82a2a', '#c83a3a');
  B(a, X + 0.1, X + 0.84, 1.55, 1.62, Z + 0.1, Z + 0.64, '#c8c8d0', '#e8e8f0');
  K.q(
    a,
    [
      [X + 0.16, 1.05, Z + 0.621],
      [X + 0.78, 1.05, Z + 0.621],
      [X + 0.78, 1.5, Z + 0.621],
      [X + 0.16, 1.5, Z + 0.621],
    ],
    '#b83232'
  );
  for (const x of [0.3, 0.62]) {
    B(a, X + x - 0.07, X + x + 0.07, 1.05, 1.12, Z + 0.55, Z + 0.72, '#8a8a96', '#c8c8d8');
    B(a, X + x - 0.02, X + x + 0.02, 1.12, 1.2, Z + 0.68, Z + 0.82, '#2a2a30', '#4a4a52');
    K.cyl(a, X + x, Z + 0.75, 0.05, 0.98, 1.06, '#f4f0ea', '#ffffff');
  }
  const [gx, gy] = P(X + 0.47, 1.4, Z + 0.622);
  a.E(gx, gy, 1.8, 1.8, '#e8e8f0');
  a.E(gx, gy, 1.3, 1.3, '#ffffff');
  a.L(
    [
      [gx, gy],
      [gx + 0.8, gy - 0.5],
    ],
    0.3,
    '#2a2a30'
  );
  a.L([P(X + 0.8, 1.45, Z + 0.45), P(X + 0.92, 1.1, Z + 0.6)], 0.4, '#c8c8d0');
  for (let i = 0; i < 3; i++) K.cyl(a, X + 0.3 + i * 0.2, Z + 0.35, 0.06, 1.62, 1.72, '#f4f0ea', '#ffffff');
  K.cyl(a, X + 0.92, Z + 0.25, 0.08, 0.98, 1.3, '#2a2a30', '#4a4a52');
  K.cyl(a, X + 0.92, Z + 0.25, 0.07, 1.3, 1.5, '#c8d8e0', '#e8f4fc');
  K.disc(a, X + 0.92, 1.4, Z + 0.25, 0.06, '#5a3418');
};
layer('interact', 'coffee-bar', function (next, tx, ty) {
  if (IM && IM.dinerTown && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'ჩ') return baMenu(IM.dinerTown);
  return next(tx, ty);
});
function baMenu(t) {
  const D = dinerOf(t);
  if (!D)
    return showDialog([
      'A dusty espresso machine sits on the counter. Lease the diner, and you could run a coffee bar here.',
    ]);
  const R = baRec(),
    un = baUnlocked(),
    nxt = Object.entries(BA_DRINKS).find(([k, v]) => R.served < v.unlock),
    beans = baBeans(D);
  return askChoice(
    `The coffee bar. ${R.served} drinks served so far${R.served ? `, ${fmtG(R.tips)} in tips` : ''}. On the menu: ${un.map(k => BA_DRINKS[k].n).join(', ')}.${nxt ? ` (${BA_DRINKS[nxt[0]].n} after ${nxt[1].unlock} drinks.)` : ''} ${beans ? `Beans: your own ${GOODS[beans].n.toLowerCase()}.` : 'No roasted coffee in stock, so you’ll use the cook’s tin of trade beans.'}`,
    ['Work a shift (5 customers)', 'How it works', 'Not now']
  ).then(c => {
    if (c === 0) return baStart(t);
    if (c === 1)
      return showDialog([
        'Customers come to the counter and order. Follow the steps for each drink: grind, brew, pull shots, steam milk, pour art.',
        'Your own roasted coffee from the diner’s stock earns bigger tips; so does good milk and cane sugar for the add-ins.',
        'New drinks unlock as you serve more. Set the difficulty in Options › Gameplay.',
      ]);
  });
}
function baBeans(D) {
  const st = (D && D.stock) || {};
  return ['roast_d', 'roast_m', 'roast_l'].find(k => (st[k] || 0) > 0) || null;
}
// #endregion
// #region customers
/* ---------- customers ---------- */
const BA_SKIN = ['#f0c8a0', '#d8a070', '#a8703a', '#6a4024', '#e8b890'],
  BA_HAIR = ['#2a1a10', '#6a3a1a', '#c8a040', '#a8281f', '#8a8a8a', '#e8d8a8'],
  BA_SHIRT = ['#3a5a8a', '#8a2a2a', '#3a7a4a', '#c8a040', '#6a3a7a', '#2a6a7a'];
const BA_NAMES = [
  'Mira',
  'Old Tobin',
  'Hal',
  'Junie',
  'Pip',
  'Greta',
  'Oswin',
  'Della',
  'Rook',
  'Nell',
  'Bram',
  'Ivy',
  'Corwin',
  'Tess',
  'Ada',
  'Fenn',
];
function baCustomer(i) {
  const R = baRec(),
    un = baUnlocked();
  let k = un[Math.floor(Math.random() * un.length)];
  if (i === 0 && un.length > 1) k = un[un.length - 1];
  const bob = Math.random() < 0.12;
  if (bob) k = 'reg';
  const o = {
    k,
    name: bob ? 'Bobby' : pick(BA_NAMES),
    bob,
    look: {
      s: pick(BA_SKIN),
      h: pick(BA_HAIR),
      sh: pick(BA_SHIRT),
      st: Math.floor(Math.random() * 5),
      hat: Math.random() < 0.25,
    },
  };
  if (k === 'reg') {
    o.cream = bob ? 0 : Math.floor(Math.random() * 3);
    o.sugar = bob ? 0 : Math.floor(Math.random() * 4);
  }
  if (k === 'lat') o.art = pick(['heart', 'heart', 'leaf', 'tulip']);
  if (k === 'cap') o.art = 'heart';
  if (k === 'moc') o.pumps = 2 + Math.floor(Math.random() * 2);
  o.pat = baD().pat;
  o.patT = o.pat;
  return o;
}
let BA_BOB = null;
function baBobImg() {
  if (!BA_BOB) {
    const u = drawBobbyPortrait();
    if (typeof u === 'string') {
      BA_BOB = new Image();
      BA_BOB.src = u;
    } else BA_BOB = u;
  }
  return BA_BOB;
}
function baOrderText(o) {
  const D = BA_DRINKS[o.k];
  if (o.k === 'reg') {
    if (!o.cream && !o.sugar) return 'Coffee. Black.';
    const p = [];
    if (o.cream) p.push(o.cream === 1 ? 'a splash of cream' : 'two splashes of cream');
    if (o.sugar) p.push(o.sugar === 1 ? 'one sugar' : `${o.sugar} sugars`);
    return `Coffee, ${p.join(' and ')}.`;
  }
  if (o.k === 'lat') return `A latte, with a ${o.art} on top!`;
  if (o.k === 'moc') return `A mocha, ${o.pumps} pumps of chocolate.`;
  return D.n + ', please.';
}
function baDrawCust(c, o, x, y, mood, t) {
  c.save();
  c.translate(x, y);
  const bob = Math.sin(t * 2) * 0.6;
  if (o.bob && typeof drawBobbyPortrait === 'function') {
    const P = baBobImg();
    if (P && P.complete && P.naturalWidth) {
      c.imageSmoothingEnabled = false;
      smRR(c, -24, -30 + bob, 48, 48, 6, '#3a2a20');
      c.drawImage(P, -22, -28 + bob, 44, 44);
      c.imageSmoothingEnabled = true;
      c.restore();
      return;
    }
  }
  const { L, ey } = baDrawCustBody(c, o, mood, bob);
  baDrawCustFace(c, mood, L, ey);
}
/* part of baDrawCust */
function baDrawCustBody(c, o, mood, bob) {
  const L = o.look;
  /* shoulders and shirt */ smPoly(
    c,
    [
      [-24, 30],
      [-20, 10],
      [-8, 4],
      [8, 4],
      [20, 10],
      [24, 30],
    ],
    L.sh
  );
  smPoly(
    c,
    [
      [-6, 4],
      [0, 12],
      [6, 4],
    ],
    pShade(L.sh, 0.25),
    false
  );
  /* neck and head */ smRR(c, -4, -2 + bob, 8, 8, 2, pShade(L.s, -0.1), false);
  smEll(c, 0, -12 + bob, 12, 14, L.s);
  /* hair by style */ const hy = -12 + bob;
  if (L.st === 0) {
    smPoly(
      c,
      [
        [-12, hy - 2],
        [-10, hy - 12],
        [0, hy - 16],
        [10, hy - 12],
        [12, hy - 2],
        [8, hy - 8],
        [-6, hy - 8],
      ],
      L.h
    );
  } else if (L.st === 1) {
    smEll(c, 0, hy - 8, 13, 9, L.h);
    smRR(c, -13, hy - 6, 5, 18, 2, L.h, false);
    smRR(c, 8, hy - 6, 5, 18, 2, L.h, false);
  } else if (L.st === 2) {
    smEll(c, 0, hy - 9, 12, 7, L.h);
    smCirc(c, 0, hy - 17, 5, L.h);
  } else if (L.st === 3) {
    smPoly(
      c,
      [
        [-12, hy - 1],
        [-12, hy - 10],
        [-4, hy - 15],
        [6, hy - 14],
        [12, hy - 8],
        [12, hy - 1],
        [6, hy - 7],
        [-2, hy - 9],
      ],
      L.h
    );
  } else {
    smEll(c, 0, hy - 9, 11, 6, pShade(L.s, -0.08), false);
    smLine(
      c,
      [
        [-8, hy - 9],
        [8, hy - 10],
      ],
      L.h,
      1.2
    );
  }
  if (L.hat) {
    smEll(c, 0, hy - 10, 16, 4, '#5a3a22');
    smRR(c, -9, hy - 22, 18, 12, 3, '#6a4a2a');
    smRR(c, -9, hy - 14, 18, 3, 1, '#a8281f', false);
  }
  /* face: eyes, brows, mouth by mood */ const ey = hy + 1;
  for (const ex of [-4.5, 4.5]) {
    if (mood === 'happy')
      smLine(
        c,
        [
          [ex - 2, ey],
          [ex, ey - 1.6],
          [ex + 2, ey],
        ],
        SM_INK,
        0.9
      );
    else {
      smEll(c, ex, ey, 1.5, 1.9, '#ffffff', SM_INK, 0.5);
      smCirc(c, ex + 0.3, ey + 0.3, 0.9, '#2a1a10', false);
    }
  }
  smLine(
    c,
    [
      [-7, ey - 4.5],
      [-3, ey - 5 + (mood === 'cross' ? 1.5 : 0)],
    ],
    pShade(L.h, -0.2),
    0.9
  );
  return { L, ey };
}
/* part of baDrawCust */
function baDrawCustFace(c, mood, L, ey) {
  smLine(
    c,
    [
      [3, ey - 5 + (mood === 'cross' ? 1.5 : 0)],
      [7, ey - 4.5],
    ],
    pShade(L.h, -0.2),
    0.9
  );
  smEll(c, -7.5, ey + 4, 2, 1.2, 'rgba(220,100,90,.35)', false);
  smEll(c, 7.5, ey + 4, 2, 1.2, 'rgba(220,100,90,.35)', false);
  if (mood === 'happy') {
    c.beginPath();
    c.arc(0, ey + 5, 3.4, 0.15, Math.PI - 0.15);
    c.fillStyle = '#8a2a2a';
    c.fill();
  } else if (mood === 'cross')
    smLine(
      c,
      [
        [-3, ey + 8],
        [0, ey + 7],
        [3, ey + 8],
      ],
      '#6a2a2a',
      0.9
    );
  else
    smLine(
      c,
      [
        [-2.4, ey + 7],
        [0, ey + 7.8],
        [2.4, ey + 7],
      ],
      '#6a2a2a',
      0.9
    );
  c.restore();
}
// #endregion
// #region the bar behind it all: tiles, shelves of cups, the counter
/* the bar behind it all: tiles, shelves of cups, the counter */
function baBg(c, t) {
  c.fillStyle = '#e8dcc4';
  c.fillRect(0, 0, 256, 144);
  for (let y = 0; y < 96; y += 8)
    for (let x = ((y / 8) % 2) * 6; x < 256; x += 12) {
      c.fillStyle = (x + y) % 24 ? '#f0e6d0' : '#e0d2b8';
      c.fillRect(x + 0.5, y + 0.5, 11, 7);
    }
  smRR(c, 6, 10, 70, 4, 1, '#6a4220');
  for (let i = 0; i < 6; i++) {
    smRR(c, 10 + i * 11, 2, 8, 8, 2, ['#f4f0ea', '#a8281f', '#2a5a8a'][i % 3]);
  }
  smRR(c, 190, 8, 60, 4, 1, '#6a4220');
  for (let i = 0; i < 4; i++) {
    smRR(c, 194 + i * 14, -2, 9, 10, 1, '#c8a878');
    smRR(c, 196 + i * 14, 1, 5, 4, 1, '#6a3a1c', false);
  }
  c.fillStyle = '#6a4220';
  c.fillRect(0, 96, 256, 48);
  c.fillStyle = '#8a5a2a';
  c.fillRect(0, 96, 256, 4);
  c.fillStyle = '#4a2a14';
  c.fillRect(0, 100, 256, 1.2);
  for (let x = 0; x < 256; x += 32) {
    c.fillStyle = '#5a3618';
    c.fillRect(x, 104, 1, 40);
  }
}
// #endregion
// #region the order ticket, pinned up
/* the order ticket, pinned up */
function baText(c, txt, x, y, col, size) {
  c.font = `bold ${size || 5}px Georgia,serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = col || '#2a1a12';
  c.fillText(txt, x, y);
}
function baTicket(c, o, x, y) {
  smRR(c, x, y, 62, 34, 2, '#fffbea', '#a89060', 0.5);
  c.fillStyle = '#c83a2a';
  c.fillRect(x + 28, y - 2, 6, 4);
  baText(c, o.name, x + 31, y + 6, '#8a2a1a', 5);
  const words = baOrderText(o).split(' ');
  let line = '',
    ly = y + 14;
  for (const w of words) {
    if ((line + ' ' + w).length > 17) {
      baText(c, line.trim(), x + 31, ly, '#2a1a12', 4.6);
      line = '';
      ly += 6;
    }
    line += ' ' + w;
  }
  if (line) baText(c, line.trim(), x + 31, ly, '#2a1a12', 4.6);
}
// #endregion
// #region the steps
/* ---------- the steps ---------- */
const BA_ART = {
  heart: [
    [0, -0.55],
    [0.25, -0.62],
    [0.48, -0.45],
    [0.5, -0.15],
    [0.3, 0.12],
    [0, 0.42],
    [-0.3, 0.12],
    [-0.5, -0.15],
    [-0.48, -0.45],
    [-0.25, -0.62],
    [0, -0.55],
    [0, 0.7],
  ],
  leaf: [
    [0, -0.62],
    [-0.32, -0.48],
    [0.3, -0.32],
    [-0.36, -0.16],
    [0.36, 0],
    [-0.34, 0.16],
    [0.3, 0.32],
    [-0.24, 0.46],
    [0, 0.56],
    [0, -0.7],
  ],
  tulip: [
    [-0.28, 0.38],
    [0, 0.24],
    [0.28, 0.38],
    [0, 0.5],
    [-0.28, 0.38],
    [-0.34, 0],
    [0, -0.14],
    [0.34, 0],
    [0, 0.12],
    [-0.34, 0],
    [-0.32, -0.38],
    [0, -0.52],
    [0.32, -0.38],
    [0, -0.24],
    [-0.32, -0.38],
    [0, -0.7],
    [0, 0.62],
  ],
};
function baPath(name, cx, cy, r) {
  const P = BA_ART[name],
    out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b] = [P[i], P[i + 1]];
    for (let k = 0; k < 8; k++) {
      const u = k / 8;
      out.push([cx + (a[0] + (b[0] - a[0]) * u) * r, cy + (a[1] + (b[1] - a[1]) * u) * r]);
    }
  }
  out.push([cx + P[P.length - 1][0] * r, cy + P[P.length - 1][1] * r]);
  return out;
}
const BA_STEPS = {
  grind: {
    teach:
      'Grind size matters. Coarse grounds suit a pot of coffee: the water runs through slowly. For espresso, grind as fine as flour, because the water is pushed through in under half a minute. Pick the setting, then grind a dose.',
    init(s, o) {
      s.set = null;
      s.dose = 0;
    },
    btns: s => [
      ['coarse', `${s.set === 'coarse' ? '● ' : ''}Coarse`],
      ['fine', `${s.set === 'fine' ? '● ' : ''}Fine`],
      ['grind', 'Grind (hold)', !s.set, 1],
      ['next', 'Done', s.dose < 0.2],
    ],
    act(s, a, o) {
      if (a === 'coarse' || a === 'fine') s.set = a;
      if (a === 'next') {
        const D = BA_DRINKS[o.k],
          bw = 0.12 * baD().band,
          ok = Math.abs(s.dose - 0.9) <= bw,
          size = s.set === D.grind;
        s.score = (size ? 0.55 : 0.1) + (ok ? 0.45 : Math.max(0, 0.45 - Math.abs(s.dose - 0.9)));
        s.end = !size
          ? D.grind === 'fine'
            ? 'Too coarse for espresso! It will gush through, weak and sour.'
            : 'Too fine for a pot! It will clog and taste bitter.'
          : ok
            ? 'A perfect dose.'
            : s.dose < 0.9
              ? 'A little light on coffee.'
              : 'A little heavy-handed.';
        s.done = 1;
      }
    },
    update(s, dt) {
      if (s.hold && s.set) s.dose = Math.min(1.4, s.dose + dt * 0.45);
    },
    draw(c, s, t) {
      const x = 170;
      smRR(c, x - 14, 30, 28, 56, 4, '#2a2a30');
      smPoly(
        c,
        [
          [x - 12, 6],
          [x + 12, 6],
          [x + 6, 30],
          [x - 6, 30],
        ],
        'rgba(200,220,230,.7)',
        '#8a9aa8',
        0.6
      );
      for (let i = 0; i < 10; i++)
        smEll(c, x - 7 + (i % 5) * 3.4, 24 - Math.floor(i / 5) * 4, 1.6, 1.1, '#5a3418', false);
      smCirc(c, x, 44, 7, '#8a8a96');
      const da = (s.set === 'fine' ? 1 : s.set === 'coarse' ? -1 : 0) * 0.9;
      smLine(
        c,
        [
          [x, 44],
          [x + Math.cos(da - 1.57) * 6, 44 + Math.sin(da - 1.57) * 6],
        ],
        '#c83a2a',
        1.2
      );
      smLabel(c, 'coarse', x - 14, 36, '#f4ecd8', 3.6);
      smLabel(c, 'fine', x + 13, 36, '#f4ecd8', 3.6);
      smRR(c, x - 10, 84, 20, 12, 2, '#c8c8d0');
      const lv = Math.min(1, s.dose / 1.4);
      c.fillStyle = s.set === 'fine' ? '#4a2a14' : '#6a4220';
      c.fillRect(x - 8, 94 - 10 * lv, 16, 10 * lv);
      if (s.hold && s.set)
        for (let k = 0; k < 5; k++)
          smCirc(c, x - 2 + Math.random() * 4, 74 + Math.random() * 10, 0.6, '#4a2a14', false);
      smGauge(c, 186, 22, 62, s.dose / 1.4, (0.9 - 0.12 * baD().band) / 1.4, (0.9 + 0.12 * baD().band) / 1.4, 'Dose');
    },
  },
  pour: {
    teach:
      'Pour a little hot water first and wait: the grounds puff up and bubble as gas escapes. That’s the bloom. Then pour slowly, in circles, up to the line.',
    init(s) {
      s.lv = 0;
      s.bloom = 0;
      s.wait = 0;
      s.ph = 0;
    },
    btns: s => [
      ['pour', 'Pour (hold)', false, 1],
      ['next', 'Done pouring', s.lv < 0.3],
    ],
    act(s, a) {
      if (a === 'next') {
        const bw = 0.08 * baD().band,
          ok = s.lv >= 0.92 - bw && s.lv <= 0.92 + bw,
          bl = s.wait >= 2;
        s.score = (ok ? 0.6 : Math.max(0, 0.6 - Math.abs(s.lv - 0.92) * 2)) + (bl ? 0.4 : 0.1);
        s.end =
          (bl ? '' : 'You skipped the bloom. ') +
          (ok ? 'Right to the line.' : s.lv < 0.92 ? 'A little short.' : 'Oops, a bit over!');
        s.done = 1;
      }
    },
    update(s, dt) {
      if (s.hold) {
        s.lv = Math.min(1.15, s.lv + dt * 0.16);
        if (s.lv > 0.12 && s.wait < 2 && !s.warned) {
          s.warned = 1;
          s.msg = 'Wait for the bloom first!';
        }
      } else if (s.lv > 0.05 && s.lv < 0.15) s.wait += dt;
    },
    draw(c, s, t) {
      const x = 176;
      smRR(c, x - 18, 58, 36, 38, 6, 'rgba(220,235,240,.5)', '#8a9aa8', 0.7);
      c.fillStyle = '#4a2410';
      const h = 34 * Math.min(1, s.lv * 0.85);
      c.fillRect(x - 16, 94 - h, 32, h);
      c.fillStyle = '#c83a2a';
      c.fillRect(x + 16, 94 - 34 * 0.92 * 0.85, 4, 0.8);
      smPoly(
        c,
        [
          [x - 16, 30],
          [x + 16, 30],
          [x + 5, 54],
          [x - 5, 54],
        ],
        '#f4f0ea',
        '#a8a090',
        0.6
      );
      smEll(c, x, 30, 16, 3, '#e8e0d0');
      const bl = s.lv > 0.05 && s.lv < 0.2 ? Math.min(1, s.wait / 2) : s.lv > 0.2 ? 1 : 0;
      smEll(c, x, 31, 12, 2 + bl * 1.5, '#6a4220', false);
      if (s.lv > 0.05 && s.lv < 0.2 && s.wait < 2)
        for (let k = 0; k < 5; k++) {
          const u = (t * 1.5 + k / 5) % 1;
          smCirc(c, x - 8 + k * 4, 31 - u * 3, 0.6 + u, 'rgba(255,240,220,.6)', false);
        }
      const kx = x + (s.hold ? -4 : 20),
        ky = s.hold ? 14 : 22;
      smRR(c, kx, ky, 22, 14, 5, '#c8c8d0');
      smLine(
        c,
        [
          [kx, ky + 6],
          [kx - 10, ky - 2],
        ],
        '#a8a8b0',
        1.6
      );
      smRR(c, kx + 18, ky + 2, 6, 8, 2, '#2a2a30', false);
      if (s.hold)
        smLine(
          c,
          [
            [kx - 10, ky - 2],
            [x, 30],
          ],
          'rgba(200,230,250,.8)',
          0.8
        );
      if (s.hold && s.lv < 0.95)
        smLine(
          c,
          [
            [x, 54],
            [x, 94 - h],
          ],
          '#4a2410',
          1
        );
    },
  },
  addins: {
    teach:
      'Last of all, the customer’s add-ins: cream from the jug and sugar from the bowl. Count carefully. Then serve it.',
    init(s) {
      s.cream = 0;
      s.sugar = 0;
    },
    btns: s => [
      ['cream', 'Splash of cream'],
      ['sugar', 'Spoon of sugar'],
      ['next', 'Serve'],
    ],
    act(s, a, o) {
      if (a === 'cream') s.cream++;
      if (a === 'sugar') s.sugar++;
      if (a === 'next') {
        const ok = s.cream === o.cream && s.sugar === o.sugar;
        s.score = ok ? 1 : Math.max(0.2, 1 - 0.25 * (Math.abs(s.cream - o.cream) + Math.abs(s.sugar - o.sugar)));
        s.end = ok ? 'Just how they like it.' : 'Not quite what they asked for…';
        s.done = 0.8;
      }
    },
    update() {},
    draw(c, s, t) {
      const x = 176;
      smRR(c, x - 14, 64, 28, 30, 4, '#f4f0ea', '#a8a090', 0.6);
      smEll(c, x, 64, 14, 3, smMix('#4a2410', '#c8986a', Math.min(1, s.cream * 0.35)));
      c.beginPath();
      c.arc(x + 14, 78, 6, -1.2, 1.2);
      c.lineWidth = 2;
      c.strokeStyle = '#f4f0ea';
      c.stroke();
      smRR(c, x + 28, 70, 14, 20, 4, '#f4f0ea');
      smPoly(
        c,
        [
          [x + 28, 72],
          [x + 24, 68],
          [x + 30, 70],
        ],
        '#f4f0ea'
      );
      smEll(c, x - 36, 86, 10, 5, '#3a5a9a');
      smEll(c, x - 36, 84, 8, 3, '#ffffff', false);
      baText(c, `cream ×${s.cream}`, x + 34, 99, '#fff6e0', 5);
      baText(c, `sugar ×${s.sugar}`, x - 36, 99, '#fff6e0', 5);
    },
  },
  tamp: {
    teach:
      'Press the grounds flat and firm in the basket with the tamper, so the water can’t sneak through a weak spot. Hold to press, and let go when the pressure is in the green.',
    init(s) {
      s.p = 0;
      s.tries = 0;
    },
    btns: s => [['tamp', 'Press (hold)', false, 1]],
    update(s, dt) {
      if (s.hold) {
        s.p = Math.min(1, s.p + dt * 0.55);
        s.pressing = 1;
      } else if (s.pressing) {
        s.pressing = 0;
        s.tries++;
        const bw = 0.1 * baD().band,
          ok = Math.abs(s.p - 0.65) <= bw;
        if (ok || s.tries >= 3) {
          s.score = ok ? Math.max(0.6, 1 - (s.tries - 1) * 0.2) : 0.35;
          s.end = ok ? 'Level and firm.' : 'Good enough. It may channel a little.';
          s.done = 0.9;
        } else {
          s.msg = s.p < 0.65 ? 'Too light! Press again.' : 'Too hard! Try again.';
          s.p = 0;
        }
      }
    },
    draw(c, s, t) {
      const x = 176;
      smRR(c, x - 20, 74, 40, 10, 3, '#8a8a96');
      smRR(c, x + 20, 77, 26, 4, 2, '#2a2a30');
      smRR(c, x - 16, 72, 32, 6, 1, '#5a3418', false);
      const y = 40 + s.p * 28;
      smRR(c, x - 4, y - 26, 8, 26, 3, '#6a4220');
      smRR(c, x - 15, y, 30, 5, 2, '#c8c8d0');
      smGauge(c, 186, 22, 62, s.p, 0.65 - 0.1 * baD().band, 0.65 + 0.1 * baD().band, 'Pressure');
    },
  },
  pull: {
    teach:
      'Lock the handle in and pull the shot. Hot water is pushed through the coffee at high pressure. A good shot takes about 25 to 30 seconds and comes out thick, with a golden-brown foam on top called crema.',
    init(s) {
      s.sec = 0;
      s.on = false;
    },
    btns: s => [['brew', 'Brew (hold)', false, 1]],
    update(s, dt) {
      if (s.hold) {
        s.on = true;
        s.sec += dt * 6;
      } else if (s.on && !s.done) {
        const bw = 2.6 * baD().band,
          ok = s.sec >= 27.5 - bw && s.sec <= 27.5 + bw;
        s.score = ok ? 1 : Math.max(0.2, 1 - Math.abs(s.sec - 27.5) / 18);
        s.end = ok
          ? `${Math.round(s.sec)} seconds. Rich, with thick crema.`
          : s.sec < 27.5
            ? `${Math.round(s.sec)} seconds. Under-extracted: thin and sour.`
            : `${Math.round(s.sec)} seconds. Over-extracted: bitter.`;
        s.done = 1;
      }
    },
    draw(c, s, t) {
      const x = 176;
      smRR(c, x - 34, 8, 68, 54, 6, '#a82a2a');
      smRR(c, x - 34, 8, 68, 6, 3, '#c8c8d0');
      smCirc(c, x + 20, 24, 7, '#e8e8f0');
      smLine(
        c,
        [
          [x + 20, 24],
          [x + 20 + Math.cos((s.sec / 30) * 6 - 1.6) * 5, 24 + Math.sin((s.sec / 30) * 6 - 1.6) * 5],
        ],
        '#2a2a30',
        0.8
      );
      smRR(c, x - 14, 62, 28, 6, 2, '#8a8a96');
      smRR(c, x + 14, 63, 22, 4, 2, '#2a2a30');
      smRR(c, x - 12, 86, 24, 18, 4, '#f4f0ea', '#a8a090', 0.6);
      c.beginPath();
      c.arc(x + 12, 94, 5, -1.2, 1.2);
      c.lineWidth = 1.6;
      c.strokeStyle = '#f4f0ea';
      c.stroke();
      const f = Math.min(1, s.sec / 30);
      c.fillStyle = '#3a1a0a';
      c.fillRect(x - 10, 102 - 12 * f, 20, 12 * f);
      if (f > 0.2) {
        c.fillStyle = '#c8864a';
        c.fillRect(x - 10, 102 - 12 * f, 20, 2.4);
      }
      if (s.hold)
        for (const d of [-3, 3])
          smLine(
            c,
            [
              [x + d, 68],
              [x + d * 0.4, 102 - 12 * f],
            ],
            s.sec < 10 ? '#3a1a0a' : s.sec < 30 ? '#a8642a' : '#e0b070',
            1.1
          );
      smLabel(c, `${Math.floor(s.sec)} s`, x, 78, '#f4ecd8', 7);
      smGauge(
        c,
        186,
        22,
        62,
        Math.min(1, s.sec / 45),
        (27.5 - 2.6 * baD().band) / 45,
        (27.5 + 2.6 * baD().band) / 45,
        'Shot time'
      );
    },
  },
  serve: {
    teach: 'An espresso is served right away, in a small warm cup, before the crema fades.',
    init(s) {},
    btns: s => [['next', 'Serve it']],
    act(s, a) {
      if (a === 'next') {
        s.score = 1;
        s.end = 'Served hot.';
        s.done = 0.6;
      }
    },
    update() {},
    draw(c, s, t) {
      smRR(c, 164, 80, 24, 18, 4, '#f4f0ea', '#a8a090', 0.6);
      smEll(c, 176, 80, 12, 3, '#c8864a');
      smEll(c, 176, 98, 18, 4, '#f4f0ea', '#a8a090', 0.5);
    },
  },
  steam: {
    teach:
      'Steam the milk: first let the wand hiss near the surface to stretch in a little air (foam), then sink it to swirl the milk smooth and silky. Stop around 140 to 155°F; hotter scalds it.',
    init(s, o) {
      s.T = 40;
      s.foam = 0;
      s.goal = BA_DRINKS[o.k].foam;
      s.deep = false;
    },
    btns: s => [
      ['steam', 'Steam (hold)', false, 1],
      ['deep', s.deep ? 'Wand: deep (swirl)' : 'Wand: near the top (foam)'],
      ['next', 'Stop', s.T < 90],
    ],
    act(s, a) {
      if (a === 'deep') s.deep = !s.deep;
      if (a === 'next') {
        const bt = 8 * baD().band,
          okT = s.T >= 147.5 - bt && s.T <= 147.5 + bt,
          okF = Math.abs(s.foam - s.goal) <= 0.12 * baD().band;
        s.score =
          (okT ? 0.55 : Math.max(0, 0.55 - Math.abs(s.T - 147.5) / 60)) +
          (okF ? 0.45 : Math.max(0, 0.45 - Math.abs(s.foam - s.goal)));
        s.end =
          (okT ? 'Just the right heat' : s.T > 155 ? 'Scalded a little' : 'A bit cool') +
          (okF ? ', and silky foam.' : s.foam < s.goal ? ', but not much foam.' : ', but too much foam.');
        s.done = 1;
      }
    },
    update(s, dt) {
      if (s.hold) {
        s.T = Math.min(200, s.T + dt * 26);
        if (!s.deep) s.foam = Math.min(1, s.foam + dt * 0.22);
      }
    },
    draw(c, s, t) {
      const x = 176;
      smRR(c, x - 34, 6, 68, 40, 6, '#a82a2a');
      smLine(
        c,
        [
          [x + 26, 40],
          [x + 18, 74],
        ],
        '#c8c8d0',
        2
      );
      smPoly(
        c,
        [
          [x - 14, 60],
          [x + 14, 60],
          [x + 12, 100],
          [x - 12, 100],
        ],
        '#c8c8d0',
        '#8a8a96',
        0.6
      );
      smPoly(
        c,
        [
          [x + 14, 64],
          [x + 20, 60],
          [x + 15, 70],
        ],
        '#c8c8d0'
      );
      const top = 70 - s.foam * 8;
      c.fillStyle = '#f8f4ea';
      c.fillRect(x - 12, top, 24, 96 - top);
      c.fillStyle = '#ffffff';
      c.fillRect(x - 12, top, 24, s.foam * 8);
      if (s.hold) {
        for (let k = 0; k < 6; k++) {
          const u = (t * 2 + k / 6) % 1;
          smCirc(c, x + 14 + Math.sin(k) * 3, top - u * 16, 1 + u * 2, 'rgba(255,255,255,.7)', false);
        }
        if (!s.deep && Math.sin(t * 30) > 0) smLabel(c, 'tss-tss', x - 24, top - 4, '#5a5a66', 4);
      }
      smGauge(
        c,
        186,
        22,
        62,
        (s.T - 40) / 160,
        (147.5 - 8 * baD().band - 40) / 160,
        (147.5 + 8 * baD().band - 40) / 160,
        `${Math.round(s.T)}°F`
      );
      smGauge(c, 186, 44, 62, s.foam, s.goal - 0.12 * baD().band, s.goal + 0.12 * baD().band, 'Foam');
    },
  },
  art: {
    teach:
      'Latte art! Tilt the cup, pour the milk into the middle, then trace the shape: draw the dotted pattern with your finger, in one steady pour.',
    init(s, o) {
      s.pat = o.art || 'heart';
      s.pts = [];
      s.down = false;
      s.path = baPath(s.pat, 176, 62, 30);
    },
    btns: s => [
      ['next', 'Serve', s.pts.length < 10],
      ['redo', 'Start over', !s.pts.length],
    ],
    act(s, a) {
      if (a === 'redo') s.pts = [];
      if (a === 'next') {
        const P = s.path,
          str = s.pts,
          tol = 5 * baD().band;
        let hit = 0;
        for (const [px, py] of P) if (str.some(([x, y]) => Math.hypot(x - px, y - py) < tol)) hit++;
        const cov = hit / P.length;
        let off = 0;
        for (const [x, y] of str) {
          let m = 1e9;
          for (const [px, py] of P) m = Math.min(m, Math.hypot(x - px, y - py));
          off += m;
        }
        off /= Math.max(1, str.length);
        const prec = Math.max(0, 1 - off / (8 * baD().band));
        s.score = Math.max(0.15, cov * 0.6 + prec * 0.4);
        s.final = true;
        s.end =
          s.score > 0.8
            ? `A beautiful ${s.pat}!`
            : s.score > 0.55
              ? `A nice ${s.pat}. Rustic!`
              : `It’s… abstract art. Still tastes good!`;
        if (s.score > 0.8) baRec().art++;
        s.done = 1.6;
      }
    },
    move(s, x, y, down) {
      if (s.final || !down) return;
      const L = s.pts[s.pts.length - 1];
      if (!L || Math.hypot(x - L[0], y - L[1]) > 1.2) s.pts.push([x, y]);
    },
    update() {},
    draw(c, s, t) {
      const cx = 176,
        cy = 62,
        R = 40;
      smCirc(c, cx, cy, R + 6, '#f4f0ea', '#a8a090', 0.8);
      smCirc(c, cx, cy, R, '#8a5428', false);
      c.fillStyle = 'rgba(200,140,80,.35)';
      c.beginPath();
      c.arc(cx, cy, R, 0, 7);
      c.fill();
      for (let i = 0; i < 20; i++) {
        smCirc(
          c,
          cx + Math.cos(i * 2.4) * R * 0.8 * Math.sqrt(i / 20),
          cy + Math.sin(i * 2.4) * R * 0.8 * Math.sqrt(i / 20),
          1.2,
          'rgba(90,50,20,.25)',
          false
        );
      }
      if (!s.final)
        for (let i = 0; i < s.path.length; i += 2) {
          const [px, py] = s.path[i];
          smCirc(c, px, py, 0.8, 'rgba(255,255,255,.55)', false);
        }
      if (s.final) baArtFill(c, s, cx, cy);
      if (s.pts.length > 1 && !s.final) {
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.strokeStyle = '#fbf6ea';
        c.lineWidth = s.final ? 6 : 5;
        c.beginPath();
        s.pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.9)';
        c.lineWidth = 2.5;
        c.stroke();
      }
      if (!s.final && !s.pts.length) {
        const [sx, sy] = s.path[0];
        smCirc(c, sx, sy, 3, 'rgba(255,220,120,.9)', false);
        smLabel(c, 'start', sx, sy - 7, '#ffffff', 4.4);
      }
    },
  },
  choc: {
    teach:
      'A mocha is an espresso with chocolate. Pump the chocolate sauce into the cup, as many pumps as they asked for.',
    init(s) {
      s.n = 0;
    },
    btns: s => [
      ['pump', 'Pump chocolate'],
      ['next', 'Done', !s.n],
    ],
    act(s, a, o) {
      if (a === 'pump') {
        s.n++;
        s.anim = 0.3;
      }
      if (a === 'next') {
        s.score = s.n === o.pumps ? 1 : Math.max(0.3, 1 - 0.3 * Math.abs(s.n - o.pumps));
        s.end = s.n === o.pumps ? 'Chocolatey.' : 'Hmm, not quite the right amount.';
        s.done = 0.8;
      }
    },
    update(s, dt) {
      if (s.anim) s.anim = Math.max(0, s.anim - dt);
    },
    draw(c, s, t) {
      const x = 176;
      smRR(c, x - 12, 74, 24, 26, 4, '#f4f0ea', '#a8a090', 0.6);
      c.fillStyle = '#3a1a0a';
      c.fillRect(x - 10, 98 - Math.min(20, s.n * 4), 20, Math.min(20, s.n * 4));
      smRR(c, x + 18, 30, 14, 30, 3, '#5a2a14');
      smRR(c, x + 21, 22, 8, 8, 2, '#2a2a30');
      smLine(
        c,
        [
          [x + 25, 22],
          [x + 25, 14 - (s.anim ? 3 : 0)],
        ],
        '#2a2a30',
        1.6
      );
      smLine(
        c,
        [
          [x + 25, 30],
          [x + 8, 60],
        ],
        '#2a2a30',
        1
      );
      if (s.anim)
        smLine(
          c,
          [
            [x + 8, 60],
            [x, 74],
          ],
          '#3a1a0a',
          1.4
        );
      baText(c, `pumps ×${s.n}`, x, 106, '#fff6e0', 5);
    },
  },
  whip: {
    teach: 'Top it with a swirl of whipped cream. Hold to swirl it on, and stop when it’s a nice tall peak.',
    init(s) {
      s.h = 0;
    },
    btns: s => [
      ['whip', 'Swirl (hold)', false, 1],
      ['next', 'Serve', s.h < 0.2],
    ],
    act(s, a) {
      if (a === 'next') {
        const ok = Math.abs(s.h - 0.75) <= 0.15 * baD().band;
        s.score = ok ? 1 : Math.max(0.3, 1 - Math.abs(s.h - 0.75) * 2);
        s.end = ok ? 'A perfect peak.' : s.h < 0.75 ? 'A little skimpy.' : 'A mountain of cream!';
        s.done = 1;
      }
    },
    update(s, dt) {
      if (s.hold) s.h = Math.min(1.3, s.h + dt * 0.35);
    },
    draw(c, s, t) {
      const x = 176;
      smRR(c, x - 14, 70, 28, 30, 4, '#f4f0ea', '#a8a090', 0.6);
      smEll(c, x, 70, 14, 3, '#4a2410');
      for (let i = 0; i < Math.floor(s.h * 8); i++) {
        const r = 12 - i * 1.3;
        if (r < 1) break;
        smEll(c, x + Math.sin(i) * 1.2, 68 - i * 2.6, r, 3, '#fffaf0', '#e8e0d0', 0.4);
      }
      if (s.h > 0.6)
        for (let k = 0; k < 6; k++)
          smRR(c, x - 4 + k * 1.6, 66 - s.h * 20, 0.8, 2, 0.3, ['#e83a5a', '#3a8ae8', '#f8d84a'][k % 3], false);
      smGauge(c, 186, 22, 62, s.h / 1.3, (0.75 - 0.15 * baD().band) / 1.3, (0.75 + 0.15 * baD().band) / 1.3, 'Cream');
    },
  },
};
// #endregion
// #region the finished pour: milk-white shapes on the crema, a little wobblier the…
/* the finished pour: milk-white shapes on the crema, a little wobblier the rougher the trace */
function baArtFill(c, s, cx, cy) {
  const q = Math.max(0.2, s.score || 0.5),
    wob = (1 - q) * 3,
    W = '#fbf6ea',
    R = 30,
    n = i => Math.sin(i * 12.9898) * wob;
  c.save();
  c.fillStyle = W;
  c.strokeStyle = 'rgba(200,150,100,.35)';
  c.lineWidth = 0.6;
  if (s.pat === 'heart') {
    c.beginPath();
    c.moveTo(cx + n(1), cy + 0.42 * R);
    c.bezierCurveTo(cx - 0.62 * R + n(2), cy + 0.05 * R, cx - 0.55 * R, cy - 0.62 * R + n(3), cx + n(4), cy - 0.28 * R);
    c.bezierCurveTo(cx + 0.55 * R, cy - 0.62 * R + n(5), cx + 0.62 * R + n(6), cy + 0.05 * R, cx, cy + 0.42 * R);
    c.fill();
    c.stroke();
    c.strokeStyle = W;
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(cx, cy - 0.5 * R);
    c.lineTo(cx, cy + 0.62 * R);
    c.stroke();
  } else if (s.pat === 'leaf') {
    for (let i = 0; i < 8; i++) {
      const y = cy + 0.5 * R - i * 0.14 * R,
        w = (0.48 - i * 0.045) * R;
      c.beginPath();
      c.ellipse(cx + n(i), y, w, 0.07 * R + 0.5, 0, Math.PI * 1.05, Math.PI * 1.95, true);
      c.lineWidth = 2.4 - i * 0.15;
      c.strokeStyle = W;
      c.stroke();
    }
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(cx, cy - 0.62 * R);
    c.lineTo(cx, cy + 0.58 * R);
    c.stroke();
  } else {
    for (const [y, w, h] of [
      [0.34, 0.42, 0.2],
      [0.08, 0.34, 0.17],
      [-0.16, 0.26, 0.14],
      [-0.38, 0.18, 0.12],
    ]) {
      c.beginPath();
      c.ellipse(cx + n(y * 10), cy + y * R, w * R, h * R, 0, Math.PI, 0);
      c.lineTo(cx + w * R * 0.6, cy + y * R + h * R * 0.4);
      c.quadraticCurveTo(cx, cy + y * R + h * R * 1.1, cx - w * R * 0.6, cy + y * R + h * R * 0.4);
      c.closePath();
      c.fill();
      c.stroke();
    }
    c.strokeStyle = W;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(cx, cy - 0.55 * R);
    c.lineTo(cx, cy + 0.6 * R);
    c.stroke();
  }
  c.restore();
}
// #endregion
// #region the shift
/* ---------- the shift ---------- */
function baStart(t) {
  if (BA || PRG) return;
  const D = dinerOf(t),
    w = document.createElement('div');
  w.id = 'smOv';
  w.className = 'baOv';
  w.innerHTML =
    '<canvas width="768" height="432"></canvas><div class="vbsc"></div><div class="smteach"></div><div class="vbmsg" hidden></div><div class="smbtns"></div><button type="button" class="vbx" aria-label="Close the coffee bar">✕</button>';
  document.body.appendChild(w);
  const cvs = w.querySelector('canvas'),
    c = cvs.getContext('2d'),
    beans = baBeans(D);
  BA = {
    t: 0,
    w,
    cvs,
    c,
    town: t,
    D,
    beans,
    custs: [0, 1, 2, 3, 4].map(baCustomer),
    ci: -1,
    o: null,
    steps: [],
    si: -1,
    s: null,
    tips: 0,
    served: 0,
    scores: [],
    raf: 0,
    phase: 'arrive',
    pt: 0,
  };
  S.smOn = true;
  const place = () => {
    const r = cv.getBoundingClientRect();
    Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  };
  place();
  BA.place = place;
  addEventListener('resize', place);
  const pt = e => {
    const r = cvs.getBoundingClientRect(),
      sc = Math.min(r.width / 256, r.height / 144),
      ox = r.left + (r.width - 256 * sc) / 2,
      oy = r.top + (r.height - 144 * sc) / 2;
    return { x: (e.clientX - ox) / sc, y: (e.clientY - oy) / sc };
  };
  let down = false;
  cvs.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (!BA) return;
    if (BA.phase === 'over') return baEnd();
    down = true;
    cvs.setPointerCapture(e.pointerId);
    const p = pt(e),
      D2 = BA.s && BA_STEPS[BA.steps[BA.si]];
    if (D2 && D2.move && !BA.s.done) D2.move(BA.s, p.x, p.y, true);
  });
  cvs.addEventListener('pointermove', e => {
    if (!BA || !down) return;
    const p = pt(e),
      D2 = BA.s && BA_STEPS[BA.steps[BA.si]];
    if (D2 && D2.move && !BA.s.done) D2.move(BA.s, p.x, p.y, true);
  });
  for (const ev of ['pointerup', 'pointercancel'])
    cvs.addEventListener(ev, () => {
      down = false;
    });
  w.querySelector('.vbx').addEventListener('click', () => baEnd(true));
  const bb = w.querySelector('.smbtns');
  const hold = (v, e) => {
    const b = e.target.closest('button');
    if (!b || !BA || !BA.s) return;
    if (b.dataset.h) {
      BA.s.hold = v;
      b.classList.toggle('on', v);
    }
  };
  bb.addEventListener('pointerdown', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || !BA) return;
    e.preventDefault();
    if (BA.phase === 'over') {
      baEnd();
      return;
    }
    if (!BA.s) return;
    if (b.dataset.h) {
      hold(true, e);
      return;
    }
    const D2 = BA_STEPS[BA.steps[BA.si]];
    if (D2.act && !BA.s.done) D2.act(BA.s, b.dataset.a, BA.o);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) bb.addEventListener(ev, e => hold(false, e));
  baNextCust();
  let last = performance.now();
  const loop = now => {
    if (!BA) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    try {
      baTick(dt);
      baDraw();
    } catch (e) {
      errNote(e, 'barista:loop');
    }
    BA.raf = requestAnimationFrame(loop);
  };
  BA.raf = requestAnimationFrame(loop);
}
function baNextCust() {
  const B = BA;
  B.ci++;
  if (B.ci >= B.custs.length) return baOver();
  B.o = B.custs[B.ci];
  B.phase = 'arrive';
  B.pt = 0;
  B.s = null;
  B.si = -1;
  B.steps = BA_DRINKS[B.o.k].steps.slice();
  B.q = [];
  B.mood = 'neutral';
  B.w.querySelector('.vbsc').textContent =
    `Coffee bar · Customer ${B.ci + 1} of ${B.custs.length} · Tips ${fmtG(B.tips)}`;
  B.w.querySelector('.smbtns').innerHTML = '';
  B.w.querySelector('.smteach').textContent = `${B.o.name}: “${baOrderText(B.o)}”`;
  B.lastBtns = '';
}
function baNextStep() {
  const B = BA;
  if (B.s && B.s.score != null) B.q.push(B.s.score);
  B.si++;
  if (B.si >= B.steps.length) return baServe();
  const k = B.steps[B.si],
    D = BA_STEPS[k];
  B.s = {};
  D.init(B.s, B.o);
  B.w.querySelector('.smteach').textContent = D.teach;
  B.lastBtns = '';
  baBtns();
}
function baBtns() {
  const B = BA;
  if (!B.s) return;
  const D = BA_STEPS[B.steps[B.si]];
  if (!D || !D.btns) return;
  const L = D.btns(B.s),
    sig = JSON.stringify(L) + (B.s.done ? 1 : 0);
  if (sig === B.lastBtns) return;
  B.lastBtns = sig;
  B.w.querySelector('.smbtns').innerHTML = L.map(
    ([a, l, dis, h]) =>
      `<button type="button" class="btn" data-a="${a}"${h ? ' data-h="1"' : ''}${dis || B.s.done ? ' disabled' : ''}>${esc(l)}</button>`
  ).join('');
}
function baServe() {
  const B = BA,
    o = B.o,
    q = B.q.reduce((a, b) => a + b, 0) / Math.max(1, B.q.length),
    D = BA_DRINKS[o.k];
  const own = !!B.beans;
  /* the drink uses the diner's own coffee, milk and sugar if it has them */ try {
    const st = B.D.stock || {};
    if (own) {
      st[B.beans]--;
      if (!st[B.beans]) B.beans = baBeans(B.D);
    }
    if (['lat', 'cap', 'moc'].includes(o.k) && st.milk > 0) st.milk--;
    if (o.sugar && st.canesugar > 0) st.canesugar--;
  } catch (e) {
    errNote(e, 'barista:stock');
  }
  if (own) B.usedOwn = (B.usedOwn || 0) + 1;
  const pat = o.pat ? Math.max(0.4, o.patT / o.pat) : 1,
    mult = (own ? 1.25 : 1) * (baK() === 'hard' ? 1.3 : baK() === 'easy' ? 0.85 : 1);
  const tip = Math.round(D.price * (0.15 + 0.75 * q) * pat * mult);
  B.tips += tip;
  B.served++;
  B.scores.push(q);
  S.gil += tip;
  const R = baRec();
  R.served++;
  R.tips += tip;
  R.by[o.k] = (R.by[o.k] || 0) + 1;
  const before = baUnlocked().length;
  B.mood = q > 0.75 ? 'happy' : q > 0.45 ? 'neutral' : 'cross';
  B.phase = 'leave';
  B.pt = 0;
  B.s = null;
  B.w.querySelector('.smbtns').innerHTML = '';
  B.say =
    (o.bob
      ? ['Bobby: Black as a moonless night. Perfect.', 'Bobby: Now that’s coffee.']
      : q > 0.85
        ? ['Perfect! You made my day.', 'Wow. Best in town!', 'Mmm! That’s the one.']
        : q > 0.6
          ? ['Thanks, that’s lovely.', 'Nice! Just what I needed.']
          : q > 0.4
            ? ['It’s… fine. Thanks.', 'Close enough.']
            : ['Hmm. Not quite what I ordered.', 'I’ll drink it, I suppose.'])[Math.floor(Math.random() * 2)] +
    ` (tip: ${fmtG(tip)})`;
  const after = baUnlocked().length;
  if (after > before) {
    const nk = baUnlocked()[after - 1];
    B.unlock = `New drink unlocked: ${BA_DRINKS[nk].n}!`;
  }
  B.w.querySelector('.smteach').textContent = `${o.name}: “${B.say}”${B.unlock ? '  ' + B.unlock : ''}`;
  B.unlock = null;
  B.w.querySelector('.vbsc').textContent =
    `Coffee bar · Customer ${B.ci + 1} of ${B.custs.length} · Tips ${fmtG(B.tips)}`;
}
function baTick(dt) {
  const B = BA;
  B.t += dt;
  if (B.phase === 'over') return;
  B.pt += dt;
  const o = B.o;
  if (B.phase === 'arrive') {
    if (B.pt > 1.6) {
      B.phase = 'work';
      baNextStep();
    }
    return;
  }
  if (B.phase === 'leave') {
    if (B.pt > 2.6) baNextCust();
    return;
  }
  if (o.pat && B.phase === 'work') {
    o.patT = Math.max(0, o.patT - dt);
    if (o.patT <= 0) {
      B.phase = 'leave';
      B.pt = 0;
      B.mood = 'cross';
      B.s = null;
      B.w.querySelector('.smbtns').innerHTML = '';
      B.w.querySelector('.smteach').textContent = `${o.name}: “Never mind, I’m late!” (They left without their drink.)`;
      return;
    }
  }
  const s = B.s;
  if (!s) return;
  const D = BA_STEPS[B.steps[B.si]];
  D.update(s, dt);
  const m = B.w.querySelector('.vbmsg');
  if (s.msg) {
    m.textContent = s.msg;
    m.hidden = false;
    s.msgT = 2.2;
    s.msg = null;
  }
  if (s.msgT) {
    s.msgT -= dt;
    if (s.msgT <= 0) {
      s.msgT = 0;
      m.hidden = true;
    }
  }
  if (s.done) {
    if (!s.endShown) {
      s.endShown = 1;
      m.textContent = s.end || 'Done.';
      m.hidden = false;
      s.msgT = 0;
    }
    s.done -= dt;
    if (s.done <= 0) {
      m.hidden = true;
      baNextStep();
      return;
    }
  }
  baBtns();
}
function baDraw() {
  const B = BA,
    c = B.c,
    t = B.t;
  c.setTransform(3, 0, 0, 3, 0, 0);
  c.imageSmoothingEnabled = true;
  baBg(c, t);
  if (B.phase === 'over') return baDrawOver(c, t);
  const o = B.o;
  const cx =
    B.phase === 'arrive'
      ? -30 + Math.min(1, B.pt / 1.2) * 90
      : B.phase === 'leave' && B.pt > 1.4
        ? 60 - (B.pt - 1.4) * 90
        : 60;
  baDrawCust(c, o, cx, 70, B.phase === 'leave' ? B.mood : 'neutral', t);
  c.fillStyle = '#6a4220';
  c.fillRect(0, 96, 256, 48);
  c.fillStyle = '#8a5a2a';
  c.fillRect(0, 96, 256, 4);
  if (B.phase !== 'arrive') baTicket(c, o, 8, 6);
  if (o.pat && B.phase === 'work') {
    const f = o.patT / o.pat;
    smRR(c, 10, 42, 58, 4, 1.5, '#3a2a20');
    c.fillStyle = f > 0.5 ? '#5aa040' : f > 0.25 ? '#e0b030' : '#d8402a';
    c.fillRect(11, 43, 56 * f, 2);
    baText(c, 'patience', 39, 50, '#6a4a2a', 4);
  }
  if (B.phase === 'leave') {
    const D = BA_DRINKS[o.k];
    smRR(c, 110, 80, 18, 16, 3, '#f4f0ea', '#a8a090', 0.5);
    smEll(c, 119, 80, 9, 2.4, o.k === 'reg' ? '#6a3a1c' : '#e8d0a8');
    if (B.mood === 'happy')
      for (let k = 0; k < 3; k++) smLabel(c, '♥', 80 + k * 8, 30 - B.pt * 6 - k * 3, '#e83a5a', 6);
  }
  if (B.phase === 'work' && B.s) BA_STEPS[B.steps[B.si]].draw(c, B.s, t, o);
}
function baOver() {
  const B = BA;
  B.phase = 'over';
  const R = baRec();
  R.shifts++;
  R.best = Math.max(R.best || 0, B.tips);
  const q = B.scores.length ? B.scores.reduce((a, b) => a + b, 0) / B.scores.length : 0;
  B.qavg = q;
  try {
    gLog('barista', { tips: B.tips, n: B.served, q: Math.round(q * 100) });
  } catch (e) {
    errNote(e, 'barista:log');
  }
  saveGame();
  B.w.querySelector('.vbsc').textContent = 'Shift over!';
  B.w.querySelector('.smteach').textContent =
    `${B.served} of ${B.custs.length} served. ${R.served} drinks served all-time.`;
  B.w.querySelector('.smbtns').innerHTML =
    '<button type="button" class="btn" data-a="close">Hang up the apron</button>';
}
function baDrawOver(c, t) {
  const B = BA;
  smRR(c, 40, 16, 176, 100, 6, 'rgba(20,12,16,.85)', '#c8a040', 1);
  const q = B.qavg || 0,
    stars = q > 0.85 ? 3 : q > 0.6 ? 2 : q > 0.3 ? 1 : 0;
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(104 + i * 24, 34);
    smPoly(
      c,
      Array.from({ length: 10 }, (_, k) => {
        const a = -Math.PI / 2 + (k * Math.PI) / 5,
          r = k % 2 ? 3.4 : 8;
        return [Math.cos(a) * r, Math.sin(a) * r];
      }),
      i < stars ? '#ffd34a' : '#4a3a3a',
      '#1b1012',
      0.6
    );
    c.restore();
  }
  smLabel(c, `${B.served} drinks served`, 128, 56, '#f4ecd8', 7);
  smLabel(c, `${fmtG(B.tips)} in tips`, 128, 70, '#ffd34a', 8);
  smLabel(
    c,
    B.usedOwn ? `${B.usedOwn} made with your own roast!` : 'Grow and roast your own beans for bigger tips.',
    128,
    86,
    '#c8b898',
    5
  );
  for (let i = 0; i < 5; i++) {
    smRR(c, 72 + i * 24, 96, 14, 12, 3, '#f4f0ea', '#a8a090', 0.5);
    smEll(c, 79 + i * 24, 96, 7, 2, i < B.served ? '#c8986a' : '#5a4a3a');
  }
}
function baEnd(quit) {
  const B = BA;
  if (!B) return;
  cancelAnimationFrame(B.raf);
  removeEventListener('resize', B.place);
  B.w.remove();
  BA = null;
  S.smOn = false;
  if (quit && B.phase !== 'over') {
    say(`You close up the coffee bar early. ${fmtG(B.tips)} in tips.`);
    try {
      gLog('barista', { tips: B.tips, n: B.served, q: 0, quit: 1 });
    } catch (e) {
      errNote(e, 'f2870');
    }
    saveGame();
  }
  renderMenu();
  try {
    repaintLost();
  } catch (e) {
    errNote(e, 'barista:end');
  }
}
layer('tickClock', 'barista', function (next, dt) {
  if (BA) return;
  return next(dt);
});
{
  const st = document.createElement('style');
  st.textContent = `.baOv .smteach{font:13px/1.35 Georgia,serif}`;
  document.head.appendChild(st);
}
// #endregion
// #region difficulty in Options › Gameplay, and the games journal
/* ---------- difficulty in Options › Gameplay, and the games journal ---------- */
/* Options › Gameplay: the coffee bar difficulty, and the games that use it (v3.237) */
function coffeeBarOptions() {
  if (oTab !== 'play') return;
  const card = $('optCard'),
    k = baK(),
    row = optRow(
      'Coffee bar difficulty',
      BA_DIFF[k].txt,
      optSeg('bdiff', k, [
        ['easy', 'Easy'],
        ['medium', 'Medium'],
        ['hard', 'Hard'],
      ])
    );
  const fr = [...card.querySelectorAll('[data-o="fdiff"]')].pop(),
    r = fr && fr.closest('.orow');
  if (r) r.insertAdjacentHTML('afterend', row);
  else card.insertAdjacentHTML('beforeend', row);
}
optOv.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-o="bdiff"]');
    if (!b) return;
    e.stopPropagation();
    S.flags.baDiff = b.dataset.v;
    try {
      saveGame();
    } catch (x) {
      errNote(x, 'f2870');
    }
    drawOptions();
  },
  true
);
hook(
  'gLog',
  'v3.237: difficulty in Options › Gameplay, and the games…',
  gl =>
    function (k, o) {
      if (k === 'barista') {
        const L = S.flags.glog || (S.flags.glog = {});
        (L.barista = L.barista || []).push(Object.assign({ d: S.flags.day || 1 }, o));
        if (L.barista.length > 300) L.barista.splice(0, L.barista.length - 300);
        return;
      }
      return gl.apply(this, arguments);
    }
);
hook(
  'gamesJournal',
  'v3.237: difficulty in Options › Gameplay, and the games…',
  gj =>
    function () {
      const h = gj.apply(this, arguments);
      try {
        const R = S.flags.barista;
        if (!R || typeof h !== 'string') return h;
        const L = (S.flags.glog && S.flags.glog.barista) || [],
          fav = Object.entries(R.by || {}).sort((a, b) => b[1] - a[1])[0];
        return (
          h +
          '<p class="lab">Coffee bar</p><div class="slist">' +
          [
            ['Shifts worked', R.shifts + ''],
            ['Drinks served', R.served + ''],
            ['Tips earned', fmtG(R.tips)],
            ['Best shift', fmtG(R.best || 0)],
            ['Most-made drink', fav ? BA_DRINKS[fav[0]].n : '—'],
            ['Latte art masterpieces', (R.art || 0) + ''],
          ]
            .map(([a, b]) => jRow(a, b))
            .join('') +
          '</div>'
        );
      } catch (e) {
        errNote(e, 'barista:journal');
        return h;
      }
    }
);
// #endregion
