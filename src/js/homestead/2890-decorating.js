/* ================= v3.239: decorating — walls, floors, cabinets, tables, chairs and sofas for every Hero's Diner and the farmhouse,
   with plenty of pretty choices (blush, lavender, mint, butter, sky; stripes, polka dots, hearts, roses). Each choice is bought once per
   place and is free to switch back to after that. ================= */
const DEC_WALLS = {
  orig: { n: 'As built', c: null, cost: 0 },
  cream: { n: 'Cream paint', c: '#efe4d0', cost: 600 },
  blush: { n: 'Blush pink paint', c: '#efbcc8', cost: 600 },
  lavender: { n: 'Lavender paint', c: '#cbb8e6', cost: 600 },
  mint: { n: 'Mint paint', c: '#b6e2cc', cost: 600 },
  butter: { n: 'Butter yellow paint', c: '#f2e2a4', cost: 600 },
  sky: { n: 'Sky blue paint', c: '#b8d6f2', cost: 600 },
  stripes: { n: 'Pink candy-stripe paper', c: '#f6d6de', pat: 'stripes', p2: '#fbf2f4', cost: 1000 },
  dots: { n: 'Lavender polka-dot paper', c: '#d8c8ee', pat: 'dots', p2: '#f8f4fc', cost: 1000 },
  hearts: { n: 'Sweetheart paper', c: '#f4c8d4', pat: 'hearts', p2: '#e05a7a', cost: 1200 },
  roses: { n: 'Rose garden paper', c: '#f2ead8', pat: 'roses', p2: '#d8506a', cost: 1200 },
  stars: { n: 'Starry night paper', c: '#3a3a6a', pat: 'stars', p2: '#f8e8a0', cost: 1200 },
};
const DEC_FIN = {
  orig: { n: 'As built', cost: 0 },
  white: { n: 'Whitewashed', t: '#e8e0d6', cost: 500 },
  blush: { n: 'Blush pink', t: '#e8a6b8', cost: 500 },
  lavender: { n: 'Lavender', t: '#b8a4dc', cost: 500 },
  mint: { n: 'Mint', t: '#9cd6bc', cost: 500 },
  butter: { n: 'Butter yellow', t: '#ecd88a', cost: 500 },
  sky: { n: 'Sky blue', t: '#a2c6ea', cost: 500 },
  walnut: { n: 'Dark walnut', t: '#5a3a26', cost: 500 },
  black: { n: 'Black lacquer', t: '#2c2630', cost: 500 },
};
const DEC_SOFA = {
  orig: { n: 'As built', cost: 0 },
  pink: { n: 'Pink velvet', t: '#e290aa', cost: 700 },
  lavender: { n: 'Lavender', t: '#a890d0', cost: 700 },
  sky: { n: 'Powder blue', t: '#8ab4e0', cost: 700 },
  cream: { n: 'Cream linen', t: '#e8dcc4', cost: 700 },
  ruby: { n: 'Ruby red', t: '#b02a3a', cost: 700 },
  gold: { n: 'Mustard gold', t: '#d8a838', cost: 700 },
};
Object.assign(DFLOORS, {
  G: { n: 'Pink and white checker', d: 'Candy-pink tiles with white.', cost: 900 },
  H: { n: 'Lavender tile', d: 'Soft purple squares.', cost: 900 },
  I: { n: 'Mint checker', d: 'Pale green and cream.', cost: 900 },
  J: { n: 'Sweetheart tile', d: 'Blush tiles with little hearts.', cost: 1200 },
  K: { n: 'Rose-washed planks', d: 'Pale pink boards.', cost: 1000 },
  L: { n: 'Cloud carpet', d: 'Sky blue with fluffy clouds.', cost: 1200 },
});
const DEC_CATS = [
  ['walls', 'Walls', DEC_WALLS],
  ['cab', 'Cabinets and counters', DEC_FIN],
  ['table', 'Tables', DEC_FIN],
  ['chair', 'Chairs', DEC_FIN],
  ['sofa', 'Sofas and couches', DEC_SOFA, 'home'],
  ['bed', 'Bedding and quilts', DEC_SOFA, 'home'],
];
// #region where we are, and what's chosen there
/* ---- where we are, and what's chosen there ---- */
function decTarget() {
  if (!IM) return null;
  if (IM.dinerTown) {
    const D = dinerOf(IM.dinerTown);
    return D ? D : null;
  }
  if (IM.id === 'farmhouse' && S.flags.home) return home();
  return null;
}
const decOf = o => (o ? o.decor || (o.decor = {}) : {});
// #endregion
// #region recoloring: a color is moved to the chosen finish by hue family, keeping its…
/* ---- recoloring: a color is moved to the chosen finish by hue family, keeping its light and shade ---- */
function decHSL(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255,
    g = parseInt(hex.slice(3, 5), 16) / 255,
    b = parseInt(hex.slice(5, 7), 16) / 255,
    mx = Math.max(r, g, b),
    mn = Math.min(r, g, b),
    l = (mx + mn) / 2;
  let h = 0,
    s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function decHex(h, s, l) {
  const f = n => {
    const k = (n + h / 30) % 12,
      a = s * Math.min(l, 1 - l),
      c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(Math.max(0, Math.min(1, c)) * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return '#' + f(0) + f(8) + f(4);
}
const DEC_FAM = {
  wood: (h, s, l) => h >= 12 && h <= 48 && s > 0.18 && l > 0.08 && l < 0.75,
  green: (h, s, l) => h >= 70 && h <= 175 && s > 0.1 && l < 0.8,
  red: (h, s, l) => (h < 14 || h > 340) && s > 0.35 && l < 0.7,
};
function decMapper(fams, target, ref) {
  const [tH, tS, tL] = decHSL(target),
    cache = {};
  return col => {
    if (typeof col !== 'string' || col[0] !== '#' || col.length !== 7) return col;
    if (cache[col]) return cache[col];
    const [h, s, l] = decHSL(col);
    if (!fams.some(f => DEC_FAM[f](h, s, l))) return (cache[col] = col);
    const L = Math.max(0.04, Math.min(0.96, tL + (l - ref) * (tL > 0.75 ? 0.55 : 0.9)));
    return (cache[col] = decHex(tH, tS * (s > 0.15 ? 1 : 0.6), L));
  };
}
function decProxy(obj, map) {
  return new Proxy(obj, {
    get(t, p) {
      const v = t[p];
      if (typeof v !== 'function') return v;
      return (...args) =>
        v.apply(
          t,
          args.map(x => (typeof x === 'string' ? map(x) : x))
        );
    },
  });
}
function decMap(cat) {
  const o = decTarget(),
    k = o && decOf(o)[cat];
  if (!k || k === 'orig') return null;
  if (cat === 'sofa' || cat === 'bed') {
    const F = DEC_SOFA[k];
    return F && decMapper(['green', 'red'], F.t, 0.32);
  }
  const F = DEC_FIN[k];
  if (!F) return null;
  return cat === 'cab' ? decMapper(['green', 'wood'], F.t, 0.44) : decMapper(['wood'], F.t, 0.38);
}
// #endregion
// #region the chair cushions follow the chair finish: soft pink on pale wood, cream on…
/* the chair cushions follow the chair finish: soft pink on pale wood, cream on pink */
function decChairMap() {
  const o = decTarget(),
    k = o && decOf(o).chair;
  if (!k || k === 'orig') return null;
  const w = decMapper(['wood'], DEC_FIN[k].t, 0.38),
    cush = decMapper(
      ['red'],
      ['blush', 'lavender', 'butter'].includes(k)
        ? '#f6eee4'
        : ['white', 'mint', 'sky'].includes(k)
          ? '#e88aa4'
          : '#b83248',
      0.42
    );
  return c => cush(w(c));
}
for (const [cat, chars] of [
  ['cab', 'γδ'],
  ['table', 'θ'],
  ['chair', 'ιο'],
  ['sofa', 'ζξη'],
  ['bed', 'κ'],
])
  for (const ch of chars) {
    const f = HOME_TILE[ch];
    if (!f) continue;
    HOME_TILE[ch] = function (a, ...r) {
      const m = cat === 'chair' ? decChairMap() : decMap(cat);
      return f.call(this, m ? decProxy(a, m) : a, ...r);
    };
  }
for (const [cat, id] of [
  ['table', 'table'],
  ['chair', 'chair'],
]) {
  const f = FURN_ISO[id];
  if (!f) continue;
  FURN_ISO[id] = function (a, o, ...r) {
    const m = cat === 'chair' ? decChairMap() : decMap(cat);
    return m ? f.call(this, decProxy(a, m), decProxy(o, m), ...r) : f.call(this, a, o, ...r);
  };
}
// #endregion
// #region walls and floors, painted with the room
/* ---- walls and floors, painted with the room ---- */
hook(
  'isoShell',
  'v3.239: walls and floors, painted with the room',
  is =>
    function (a, K, v, S0, o) {
      const T = decTarget(),
        d = decOf(T),
        W = d.walls && DEC_WALLS[d.walls];
      let S2 = S0,
        o2 = o || {};
      if (W && W.c) {
        S2 = Object.assign({}, S0, { wall: W.c, wall2: pShade(W.c, 0.05) });
        if (
          ['blush', 'lavender', 'stripes', 'dots', 'hearts', 'roses', 'mint', 'sky', 'butter', 'cream'].includes(
            d.walls
          )
        )
          S2.trim = pShade(W.c, -0.25);
        o2 = Object.assign({}, o2, { wall: null, wall2: null });
      }
      const r = is.call(this, a, K, v, S2, o2);
      try {
        if (W && W.pat) decPattern(a, K, v, W);
        if (T && IM.id === 'farmhouse' && d.floor && d.floor !== 'wood') isoDinerFloor(a, K, v.W, v.D, d.floor);
      } catch (e) {
        errNote(e, 'decor:shell');
      }
      return r;
    }
);
function decPattern(a, K, v, W) {
  const { P, wz, wx } = K,
    RH = v.RH,
    y0 = 1.3,
    y1 = RH - 0.28,
    col = W.p2;
  const heart = (x, y, s) => {
    a.E(x - s * 0.5, y - s * 0.3, s * 0.55, s * 0.55, col);
    a.E(x + s * 0.5, y - s * 0.3, s * 0.55, s * 0.55, col);
    a.P(
      [
        [x - s * 1.02, y - 0.1 * s],
        [x + s * 1.02, y - 0.1 * s],
        [x, y + s],
      ],
      col
    );
  };
  const rose = (x, y) => {
    a.E(x - 1.4, y + 1.4, 1.6, 0.7, '#6aa060');
    a.E(x, y, 1.5, 1.5, col);
    a.E(x - 0.3, y - 0.3, 0.8, 0.8, pShade(col, 0.25));
  };
  const star = (x, y, s) => {
    a.P(
      [
        [x, y - s],
        [x + s * 0.3, y - s * 0.3],
        [x + s, y],
        [x + s * 0.3, y + s * 0.3],
        [x, y + s],
        [x - s * 0.3, y + s * 0.3],
        [x - s, y],
        [x - s * 0.3, y - s * 0.3],
      ],
      col
    );
  };
  if (W.pat === 'stripes') {
    for (let x = 0.15; x < v.W; x += 0.5) wz(a, x, x + 0.22, y0, y1, col);
    for (let z = 0.15; z < v.D; z += 0.5) wx(a, z, z + 0.22, y0, y1, pShade(col, -0.06));
    return;
  }
  for (let y = y0 + 0.25, r = 0; y < y1 - 0.1; y += 0.42, r++) {
    for (let x = 0.3 + (r % 2) * 0.35; x < v.W - 0.1; x += 0.7) {
      const [px, py] = P(x, y, 0);
      if (W.pat === 'dots') a.E(px, py, 1.1, 1.1, col);
      else if (W.pat === 'hearts') heart(px, py, 1.6);
      else if (W.pat === 'roses') rose(px, py);
      else star(px, py, (x * 7 + y * 3) % 2 > 1 ? 1.4 : 0.9);
    }
    for (let z = 0.3 + (r % 2) * 0.35; z < v.D - 0.1; z += 0.7) {
      const [px, py] = P(0, y, z);
      if (W.pat === 'dots') a.E(px, py, 1.1, 1.1, col);
      else if (W.pat === 'hearts') heart(px, py, 1.6);
      else if (W.pat === 'roses') rose(px, py);
      else star(px, py, (z * 7 + y * 3) % 2 > 1 ? 1.4 : 0.9);
    }
  }
}
// #endregion
// #region the new floors, in the 3D rooms and the flat view
/* the new floors, in the 3D rooms and the flat view */
hook(
  'isoDinerFloor',
  'v3.239: the new floors, in the 3D rooms and the flat…',
  fl =>
    function (a, K, W, D, k) {
      const { q } = K,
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
          );
      if (k === 'G' || k === 'H' || k === 'I') {
        const c = k === 'G' ? ['#f0a8bc', '#fbf2f4'] : k === 'H' ? ['#c4b0e4', '#b0a0d6'] : ['#a8dcc4', '#f4f0e0'];
        for (let z = 0, i = 0; z < D; z += 0.5, i++)
          for (let x = 0, j = 0; x < W; x += 0.5, j++) T(x, z, x + 0.5, z + 0.5, c[(i + j) % 2]);
        for (let z = 0; z <= D; z += 0.5) a.L([K.P(0, 0, z), K.P(W, 0, z)], 0.25, 'rgba(255,255,255,.35)');
        return;
      }
      if (k === 'J') {
        for (let z = 0, i = 0; z < D; z += 0.5, i++)
          for (let x = 0, j = 0; x < W; x += 0.5, j++) {
            T(x + 0.02, z + 0.02, x + 0.48, z + 0.48, (i + j) % 2 ? '#f4c4d0' : '#f8dce4');
            if ((i + j) % 2 === 0) {
              const [px, py] = K.P(x + 0.25, 0, z + 0.25);
              a.E(px - 0.7, py - 0.3, 0.8, 0.6, '#e05a7a');
              a.E(px + 0.7, py - 0.3, 0.8, 0.6, '#e05a7a');
              a.P(
                [
                  [px - 1.4, py - 0.1],
                  [px + 1.4, py - 0.1],
                  [px, py + 1.2],
                ],
                '#e05a7a'
              );
            }
          }
        return;
      }
      if (k === 'K') {
        for (let z = 0, i = 0; z < D; z += 0.5, i++) {
          T(0, z, W, z + 0.5, ['#eccad0', '#f2d6da', '#e6c0c8'][i % 3]);
          a.L([K.P(0, 0, z), K.P(W, 0, z)], 0.4, '#c89aa6');
          for (let x = (i * 1.7) % 3; x < W; x += 3) a.L([K.P(x, 0, z), K.P(x, 0, z + 0.5)], 0.4, '#c89aa6');
        }
        return;
      }
      if (k === 'L') {
        T(0, 0, W, D, '#a8ccec');
        for (let i = 0; i < (W * D) / 3; i++) {
          const x = (((i * 37) % 97) / 97) * W,
            z = (((i * 61) % 89) / 89) * D;
          for (const [dx, dz, r] of [
            [0, 0, 0.3],
            [0.25, 0.05, 0.22],
            [-0.22, 0.06, 0.2],
          ]) {
            const [px, py] = K.P(x + dx, 0, z + dz);
            a.E(px, py, r * 9, r * 4.5, '#f6faff');
          }
        }
        return;
      }
      return fl.apply(this, arguments);
    }
);
hook(
  'dFloorPaint',
  'v3.239: the new floors, in the 3D rooms and the flat…',
  dp =>
    function (k, tx, ty, f) {
      if ('GHI'.includes(k)) {
        const c = k === 'G' ? ['#f0a8bc', '#fbf2f4'] : k === 'H' ? ['#c4b0e4', '#b0a0d6'] : ['#a8dcc4', '#f4f0e0'];
        for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) f(c[(x + y) % 2], x * 8, y * 8, 8, 8);
        return true;
      }
      if (k === 'J') {
        f('#f8dce4', 0, 0, 16, 16);
        f('#f4c4d0', 0, 0, 8, 8);
        f('#f4c4d0', 8, 8, 8, 8);
        f('#e05a7a', 2, 2, 2, 2);
        f('#e05a7a', 4, 2, 2, 2);
        f('#e05a7a', 3, 4, 2, 1);
        return true;
      }
      if (k === 'K') {
        f('#eccad0', 0, 0, 16, 16);
        for (const y of [0, 4, 8, 12]) f('#c89aa6', 0, y + 3, 16, 1);
        f('#c89aa6', (tx * 5 + ty * 7) % 16, 0, 1, 16);
        return true;
      }
      if (k === 'L') {
        f('#a8ccec', 0, 0, 16, 16);
        if ((tx + ty) % 2 === 0) {
          f('#f6faff', 3, 6, 9, 4);
          f('#f6faff', 5, 4, 5, 3);
        }
        return true;
      }
      return dp.apply(this, arguments);
    }
);
// #endregion
// #region choosing: swatches and buy-once buttons, shared by the diner's Customize tab…
/* ---- choosing: swatches and buy-once buttons, shared by the diner's Customize tab and the farmhouse catalog ---- */
function decSwatch(cat, k) {
  if (cat === 'walls') {
    const W = DEC_WALLS[k];
    if (!W.c) return 'background:repeating-linear-gradient(90deg,#8a6a4a 0 6px,#7a5a3a 6px 12px)';
    if (W.pat === 'stripes') return `background:repeating-linear-gradient(90deg,${W.c} 0 6px,${W.p2} 6px 12px)`;
    if (W.pat === 'dots') return `background:${W.c} radial-gradient(${W.p2} 2px,transparent 2.5px) 0 0/8px 8px`;
    if (W.pat === 'hearts' || W.pat === 'roses' || W.pat === 'stars')
      return `background:${W.c} radial-gradient(${W.p2} 2.5px,transparent 3px) 0 0/11px 11px`;
    return `background:${W.c}`;
  }
  const F = (cat === 'sofa' || cat === 'bed' ? DEC_SOFA : DEC_FIN)[k];
  return `background:${F.t || '#8a5a2a'}`;
}
function decPanel(owner, where) {
  const d = decOf(owner),
    own = owner.decOwn || (owner.decOwn = {});
  let h = '';
  for (const [cat, title, set, only] of DEC_CATS) {
    if (only && only !== where) continue;
    const cur = d[cat] || 'orig',
      have = new Set(['orig', ...(own[cat] || [])]);
    h +=
      `<p class="lab">${title}</p><div class="decgrid">` +
      Object.entries(set)
        .map(([k, o]) => {
          const on = k === cur,
            got = have.has(k),
            dis = !on && !got && S.gil < o.cost;
          return `<button type="button" class="decopt${on ? ' on' : ''}" data-dec="${cat}:${k}"${dis ? ' disabled' : ''}><span class="sw" style="${decSwatch(cat, k)}"></span><b>${esc(o.n)}</b><small>${on ? 'In place' : got ? 'Owned' : fmtG(o.cost)}</small></button>`;
        })
        .join('') +
      '</div>';
  }
  return h;
}
function decPick(owner, cat, k, where) {
  const set = cat === 'walls' ? DEC_WALLS : cat === 'sofa' || cat === 'bed' ? DEC_SOFA : DEC_FIN,
    o = set[k];
  if (!o) return '';
  const own = owner.decOwn || (owner.decOwn = {}),
    L = own[cat] || (own[cat] = []);
  if (k !== 'orig' && !L.includes(k)) {
    if (S.gil < o.cost) return `You need ${fmtG(o.cost)}.`;
    S.gil -= o.cost;
    L.push(k);
  }
  decOf(owner)[cat] = k;
  HOMEART = {};
  saveGame();
  renderMenu();
  return k === 'orig' ? `Back to how it was built.` : `${o.n} it is!`;
}
// #endregion
// #region the diner's Customize tab gets everything above its floor list
/* the diner's Customize tab gets everything above its floor list */
hook(
  'dinerDecor',
  'v3.239: the diner’s Customize tab gets everything above…',
  dd =>
    function (t, D) {
      return decPanel(D, 'diner') + dd.apply(this, arguments);
    }
);
dOv.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-dec]');
    if (!b || b.disabled) return;
    const t = DUI.t,
      D = dinerOf(t);
    if (!D) return;
    const [cat, k] = b.dataset.dec.split(':');
    DUI.note = decPick(D, cat, k, 'diner');
    drawDiner();
  },
  true
);
dOv.addEventListener(
  'click',
  e => {
    if (e.target.closest('[data-dfloor]')) HOMEART = {};
  },
  true
);
// #endregion
// #region the farmhouse: a Decorate page in the catalog, with the floors too
/* the farmhouse: a Decorate page in the catalog, with the floors too */
let catDecor = false;
hook(
  'drawCatalog',
  'v3.239: the farmhouse: a Decorate page in the catalog…',
  dc =>
    function () {
      dc.apply(this, arguments);
      try {
        const L = $('cList'),
          h = home(),
          tog = `<div class="dectog"><button type="button" class="btn sm${catDecor ? '' : ' on'}" data-cdec="0">Furniture</button><button type="button" class="btn sm${catDecor ? ' on' : ''}" data-cdec="1">Decorate the house</button></div>`;
        if (!catDecor) {
          L.insertAdjacentHTML('afterbegin', tog);
          return;
        }
        const d = decOf(h),
          own = h.decOwn || (h.decOwn = {}),
          cur = d.floor || 'wood',
          have = new Set(['wood', ...(own.floor || [])]);
        L.innerHTML =
          tog +
          '<p class="tip">A painter and a carpenter from Valemont come right over. Each choice is bought once; switching back is free.</p>' +
          decPanel(h, 'home') +
          '<p class="lab">Floors (the whole house)</p><div class="decgrid">' +
          Object.entries(DFLOORS)
            .map(([k, o]) => {
              const on = k === cur,
                got = have.has(k),
                dis = !on && !got && S.gil < o.cost;
              return `<button type="button" class="decopt${on ? ' on' : ''}" data-hfloor="${k}"${dis ? ' disabled' : ''}><img class="sw" src="${dFloorImg(k)}" alt=""><b>${esc(o.n)}</b><small>${on ? 'In place' : got ? 'Owned' : fmtG(o.cost)}</small></button>`;
            })
            .join('') +
          '</div>';
      } catch (e) {
        errNote(e, 'decor:catalog');
      }
    }
);
cOv.addEventListener('click', e => {
  const t = e.target.closest('[data-cdec]');
  if (t) {
    catDecor = t.dataset.cdec === '1';
    drawCatalog();
    return;
  }
  const b = e.target.closest('[data-dec],[data-hfloor]');
  if (!b || b.disabled) return;
  const h = home();
  if (b.dataset.dec) {
    const [cat, k] = b.dataset.dec.split(':');
    catNote = decPick(h, cat, k, 'home');
  } else {
    const k = b.dataset.hfloor,
      o = DFLOORS[k],
      own = h.decOwn || (h.decOwn = {}),
      L = own.floor || (own.floor = []);
    if (k !== 'wood' && !L.includes(k)) {
      if (S.gil < o.cost) {
        catNote = `You need ${fmtG(o.cost)}.`;
        drawCatalog();
        return;
      }
      S.gil -= o.cost;
      L.push(k);
    }
    decOf(h).floor = k;
    HOMEART = {};
    saveGame();
    catNote = `${o.n} laid through the house.`;
  }
  $('cGil').textContent = fmtG(S.gil);
  drawCatalog();
});
{
  const st = document.createElement('style');
  st.textContent = `.decgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:6px;margin:4px 0 10px}
.decopt{display:grid;grid-template-columns:28px 1fr;grid-template-rows:auto auto;column-gap:6px;align-items:center;text-align:left;background:var(--panel-2);color:var(--text);border:1px solid var(--line);border-radius:6px;padding:5px;font:inherit;cursor:pointer;min-width:0}
.decopt .sw{grid-row:1/3;width:28px;height:28px;border-radius:4px;border:1px solid rgba(0,0,0,.4);object-fit:cover;image-rendering:pixelated}.decopt b{font-size:.72em;font-weight:normal;line-height:1.15;overflow-wrap:normal;word-break:normal;hyphens:auto}.decopt small{font-size:.72em;opacity:.75}
.decopt.on{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset}.decopt:disabled{opacity:.45}.dectog{display:flex;gap:6px;margin-bottom:8px}.dectog .on{border-color:var(--gold);color:var(--gold)}`;
  document.head.appendChild(st);
}

// #endregion
// #region v3.239: new things in the catalog: a vanity, a tea party table, a princess…
/* ---- v3.239: new things in the catalog: a vanity, a tea party table, a princess armchair, roses and tulips, a unicorn and a teddy bear,
   fairy lights, a dollhouse, a harp, a canopy daybed, a birdcage, and heart and pink rugs ---- */
Object.assign(FURN, {
  vanity: {
    n: 'Vanity Table',
    price: 1800,
    d: 'A pink vanity with an oval mirror and a little stool.',
    say: () =>
      pick([
        'You check your hair in the mirror. Lovely.',
        'A hairbrush, ribbons and a tiny bottle of rosewater.',
        'The mirror sparkles.',
      ]),
  },
  teaset: {
    n: 'Tea Party Table',
    price: 1200,
    d: 'A round table set with a teapot and cups for four.',
    say: () => pick(['Tea for four. One cup is for the teddy bear.', 'The teapot is painted with roses. Pinkies up!']),
  },
  pchair: {
    n: 'Princess Armchair',
    price: 1400,
    d: 'Pink velvet, buttoned, with gold legs.',
    say: 'Soft as a cloud. You feel very regal.',
  },
  roses: { n: 'Vase of Roses', price: 450, d: 'A dozen red and pink roses.', say: 'They smell wonderful.' },
  tulips: { n: 'Pot of Tulips', price: 350, d: 'Pink, yellow and purple tulips.', say: 'Spring, in a pot.' },
  unicorn: {
    n: 'Plush Unicorn',
    price: 600,
    d: 'A big soft unicorn with a rainbow mane.',
    say: 'It has a sparkly golden horn. Very huggable.',
  },
  teddy: {
    n: 'Teddy Bear',
    price: 500,
    d: 'A fuzzy bear with a red bow.',
    say: 'He looks like he’d be a good listener.',
  },
  fairylamp: {
    n: 'Fairy Light Tree',
    price: 900,
    d: 'A little white tree twinkling with tiny lights.',
    say: 'The lights twinkle like stars.',
  },
  dollhouse: {
    n: 'Dollhouse',
    price: 2200,
    d: 'Three stories, with tiny furniture in every room.',
    say: 'There’s a tiny farmhouse family inside. And a tiny Bobby.',
  },
  harp: {
    n: 'Golden Harp',
    price: 5000,
    d: 'A tall harp with gold strings.',
    say: 'You brush the strings. It sounds like a waterfall.',
  },
  daybed: {
    n: 'Canopy Daybed',
    price: 3500,
    d: 'A daybed under a gauzy pink canopy.',
    say: 'Perfect for a nap, or a story.',
  },
  birdcage: {
    n: 'Songbird Cage',
    price: 800,
    d: 'A white wire cage with a little yellow songbird.',
    say: () => pick(['Tweet! Tweet-tweet!', 'The songbird hops from perch to perch.']),
  },
  rugheart: { n: 'Heart Rug', price: 700, walk: true, d: 'A round pink rug with a big red heart.' },
  rugpink: { n: 'Pink Shag Rug', price: 600, walk: true, d: 'Fluffy and pink.' },
});
Object.assign(FURN_CAT, {
  vanity: 'wall',
  teaset: 'corner',
  pchair: 'chair',
  roses: 'corner',
  tulips: 'corner',
  unicorn: 'corner',
  teddy: 'corner',
  fairylamp: 'corner',
  dollhouse: 'wall',
  harp: 'corner',
  daybed: 'wall',
  birdcage: 'corner',
  rugheart: 'rug',
  rugpink: 'rug',
});
Object.assign(RUGCOL, { rugheart: ['#e890aa', '#f8d8e0'], rugpink: ['#f0a8c0', '#fbd8e4'] });
Object.assign(MON, {
  f_vanity: {
    pal: { w: '#e8a0b8', W: '#f4c8d4', m: '#cfe8f4', g: '#e0b048' },
    map: [
      '...gggg...',
      '..gmmmmg..',
      '..gmmmmg..',
      '..gmmmmg..',
      '...gggg...',
      'WWWWWWWWWW',
      'wwwwwwwwww',
      'w.ww..ww.w',
      'w........w',
    ],
  },
  f_teaset: {
    pal: { c: '#fbf2f4', p: '#e890aa', w: '#e8d0b0', W: '#c8a880' },
    map: [
      '...pp.....',
      '.cpppc.c..',
      '..ppp.ccc.',
      'wwwwwwwwww',
      'WWWWWWWWWW',
      '....WW....',
      '....WW....',
      '...WWWW...',
    ],
  },
  f_pchair: {
    pal: { p: '#e890aa', P: '#c86a88', g: '#e0b048' },
    map: ['.PPPPPP.', 'PppppppP', 'PpPppPpP', 'PppppppP', 'PPPPPPPP', 'PppppppP', 'PPPPPPPP', 'g......g'],
  },
  f_roses: {
    pal: { r: '#d8304a', p: '#f08aa8', g: '#3a8a3a', v: '#b8d8f0' },
    map: ['.rp.rp.', '.prrpr.', 'rp.pr.p', '..g.g..', '...g...', '..vvv..', '.vvvvv.', '..vvv..'],
  },
  f_tulips: {
    pal: { p: '#f08aa8', y: '#f8d84a', u: '#a880d8', g: '#3a9a3a', t: '#c86a3a' },
    map: ['.p.y.u.', '.p.y.u.', '.g.g.g.', '..ggg..', '..ttt..', '.ttttt.', '..ttt..'],
  },
  f_unicorn: {
    pal: { w: '#fbf6f8', h: '#e0b048', r: '#e05a7a', b: '#7ab0e8', p: '#c890e0' },
    map: ['....h...', '...hww..', '..rwwww.', '..bwwwwk', '.pwwww..', 'wwwwww..', 'wwwwww..', 'w..w.w..'],
  },
  f_teddy: {
    pal: { b: '#a8703a', B: '#7a4a24', r: '#d8304a', k: '#2a1a10' },
    map: ['B.....B.', 'BbbbbbB.', '.bkbkb..', '.bbBbb..', '..rrr...', '.bbbbb..', 'bbbbbbb.', '.bb.bb..'],
  },
  f_fairylamp: {
    pal: { w: '#f4f0ea', y: '#fff3a0', g: '#c8c0b0', p: '#e890aa' },
    map: ['...y...', '..yw.y.', '.wyww..', 'y.wywy.', '..wyw..', '...g...', '...g...', '..ppp..'],
  },
  f_dollhouse: {
    pal: { p: '#f0a8c0', P: '#c86a88', w: '#fbf2f4', y: '#f8d84a', b: '#7ab0e8' },
    map: [
      '....PP....',
      '...PPPP...',
      '..PPPPPP..',
      '.PwwwwwwP.',
      '.pybpyybp.',
      '.pwwwwwwp.',
      '.pybpwwbp.',
      '.pwwwppwp.',
      '.pppppppp.',
    ],
  },
  f_harp: {
    pal: { g: '#e0b048', G: '#b88a28', s: '#fff3c4' },
    map: ['GG......', '.Gg.....', '.GsGg...', '.GssgG..', '.Gsssg..', '.Gsssg..', '.Gsssg..', 'GGGGGG..'],
  },
  f_daybed: {
    pal: { p: '#f8d0dc', P: '#e890aa', w: '#fbf6f8', g: '#e0b048' },
    map: ['gPPPPPPPPg', 'PpppppppP.', 'Pp.....pP.', 'Pp.....pP.', 'PwwwwwwwP.', 'PPPPPPPPP.', 'g.......g.'],
  },
  f_birdcage: {
    pal: { w: '#e8e8ec', y: '#f8d84a', k: '#2a1a10', g: '#c8c0b0' },
    map: ['...w...', '..www..', '.w.w.w.', '.w.y.w.', '.wyyyw.', '.wwwww.', '...g...', '..ggg..'],
  },
  f_rugheart: { pal: { p: '#e890aa', r: '#d8304a' }, map: ['pppppp', 'prpprp', 'prrrrp', 'pprrpp', 'pppppp'] },
  f_rugpink: { pal: { p: '#f0a8c0', P: '#fbd8e4' }, map: ['pPpPpP', 'PpPpPp', 'pPpPpP', 'PpPpPp'] },
});
Object.assign(FURN_ISO, {
  vanity: (a, o) => {
    o.B(0.06, 0.94, 0, 0.85, 0, 0.46, '#e8a0b8', '#f4c8d4');
    o.F(0.12, 0.48, 0.14, 0.72, 0.47, '#d890aa');
    o.F(0.52, 0.88, 0.14, 0.72, 0.47, '#d890aa');
    for (const u of [0.3, 0.7]) {
      const [x, y] = o.P(u, 0.45, 0.48);
      a.R(x - 0.5, y - 0.5, 1, 1, '#e0b048');
    }
    const [mx, my] = o.P(0.5, 1.55, 0.05);
    a.E(mx, my, 7.5, 9, '#e0b048');
    a.E(mx, my, 6.3, 7.8, '#cfe8f4');
    a.E(mx - 2, my - 2, 1.6, 3, 'rgba(255,255,255,.6)');
    o.C(0.25, 0.25, 0.05, 0.85, 1.05, '#f8f4ec', '#fbf6f8');
    o.C(0.72, 0.25, 0.04, 0.85, 0.98, '#c890e0', '#e0b8f0');
    o.B(0.55, 0.62, 0.85, 0.88, 0.22, 0.3, '#a8703a');
    o.C(0.5, 0.95, 0.16, 0, 0.42, '#f4c8d4', '#fbe4ec');
  },
  teaset: (a, o) => {
    o.C(0.5, 0.5, 0.08, 0, 0.62, '#c8a880');
    o.C(0.5, 0.5, 0.42, 0.62, 0.68, '#e8d0b0', '#fbf2f4');
    const [x, y] = o.P(0.5, 0.88, 0.5);
    a.E(x, y + 1, 3, 2.4, '#fbf2f4');
    a.E(x, y - 1.4, 1.2, 0.8, '#e890aa');
    a.L(
      [
        [x + 2.6, y],
        [x + 4.6, y - 1.6],
      ],
      0.6,
      '#fbf2f4'
    );
    for (let i = 0; i < 4; i++) {
      const an = (i * Math.PI) / 2 + 0.4,
        [cx, cy] = o.P(0.5 + Math.cos(an) * 0.3, 0.72, 0.5 + Math.sin(an) * 0.3);
      a.E(cx, cy, 1.5, 1, '#fbf2f4');
      a.E(cx, cy - 0.3, 1, 0.5, '#c8784a');
    }
  },
  pchair: (a, o) => {
    for (const [u, w] of [
      [0.18, 0.2],
      [0.78, 0.2],
      [0.18, 0.78],
      [0.78, 0.78],
    ])
      o.B(u, u + 0.06, 0, 0.3, w, w + 0.06, '#e0b048');
    o.B(0.12, 0.9, 0.3, 0.55, 0.15, 0.88, '#c86a88', '#e890aa');
    o.B(0.12, 0.9, 0.55, 1.3, 0.12, 0.3, '#c86a88', '#e890aa');
    for (const u of [0.12, 0.84]) o.B(u, u + 0.08, 0.55, 0.8, 0.15, 0.88, '#c86a88', '#e890aa');
    for (let i = 0; i < 3; i++) {
      const [x, y] = o.P(0.3 + i * 0.2, 1.0, 0.3);
      a.E(x, y, 0.5, 0.5, '#a85070');
    }
  },
  roses: (a, o) => {
    o.C(0.5, 0.5, 0.14, 0, 0.36, '#b8d8f0', '#d8ecf8');
    for (let i = 0; i < 9; i++) {
      const an = i * 0.7,
        [x, y] = o.P(0.5 + Math.cos(an) * 0.12, 0.55 + (i % 3) * 0.1, 0.5 + Math.sin(an) * 0.12);
      a.L([o.P(0.5, 0.36, 0.5), [x, y]], 0.4, '#3a8a3a');
      a.E(x, y, 1.5, 1.3, i % 2 ? '#d8304a' : '#f08aa8');
      a.E(x - 0.3, y - 0.3, 0.6, 0.5, '#ffd0dc');
    }
  },
  tulips: (a, o) => {
    o.C(0.5, 0.5, 0.18, 0, 0.3, '#c86a3a', '#d88a5a');
    const cols = ['#f08aa8', '#f8d84a', '#a880d8', '#f08aa8', '#e05a7a'];
    for (let i = 0; i < 5; i++) {
      const an = i * 1.26,
        [x, y] = o.P(0.5 + Math.cos(an) * 0.12, 0.75 + (i % 2) * 0.08, 0.5 + Math.sin(an) * 0.12);
      a.L([o.P(0.5, 0.3, 0.5), [x, y]], 0.45, '#3a9a3a');
      a.P(
        [
          [x - 1.3, y],
          [x + 1.3, y],
          [x + 1.1, y - 2.2],
          [x, y - 1.4],
          [x - 1.1, y - 2.2],
        ],
        cols[i]
      );
    }
  },
  unicorn: (a, o) => {
    const W = '#fbf6f8',
      S = '#e8e0e8';
    o.B(0.22, 0.78, 0.18, 0.62, 0.3, 0.7, S, W);
    for (const [u, w] of [
      [0.25, 0.32],
      [0.68, 0.32],
      [0.25, 0.62],
      [0.68, 0.62],
    ])
      o.B(u, u + 0.08, 0, 0.2, w, w + 0.08, S, W);
    o.B(0.62, 0.84, 0.55, 0.95, 0.38, 0.62, S, W);
    o.B(0.72, 0.98, 0.78, 0.96, 0.4, 0.6, S, W);
    const [hx, hy] = o.P(0.8, 1.02, 0.5);
    a.P(
      [
        [hx - 1, hy],
        [hx + 1, hy],
        [hx, hy - 4.5],
      ],
      '#e0b048'
    );
    const cols = ['#e05a7a', '#f8a84a', '#f8d84a', '#6ac07a', '#7ab0e8', '#a880d8'];
    cols.forEach((c, i) => {
      const [x, y] = o.P(0.6 - i * 0.03, 0.95 - i * 0.07, 0.5);
      a.E(x, y, 1.3, 1, c);
    });
    const [tx, ty] = o.P(0.2, 0.5, 0.5);
    cols.forEach((c, i) => a.E(tx - 1 - i * 0.4, ty + i * 0.6, 1, 0.8, c));
    const [ex, ey] = o.P(0.88, 0.9, 0.62);
    a.E(ex, ey, 0.5, 0.5, '#2a1a10');
  },
  teddy: (a, o) => {
    const B = '#a8703a',
      D = '#8a5a2a';
    o.C(0.5, 0.5, 0.2, 0, 0.4, D, B);
    o.C(0.5, 0.5, 0.16, 0.4, 0.72, D, B);
    for (const u of [0.36, 0.64]) {
      const [x, y] = o.P(u, 0.84, 0.5);
      a.E(x, y, 1.3, 1.3, B);
    }
    const [x, y] = o.P(0.5, 0.62, 0.65);
    a.E(x, y, 1.2, 0.9, '#e8c8a0');
    a.E(x - 1.4, y - 1.6, 0.5, 0.5, '#2a1a10');
    a.E(x + 1.4, y - 1.6, 0.5, 0.5, '#2a1a10');
    a.E(x, y - 0.4, 0.5, 0.4, '#2a1a10');
    const [bx, by] = o.P(0.5, 0.44, 0.66);
    a.P(
      [
        [bx - 2, by - 1],
        [bx, by],
        [bx - 2, by + 1],
      ],
      '#d8304a'
    );
    a.P(
      [
        [bx + 2, by - 1],
        [bx, by],
        [bx + 2, by + 1],
      ],
      '#d8304a'
    );
  },
  fairylamp: (a, o) => {
    o.C(0.5, 0.5, 0.14, 0, 0.18, '#e890aa', '#f4c8d4');
    o.B(0.48, 0.52, 0.18, 1.1, 0.48, 0.52, '#e8e0d6');
    for (let i = 0; i < 7; i++) {
      const an = i * 0.9,
        [x, y] = o.P(0.5 + Math.cos(an) * 0.16, 0.7 + i * 0.08, 0.5 + Math.sin(an) * 0.16);
      a.L([o.P(0.5, 0.6 + i * 0.08, 0.5), [x, y]], 0.35, '#f4f0ea');
    }
    const t = performance.now() / 1000;
    for (let i = 0; i < 16; i++) {
      const an = i * 2.4,
        [x, y] = o.P(0.5 + Math.cos(an) * 0.2, 0.55 + (i % 8) * 0.09, 0.5 + Math.sin(an) * 0.2);
      a.E(x, y, 0.6, 0.6, '#fff3a0');
    }
  },
  dollhouse: (a, o) => {
    o.B(0.05, 0.95, 0, 1.25, 0.05, 0.5, '#f0a8c0', '#f8c8d8');
    a.P([o.P(0.0, 1.25, 0.51), o.P(1, 1.25, 0.51), o.P(0.5, 1.85, 0.51)], '#c86a88');
    for (const y of [0.15, 0.65])
      for (const u of [0.18, 0.6]) {
        o.F(u, u + 0.22, y, y + 0.36, 0.51, '#fbf2f4');
        o.F(u + 0.03, u + 0.19, y + 0.04, y + 0.18, 0.52, '#7ab0e8');
        o.F(u + 0.05, u + 0.12, y + 0.2, y + 0.33, 0.52, '#f8d84a');
      }
    o.F(0.44, 0.56, 0, 0.3, 0.52, '#c86a88');
  },
  harp: (a, o) => {
    o.B(0.25, 0.75, 0, 0.1, 0.3, 0.7, '#b88a28', '#e0b048');
    a.L([o.P(0.3, 0.1, 0.5), o.P(0.3, 2.1, 0.5)], 1.4, '#e0b048');
    a.L(
      [o.P(0.3, 2.1, 0.5), o.P(0.55, 2.0, 0.5), o.P(0.8, 1.5, 0.5), o.P(0.75, 0.3, 0.5), o.P(0.3, 0.1, 0.5)],
      1.2,
      '#e0b048'
    );
    for (let i = 1; i < 8; i++) {
      const u = 0.3 + i * 0.06;
      a.L([o.P(u, 0.15 + i * 0.02, 0.5), o.P(u, 2.05 - i * 0.06, 0.5)], 0.25, '#fff3c4');
    }
  },
  daybed: (a, o) => {
    o.B(0.05, 0.95, 0, 0.4, 0.05, 0.5, '#e8d8c8', '#f4ead8');
    o.B(0.08, 0.92, 0.4, 0.52, 0.08, 0.48, '#f8d0dc', '#fbe4ec');
    for (const u of [0.25, 0.55, 0.8]) {
      const [x, y] = o.P(u, 0.62, 0.25);
      a.E(x, y, 2.2, 1.4, ['#e890aa', '#fbf6f8', '#c890e0'][Math.round(u * 3) % 3]);
    }
    for (const u of [0.05, 0.95]) o.B(u - 0.02, u + 0.02, 0, 2.2, 0.05, 0.09, '#e0b048');
    a.P(
      [o.P(0.03, 2.2, 0.05), o.P(0.97, 2.2, 0.05), o.P(0.97, 2.2, 0.55), o.P(0.03, 2.2, 0.55)],
      'rgba(248,200,216,.75)'
    );
    for (const u of [0.05, 0.95])
      a.P(
        [
          o.P(u - 0.03, 2.2, 0.06),
          o.P(u + 0.08 * (u < 0.5 ? 1 : -1), 2.2, 0.06),
          o.P(u + 0.12 * (u < 0.5 ? 1 : -1), 0.6, 0.08),
          o.P(u - 0.02, 0.6, 0.08),
        ],
        'rgba(248,200,216,.6)'
      );
  },
  birdcage: (a, o) => {
    o.B(0.47, 0.53, 0, 0.9, 0.47, 0.53, '#c8c0b0');
    o.C(0.5, 0.5, 0.18, 0, 0.05, '#c8c0b0', '#e8e0d4');
    o.C(0.5, 0.5, 0.2, 0.9, 0.95, '#e8e8ec', '#fbfbfd');
    for (let i = 0; i < 8; i++) {
      const an = (i / 8) * Math.PI * 2;
      a.L(
        [
          o.P(0.5 + Math.cos(an) * 0.2, 0.95, 0.5 + Math.sin(an) * 0.2),
          o.P(0.5 + Math.cos(an) * 0.2, 1.5, 0.5 + Math.sin(an) * 0.2),
          o.P(0.5, 1.72, 0.5),
        ],
        0.3,
        '#e8e8ec'
      );
    }
    const [bx, by] = o.P(0.5, 1.18, 0.5);
    a.E(bx, by, 1.6, 1.3, '#f8d84a');
    a.E(bx + 1.3, by - 0.8, 0.9, 0.8, '#f8d84a');
    a.P(
      [
        [bx + 2, by - 0.9],
        [bx + 2.9, by - 0.6],
        [bx + 2, by - 0.4],
      ],
      '#f0a030'
    );
    a.E(bx + 1.5, by - 1, 0.3, 0.3, '#2a1a10');
  },
});
{
  const rg = FURN_ISO.rug;
  FURN_ISO.rug = (a, o, id) => {
    if (id !== 'rugheart' && id !== 'rugpink') return rg(a, o, id);
    const [c1, c2] = RUGCOL[id];
    if (id === 'rugpink') {
      const pts = [];
      for (let i = 0; i < 20; i++) {
        const an = (i / 20) * Math.PI * 2;
        pts.push(o.P(0.5 + Math.cos(an) * 0.46, 0, 0.5 + Math.sin(an) * 0.42));
      }
      a.P(pts, c1);
      for (let i = 0; i < 30; i++) {
        const an = i * 2.4,
          r = Math.sqrt(i / 30) * 0.4,
          [x, y] = o.P(0.5 + Math.cos(an) * r, 0, 0.5 + Math.sin(an) * r);
        a.E(x, y, 1, 0.5, c2);
      }
      return;
    }
    const pts = [];
    for (let i = 0; i < 20; i++) {
      const an = (i / 20) * Math.PI * 2;
      pts.push(o.P(0.5 + Math.cos(an) * 0.46, 0, 0.5 + Math.sin(an) * 0.46));
    }
    a.P(pts, c2);
    const hp = [];
    for (let i = 0; i <= 24; i++) {
      const t = (i / 24) * Math.PI * 2,
        x = 16 * Math.pow(Math.sin(t), 3),
        y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      hp.push(o.P(0.5 + x / 48, 0, 0.5 - y / 48));
    }
    a.P(hp, '#d8304a');
  };
}
for (const id of ['rugheart', 'rugpink']) if (!FURN_ISO[id]) FURN_ISO[id] = (a, o) => FURN_ISO.rug(a, o, id);
// #endregion
