/* ================= v3.248: tidy streets — nobody stands inside or behind the props, people don't pile up, and at dusk the villagers go home ================= */
// #region each prop: [x0, x1, base y]. Nobody may stand with their feet between the…
/* each prop: [x0, x1, base y]. Nobody may stand with their feet between the wall and the prop's base inside its width, because the prop is painted into the background and would be drawn under them */
const STO_F = ST_FLOOR;
const ST_OBST = {
  quay: [
    [110, 126, 108],
    [140, 154, STO_F + 6],
    [5, 11, STO_F + 4],
    [107, 113, STO_F + 3],
    [228, 236, STO_F + 8],
    [241, 251, STO_F + 3],
    [112, 120, STO_F + 7],
    [188, 196, STO_F + 7],
  ],
  chapel: [
    [84, 100, 116],
    [92, 148, STO_F + 7],
    [204, 256, STO_F + 7],
    [155, 161, STO_F + 3],
    [191, 197, STO_F + 3],
  ],
  north: [
    [60, 76, 110],
    [13, 27, STO_F + 10],
    [176, 184, STO_F + 4],
    [243, 249, STO_F + 3],
    [248, 258, STO_F + 2],
  ],
  south: [
    [104, 120, 110],
    [5, 11, STO_F + 4],
    [141, 147, STO_F + 3],
    [246, 253, STO_F + 4],
    [176, 190, STO_F + 6],
    [248, 258, STO_F + 2],
  ],
  v_west: [
    [146, 161, STO_F + 6],
    [60, 74, STO_F + 2],
    [192, 207, STO_F + 7],
  ],
  v_square: [
    [180, 220, STO_F + 24],
    [40, 66, STO_F + 2],
    [14, 24, STO_F + 4],
    [90, 106, STO_F + 3],
    [150, 166, STO_F + 3],
  ],
  v_east: [
    [60, 74, STO_F + 8],
    [176, 203, STO_F + 11],
  ],
  t_main: [
    [16, 50, STO_F + 13],
    [55, 63, STO_F + 8],
    [218, 246, STO_F + 11],
    [93, 107, STO_F + 6],
  ],
  t_lane: [
    [103, 177, STO_F + 22],
    [228, 248, STO_F + 4],
    [16, 36, STO_F + 13],
  ],
  i_north: [
    [150, 158, STO_F + 6],
    [96, 103, STO_F + 5],
  ],
  i_west: [
    [158, 170, STO_F + 12],
    [92, 100, STO_F + 8],
    [176, 186, STO_F + 2],
  ],
  i_plaza: [
    [50, 70, STO_F + 4],
    [191, 201, STO_F + 6],
    [227, 237, STO_F + 6],
  ],
  i_east: [
    [166, 201, STO_F + 9],
    [18, 46, STO_F + 4],
  ],
  h_main: [[106, 150, STO_F + 26]],
  h_lane: [
    [148, 242, STO_F + 9],
    [90, 102, STO_F + 4],
    [164, 176, STO_F + 4],
    [235, 238, STO_F + 1],
  ],
  s_north: [
    [46, 54, STO_F + 6],
    [178, 186, STO_F + 6],
    [110, 125, STO_F + 6],
  ],
  s_quay: [
    [24, 43, STO_F + 2],
    [96, 114, STO_F + 8],
  ],
  s_square: [[125, 131, STO_F + 2]],
  g_west: [
    [113, 143, STO_F + 16],
    [20, 32, STO_F + 6],
  ],
  g_dock: [
    [88, 92, STO_F + 6],
    [164, 168, STO_F + 6],
    [118, 138, STO_F + 1],
    [60, 77, STO_F + 6],
    [196, 204, STO_F + 6],
    [204, 216, STO_F + 3],
  ],
  g_east: [[122, 134, STO_F + 4]],
};
// #endregion
// #region props every town street of a theme shares
/* props every town street of a theme shares */
function stObs(sc) {
  const S0 = ST_SCENES[sc];
  if (!S0) return [];
  if (S0._obs) return S0._obs;
  const L = (ST_OBST[sc] || []).slice();
  if (S0.town && S0.town !== 'coralhaven') {
    const th = STOWNS[S0.town] && STOWNS[S0.town].theme;
    L.push([68, 84, 110]);
    if (th === 'village' || th === 'farm') {
      L.push([12, 20, STO_F + 6], [240, 248, STO_F + 5], [200, 214, STO_F + 10]);
      if (th === 'farm') L.push([0, 60, STO_F + 22]);
    }
    if (th === 'dwarf') L.push([12, 28, STO_F + 10], [222, 240, STO_F + 11]);
  }
  return (S0._obs = L);
}
const STO_HW = 3.5; /* half a person's width at the feet */
function stObsAt(sc, x, y) {
  for (const o of stObs(sc)) if (x > o[0] - STO_HW && x < o[1] + STO_HW && y < o[2] + 1) return o;
  return null;
}
function stFreeFrom(sc, x, y) {
  /* the nearest spot outside the props: in front of it, or beside it */ const o = stObsAt(sc, x, y);
  if (!o) return { x, y };
  const C = [
    { x, y: o[2] + 1.5 },
    { x: o[0] - STO_HW - 0.5, y },
    { x: o[1] + STO_HW + 0.5, y },
  ].filter(
    p =>
      p.x > 4 &&
      p.x < 252 &&
      p.y <= ST_BOT &&
      !stObsAt(sc, p.x, p.y) &&
      !(typeof stWet === 'function' && stWet(sc, p.x, p.y))
  );
  C.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  return C[0] || { x, y: Math.min(ST_BOT, o[2] + 1.5) };
}
// #endregion
// #region the hero
/* ---- the hero ---- */
hook(
  'castleUpdate',
  'v3.248: the hero',
  cu =>
    function (dt) {
      if (!stActive()) return cu.apply(this, arguments);
      const ox = ST.x,
        oy = ST.y;
      const r = cu.apply(this, arguments);
      if (!stActive()) return r;
      const sc = ST.scene;
      if (stObsAt(sc, ST.x, ST.y)) {
        const nx = ST.x,
          ny = ST.y;
        if (!stObsAt(sc, nx, oy) && !stObsAt(sc, ox, oy)) ST.y = oy;
        else if (!stObsAt(sc, ox, ny) && !stObsAt(sc, ox, oy)) ST.x = ox;
        else if (!stObsAt(sc, ox, oy)) {
          ST.x = ox;
          ST.y = oy;
        } else {
          const p = stFreeFrom(sc, ST.x, ST.y);
          ST.x = p.x;
          ST.y = p.y;
        }
      }
      return r;
    }
);
// #endregion
// #region the villagers: spots moved out of the props, then no standing inside them,…
/* ---- the villagers: spots moved out of the props, then no standing inside them, and room between people ---- */
function stFixSpots(sc) {
  const L = ST_SPOTS[sc];
  if (!L || L._fixed) return;
  for (const s of L) {
    const p = stFreeFrom(sc, s.x, s.y);
    s.x = p.x;
    s.y = p.y;
    if (typeof stWet === 'function' && stWet(sc, s.x, s.y)) s.y = stBank(sc, s.y);
  }
  L._fixed = 1;
}
// #endregion
// #region evening: walkers head indoors as the light goes, people on their doorsteps…
/* ---- evening: walkers head indoors as the light goes, people on their doorsteps follow later; everyone is back out after sunrise ---- */
function stHash(f) {
  const k = ((f.sp && f.sp.id) || '') + (f.npc ? f.npc.x * 31 + f.npc.y : 0);
  let h = 7;
  for (const ch of String(k)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return (h % 1000) / 1000;
}
function stWantHome(f) {
  const c = S.flags.clock || 0,
    h = stHash(f),
    out = f.static ? 19 * 60 + 15 + h * 60 : 18 * 60 + 30 + h * 75,
    back = 6 * 60 + h * 80;
  return c >= out || c < back;
}
function stDoorFor(sc, f) {
  const D = ST_SCENES[sc].doors || [];
  if (!D.length) return { x: f.x < 128 ? -12 : 268, edge: true };
  let b = D[0];
  for (const d of D) if (Math.abs(d.x - f.x) < Math.abs(b.x - f.x)) b = d;
  return { x: b.x, edge: false };
}
hook(
  'stFolk',
  'v3.248: evening: walkers head indoors as the light…',
  sf =>
    function () {
      const L = sf.apply(this, arguments);
      try {
        const sc = ST.scene;
        stFixSpots(sc);
        for (const f of L) {
          if (f._ox == null) {
            const p = stFreeFrom(sc, f.x, f.y);
            f.x = p.x;
            f.y = p.y;
            f._ox = f.x;
            f._oy = f.y;
          }
        }
      } catch (e) {
        errNote(e, 'st-folk');
      }
      return L.filter(f => !f.home);
    }
);
// #endregion
// #region walking with a plan: around the front of props, over the bridge, and a new…
/* ---- walking with a plan: around the front of props, over the bridge, and a new idea if they get stuck ---- */
function stSegBad(sc, a, b) {
  const n = Math.max(8, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 1.5));
  for (let k = 1; k <= n; k++) {
    const t = k / n,
      x = a.x + (b.x - a.x) * t,
      y = a.y + (b.y - a.y) * t;
    if (stObsAt(sc, x, y) || (typeof stWet === 'function' && stWet(sc, x, y))) return true;
  }
  return false;
}
function stPlan(sc, from, to) {
  const wp = [];
  let cur = { x: from.x, y: from.y };
  const Wt = typeof ST_WATER !== 'undefined' && ST_WATER[sc];
  if (Wt) {
    const mid = (Wt.y0 + Wt.y1) / 2,
      sa = cur.y < mid,
      sb = to.y < mid;
    if (sa !== sb) {
      const bx = (Wt.bridge[0] + Wt.bridge[1]) / 2,
        e1 = sa ? Wt.y0 - 0.5 : Wt.y1 + 0.5,
        e2 = sb ? Wt.y0 - 0.5 : Wt.y1 + 0.5;
      const p1 = { x: bx, y: e1 };
      wp.push(...stLeg(sc, cur, p1), { x: bx, y: e2 });
      cur = { x: bx, y: e2 };
    }
  }
  wp.push(...stLeg(sc, cur, to));
  return wp;
}
function stLeg(sc, a, b) {
  if (!stSegBad(sc, a, b)) return [b];
  /* pass in front of whatever is in the way */ let lane = Math.max(a.y, b.y);
  const x0 = Math.min(a.x, b.x) - STO_HW - 1,
    x1 = Math.max(a.x, b.x) + STO_HW + 1;
  for (const o of stObs(sc)) if (o[1] > x0 && o[0] < x1) lane = Math.max(lane, o[2] + 2);
  const Wt = typeof ST_WATER !== 'undefined' && ST_WATER[sc];
  if (Wt && lane > Wt.y0 - 0.5 && lane < Wt.y1 + 0.5) lane = a.y <= (Wt.y0 + Wt.y1) / 2 ? Wt.y0 - 0.5 : Wt.y1 + 0.5;
  lane = Math.min(lane, ST_BOT - 1);
  return [{ x: a.x, y: lane }, { x: b.x, y: lane }, b];
}
hook(
  'stFolkTick',
  'v3.248: walking with a plan: around the front of props…',
  ft =>
    function (dt) {
      if (!stActive() || S.flags.solo) return ft.apply(this, arguments);
      const sc = ST.scene,
        spots = ST_SPOTS[sc];
      stFolk();
      const L = ST.folk[sc] || [];
      const walk = (f, tx, ty, sp) => {
        if (!f._path || f._pathTo !== tx + ',' + ty) {
          f._path = stPlan(sc, f, { x: tx, y: ty });
          f._pathTo = tx + ',' + ty;
          f._prog = 0;
          f._best = 1e9;
        }
        const p = f._path[0];
        if (!p) return true;
        const dx = p.x - f.x,
          dy = p.y - f.y,
          d = Math.hypot(dx, dy);
        if (d < 1.2) {
          f.x = p.x;
          f.y = p.y;
          f._path.shift();
          return !f._path.length;
        }
        const st = Math.min(sp * dt, d);
        f.x += (dx / d) * st;
        f.y += (dy / d) * st;
        if (Math.abs(dx) > 0.5) f.face = dx > 0 ? 1 : -1;
        f.walkT += dt;
        /* stuck: no headway for a second and a half */ const rem = Math.hypot(tx - f.x, ty - f.y);
        f._prog += dt;
        if (rem < f._best - 1) {
          f._best = rem;
          f._prog = 0;
        }
        if (f._prog > 1.5) {
          f._path = null;
          return 'stuck';
        }
        return false;
      };
      for (const f of L) {
        const away = f._lastT == null || S.t - f._lastT > 2;
        f._lastT = S.t;
        const want = stWantHome(f);
        if (!f.home && (stObsAt(sc, f.x, f.y) || (typeof stWet === 'function' && stWet(sc, f.x, f.y)))) {
          let p = stFreeFrom(sc, f.x, f.y);
          if (typeof stWet === 'function' && stWet(sc, p.x, p.y)) p = { x: p.x, y: stBank(sc, p.y) };
          f.x = p.x;
          f.y = p.y;
          f._path = null;
        }
        if (want) {
          if (f.home) continue;
          if (away) {
            f.home = true;
            f._walking = false;
            continue;
          }
          const D = stDoorFor(sc, f);
          const door = D.edge ? { x: D.x, y: f.y } : stFreeFrom(sc, D.x, STO_F + 4);
          f._walking = true;
          const r = walk(f, door.x, door.y, 15);
          if (r === true || (r === 'stuck' && Math.hypot(door.x - f.x, door.y - f.y) < 14)) {
            f.home = true;
            f._walking = false;
            f._path = null;
          }
          continue;
        }
        if (f.home) {
          f.home = false;
          const D = stDoorFor(sc, f);
          if (away) {
            f.x = f._ox;
            f.y = f._oy;
          } else {
            const p = stFreeFrom(sc, Math.max(6, Math.min(250, D.x)), STO_F + 4);
            f.x = p.x;
            f.y = p.y;
          }
          f._path = null;
          f._back = !!f.static;
          f.state = 'go';
        }
        if (f.static) {
          if (f._back) {
            f._walking = true;
            const r = walk(f, f._ox, f._oy, 14);
            if (r) {
              f._back = false;
              f._walking = false;
              if (r === true) {
                f.x = f._ox;
                f.y = f._oy;
              }
            }
          } else {
            f._walking = false;
            f.walkT += dt;
          }
          continue;
        }
        if (f.hold > 0 && f.hold < 1e8) {
          f.hold -= dt;
          f._walking = false;
          continue;
        }
        f.hold = 0;
        if (f.state === 'go') {
          const s = spots[f.target];
          f._walking = true;
          const r = walk(f, s.x, s.y, 13);
          if (r === true) {
            f.state = 'do';
            f._walking = false;
            f.t = 4 + Math.random() * 7;
            f.face = s.face || f.face;
            f._path = null;
          } else if (r === 'stuck') {
            f.state = 'do';
            f._walking = false;
            f.t = 0.5 + Math.random();
          }
        } else {
          f._walking = false;
          f.t -= dt;
          f.walkT += dt;
          if (f.t <= 0) {
            const busy = new Set(L.map(o => o.target));
            let n = Math.floor(Math.random() * spots.length),
              k = 0;
            while (busy.has(n) && k++ < 10) n = (n + 1) % spots.length;
            f.target = n;
            f.state = 'go';
            f._path = null;
          }
        }
      }
      /* room between people who are standing about (never shoves anyone who's walking) */
      const V = L.filter(f => !f.home && !f._walking);
      for (let i = 0; i < V.length; i++)
        for (let j = i + 1; j < V.length; j++) {
          const a = V[i],
            b = V[j],
            dx = b.x - a.x,
            dy = b.y - a.y;
          if (Math.abs(dx) < 10 && Math.abs(dy) < 4) {
            const push = (10 - Math.abs(dx)) * 0.5 * Math.min(1, dt * 3),
              s = dx >= 0 ? 1 : -1,
              wa = a.static ? 0.25 : 1,
              wb = b.static ? 0.25 : 1;
            const na = a.x - s * push * wa,
              nb = b.x + s * push * wb;
            if (na > 6 && na < 250 && !stObsAt(sc, na, a.y)) a.x = na;
            if (nb > 6 && nb < 250 && !stObsAt(sc, nb, b.y)) b.x = nb;
          }
        }
    }
);
hook(
  'stFolkPose',
  'v3.248: walking with a plan: around the front of props…',
  fp =>
    function (f) {
      if (f._walking) return ['walk', Math.floor(f.walkT * 7) % 4];
      return fp.apply(this, arguments);
    }
);
// #endregion
// #region the red USE button talks to the villager you're next to in the street
/* ---- the red USE button talks to the villager you're next to in the street ---- */
heroUse = (f0 =>
  function () {
    if (
      S &&
      S.scene === 'castle' &&
      !S.dlg &&
      !S.lock &&
      !S.paused &&
      typeof stActive === 'function' &&
      stActive() &&
      !S.flags.solo
    ) {
      let best = null,
        bd = 16;
      for (const f of stFolk()) {
        const d = Math.hypot(f.x - ST.x, (f.y - ST.y) * 1.6);
        if (d < bd) {
          bd = d;
          best = f;
        }
      }
      if (best) {
        best.hold = Math.max(best.hold || 0, 5);
        best.face = ST.x > best.x ? 1 : -1;
        const lines = best.talk && best.talk();
        if (lines) {
          showDialog(lines);
          return;
        }
      }
    }
    return f0.apply(this, arguments);
  })(heroUse);
// #endregion
