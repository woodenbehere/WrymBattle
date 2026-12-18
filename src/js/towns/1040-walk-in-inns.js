/* ================= v3.184: walk-in inns — painted by hand at 3×, with a reception desk, a room with five beds, a bar with a piano, a stage, and drinks that buff the party ================= */
// #region townsfolk get the 3× treatment too, wherever the scene is drawn at 3×
/* townsfolk get the 3× treatment too, wherever the scene is drawn at 3× */
const HR_REG = {};
let hrNpcN = 0;
function hrBuildNpc(spr) {
  const G = hrGrid(spr),
    C = G.C,
    P = spr.pal,
    sk = P.s || P.f || '#eabf98';
  spr.map.forEach((r, j) => {
    for (let i = 0; i < r.length && i < 12; i++)
      if (r[i] === 'e') {
        for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) if (C[j * 3 + y]) C[j * 3 + y][i * 3 + x] = sk;
        C[j * 3][i * 3 + 1] = '#1b1012';
        C[j * 3 + 1][i * 3 + 1] = '#1b1012';
        C[j * 3][i * 3 + 2] = '#f4f2ee';
        C[j * 3 + 2][i * 3 + 1] = pShade(sk, -0.18);
      }
  });
  return G;
}
hook(
  'hrBuild',
  'v3.184: townsfolk get the 3× treatment too, wherever…',
  hb0 =>
    function (k) {
      if (k.startsWith('npc:')) return hrBuildNpc(HR_REG[k]);
      return hb0(k);
    }
);
hook(
  'hrSet',
  'v3.184: townsfolk get the 3× treatment too, wherever…',
  hs0 =>
    function (k) {
      if (!k.startsWith('npc:')) return hs0(k);
      const spr = HR_REG[k],
        sig = k + '|' + Object.values(spr.pal).join(',') + spr.map.join('');
      let e = HR.cache.get(k);
      if (e && e.sig === sig) return e;
      const G = hrBuildNpc(spr),
        mk = f => hrCanvas(G, f);
      e = {
        sig,
        W: G.W,
        H: G.H,
        n: mk(c => c),
        grey: mk((c, o) => (o ? '#141018' : hrToHex(greyOf(c)))),
        white: mk((c, o) => (o ? null : '#ffffff')),
        sick: mk(c => hrToHex(sickCol(c))),
        spk: [],
      };
      HR.cache.set(k, e);
      return e;
    }
);
hook(
  'drawSprite',
  'v3.184: townsfolk get the 3× treatment too, wherever…',
  dsI =>
    function (c, spr, x, y, o) {
      if (
        spr &&
        !spr.hrKey &&
        spr.map &&
        spr.pal &&
        S.scene === 'castle' &&
        hrScene() &&
        c === ctx &&
        spr.map.length <= 16 &&
        tfSpecFor(spr)
      ) {
        const k = 'npc:' + ++hrNpcN;
        HR_REG[k] = spr;
        spr.hrKey = k;
      }
      return dsI(c, spr, x, y, o);
    }
);
{
  const hsc = hrScene;
  hrScene = () => hsc() || !!(S && S.scene === 'castle' && IM && IM.inn);
}
hook(
  'czZoomable',
  'v3.184: townsfolk get the 3× treatment too, wherever…',
  czz =>
    function () {
      if (IM && IM.inn) return false;
      return czz();
    }
);

// #endregion
// #region drinks: one at a time, each lasting a number of battles
/* ---- drinks: one at a time, each lasting a number of battles ---- */
const DRINKS = {
  ale: { n: 'Hearth Ale', p: 60, b: 5, d: '+10% damage dealt.', col: '#e8a838', dmg: 1.1 },
  mead: {
    n: 'Honey Mead',
    p: 120,
    b: 6,
    d: 'Each battle starts with the party healed for 20% of their HP.',
    col: '#f0c858',
    hp: 0.2,
  },
  stout: { n: 'Ironbrew Stout', p: 200, b: 5, d: 'The party takes 15% less damage.', col: '#4a2e1e', guard: 0.85 },
  wine: { n: 'Elven Wine', p: 250, b: 6, d: 'Each battle starts with 25% of MP restored.', col: '#9a2a4a', mp: 0.25 },
  cider: { n: 'Quicksilver Cider', p: 300, b: 5, d: 'Turns come 20% faster.', col: '#c8e078', haste: 1.2 },
  whiskey: {
    n: 'Dragonfire Whiskey',
    p: 500,
    b: 4,
    d: '+25% damage dealt, but 10% more damage taken.',
    col: '#c84a1a',
    dmg: 1.25,
    guard: 1.1,
  },
  lager: { n: 'Golden Lager', p: 400, b: 8, d: '+30% gold from battles.', col: '#f4d050', gil: 1.3 },
  sherry: { n: 'Scholar’s Sherry', p: 400, b: 8, d: '+30% EXP from battles.', col: '#b8682a', exp: 1.3 },
  milk: {
    n: 'Glass of Milk',
    p: 10,
    b: 0,
    d: 'Sobers the party up: clears whatever they’re drinking.',
    col: '#f4f4f0',
  },
};
const drinkNow = () => {
  const d = S.flags && S.flags.drink;
  return d && d.left > 0 && DRINKS[d.id] ? d : null;
};
const bDrink = () => (S && S.scene === 'battle' && S.battleDrink ? DRINKS[S.battleDrink] : null);
hook(
  'startBattle',
  'v3.184: drinks: one at a time, each lasting a number of…',
  sbD =>
    function () {
      const d = drinkNow();
      S.battleDrink = d ? d.id : null;
      if (d) {
        d.left--;
      }
      const r = sbD.apply(this, arguments);
      if (d) {
        const D = DRINKS[d.id];
        for (const h of S.heroes) {
          if (h.ko || h.stone) continue;
          if (D.hp) h.hp = Math.min(h.maxhp, h.hp + Math.round(h.maxhp * D.hp));
          if (D.mp) h.mp = Math.min(h.maxmp, h.mp + Math.round(h.maxmp * D.mp));
        }
        setTimeout(() => {
          try {
            say(
              `${D.n}: ${d.left > 0 ? d.left + ' more battle' + (d.left > 1 ? 's' : '') : 'this is the last battle'} before it wears off.`
            );
          } catch (e) {
            errNote(e, 107);
          }
        }, 700);
        if (d.left <= 0) S.flags.drink = null;
      }
      return r;
    }
);
hook(
  'hitDragon',
  'v3.184: drinks: one at a time, each lasting a number of…',
  hiD =>
    function (v, elem, crit) {
      const D = bDrink();
      if (D && D.dmg && typeof v === 'number') v *= D.dmg;
      return hiD.call(this, v, elem, crit);
    }
);
hook(
  'hurt',
  'v3.184: drinks: one at a time, each lasting a number of…',
  huD =>
    function (h, n, type, elem) {
      const D = bDrink();
      if (D && D.guard && typeof n === 'number') n *= D.guard;
      return huD.call(this, h, n, type, elem);
    }
);
const drinkHaste = () => {
  const D = bDrink();
  return (D && D.haste) || 1;
};
const drinkRew = () => {
  const D = bDrink();
  return { e: (D && D.exp) || 1, g: (D && D.gil) || 1 };
};

// #endregion
// #region the inns: one per town, each with its own name and colours
/* ---- the inns: one per town, each with its own name and colours ---- */
// #endregion
// #region INN_STYLE: see ../data/1039-inn-style.js
/* INN_STYLE: see ../data/1039-inn-style.js */
const INN_W = 26,
  INN_H = 18,
  BEDX = [15, 17, 19, 21, 23],
  INN_TABLES = [
    [8, 10],
    [11, 10],
    [8, 13],
    [11, 13],
  ];
const INN_TILES = {
  bar: '①',
  piano: '③',
  bed: '④',
  stand: '⑤',
  table: '⑥',
  desk: '⑦',
  plant: '⑧',
  fire: '⑨',
  bench: '⑩',
  wardrobe: '⑫',
};
for (const c of Object.values(INN_TILES)) {
  C_BLOCK.add(c);
  BUMP_EXTRA.add(c);
}
function innGrid() {
  const g = gridFill(INN_W, INN_H, 'u'),
    W2 = INN_W,
    H2 = INN_H,
    set = (x, y, c) => {
      if (x >= 0 && y >= 0 && x < W2 && y < H2) g[y][x] = c;
    };
  for (let x = 0; x < W2; x++) {
    set(x, 0, '`');
    set(x, 1, '`');
    set(x, H2 - 1, '`');
  }
  for (let y = 0; y < H2; y++) {
    set(0, y, '`');
    set(W2 - 1, y, '`');
  }
  for (let y = 2; y <= 7; y++) set(14, y, '`');
  for (let x = 14; x < W2; x++) set(x, 7, '`');
  set(20, 7, 'u');
  set(12, H2 - 1, 'E');
  set(13, H2 - 1, 'E');
  for (let x = 2; x <= 8; x++) set(x, 4, INN_TILES.bar);
  set(10, 2, INN_TILES.piano);
  set(11, 2, INN_TILES.piano);
  for (const x of BEDX) {
    set(x, 2, INN_TILES.bed);
    set(x, 3, INN_TILES.bed);
  }
  for (const x of [16, 18, 20, 22, 24]) set(x, 2, INN_TILES.stand);
  for (const [x, y] of INN_TABLES) set(x, y, INN_TILES.table);
  for (let x = 16; x <= 21; x++) set(x, 11, INN_TILES.desk);
  for (const [x, y] of [
    [1, 16],
    [24, 16],
    [13, 8],
  ])
    set(x, y, INN_TILES.plant);
  set(24, 13, INN_TILES.fire);
  set(24, 14, INN_TILES.fire);
  for (let x = 2; x <= 5; x++) set(x, 16, INN_TILES.bench);
  set(24, 5, INN_TILES.wardrobe);
  set(24, 6, INN_TILES.wardrobe);
  return g;
}
function innPaint(st) {
  const T = 16,
    Wl = INN_W * T,
    Hl = INN_H * T;
  return hdPaint(Wl, Hl, {
    draw: a => {
      const fl = st.floor,
        flD = pShade(fl, -0.18),
        flL = pShade(fl, 0.12),
        flS = pShade(fl, -0.32),
        r = hdRand(st.name.length * 31 + 7);
      /* floorboards: long planks with staggered joints, grain and nails */
      a.R(0, 0, Wl, Hl, fl);
      for (let y = 0; y < Hl; y += 5) {
        const row = (y / 5) | 0;
        a.R(0, y, Wl, 5, row % 3 === 0 ? fl : row % 3 === 1 ? pShade(fl, -0.06) : pShade(fl, 0.05));
        a.R(0, y + 4.6, Wl, 0.4, flS);
        for (let x = (row * 37) % 48; x < Wl; x += 48) {
          a.R(x, y, 0.4, 5, flS);
          a.E(x + 1.4, y + 1.2, 0.3, 0.3, flS);
          a.E(x + 1.4, y + 3.6, 0.3, 0.3, flS);
        }
        for (let k = 0; k < 6; k++) {
          const gx = r() * Wl;
          a.L(
            [
              [gx, y + 1.5 + r() * 2],
              [gx + 4 + r() * 8, y + 1.5 + r() * 2],
            ],
            0.22,
            flD
          );
        }
      }
      /* the room upstairs-style: a softer floor and a rug */
      a.R(15 * T, 2 * T, 10 * T, 5 * T, pShade(fl, 0.06));
      const wallFace = (x0, x1, y0, h, col, col2) => {
        a.R(x0, y0, x1 - x0, h, col);
        for (let x = x0; x < x1; x += 6) a.R(x, y0, 3, h, col2);
        const wy = y0 + h * 0.62;
        a.R(x0, wy, x1 - x0, h - (wy - y0), pShade(st.trim, 0.25));
        for (let x = x0 + 2; x < x1; x += 10) {
          a.R(x, wy + 1.4, 8, h - (wy - y0) - 3, pShade(st.trim, 0.15));
          a.R(x, wy + 1.4, 8, 0.5, pShade(st.trim, 0.4));
        }
        a.R(x0, wy - 1, x1 - x0, 1, st.trim);
        a.R(x0, y0 + h - 1, x1 - x0, 1, pShade(st.trim, -0.3));
      };
      /* outer walls */ a.R(0, 0, Wl, 6, pShade(st.trim, -0.35));
      wallFace(T, 14 * T, 6, 26, st.wall, st.wall2);
      wallFace(15 * T, 25 * T, 6, 26, st.room, pShade(st.room, 0.08));
      a.R(0, 0, T, Hl, pShade(st.trim, -0.35));
      a.R(T - 1, 6, 1, Hl - 6, pShade(st.trim, 0.1));
      a.R(25 * T, 0, T, Hl, pShade(st.trim, -0.35));
      a.R(25 * T, 6, 1, Hl - 6, pShade(st.trim, 0.1));
      a.R(0, (INN_H - 1) * T, Wl, T, pShade(st.trim, -0.35));
      a.R(0, (INN_H - 1) * T, Wl, 1.2, pShade(st.trim, 0.1));
      /* the guest room's own walls, with its doorway (the divider runs right up to the ceiling) */ a.R(
        14 * T,
        0,
        T,
        7 * T,
        pShade(st.trim, -0.35)
      );
      a.R(14 * T, 6, 1, 7 * T - 6, pShade(st.trim, 0.1));
      a.R(14 * T + T - 1, 2 * T, 1, 5 * T, pShade(st.trim, 0.1));
      a.R(14 * T, 7 * T, 11 * T, 4, pShade(st.trim, -0.35));
      wallFace(14 * T, 25 * T, 7 * T + 4, 12, st.wall, st.wall2);
      a.R(20 * T, 7 * T, T, T, fl);
      a.R(20 * T - 1, 7 * T, 1.4, T, st.trim);
      a.R(21 * T - 0.4, 7 * T, 1.4, T, st.trim);
      a.R(20 * T - 1, 7 * T, T + 2, 1.6, st.trim);
      /* key board on the wall by the doorway */ a.R(16 * T, 7 * T + 5, 3 * T, 8, pShade(st.trim, 0.1));
      for (let k = 0; k < 7; k++) {
        a.E(16 * T + 4 + k * 6, 7 * T + 7, 0.5, 0.5, '#c8a040');
        a.L(
          [
            [16 * T + 4 + k * 6, 7 * T + 7.4],
            [16 * T + 4 + k * 6, 7 * T + 10.5],
          ],
          0.5,
          '#d8b04a'
        );
      }
      /* windows with curtains: in the bar and above the beds */
      const win = (x, y, w, h) => {
        a.R(x - 1, y - 1, w + 2, h + 2, st.trim);
        a.R(x, y, w, h, '#6a8ab8');
        a.R(x, y, w, h * 0.45, '#8aaad0');
        a.R(x + w / 2 - 0.4, y, 0.8, h, st.trim);
        a.R(x, y + h / 2 - 0.4, w, 0.8, st.trim);
        a.L(
          [
            [x + 1.5, y + h - 2],
            [x + w * 0.35, y + 2],
          ],
          0.5,
          '#c8dcf0'
        );
        a.P(
          [
            [x - 3, y - 2],
            [x + 2, y - 2],
            [x + 1, y + h + 2],
            [x - 3, y + h + 3],
          ],
          st.curt
        );
        a.P(
          [
            [x + w + 3, y - 2],
            [x + w - 2, y - 2],
            [x + w - 1, y + h + 2],
            [x + w + 3, y + h + 3],
          ],
          st.curt
        );
        a.R(x - 4, y - 3, w + 8, 1.4, '#c8a040');
      };
      win(18 * T + 4, 10, 14, 12);
      win(21 * T + 4, 10, 14, 12);
      /* the bar: shelves of bottles, a mirror, kegs, the counter with its brass rail, and stools */
      a.R(1.5 * T, 7, 7.4 * T, 24, pShade(st.trim, -0.1));
      a.R(4 * T + 2, 9, 2 * T - 4, 9, '#a8bcc8');
      a.R(4 * T + 3, 10, 2 * T - 6, 1, '#e8f4f8');
      for (const sy of [19, 27]) {
        a.R(1.5 * T, sy, 7.4 * T, 1.6, pShade(st.trim, 0.3));
        for (let x = 1.5 * T + 2; x < 9 * T - 2; x += 3.2) {
          const c = ['#3a7a3a', '#8a2a2a', '#c8a040', '#3a4a8a', '#e8e0c8', '#6a3a1a', '#2a6a6a'][((x * 7) | 0) % 7],
            h = 4 + (((x * 3) | 0) % 3);
          a.R(x, sy - h, 2, h, c);
          a.R(x + 0.6, sy - h - 1.4, 0.8, 1.4, c);
          a.R(x + 0.3, sy - h + 1, 0.5, h - 2, '#ffffff');
        }
      }
      for (const kx of [1.6 * T, 8.2 * T]) {
        a.E(kx + 4, 2 * T + 7, 5, 6.4, '#7a4a22');
        a.R(kx - 1, 2 * T + 4, 10, 1, '#3a3a44');
        a.R(kx - 1, 2 * T + 9, 10, 1, '#3a3a44');
        a.E(kx + 4, 2 * T + 2, 4, 1.6, '#9a6232');
      }
      a.R(2 * T, 4 * T - 3, 7 * T, 6, pShade('#7a4a22', 0.25));
      a.R(2 * T, 4 * T - 3, 7 * T, 1.4, '#c89a5a');
      a.R(2 * T, 4 * T + 3, 7 * T, T - 3, '#6a3e1c');
      for (let x = 2 * T; x < 9 * T; x += 8) a.R(x, 4 * T + 3, 0.6, T - 3, '#4a2a12');
      a.R(2 * T, 5 * T - 2, 7 * T, 1, '#d8b04a');
      for (const [x, c] of [
        [2.6 * T, '#f0d080'],
        [4.4 * T, '#e8a838'],
        [6.6 * T, '#9a2a4a'],
        [8 * T, '#f4f4f0'],
      ]) {
        a.R(x, 4 * T - 6, 3, 3.4, c);
        a.R(x + 3, 4 * T - 5, 1, 1.6, '#d8d8e0');
        a.R(x, 4 * T - 6.4, 3, 0.6, '#ffffff');
      }
      a.R(5 * T + 2, 4 * T - 9, 2, 6, '#c8a040');
      a.E(5 * T + 3, 4 * T - 9, 1.6, 1, '#e8c860');
      for (const sx of [3, 5, 7])
        (a.E(sx * T + 8, 5 * T + 8, 4, 2.6, '#8a2a2a'),
          a.E(sx * T + 8, 5 * T + 7.4, 3.2, 1.6, '#b83a3a'),
          a.R(sx * T + 7.4, 5 * T + 9.6, 1.2, 5, '#4a2a12'));
      /* the upright piano against the wall, with a candelabra and its bench */
      {
        const px = 10 * T,
          py = T + 4;
        a.R(px, py, 2 * T, T + 8, '#2a1a12');
        a.R(px + 1, py + 1, 2 * T - 2, 3, '#4a2e1e');
        a.R(px + 2, py + 5, 2 * T - 4, 8, '#3a2418');
        a.R(px + 3, py + 6, 2 * T - 6, 1, '#6a4a2a');
        a.R(px + 1, py + 16, 2 * T - 2, 4, '#f4f0e6');
        for (let k = 0; k < 10; k++) a.R(px + 1 + k * 3, py + 16, 0.4, 4, '#9a9a9a');
        for (const k of [0, 1, 3, 4, 5, 7, 8]) a.R(px + 3 + k * 3 - 0.8, py + 16, 1.6, 2.4, '#1a1210');
        a.R(px + 3, py - 6, 1, 6, '#c8a040');
        a.R(px + 1.4, py - 4, 4, 1, '#c8a040');
        for (const cx of [1.6, 3.5, 5.4]) {
          a.R(px + cx, py - 8, 0.8, 3, '#f4f0e0');
        }
        a.R(px + 20, py - 5, 6, 5, '#8a2a2a');
        a.R(px + 21, py - 4, 4, 3, '#e8e0c8');
        a.R(px + 4, 3 * T + 3, 2 * T - 8, 5, '#4a2e1e');
        a.R(px + 4, 3 * T + 3, 2 * T - 8, 1.2, '#6a4428');
      }
      /* the stage: raised boards, red drapes, a painted backdrop, and footlights */
      {
        const sx = T,
          sy = 9 * T,
          sw = 5 * T,
          sh = 5 * T;
        a.R(sx, sy, sw, sh, pShade(fl, 0.18));
        for (let y = sy; y < sy + sh; y += 4) a.R(sx, y + 3.6, sw, 0.4, pShade(fl, -0.05));
        a.R(sx + sw - 2, sy, 3, sh, pShade(fl, -0.3));
        a.R(sx, sy + sh - 1, sw + 1, 2, pShade(fl, -0.35));
        for (let k = 0; k < 6; k++) {
          const fy = sy + 4 + k * 12;
          a.E(sx + sw + 0.5, fy, 1.4, 1.4, '#3a3a44');
          a.E(sx + sw + 0.2, fy, 0.8, 0.8, '#fff3c4');
        }
        a.R(sx - 2, sy - 6, 4, sh + 10, st.curt);
        for (let y = sy - 6; y < sy + sh + 4; y += 6) a.R(sx - 1, y, 1, 4, pShade(st.curt, 0.2));
        a.E(sx + 1, sy + sh * 0.35, 2, 3, '#d8b04a');
        a.E(sx + 1, sy + sh * 0.72, 2, 3, '#d8b04a');
        a.R(sx + 4, sy - 8, sw - 8, 6, pShade(st.curt, -0.1));
        for (let x = sx + 4; x < sx + sw - 4; x += 5)
          a.P(
            [
              [x, sy - 2],
              [x + 2.5, sy + 1],
              [x + 5, sy - 2],
            ],
            st.curt
          );
        a.R(sx + 4, sy - 8, sw - 8, 1, '#d8b04a');
        a.E(sx + 2.6 * T, sy + 2.4 * T, 6, 6, pShade(st.rug, -0.1));
        a.E(sx + 2.6 * T, sy + 2.4 * T, 4, 4, st.rug);
      }
      /* tables with candles, mugs and chairs */
      for (const [tx, ty] of INN_TABLES) {
        const cx = tx * T + 8,
          cy = ty * T + 8;
        for (const [dx, dy] of [
          [-12, 0],
          [12, 0],
          [0, -11],
          [0, 12],
        ]) {
          a.E(cx + dx, cy + dy + 1, 4.4, 3.6, '#4a2a12');
          a.E(cx + dx, cy + dy, 3.6, 2.8, '#7a4a22');
        }
        a.E(cx, cy + 2.4, 9, 7, '#3a2210');
        a.E(cx, cy, 9, 7, '#8a5a2a');
        a.E(cx - 2, cy - 2, 5, 3, '#a8743a');
        a.E(cx, cy, 6, 4.4, '#e8e0c8');
        a.E(cx, cy - 0.6, 4.4, 3, '#f4f0e6');
        a.R(cx - 0.6, cy - 5, 1.2, 4, '#f4f0e0');
        a.E(cx, cy - 5.6, 0.8, 1.2, '#ffd34a');
        a.R(cx + 3, cy - 1, 2.4, 3, '#c8a040');
        a.R(cx + 3.2, cy - 1, 2, 0.8, '#f4f0e0');
        a.R(cx - 5, cy, 2.4, 3, '#8a6a3a');
      }
      /* the reception desk: a bell, the ledger, a lamp, and a little sign */
      {
        const dx = 16 * T,
          dy = 11 * T;
        a.R(dx, dy - 4, 6 * T, 6, pShade('#7a4a22', 0.25));
        a.R(dx, dy - 4, 6 * T, 1.4, '#c89a5a');
        a.R(dx, dy + 2, 6 * T, T - 2, '#6a3e1c');
        for (let x = dx + 4; x < dx + 6 * T; x += 12) {
          a.R(x, dy + 4, 9, T - 8, '#5a3216');
          a.R(x, dy + 4, 9, 0.6, '#8a5a2a');
        }
        a.E(dx + 20, dy - 2.4, 2.4, 1.6, '#d8b04a');
        a.E(dx + 20, dy - 3, 1.6, 1, '#f4d878');
        a.R(dx + 19.6, dy - 4.8, 0.8, 0.8, '#f4d878');
        a.R(dx + 36, dy - 4, 12, 5, '#f4f0e6');
        a.R(dx + 41.6, dy - 4, 0.6, 5, '#8a6a3a');
        for (let k = 0; k < 4; k++) {
          a.R(dx + 37, dy - 3 + k * 1.1, 4, 0.3, '#6a6a7a');
          a.R(dx + 43, dy - 3 + k * 1.1, 4, 0.3, '#6a6a7a');
        }
        a.R(dx + 70, dy - 10, 1.4, 7, '#c8a040');
        a.P(
          [
            [dx + 66, dy - 10],
            [dx + 75, dy - 10],
            [dx + 73, dy - 15],
            [dx + 68, dy - 15],
          ],
          '#e8c070'
        );
        a.R(dx + 56, dy - 9, 10, 5, '#3a2a1a');
        a.R(dx + 57, dy - 8, 8, 3, '#d8b04a');
      }
      /* the guest room: a rug, five beds in the party's colours, nightstands with lamps, a wardrobe */
      a.R(15.6 * T, 4.2 * T, 8.8 * T, 1.6 * T, st.rug);
      a.R(16 * T, 4.4 * T, 8 * T, 1.2 * T, pShade(st.rug, 0.12));
      a.R(15.6 * T, 4.2 * T, 8.8 * T, 1, st.rugB);
      a.R(15.6 * T, 5.8 * T - 1, 8.8 * T, 1, st.rugB);
      const QUILT = [
        ['#2f63b8', '#5a8ae0'],
        ['#2f8a5a', '#5ab87a'],
        ['#e8e4d8', '#8ab0d8'],
        ['#7a7a88', '#a8a8b8'],
        ['#5a2a82', '#9a6ad0'],
      ];
      BEDX.forEach((bx, i) => {
        const x = bx * T,
          y = 2 * T - 4,
          [q1, q2] = QUILT[i];
        a.R(x + 1, y, T - 2, 6, '#5a3216');
        a.R(x + 1, y, T - 2, 1.4, '#8a5a2a');
        a.R(x + 1.5, y + 6, T - 3, 2 * T - 4, '#4a2a12');
        a.R(x + 2, y + 6, T - 4, 7, '#f4f0e6');
        a.R(x + 2, y + 11, T - 4, 1, '#d8d0c0');
        a.R(x + 2, y + 13, T - 4, 2 * T - 14, q1);
        for (let k = 0; k < 3; k++) a.R(x + 2, y + 15 + k * 5, T - 4, 1.6, q2);
        a.R(x + 2, y + 13, T - 4, 1.4, pShade(q1, 0.25));
        a.R(x + 1.5, y + 2 * T, T - 3, 2, '#3a2010');
      });
      for (const nx of [16, 18, 20, 22, 24]) {
        const x = nx * T;
        a.R(x + 3, 2 * T + 2, T - 6, 10, '#6a3e1c');
        a.R(x + 3, 2 * T + 2, T - 6, 1.4, '#9a6a36');
        a.R(x + 5, 2 * T + 7, T - 10, 1, '#c8a040');
        a.R(x + 7, 2 * T - 4, 2, 6, '#c8a040');
        a.P(
          [
            [x + 4, 2 * T - 4],
            [x + 12, 2 * T - 4],
            [x + 10.6, 2 * T - 9],
            [x + 5.4, 2 * T - 9],
          ],
          '#e8d090'
        );
      }
      a.R(24 * T + 1, 5 * T - 6, T - 2, 2 * T + 4, '#5a3216');
      a.R(24 * T + 1, 5 * T - 6, T - 2, 1.6, '#8a5a2a');
      a.R(24 * T + 7.6, 5 * T, 0.8, 2 * T - 4, '#3a1e0c');
      a.E(24 * T + 6, 6 * T, 0.6, 0.6, '#c8a040');
      a.E(24 * T + 10, 6 * T, 0.6, 0.6, '#c8a040');
      /* a rug by the door, a long bench, potted plants, the stone fireplace */
      a.R(11 * T + 4, 16 * T + 2, 3 * T - 8, T - 4, st.rug);
      a.R(11 * T + 6, 16 * T + 4, 3 * T - 12, T - 8, pShade(st.rug, 0.15));
      a.R(11 * T + 4, 16 * T + 2, 3 * T - 8, 1, st.rugB);
      a.R(12 * T, 17 * T, 2 * T, T, '#2a1e18');
      a.R(12 * T + 2, 17 * T, 2 * T - 4, T, '#c8a868');
      a.R(12 * T, 17 * T, 1.4, T, st.trim);
      a.R(14 * T - 1.4, 17 * T, 1.4, T, st.trim);
      a.R(2 * T, 16 * T + 3, 4 * T, 6, '#7a4a22');
      a.R(2 * T, 16 * T + 3, 4 * T, 1.4, '#a8743a');
      for (const x of [2 * T + 2, 6 * T - 4]) a.R(x, 16 * T + 9, 2, 6, '#4a2a12');
      a.R(2 * T, 16 * T - 6, 4 * T, 3, '#5a3216');
      for (const [px, py] of [
        [1, 16],
        [24, 16],
        [13, 8],
      ]) {
        const x = px * T + 8,
          y = py * T + 12;
        a.P(
          [
            [x - 4, y - 5],
            [x + 4, y - 5],
            [x + 3, y + 3],
            [x - 3, y + 3],
          ],
          '#a85a3a'
        );
        a.R(x - 4.4, y - 6, 8.8, 1.6, '#c8743a');
        for (const [dx, dy, rx] of [
          [-3, -9, 3],
          [3, -10, 3],
          [0, -13, 3.4],
          [-1, -7, 2.4],
          [2, -15, 2],
        ])
          a.E(x + dx, y + dy, rx, rx * 0.8, '#3a8a3a');
        for (const [dx, dy] of [
          [-3, -10],
          [3, -11],
          [0, -14],
        ])
          a.E(x + dx - 0.6, y + dy - 0.6, 1.4, 1, '#6aba5a');
      }
      {
        const fx = 24 * T,
          fy = 13 * T;
        a.R(fx - 2, fy - 6, T + 4, 2 * T + 8, '#6a6a72');
        for (let y = fy - 6; y < fy + 2 * T + 2; y += 4)
          for (let x = fx - 2 + (((y / 4) | 0) % 2) * 3; x < fx + T + 2; x += 6) a.R(x, y, 5.4, 3.4, '#8a8a94');
        a.R(fx + 2, fy + 4, T - 2, 2 * T - 10, '#1a1210');
        a.R(fx - 3, fy - 7, T + 6, 2, '#5a3216');
        a.R(fx - 3, fy - 7, T + 6, 0.8, '#8a5a2a');
        a.R(fx + 3, fy + 2 * T - 7, T - 4, 2, '#3a2a1a');
        a.R(fx + 4, fy + 2 * T - 8, T - 6, 1.4, '#6a3a1a');
      }
      /* wall sconces */ for (const x of [1.2 * T, 13.2 * T]) {
        a.R(x, 10, 2, 5, '#c8a040');
        a.E(x + 1, 9, 2, 1.6, '#e8d090');
      }
      /* the inn's name over the bar */ a.R(4.4 * T, 1, 4.6 * T, 5.2, st.trim);
      a.R(4.4 * T + 0.6, 1.6, 4.6 * T - 1.2, 4, pShade(st.trim, 0.18));
    },
  });
}
// #endregion
// #region the people of the inn
/* the people of the inn */
Object.assign(NPCSPR, {
  barkeep: { pal: VPAL({ h: '#3a2a1a', t: '#f4f0e6', p: '#3a2a1a' }), map: VMAP.man },
  clerk: { pal: VPAL({ h: '#8a4a24', d: '#3a5a8a' }), map: VMAP.woman },
  bard: { pal: VPAL({ h: '#c8a040', t: '#8a2a8a', p: '#2a2a3a' }), map: VMAP.man },
  pianist: { pal: VPAL({ h: '#e8e8f0', t: '#1a1a2a', p: '#1a1a2a' }), map: VMAP.man },
  dancer: { pal: VPAL({ h: '#1a1a1a', d: '#c8302a' }), map: VMAP.woman },
  patron1: { pal: VPAL({ h: '#6a4a2a', t: '#4a6a3a', p: '#3a3a4a' }), map: VMAP.man },
  patron2: { pal: VPAL({ h: '#d8b060', d: '#6a4a8a' }), map: VMAP.woman },
  patron3: { pal: VPAL({ h: '#2a2a2a', t: '#8a5a2a', p: '#2a2a3a', s: '#8a5a3a' }), map: VMAP.man },
  patron4: { pal: VPAL({ h: '#a83a2a', d: '#2a6a6a' }), map: VMAP.woman },
  drunk: { pal: VPAL({ h: '#8a8a8a', t: '#7a3a2a', p: '#3a3a3a', s: '#e8a888' }), map: VMAP.man },
});
const INN_GOSSIP = {
  village: 'They say the castle cook puts honey in the stew. The king pretends not to notice.',
  town: 'Old Bertram swears his prize ox can count to four.',
  ironhold: 'Dwarven ale is brewed under the mountain. It has never once seen sunlight, and it’s proud of that.',
  highmere: 'Up here the stars feel close enough to pocket. Don’t try. I did.',
  coralhaven: 'A pearl diver came in last week with a shell the size of a door. Nobody believes him.',
  stormhaven: 'Third lightning strike on the bell tower this month. The bell rings better for it.',
  umbra: 'The lanterns never go out here. Nobody remembers who lights them.',
};
function innNpcs(town) {
  const st = INN_STYLE[town] || INN_STYLE.village,
    eve = () => {
      const m = clockMin();
      return m >= 18 * 60 || m < 2 * 60;
    },
    g = (n, l) => () => [`${n}: ${pick(l)}`];
  return [
    {
      x: 5,
      y: 3,
      spr: 'barkeep',
      talk: () => {
        innBar(town);
        return null;
      },
    },
    {
      x: 18,
      y: 10,
      spr: 'clerk',
      talk: () => {
        innDesk(town);
        return null;
      },
    },
    {
      x: 3,
      y: 11,
      spr: 'bard',
      talk: g('Bard', [
        'This one’s about a dragon who only wanted a nap.',
        'Requests cost a drink. Sad songs cost two.',
        'I learned this tune from a sailor. He learned it from a mermaid. Allegedly.',
      ]),
    },
    {
      x: 10,
      y: 3,
      spr: 'pianist',
      when: eve,
      talk: g('Pianist', [
        'Evenings belong to the piano. Sit, listen, have a drink.',
        'I only know eleven songs. Nobody has noticed yet.',
      ]),
    },
    {
      x: 3,
      y: 5,
      spr: 'patron1',
      talk: g('Patron', [
        INN_GOSSIP[town] || INN_GOSSIP.village,
        'The Honey Mead here could raise the dead. Well, the tired.',
        'One more and I’ll fight a dragon myself.',
      ]),
    },
    {
      x: 7,
      y: 5,
      spr: 'patron2',
      talk: g('Patron', [
        'The barkeep’s Quicksilver Cider? I ran home in half the time.',
        'Don’t drink the Dragonfire Whiskey before a fight. Or do. It’s your face.',
      ]),
    },
    {
      x: 7,
      y: 10,
      spr: 'patron3',
      talk: g('Patron', [
        'Best seat in the house. You can see the stage and the door.',
        'I came in for one drink. That was Tuesday.',
      ]),
    },
    {
      x: 11,
      y: 9,
      spr: 'patron4',
      talk: g('Patron', [`Welcome to ${st.name}! The beds are soft and the stew is hot.`, INN_GOSSIP[town] || '']),
    },
    {
      x: 6,
      y: 12,
      spr: 'dancer',
      wander: [6, 10, 6, 13],
      talk: g('Dancer', ['Dance with me? No? Then clap at least!', 'The bard plays faster when someone’s dancing.']),
    },
    {
      x: 9,
      y: 15,
      spr: 'patron1',
      wander: [7, 14, 13, 15],
      talk: g('Traveller', [
        'Long road. Good inn. That’s all I ask.',
        'Rent a room at the desk. The beds upstairs, er, in back, are the best in town.',
      ]),
    },
    {
      x: 19,
      y: 5,
      spr: 'maid',
      wander: [16, 4, 23, 6],
      talk: g('Maid', ['Fresh sheets on every bed. Five beds, five sets.', 'Mind the wardrobe door, it sticks.']),
    },
    { x: 3, y: 16, spr: 'drunk', sleep: true, talk: () => ['Snoring patron: Zzz… one more round… zzz…'] },
  ];
}
function makeInn(town, back) {
  const st = INN_STYLE[town] || INN_STYLE.village,
    id = 'inn_' + town;
  const M = {
    id,
    inn: true,
    town,
    name: st.name,
    w: INN_W,
    h: INN_H,
    parent: town,
    parentPos: back,
    entry: { x: 12 * CT + 16, y: 16 * CT + 8 },
    hello: `${st.name}. Warm light, a crackling fire, and the clink of mugs.`,
    leave: 'Step outside',
    rooms: [
      { n: st.name + ' · Bar', x0: 1, y0: 2, x1: 13, y1: 7 },
      { n: st.name + ' · Guest Room', x0: 15, y0: 2, x1: 24, y1: 6 },
      { n: st.name + ' · Stage', x0: 1, y0: 8, x1: 6, y1: 15 },
      { n: st.name + ' · Hall', x0: 7, y0: 8, x1: 24, y1: 16 },
    ],
    build() {
      return innGrid();
    },
    npcs: innNpcs(town),
    onEnter() {
      M.hd = innPaint(st);
    },
  };
  MAPS[id] = M;
  return M;
}
function innEnter(k) {
  const town = IM.id,
    [dx, dy] = k.split(',').map(Number),
    back = { x: dx * CT + 8, y: (dy + 1) * CT + 8 };
  const M = MAPS['inn_' + town] || makeInn(town, back);
  M.parentPos = back;
  enterInterior(M.id);
}

// #endregion
// #region bumping into things
/* bumping into things */
{
  layer('interact', 'camp@11496', function (ia16, tx, ty) {
    if (!(IM && IM.inn) || npcAt(tx, ty)) return ia16(tx, ty);
    const t = CASTLE[ty] && CASTLE[ty][tx],
      town = IM.town,
      T = INN_TILES,
      eve = (() => {
        const m = clockMin();
        return m >= 18 * 60 || m < 2 * 60;
      })();
    if (t === T.bar) return innBar(town);
    if (t === T.desk) return innDesk(town);
    if (t === T.bed)
      return askChoice(`Turn in for the night? A room is ${INN_COST} G.`, ['Rest', 'Not yet']).then(c => {
        if (c === 0) innRest();
      });
    if (t === T.piano) {
      if (eve) return showDialog(['The pianist gives you a look that says “after my set.”']);
      try {
        SND.jingle('camp', 9000);
      } catch (e) {
        errNote(e, 108);
      }
      return showDialog([`${thief().name} sits down and plays a gentle little tune. A few patrons raise their mugs.`]);
    }
    const L = {
      [T.stand]: ['A brass lamp glows on the nightstand.'],
      [T.table]: [
        pick([
          'A candle, two mugs, and a game of cards someone abandoned mid-hand.',
          'The table is sticky with ale and good memories.',
          'Someone has carved their initials into the tabletop. Several someones.',
        ]),
      ],
      [T.plant]: ['A leafy plant in a clay pot. Someone waters it with leftover tea.'],
      [T.fire]: ['The fire crackles. The whole room smells of woodsmoke.'],
      [T.bench]: ['A long bench by the door, worn smooth by a hundred travellers.'],
      [T.wardrobe]: ['The wardrobe is empty except for a spare blanket and a mothball.'],
    }[t];
    if (L) return showDialog(L);
    return ia16(tx, ty);
  });
}
function innDesk(town) {
  const st = INN_STYLE[town] || INN_STYLE.village,
    d = drinkNow();
  askChoice(`Clerk: Welcome to ${st.name}! A room with five beds is ${INN_COST} G a night.`, [
    'Rent a room',
    'About the bar',
    'Nothing, thanks',
  ]).then(c => {
    if (c === 0) innRest();
    else if (c === 1)
      showDialog([
        'Clerk: The barkeep pours drinks that put a spring in your step: stronger swings, thicker skin, quicker feet.',
        'Clerk: One drink at a time, mind. It lasts a few battles, then it wears off.' +
          (d
            ? ` Your party’s still feeling the ${DRINKS[d.id].n} (${d.left} battle${d.left > 1 ? 's' : ''} left).`
            : ''),
      ]);
  });
}
// #endregion
// #region the bar menu
/* the bar menu */
let IB = null;
function innBar(town) {
  if (IB) return;
  const w = document.createElement('div');
  w.id = 'ibOv';
  w.className = 'mgpanel';
  document.body.appendChild(w);
  IB = { w, town };
  ibDraw();
  w.addEventListener('click', e => {
    const b = e.target.closest('[data-ib]');
    if (!b || b.disabled) return;
    const [k, id] = b.dataset.ib.split(':');
    if (k === 'x') {
      w.remove();
      IB = null;
      saveGame();
      renderMenu();
      return;
    }
    if (k === 'buy') {
      const D = DRINKS[id];
      if (S.gil < D.p) return;
      S.gil -= D.p;
      SND.fx('sell');
      if (id === 'milk') {
        S.flags.drink = null;
        IB.note = 'Barkeep: Milk. Bold choice. There, you’re sober as a judge.';
      } else {
        S.flags.drink = { id, left: D.b };
        IB.note = `Barkeep: ${pick(['Here you go. Don’t fight anything too big.', 'One ' + D.n + '. Drink it slow.', 'On the house? No. But it’s worth every coin.'])} (${D.d} Lasts ${D.b} battles.)`;
      }
    }
    ibDraw();
  });
}
function ibDraw() {
  const w = IB.w,
    st = INN_STYLE[IB.town] || INN_STYLE.village,
    d = drinkNow();
  w.innerHTML = `<div class="mgcard"><div class="mghead"><b>${esc(st.name)} · Bar</b><span>${fmtG(S.gil)}</span><button type="button" data-ib="x:" class="mgx">Back ↩</button></div>
   <p class="mgnote">${esc(IB.note || 'Barkeep: What’ll it be? One drink at a time. Each one lasts a few battles.')}</p>
   <p class="mgnote">${d ? `Drinking now: <b>${esc(DRINKS[d.id].n)}</b> · ${d.left} battle${d.left > 1 ? 's' : ''} left` : 'Nothing to drink yet.'}</p>
   <p class="lab">Drinks</p>${Object.entries(DRINKS)
     .map(
       ([id, D]) =>
         `<div class="srow"><div class="sinfo"><b><span class="ardot" style="background:${D.col}"></span>${esc(D.n)}</b><span>${esc(D.d)}${D.b ? ` Lasts ${D.b} battles.` : ''}</span></div><div class="sbuy"><span class="price">${fmtG(D.p)}</span><button type="button" class="btn sm" data-ib="buy:${id}"${S.gil < D.p ? ' disabled' : ''}>Order</button></div></div>`
     )
     .join('')}</div>`;
  const r = cv.getBoundingClientRect();
  Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
}
// #endregion
// #region drawing: the painted room replaces the tiles; candles, fire, lamplight and…
/* drawing: the painted room replaces the tiles; candles, fire, lamplight and music on top */
function innOverlay() {
  if (!(IM && IM.inn && IM.hd && S.camOff)) return;
  const c = ctx,
    T = CT,
    ox = S.camOff.x,
    oy = S.camOff.y,
    t = S.t,
    n = isNight(),
    st = INN_STYLE[IM.town] || INN_STYLE.village,
    X = x => x - ox,
    Y = y => y - oy;
  c.save();
  /* the party asleep in their beds while they rest */
  if (S.resting)
    S.heroes.slice(0, 5).forEach((h, i) => {
      const bx = BEDX[i] * T;
      drawSprite(c, heroSpr(h), X(bx + 8), Y(2 * T + 15), {});
      c.drawImage(
        hrEnsure(IM.hd),
        (bx + 2) * 3,
        (2 * T + 9) * 3,
        (T - 4) * 3,
        (2 * T - 14) * 3,
        X(bx + 2),
        Y(2 * T + 9),
        T - 4,
        2 * T - 14
      );
      fishText(c, 'z', X(bx + 12) + Math.sin(t * 2 + i) * 1, Y(2 * T - 4) - ((t * 6 + i * 3) % 8), 12, '#e8e8f0');
    });
  /* warm light pools */ const lights = [
    [1.2 * T + 1, 10, 26],
    [13.2 * T + 1, 10, 26],
    [24 * T + 8, 14 * T, 46],
    [10 * T + 4, T - 2, 20],
    [16 * T + 70, 11 * T - 13, 22],
    ...INN_TABLES.map(([tx, ty]) => [tx * T + 8, ty * T + 3, 22]),
    ...[16, 18, 20, 22, 24].map(x => [x * T + 8, 2 * T - 7, 16]),
  ];
  for (const [lx, ly, r] of lights) {
    const fl = 1 + Math.sin(t * 7 + lx) * 0.05,
      gr = c.createRadialGradient(X(lx), Y(ly), 1, X(lx), Y(ly), r * fl);
    gr.addColorStop(0, `rgba(255,200,110,${n ? 0.28 : 0.12})`);
    gr.addColorStop(1, 'rgba(255,200,110,0)');
    c.fillStyle = gr;
    c.fillRect(X(lx) - r, Y(ly) - r, r * 2, r * 2);
  }
  /* candle flames */ const flame = (x, y, s) => {
    const f = Math.sin(t * 11 + x * 3) * 0.25;
    c.fillStyle = '#ff9a2a';
    c.beginPath();
    c.ellipse(X(x), Y(y) - 0.2, 0.7 * s, (1.4 + f) * s, 0, 0, 7);
    c.fill();
    c.fillStyle = '#ffe27a';
    c.beginPath();
    c.ellipse(X(x), Y(y), 0.4 * s, (0.8 + f * 0.5) * s, 0, 0, 7);
    c.fill();
  };
  for (const [tx, ty] of INN_TABLES) flame(tx * T + 8, ty * T + 2.4, 1);
  for (const cx of [1.6, 3.5, 5.4]) flame(10 * T + cx + 0.4, T - 4.4, 0.8);
  for (const x of [1.2 * T + 1, 13.2 * T + 1]) flame(x, 8.4, 1);
  /* the fire in the hearth */ {
    const fx = 24 * T + 3,
      fy = 14 * T + 6;
    c.fillStyle = '#2a1208';
    c.fillRect(X(fx), Y(fy) + 2, T - 6, 2);
    for (let k = 0; k < 5; k++) {
      const h = 5 + Math.sin(t * 9 + k * 1.7) * 2 + (k % 2) * 2,
        x = fx + 1 + k * 2.2;
      c.fillStyle = k % 2 ? '#ff7a2a' : '#ffa83a';
      c.beginPath();
      c.moveTo(X(x - 1.4), Y(fy + 3));
      c.quadraticCurveTo(X(x + Math.sin(t * 6 + k)), Y(fy + 3 - h * 0.6), X(x), Y(fy + 3 - h));
      c.quadraticCurveTo(X(x + 1), Y(fy + 3 - h * 0.5), X(x + 1.4), Y(fy + 3));
      c.fill();
    }
    c.fillStyle = '#fff3a0';
    c.beginPath();
    c.ellipse(X(fx + 5), Y(fy + 1.4), 2.4, 1.4, 0, 0, 7);
    c.fill();
    for (let k = 0; k < 3; k++) {
      const p = (t * 0.8 + k * 0.33) % 1;
      c.fillStyle = `rgba(255,170,60,${1 - p})`;
      c.fillRect(X(fx + 3 + k * 2 + Math.sin(t * 3 + k)), Y(fy - 2 - p * 12), 0.5, 0.5);
    }
  }
  /* footlights and a spotlight on the bard at night */ if (n) {
    c.fillStyle = 'rgba(255,240,190,.10)';
    c.beginPath();
    c.moveTo(X(T), Y(8 * T));
    c.lineTo(X(T + 10), Y(8 * T));
    c.lineTo(X(3 * T + 18), Y(12 * T + 4));
    c.lineTo(X(3 * T - 2), Y(12 * T + 4));
    c.closePath();
    c.fill();
  }
  for (let k = 0; k < 6; k++) {
    c.fillStyle = `rgba(255,243,196,${0.5 + Math.sin(t * 3 + k) * 0.2})`;
    c.beginPath();
    c.arc(X(6 * T + 0.5), Y(9 * T + 4 + k * 12), 1.6, 0, 7);
    c.fill();
  }
  /* music notes rising from the bard, and from the piano in the evening */ const note = (x, y, k, col) => {
    const p = (t * 0.5 + k * 0.31) % 1,
      nx = x + p * 10 + Math.sin(t * 2 + k) * 2,
      ny = y - p * 16;
    c.globalAlpha = 1 - p;
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(X(nx), Y(ny), 1, 0.75, -0.4, 0, 7);
    c.fill();
    c.fillRect(X(nx) + 0.6, Y(ny) - 4, 0.4, 4);
    c.fillRect(X(nx) + 0.6, Y(ny) - 4, 1.6, 0.5);
    c.globalAlpha = 1;
  };
  for (let k = 0; k < 3; k++) note(3 * T + 10, 11 * T - 4, k, '#ffe08a');
  if (NPCS.some(q => q.spr === 'pianist' && (!q.when || q.when())))
    for (let k = 0; k < 3; k++) note(11 * T, T, k + 5, '#c8e0ff');
  /* the inn's name over the bar */ fishText(c, st.name.toUpperCase(), X(6.7 * T), Y(5), 12, '#ffd34a', 'center');
  c.restore();
}
{
  layer('castleRender', 'any@11538', function (crI) {
    const __A = Array.prototype.slice.call(arguments, 1);
    const r = crI.apply(this, __A);
    try {
      innOverlay();
    } catch (e) {
      errNote(e, 109);
    }
    return r;
  });
}
{
  const irI = innRest;
  innRest = async function () {
    const inn = IM && IM.inn,
      g0 = S.gil;
    const r = await irI.apply(this, arguments);
    if (inn && IM && IM.inn && S.gil < g0 && !S.flags.solo) {
      S.cpos = { x: 20 * CT + 8, y: 5 * CT + 8 };
      S.cam = null;
    }
    return r;
  };
}
hook(
  'sndPick',
  'v3.184: drawing: the painted room replaces the tiles…',
  spI =>
    function () {
      if (S && S.scene === 'castle' && IM && IM.inn) return 'sneak';
      return spI();
    }
);
hook(
  'enterInterior',
  'v3.184: drawing: the painted room replaces the tiles…',
  eiI =>
    function (id, pos) {
      const prev = IM;
      const r = eiI.apply(this, arguments);
      if (prev && prev.inn && prev !== IM) prev.hd = null;
      return r;
    }
);
// #endregion
