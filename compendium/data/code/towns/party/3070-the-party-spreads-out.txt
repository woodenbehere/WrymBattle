/* ================= v3.251: the party spreads out — whoever leads stays in your hands, the others go where they like in town and on the homestead ================= */
// #region PTY_TOWN: see ../../data/3060-pty-town.js
/* PTY_TOWN: see ../../data/3060-pty-town.js */
// #endregion
// #region the homestead: Ilse on the archery line, Morrow at his practice ward,…
/* the homestead: Ilse on the archery line, Morrow at his practice ward, Garrick debating Bobby by the porch, Vesh with the hens, Senna inspecting the fields */
const PTY_FARM = {
  white: { x: 12, y: 10, face: -1, act: 'archery' },
  black: { x: 30, y: 22, face: 1, act: 'farm' },
  fighter: { x: 21, y: 13, face: -1 },
  thief: { x: 28, y: 12, face: 1 },
  summoner: { x: 21, y: 3, face: -1 },
};
const MM_FARM = [35, 22],
  MM_SHOP = [9, 6],
  MM_SHOP_AT = [3, 6];
// #endregion
// #region who they are: the paladin is an ENTP, the white mage an INTJ, the black mage…
/* who they are: the paladin is an ENTP, the white mage an INTJ, the black mage an INTP, the thief an ESFJ, the summoner an ESTJ */
// #endregion
// #region PTY_LINES: see ../../data/3050-pty-lines.js
/* PTY_LINES: see ../../data/3050-pty-lines.js */
const ptyLead = () => (S.flags && S.flags.solo ? null : S.heroes.find(h => !h.ko) || S.heroes[0]);
function ptyMates() {
  if (!S || !S.heroes || !S.flags || S.flags.solo) return [];
  const L = ptyLead();
  return S.heroes.filter(h => h !== L && !h.ko);
}
const ptyCafeOpen = t => {
  try {
    const D = typeof dinerOf === 'function' && dinerOf(t);
    return !!(D && D.cook && !D.raided);
  } catch (e) {
    return false;
  }
};
// #endregion
// #region where one hero goes in one town
/* where one hero goes in one town */
function ptyWhere(town, key) {
  const T = PTY_TOWN[town];
  if (!T) return null;
  const P = T[key];
  if (!P) return null;
  if (key === 'black') {
    if (P.diner && ptyCafeOpen(P.diner) && MAPS['diner_' + P.diner])
      return {
        map: 'diner_' + P.diner,
        x: DCH_YOU[0],
        y: DCH_YOU[1],
        face: -1,
        act: 'chess',
        sit: { v: 'b', y: 0.4, dz: -0.14 },
        town: P.diner,
      };
    if (P.magic && MAPS[P.magic]) return { map: P.magic, x: MM_SHOP_AT[0], y: MM_SHOP_AT[1], face: 1, act: 'mm' };
    if (P.street) return Object.assign({}, P.street);
    return null;
  }
  if (P.map && !MAPS[P.map]) return null;
  const kind = P.map && MAPS[P.map] && MAPS[P.map].shopKind;
  return Object.assign(
    {
      x: 8,
      y: 4,
      face: -1,
      act:
        P.act ||
        (P.st
          ? 'street'
          : kind === 'weapon'
            ? 'weapon'
            : kind === 'armor'
              ? 'armor'
              : kind === 'dojo'
                ? 'dojo'
                : 'item'),
    },
    P.act === 'dojo' ? { x: 8, y: 5, face: 1 } : {},
    P
  );
}
// #endregion
// #region the hero's own art, through a stable stand-in so caches hold (and the caster…
/* the hero's own art, through a stable stand-in so caches hold (and the caster carries his missile) */
const PTY_ALIAS = new Map();
function ptySpr(h, mm, sit) {
  const base = heroSpr(h),
    k = (mm ? 'mm:' + JSON.stringify(mm) + ':' : '') + (sit ? 'sit:' : '') + h.key;
  let a = PTY_ALIAS.get(k);
  if (!a || a._base !== base) {
    a = Object.create(base);
    a._base = base;
    a._pty = h.key;
    if (mm) a._mm = mm;
    if (sit) a._sit = sit;
    PTY_ALIAS.set(k, a);
  }
  return a;
}
const PTY_NPC = {};
function ptyTalk(h, W) {
  const nm = h.name,
    lines = (PTY_LINES[h.key] || {})[W.act === 'weapon' && h.key === 'summoner' ? 'armor' : W.act] ||
      (PTY_LINES[h.key] || {}).street || ['…'];
  const opts = [],
    acts = [];
  if (W.act === 'mm') {
    opts.push('Join in: Magic Missile practice');
    acts.push(() => mmStart(W.farm ? 'farm' : 'shop'));
  }
  if (W.act === 'chess') {
    const O = DCH_OPP[W.town];
    opts.push(`Watch ${nm} play ${O ? O.n : 'the regular'}`);
    acts.push(() => mrwWatch(W.town));
    opts.push(`Play ${nm} yourself`);
    acts.push(() => mrwChess(W.town));
  }
  if (W.act === 'archery') {
    opts.push('Shoot a round');
    acts.push(() => arStart());
  }
  if (W.shop) {
    opts.push('Browse the shop');
    acts.push(() => openShop(W.shop));
  }
  opts.push(`Take the lead as ${nm}`);
  acts.push(() => ptySwap(h));
  opts.push('Carry on');
  acts.push(() => {});
  askChoice(`${nm}: ${pick(lines)}`, opts).then(c => {
    if (c >= 0 && acts[c]) acts[c]();
  });
  return null;
}
function ptySwap(h) {
  const i = S.heroes.indexOf(h);
  if (i < 0) return;
  S.heroes.splice(i, 1);
  S.heroes.unshift(h);
  if (h.ko) h.ko = false;
  saveGame();
  ptyRefresh();
  renderMenu();
  say(`${h.name} takes the lead. The others head off to their own business.`);
}
function ptyRefresh() {
  try {
    if (S.scene === 'castle' && IM) {
      const M = MAPS[IM.id];
      if (M) NPCS = M.npcs;
    }
  } catch (e) {
    errNote(e, 'pty1');
  }
}
function ptyNpc(h, W, id) {
  const k = h.key + '@' + id;
  let n = PTY_NPC[k];
  if (!n) {
    n = PTY_NPC[k] = { pty: h.key };
  }
  const mm =
      W.act === 'mm'
        ? W.farm
          ? { px: (MM_FARM[0] - W.x) * CT }
          : { dx: MM_SHOP[0] - W.x, dz: MM_SHOP[1] - W.y }
        : null,
    sk = 'pty_' + h.key + (mm ? '_mm' : '') + (W.sit ? '_sit' : '');
  NPCSPR[sk] = ptySpr(h, mm, W.sit || null);
  Object.assign(n, { x: W.x, y: W.y, spr: sk, face: W.face, sit: !!W.sit, talk: () => ptyTalk(h, W) });
  if (!W.sit) delete n.sit;
  return n;
}
function ptyFreeTile(g, x, y, taken) {
  const ok = (a, b) => g[b] && 'gʔsu'.includes(g[b][a]) && !taken.some(t => t[0] === a && t[1] === b);
  if (ok(x, y)) return [x, y];
  for (let r = 1; r < 5; r++)
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++)
        if (Math.max(Math.abs(dx), Math.abs(dy)) === r && ok(x + dx, y + dy)) return [x + dx, y + dy];
  return null;
}
// #endregion
// #region everyone who belongs inside this map right now
/* everyone who belongs inside this map right now */
function ptyFor(id) {
  const out = [];
  try {
    if (!S || !S.heroes || S.scene === 'battle') return out;
    const mates = ptyMates();
    if (!mates.length) return out;
    if (id === 'farm') {
      const g = (IM && IM.id === 'farm' && CASTLE) || null;
      const taken = [];
      for (const n of MAPS.farm._baseNpcs || []) taken.push([n.x, n.y]);
      for (const h of mates) {
        const P = PTY_FARM[h.key];
        if (!P) continue;
        let x = P.x,
          y = P.y;
        if (g) {
          const f = ptyFreeTile(g, x, y, taken);
          if (!f) continue;
          [x, y] = f;
        }
        taken.push([x, y]);
        const W = Object.assign({}, P, { x, y, act: P.act || 'farm' });
        out.push(ptyNpc(h, W, id));
      }
      return out;
    }
    const town =
      id === 'chapel' ? 'coralhaven' : /^diner_/.test(id) ? id.slice(6) : /^shop_/.test(id) ? id.split('_')[1] : null;
    if (!town) return out;
    for (const h of mates) {
      const W = ptyWhere(town, h.key);
      if (!W || W.map !== id) continue;
      const M = MAPS[id];
      if (M && M.shopKey && W.act !== 'mm' && W.act !== 'dojo') W.shop = M.shopKey;
      out.push(ptyNpc(h, W, id));
    }
  } catch (e) {
    errNote(e, 'pty2');
  }
  return out;
}
// #endregion
// #region hook every interior a hero might be in
/* hook every interior a hero might be in */
{
  const ids = new Set(['chapel']);
  for (const T of Object.values(PTY_TOWN))
    for (const P of Object.values(T)) {
      if (P.map) ids.add(P.map);
      if (P.magic) ids.add(P.magic);
      if (P.diner) ids.add('diner_' + P.diner);
    }
  for (const id of ids) {
    const M = MAPS[id];
    if (!M) continue;
    const d = Object.getOwnPropertyDescriptor(M, 'npcs');
    if (!d) continue;
    if (d.get)
      Object.defineProperty(M, 'npcs', {
        configurable: true,
        get() {
          const L = d.get.call(this) || [];
          const P = ptyFor(id);
          return P.length ? L.concat(P) : L;
        },
      });
    else {
      const base = d.value || [];
      Object.defineProperty(M, 'npcs', {
        configurable: true,
        get() {
          const P = ptyFor(id);
          return P.length ? base.concat(P) : base;
        },
        set(v) {
          Object.defineProperty(M, 'npcs', { configurable: true, writable: true, value: v });
        },
      });
    }
  }
}
hook(
  'farmNpcs',
  'v3.251: hook every interior a hero might be in',
  fn =>
    function () {
      const L = fn.apply(this, arguments);
      MAPS.farm._baseNpcs = L;
      const P = ptyFor('farm');
      return P.length ? L.concat(P) : L;
    }
);
// #endregion
// #region on the streets they stand among the townsfolk
/* on the streets they stand among the townsfolk */
const PTY_ST = { tick: false, cache: {} };
function ptyStreetFolk(sc) {
  if (PTY_ST.mt === S.t && PTY_ST.msc === sc && PTY_ST.mem) return PTY_ST.mem;
  const out = ptyStreetFolk0(sc);
  PTY_ST.mt = S.t;
  PTY_ST.msc = sc;
  PTY_ST.mem = out;
  return out;
}
function ptyStreetFolk0(sc) {
  const out = [];
  if (!sc) return out;
  const town = ST_SCENES[sc] && ST_SCENES[sc].town;
  if (!town) return out;
  for (const h of ptyMates()) {
    const W = ptyWhere(town, h.key);
    if (!W || W.st !== sc) continue;
    const k = h.key + '@' + sc;
    let f = PTY_ST.cache[k];
    if (!f) f = PTY_ST.cache[k] = { pty: h.key, static: true, walkT: 0, state: 'do', hold: 0, _ox: 0, _oy: 0 };
    Object.assign(f, {
      x: W.x,
      y: ST_FLOOR + W.y,
      face: W.face,
      h,
      W,
      sp: { id: 'pty_' + h.key },
      talk: () =>
        ptyTalk(h, Object.assign({}, W, { act: W.act === 'mm' ? 'mm' : W.act === 'street' ? 'street' : W.act })),
    });
    out.push(f);
  }
  return out;
}
hook(
  'stFolk',
  'v3.251: on the streets they stand among the townsfolk',
  sf =>
    function () {
      const L = sf.apply(this, arguments);
      if (PTY_ST.tick) return L;
      try {
        const P = ptyStreetFolk(ST.scene);
        return P.length ? L.concat(P) : L;
      } catch (e) {
        errNote(e, 'pty3');
        return L;
      }
    }
);
hook(
  'stFolkTick',
  'v3.251: on the streets they stand among the townsfolk',
  ft =>
    function () {
      PTY_ST.tick = true;
      try {
        return ft.apply(this, arguments);
      } finally {
        PTY_ST.tick = false;
      }
    }
);
hook(
  'stDrawFolk',
  'v3.251: on the streets they stand among the townsfolk',
  sd =>
    function (c, f) {
      if (!f || !f.pty) return sd.apply(this, arguments);
      const s = stScale(f.y),
        mm = f.W && f.W.act === 'mm' ? { sx: 40 * (f.face > 0 ? 1 : -1) } : null;
      if (mm) ptyStreetTarget(c, f.x + mm.sx, f.y, s);
      isoPerson(c, { x0: f.x, y0: f.y, s }, ptySpr(f.h, mm), 0, 0, 0, { flip: f.face > 0, pose: { v: 'f', st: 0 } });
    }
);
// #endregion
// #region townsfolk and the leader walk around them, not through them
/* townsfolk and the leader walk around them, not through them */
hook(
  'stObsAt',
  'v3.251: townsfolk and the leader walk around them, not…',
  so =>
    function (sc, x, y) {
      const r = so.apply(this, arguments);
      if (r) return r;
      if (sc !== ST.scene || PTY_ST.self) return null;
      for (const f of ptyStreetFolk(sc)) {
        if (Math.abs(x - f.x) < 5 && Math.abs(y - f.y) < 3) return [f.x - 5, f.x + 5, f.y];
        if (f.W && f.W.act === 'mm') {
          const tx = f.x + 40 * (f.face > 0 ? 1 : -1);
          if (Math.abs(x - tx) < 5 && Math.abs(y - f.y) < 3) return [tx - 5, tx + 5, f.y];
        }
      }
      return null;
    }
);
// #endregion
// #region Thornwick has no magic shop, so Morrow brings a little practice ward out…
/* Thornwick has no magic shop, so Morrow brings a little practice ward out onto the street */
function ptyStreetTarget(c, x, y, s) {
  c.save();
  c.fillStyle = 'rgba(16,8,8,.3)';
  c.beginPath();
  c.ellipse(x, y, 4 * s, 1.5 * s, 0, 0, 7);
  c.fill();
  c.fillStyle = '#5a4a3a';
  c.fillRect(x - 0.6 * s, y - 9 * s, 1.2 * s, 9 * s);
  c.fillStyle = '#3a2a4a';
  c.fillRect(x - 3 * s, y - 0.8 * s, 6 * s, 0.8 * s);
  const cy = y - 12 * s,
    b = Math.sin(S.t * 2) * 0.6 * s;
  for (const [r, col] of [
    [4.2, '#2a1e3a'],
    [3.6, '#e8e0f0'],
    [2.7, '#6a3ab8'],
    [1.8, '#e8e0f0'],
    [0.9, '#b86af0'],
  ]) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, cy + b, r * s * 0.55, r * s, 0, 0, 7);
    c.fill();
  }
  c.restore();
}
// #endregion
// #region Morrow's missiles: charge at the hand, a violet bolt across the room, a…
/* Morrow's missiles: charge at the hand, a violet bolt across the room, a flash on the ward */
function ptyBolt(c, hx, hy, tx, ty, seed, s) {
  const P = 1.7,
    t = ((S.t + seed) % P) / P;
  c.save();
  if (t < 0.42) {
    const k = t / 0.42,
      r = (1 + k * 2.2) * s;
    const g = c.createRadialGradient(hx, hy, 0, hx, hy, r * 2.4);
    g.addColorStop(0, 'rgba(240,220,255,.95)');
    g.addColorStop(0.4, 'rgba(170,110,255,.6)');
    g.addColorStop(1, 'rgba(120,60,220,0)');
    c.fillStyle = g;
    c.fillRect(hx - r * 2.4, hy - r * 2.4, r * 4.8, r * 4.8);
    for (let i = 0; i < 3; i++) {
      const a = S.t * 9 + i * 2.1,
        rr = (3.2 - k * 2) * s;
      c.fillStyle = '#e8d0ff';
      c.fillRect(hx + Math.cos(a) * rr - 0.4, hy + Math.sin(a) * rr * 0.6 - 0.4, 0.8, 0.8);
    }
  } else if (t < 0.66) {
    const k = (t - 0.42) / 0.24,
      x = hx + (tx - hx) * k,
      y = hy + (ty - hy) * k - Math.sin(k * Math.PI) * 3 * s;
    for (let i = 1; i <= 6; i++) {
      const q = Math.max(0, k - i * 0.05),
        px = hx + (tx - hx) * q,
        py = hy + (ty - hy) * q - Math.sin(q * Math.PI) * 3 * s;
      c.fillStyle = `rgba(180,120,255,${(0.5 - i * 0.07).toFixed(2)})`;
      c.beginPath();
      c.arc(px, py, (1.6 - i * 0.18) * s, 0, 7);
      c.fill();
    }
    const g = c.createRadialGradient(x, y, 0, x, y, 3.2 * s);
    g.addColorStop(0, 'rgba(255,250,255,1)');
    g.addColorStop(0.35, 'rgba(200,150,255,.85)');
    g.addColorStop(1, 'rgba(130,70,230,0)');
    c.fillStyle = g;
    c.fillRect(x - 3.2 * s, y - 3.2 * s, 6.4 * s, 6.4 * s);
  } else if (t < 0.9) {
    const k = (t - 0.66) / 0.24,
      r = (1.5 + k * 5) * s;
    c.strokeStyle = `rgba(220,190,255,${(1 - k).toFixed(2)})`;
    c.lineWidth = Math.max(0.5, 0.9 * s * (1 - k));
    c.beginPath();
    c.arc(tx, ty, r, 0, 7);
    c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + seed,
        d = r * 1.2;
      c.fillStyle = `rgba(240,220,255,${(1 - k).toFixed(2)})`;
      c.fillRect(tx + Math.cos(a) * d - 0.4, ty + Math.sin(a) * d - 0.4, 0.8, 0.8);
    }
  }
  c.restore();
}
hook(
  'isoPerson',
  'v3.251: Morrow’s missiles: charge at the hand, a violet…',
  ip =>
    function (c, v, spr, X, Y, Z, o) {
      if (spr && spr._sit && !(o && o.lie)) {
        const keep = S.sitting;
        S.sitting = Object.assign({ flip: !!(o && o.flip) }, spr._sit);
        try {
          return ip.call(this, c, v, spr, X, Y, Z + (spr._sit.dz || 0), {
            pose: { v: spr._sit.v, st: 0 },
            flip: !!(o && o.flip),
          });
        } finally {
          S.sitting = keep;
        }
      }
      const r = ip.apply(this, arguments);
      try {
        const M = spr && spr._mm;
        if (M && !(o && o.lie)) {
          const s = v.s || 1,
            face = o && o.flip ? 1 : -1;
          if (M.sx != null) {
            const hx = r[0] + face * 3.4 * s,
              hy = r[1] - 9 * s;
            ptyBolt(c, hx, hy, r[0] + M.sx, r[1] - 12 * s, (X * 7 + Z * 3 + r[0]) % 2, s);
          } else {
            const [tx, ty] = isoP(v, X + M.dx + 0.5, 1.15, Z + M.dz + 0.5),
              hx = r[0] + face * 3.6 * s,
              hy = r[1] - 9.5 * s;
            ptyBolt(c, hx, hy, tx, ty, (X + Z) % 2, s);
          }
        }
      } catch (e) {
        errNote(e, 'pty4');
      }
      return r;
    }
);
hook(
  'drawSprite',
  'v3.251: Morrow’s missiles: charge at the hand, a violet…',
  ds =>
    function (c, spr, x, y, o) {
      if (!spr || !spr._pty || c !== ctx || !(S && IM && IM.id === 'farm')) return ds.apply(this, arguments);
      const n = (NPCS || []).find(q => q.pty === spr._pty);
      const fl = !!(n && n.face > 0);
      let r;
      if (!(HR.on && typeof hrDrawPose === 'function' && hrDrawPose(c, spr, x, y, 'f', 0, fl)))
        r = ds.call(this, c, spr, x, y, Object.assign({}, o || {}, fl ? { flip: true } : {}));
      try {
        if (spr._mm && spr._mm.px) ptyBolt(c, x + (fl ? 4 : -4), y - 10, x + spr._mm.px, y - 10, 0, 1);
      } catch (e) {
        errNote(e, 'pty5');
      }
      return r;
    }
);
// #endregion
// #region the practice ward: in magic shops and the rune hall (iso), and out in the…
/* the practice ward: in magic shops and the rune hall (iso), and out in the homestead yard */
const MM_TILE = '⊚';
C_BLOCK.add(MM_TILE);
BUMP_EXTRA.add(MM_TILE);
for (const id of Object.keys(MAPS)) {
  const M = MAPS[id];
  if (!/^shop_/.test(id) || !(M.shopKind === 'magic' || M.shopKind === 'rune')) continue;
  const b0 = M.build;
  M.build = function () {
    const g = b0.call(this);
    if (g[MM_SHOP[1]] && g[MM_SHOP[1]][MM_SHOP[0]] === 'u') g[MM_SHOP[1]][MM_SHOP[0]] = MM_TILE;
    return g;
  };
}
HOME_TILE[MM_TILE] = (a, K, X, Z) => {
  const B = K.box,
    P = K.P;
  K.cyl(a, X + 0.5, Z + 0.5, 0.34, 0, 0.16, '#3a3046', '#5a4e66');
  K.cyl(a, X + 0.5, Z + 0.5, 0.12, 0.16, 0.95, '#4a3e58', '#6a5e7a');
  B(a, X + 0.2, X + 0.8, 0.95, 1.02, Z + 0.44, Z + 0.56, '#3a3046', '#c8a040');
  const disk = (r, c) => {
    const pts = [];
    for (let k = 0; k < 20; k++) {
      const th = (k * Math.PI) / 10;
      pts.push(P(X + 0.5 + Math.cos(th) * r, 1.6 + Math.sin(th) * r, Z + 0.5));
    }
    a.P(pts, c);
  };
  disk(0.5, '#2a1e3a');
  disk(0.44, '#e8e0f0');
  disk(0.34, '#6a3ab8');
  disk(0.24, '#e8e0f0');
  disk(0.14, '#b86af0');
  disk(0.06, '#ffffff');
  for (let k = 0; k < 8; k++) {
    const th = (k * Math.PI) / 4;
    const [x, y] = P(X + 0.5 + Math.cos(th) * 0.47, 1.6 + Math.sin(th) * 0.47, Z + 0.5);
    a.R(x - 0.4, y - 0.4, 0.8, 0.8, '#c8a8ff');
  }
};
hook(
  'drawExtraTile',
  'v3.251: the practice ward: in magic shops and the rune…',
  de =>
    function (t, tx, ty, f, ch) {
      if (t !== MM_TILE || !(IM && IM.id === 'farm')) return de(t, tx, ty, f, ch);
      f('#48a838', 0, 0, 16, 16);
      f('#2a2236', 5, 13, 6, 2);
      f('#4a3e58', 7, 6, 2, 8);
      f('#2a1e3a', 2, 0, 12, 9);
      f('#e8e0f0', 3, 1, 10, 7);
      f('#6a3ab8', 4, 2, 8, 5);
      f('#e8e0f0', 5, 3, 6, 3);
      f('#b86af0', 6, 3, 4, 3);
      f('#ffffff', 7, 4, 2, 1);
      f('#c8a8ff', 2, 4, 1, 1);
      f('#c8a8ff', 13, 4, 1, 1);
      f('#c8a8ff', 8, 0, 1, 1);
    }
);
layer('interact', 'mm-ward', function (next, tx, ty) {
  if (IM && IM.id !== 'farm' && CASTLE[ty] && CASTLE[ty][tx] === MM_TILE && !npcAt(tx, ty)) return mmOffer('shop');
  return next(tx, ty);
});

// #endregion
// #region chess against Morrow: the leader sits down across from him at the diner board
/* chess against Morrow: the leader sits down across from him at the diner board */
const MRW_LINES = {
  start: [
    'Morrow: White moves first. I’d like to see what you do with that.',
    'Morrow: Go on. I’m mostly here to test a theory.',
  ],
  take: ['Morrow: Ah. I miscounted. Noted.', 'Morrow: Interesting. That was not in my model.'],
  grab: ['Morrow: Thank you. That piece was an unnecessary variable.', 'Morrow: Mine. Sorry. Not very sorry.'],
  check: ['Morrow: Check. Consider it a question.', 'Morrow: Check. What’s your answer?'],
  incheck: ['Morrow: Oh, that’s elegant.', 'Morrow: Check? Huh. Give me a moment.'],
  think: [
    'Morrow stares at the board without blinking…',
    'Morrow mutters probabilities…',
    'Morrow rests his chin on his staff…',
    'Morrow writes something on a napkin…',
  ],
};
function mrwChess(t) {
  const h = S.heroes.find(x => x.key === 'black');
  if (!h) return dchOffer(t);
  const R = (S.flags.chessOpp || {}).morrow || { w: 0, l: 0, d: 0 },
    rec = R.w + R.l + R.d ? ` (You’re ${R.w}–${R.l}${R.d ? `–${R.d}` : ''} against ${h.name}.)` : '';
  return askChoice(
    `${h.name} sets the pieces up without looking. “${pick(['You can take White. I want to watch the opening.', 'One game. Then I want to discuss it.', 'I’ll go easy. Unless you’d rather I didn’t.'])}”${rec}`,
    ['Easy game', 'Friendly game', 'Play to win', 'Not now']
  ).then(c => {
    if (c < 0 || c > 2) return;
    const base = DCH_OPP[t] || Object.values(DCH_OPP)[0];
    CH_OPP = { t: 'morrow', n: h.name, spr: base.spr, look: base.look, lines: MRW_LINES, morrow: h };
    chStart(c);
    if (CHG && CHG.opp && CHG.opp.morrow) {
      CHG.pB = new Image();
      CHG.pB.src = drawPortrait(h);
    }
  });
}
// #endregion
// #region the diner board offers Morrow's game while he's sitting there
/* the diner board offers Morrow's game while he's sitting there */
hook(
  'dchOffer',
  'v3.251: the diner board offers Morrow’s game while he’s…',
  dof =>
    function (t) {
      const m = IM && IM.dinerTown === t && (NPCS || []).find(n => n.pty === 'black');
      if (!m) return dof.apply(this, arguments);
      const h = S.heroes.find(x => x.key === 'black'),
        O = DCH_OPP[t];
      return askChoice(
        `${h.name} and ${O.n} are hunched over the board. ${pick(['Neither of them looks up.', 'A small crowd of one: the cook, pretending to wipe a table.', 'Morrow is writing notes on a napkin between moves.'])}`,
        [`Watch the game`, `Play ${h.name} yourself`, `Play ${O.n} yourself`, 'Not now']
      ).then(c => {
        if (c === 0) mrwWatch(t);
        else if (c === 1) mrwChess(t);
        else if (c === 2) dof.call(this, t);
      });
    }
);
// #endregion
// #region no house pot when you beat your own party member, just his verdict
/* no house pot when you beat your own party member, just his verdict */
hook(
  'chFinish',
  'v3.251: no house pot when you beat your own party…',
  cf =>
    function (res, msg) {
      const H = CHG;
      if (!H || !H.opp || !H.opp.morrow) return cf.apply(this, arguments);
      const g0 = S.gil,
        r = cf.apply(this, arguments);
      S.gil = g0;
      try {
        const nm = H.opp.n;
        H.msg =
          String(H.msg).replace(/ \(\+\d+ G, the house pot\)/, '') +
          ' ' +
          (res === 'w'
            ? pick([
                `${nm}: Fascinating. Show me that again tomorrow.`,
                `${nm}: I lost. I’m going to think about this for a week.`,
              ])
            : res === 'l'
              ? pick([
                  `${nm}: Good game. You were nearly right twice.`,
                  `${nm}: Don’t worry. I’ve played this position in my head a hundred times.`,
                ])
              : `${nm}: A draw. The most honest result.`);
        saveGame();
      } catch (e) {
        errNote(e, 'mrw1');
      }
      return r;
    }
);
// #endregion
