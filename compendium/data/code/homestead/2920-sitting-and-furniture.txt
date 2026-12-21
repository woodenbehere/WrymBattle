/* ================= v3.240: sitting and furniture — tap a chair, couch, armchair or the daybed and your hero sits (or curls up);
   walk to get up. Furniture does things too: read the bookshelf, hug the teddy bear, play the harp, pour tea, and more. ================= */
const SIT_TILE = {
  ι: { y: 0.4, v: 'f', legs: false },
  ο: { y: 0.4, v: 'b', legs: false, dz: -0.14 },
  ζ: { y: 0.36, v: 'f', dz: 0.32 },
  ξ: { y: 0.36, v: 'b', dz: -0.12 },
};
const SIT_FURN = { chair: { y: 0.36, v: 'f' }, pchair: { y: 0.5, v: 'f' }, daybed: { y: 0.46, lie: true } };
function sitDown(tx, ty, spec, what) {
  const w = S.world,
    p = S.cpos;
  if (S.sitting) sitStand();
  S.sitting = Object.assign({ tx, ty, prev: { x: p.x, y: p.y }, t0: S.t, what }, spec);
  S.cpos = { x: tx * CT + 8, y: ty * CT + 8 + (spec.dz || 0) * CT };
  w.moving = false;
  try {
    SND.fx('step');
  } catch (e) {
    errNote(e, 'f2920');
  }
}
function sitStand() {
  const Q = S.sitting;
  if (!Q) return;
  S.sitting = null;
  S.cpos = { x: Q.prev.x, y: Q.prev.y };
}
// #region any step stands you up first
/* any step stands you up first */
hook(
  'castleUpdate',
  'v3.240: any step stands you up first',
  cu =>
    function (dt) {
      if (S.sitting) {
        const go =
          keys.arrowleft ||
          keys.a ||
          keys.arrowright ||
          keys.d ||
          keys.arrowup ||
          keys.w ||
          keys.arrowdown ||
          keys.s ||
          (steer && Math.hypot(steer.x, steer.y) > 5);
        /* you sit by walking into the seat, so let go of the stick once before a step gets you up again */ if (!go)
          S.sitting.armed = true;
        if (go && S.sitting.armed && !S.paused && !S.dlg && !S.cut && !S.lock) sitStand();
        else {
          S.world.moving = false;
          if (!S.paused && !S.lock && !S.dlg)
            try {
              wanderNPCs(dt);
            } catch (e) {
              errNote(e, 'sit:npcs');
            }
          return;
        }
      }
      return cu.apply(this, arguments);
    }
);
hook(
  'enterInterior',
  'v3.240: any step stands you up first',
  ei =>
    function () {
      S.sitting = null;
      return ei.apply(this, arguments);
    }
);
hook(
  'toMap',
  'v3.240: any step stands you up first',
  tm =>
    function () {
      S.sitting = null;
      return tm.apply(this, arguments);
    }
);
// #endregion
// #region drawing a seated hero: the upper body at seat height, the legs folded under
/* drawing a seated hero: the upper body at seat height, the legs folded under */
hook(
  'isoPerson',
  'v3.240: drawing a seated hero: the upper body at seat…',
  ip =>
    function (c, v, spr, X, Y, Z, o) {
      const Q = S.sitting;
      if (!Q || !o || !o.pose) return ip.apply(this, arguments);
      if (Q.lie) return ip.call(this, c, v, spr, X, Q.y, Z - 0.08, { lie: true });
      const s = (spr.map && spr.map.length < 15 ? 15 / spr.map.length : 1) * (v.s || 1),
        [px, py] = isoP(v, X, Y, Z),
        hh = spr.map ? spr.map.length : 15,
        pose = { v: Q.v || 'f', st: 0 },
        flip = Q.flip != null ? Q.flip : o.flip;
      /* chibi proportions: legs are ~3 of the sprite's rows; seated, the hips sit at shin height, so the whole body only drops ~1.5 rows */
      const LEG = Math.max(2.5, hh * 0.22),
        HIP = Q.v === 'b' ? 3.6 : 1.7,
        D = LEG - HIP,
        hipY = -HIP;
      const body = yy => {
        if (!(spr.hrKey && HR.on && typeof hrDrawPose === 'function' && hrDrawPose(c, spr, 0, yy, pose.v, 0, flip)))
          drawSprite(c, spr, 0, yy, Object.assign({}, o, { pose: null, flip }));
      };
      c.fillStyle = 'rgba(16,8,8,.25)';
      c.beginPath();
      c.ellipse(px, py + 1.2 * (v.s || 1), 4.2 * (v.s || 1), 1.6 * (v.s || 1), 0, 0, 7);
      c.fill();
      c.save();
      c.translate(px, py);
      if (s !== 1) c.scale(s, s);
      const M = spr.map || [],
        pal = spr.pal || {},
        row = (M[M.length - 2] || '') + (M[M.length - 3] || ''),
        cnt = {};
      for (const ch of row) if (ch !== '.' && ch !== 'k') cnt[ch] = (cnt[ch] || 0) + 1;
      const lk = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0],
        L = pal[lk] || '#3a3a5a',
        Bt = pal.k || '#2a1a10',
        ink = '#1b1012';
      const R = (x, y, w, h, col) => {
        c.fillStyle = ink;
        c.fillRect(x - 0.3, y - 0.3, w + 0.6, h + 0.6);
        c.fillStyle = col;
        c.fillRect(x, y, w, h);
      };
      const legs = () => {
        /* thighs run toward the viewer (foreshortened), knees, shins down to boots set in front of the seat */
        const F = 1.1;
        for (const x0 of [-3.2, 0.5]) {
          R(x0 + 0.2, hipY + 1.2, 2.3, F + 0.6, pShade(L, -0.22));
          R(x0 + 0.4, hipY + F + 1.6, 1.9, 0.5, pShade(L, -0.35));
          R(x0 - 0.1, hipY + F + 1.9, 2.8, 1.1, Bt);
          c.fillStyle = pShade(Bt, 0.25);
          c.fillRect(x0, hipY + F + 1.95, 2.6, 0.3);
        }
        for (const x0 of [-3.4, 0.4]) {
          R(x0, hipY - 0.2, 3, 1.6, L);
          c.fillStyle = pShade(L, 0.22);
          c.fillRect(x0 + 0.2, hipY + 0.9, 2.6, 0.45);
        }
      };
      if (Q.v !== 'b') legs();
      c.save();
      c.beginPath();
      c.rect(-30, -60, 60, 60 + hipY + 0.6);
      c.clip();
      body(D);
      c.restore();
      c.restore();
      return [px, py];
    }
);
// #endregion
// #region what furniture does
/* ---------- what furniture does ---------- */
const BOOKS = [
  [
    'The Wyrms of Old',
    'Before the kingdoms, it says, the dragons kept the seasons: one for each. The pages about the fifth are torn out.',
  ],
  ['A Farmer’s Almanac', 'Plant by the moon, harvest by the sun, and never trust a goat near the garden.'],
  [
    'The Little Sugar Maker',
    'A picture book: the cane, the rollers, the copper kettles, and a girl who tests the syrup in cold water until it makes a soft ball.',
  ],
  ['Tales of Valemont', 'How the castle bell was cast from a thousand donated spoons.'],
  [
    'The Knight Who Was Afraid of the Dark',
    'He carried a lantern into every battle. In the end, the lantern was the bravest thing in the story.',
  ],
  [
    'Coffee: A History',
    'A goatherd noticed his goats dancing after eating red berries. The rest, as they say, is history.',
  ],
  [
    'Pressed Flowers',
    'Between the pages: a pressed violet, a four-leaf clover and a ticket to the Highmere Spring Fair.',
  ],
  ['Bobby’s Recipe Book', 'Page one: “Biscuits. Do not let Bobby make the biscuits.” It’s in Bobby’s handwriting.'],
  ['Stars and Sailing', 'Find the Lantern star, keep it over the bow, and you’ll always find your way home.'],
  ['The Wizard’s Cat', 'A cat who learned one spell, and used it only to open the pantry.'],
];
const FURN_DO = {
  shelf: () => {
    const [b, t] = pick(BOOKS);
    return [`You pull a book from the shelf: “${b}.” ${t}`];
  },
  teddy: () => {
    sitFx('heart', 5);
    return [
      pick([
        'You give the teddy bear a big hug. He seems pleased.',
        'A squeeze for the teddy bear. Everything feels a little better.',
      ]),
    ];
  },
  unicorn: () => {
    sitFx('heart', 4);
    sitFx('spark', 4);
    return ['You hug the plush unicorn. Its horn sparkles.'];
  },
  harp: () => {
    sitFx('note', 6);
    try {
      [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => setTimeout(() => SND.note('harp', m, 0.6), i * 110));
    } catch (e) {
      errNote(e, 'f2920');
    }
    return ['You run your fingers down the strings. A shimmering cascade of notes.'];
  },
  birdcage: () => {
    sitFx('note', 4);
    try {
      [84, 88, 86, 91].forEach((m, i) => setTimeout(() => SND.note('flute', m, 0.15), i * 130));
    } catch (e) {
      errNote(e, 'f2920');
    }
    return [
      pick(['You whistle, and the songbird whistles back!', 'Tweet-tweet! The songbird sings you a little tune.']),
    ];
  },
  teaset: () => {
    const h = home(),
      d = S.flags.day || 1,
      c = S.flags.clock || 0;
    if (h.teaAt && h.teaAt.d === d && c - h.teaAt.c < 120)
      return ['The teapot is still warm, but you’ve had a cup already.'];
    h.teaAt = { d, c };
    for (const x of S.heroes) {
      if (x.ko) continue;
      x.hp = Math.min(x.maxhp, x.hp + Math.round(x.maxhp * 0.1));
      if (x.maxmp) x.mp = Math.min(x.maxmp, (x.mp || 0) + Math.round(x.maxmp * 0.15));
    }
    renderMenu();
    sitFx('spark', 3);
    return ['You pour a cup of rose tea for everyone. Pinkies up! (Everyone feels refreshed.)'];
  },
  vanity: () => {
    sitFx('spark', 5);
    return [
      pick([
        'You brush your hair in the mirror and tie on a ribbon. Lovely!',
        'You check your reflection. Heroic, and very well groomed.',
      ]),
    ];
  },
  dollhouse: () => {
    return [
      pick([
        'You rearrange the tiny furniture. The tiny Bobby now has a tiny rocking chair.',
        'You open the dollhouse. The tiny family is having a tiny tea party.',
      ]),
    ];
  },
  fairylamp: () => {
    sitFx('spark', 8);
    return ['You make a wish on the twinkling lights.'];
  },
  roses: () => {
    sitFx('heart', 2);
    return ['You breathe in the roses. Sweet as summer.'];
  },
  tulips: () => ['The tulips have opened wide in the warm room.'],
  clock: () => [
    `The grandfather clock says ${typeof clockText === 'function' ? clockText() : 'it’s later than you think'}.`,
  ],
  tank: () => {
    sitFx('bubble', 5);
    return ['You tap the glass. The fish swim over to say hello.'];
  },
  lamp: () => ['You click the brass lamp. Warm light.'],
  gramophone: null,
  piano: null,
};
let SIT_FX = [];
function sitFx(k, n) {
  const p = S.pScreen || { x: W / 2, y: H / 2 };
  for (let i = 0; i < n; i++)
    SIT_FX.push({
      k,
      x: p.x + (Math.random() - 0.5) * 14,
      y: p.y - 2 - Math.random() * 6,
      t: 0,
      d: 0.9 + Math.random() * 0.6,
      del: i * 0.12,
    });
}
let sitFxT = 0;
layer('castleRender', 'sit-fx', function (next) {
  const r = next();
  try {
    const now = performance.now(),
      dt = Math.min(0.1, Math.max(0, (now - (sitFxT || now)) / 1000));
    sitFxT = now;
    if (!SIT_FX.length) return r;
    const c = ctx;
    for (const f of SIT_FX) {
      f.t += dt;
      if (f.t < f.del) continue;
      const u = (f.t - f.del) / f.d,
        x = f.x + Math.sin(u * 6 + f.x) * 2,
        y = f.y - u * 18;
      c.globalAlpha = Math.max(0, 1 - u);
      if (f.k === 'heart') {
        c.fillStyle = '#ff6a8a';
        c.beginPath();
        c.arc(x - 1, y, 1.2, 0, 7);
        c.arc(x + 1, y, 1.2, 0, 7);
        c.fill();
        c.beginPath();
        c.moveTo(x - 2.2, y + 0.3);
        c.lineTo(x + 2.2, y + 0.3);
        c.lineTo(x, y + 2.6);
        c.fill();
      } else if (f.k === 'note') {
        c.fillStyle = '#f8e8a0';
        c.fillRect(x, y - 3, 0.8, 3.5);
        c.beginPath();
        c.ellipse(x - 0.6, y + 0.6, 1.3, 1, -0.4, 0, 7);
        c.fill();
        c.fillRect(x, y - 3, 2, 0.8);
      } else if (f.k === 'bubble') {
        c.strokeStyle = '#c8e8ff';
        c.lineWidth = 0.6;
        c.beginPath();
        c.arc(x, y, 1.2, 0, 7);
        c.stroke();
      } else {
        c.fillStyle = '#fff3b0';
        c.fillRect(x - 0.5, y - 1.5, 1, 3);
        c.fillRect(x - 1.5, y - 0.5, 3, 1);
      }
    }
    c.globalAlpha = 1;
    SIT_FX = SIT_FX.filter(f => f.t < f.del + f.d);
  } catch (e) {
    errNote(e, 'sit:fx');
    SIT_FX = [];
  }
  return r;
});
// #endregion
// #region tapping: seats seat you; furniture with something to do does it; the rest…
/* tapping: seats seat you; furniture with something to do does it; the rest still says its piece */
layer('interact', 'sit', function (next, tx, ty) {
  if (!IM || !(IM.isoHome || IM.dinerTown) || S.flags.solo) return next(tx, ty);
  const n = npcAt(tx, ty),
    t = CASTLE[ty] && CASTLE[ty][tx];
  if (S.sitting && S.sitting.tx === tx && S.sitting.ty === ty) {
    sitStand();
    return;
  }
  if (n && n.furn) {
    const id = n.furn;
    if (SIT_FURN[id]) {
      if (id === 'daybed') {
        sitDown(tx, ty, SIT_FURN[id], id);
        return showDialog(['You curl up on the daybed under the pink canopy. So cozy. (Walk to get up.)']);
      }
      sitDown(tx, ty, SIT_FURN[id], id);
      return;
    }
    const f = FURN_DO[id];
    if (f) return showDialog(f());
    return next(tx, ty);
  }
  if (!n && SIT_TILE[t]) {
    if (IM.dinerTown && NPCS.some(q => q.x === tx && q.y === ty)) return next(tx, ty);
    sitDown(tx, ty, SIT_TILE[t], t);
    return;
  }
  return next(tx, ty);
});
// #endregion
// #region walking into a seat sits you down, just like walking into a person talks to them
/* walking into a seat sits you down, just like walking into a person talks to them */
for (const c of 'ιοζξ') BUMP_EXTRA.add(c);
// #endregion
// #region a seated hero is drawn just after a chair whose back is behind them, or just…
/* a seated hero is drawn just after a chair whose back is behind them, or just before one whose back faces you */
hook(
  'isoDepthFix',
  'v3.240: a seated hero is drawn just after a chair whose…',
  df =>
    function (items) {
      const r = df.apply(this, arguments);
      try {
        const Q = S.sitting;
        if (!Q) return r;
        const h = items.find(i => i.hx != null);
        if (!h) return r;
        const fx = Math.floor(h.hx),
          fz = Math.floor(h.hz - (Q.dz || 0) + 0.001);
        const seat = items.find(i => i.b && i.b[0] === fx && i.b[1] === fz);
        if (seat) h.z = seat.z + (Q.v === 'b' ? -0.002 : 0.002);
      } catch (e) {
        errNote(e, 'sit:depth');
      }
      return r;
    }
);
// #endregion
