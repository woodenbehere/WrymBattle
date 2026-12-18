/* ================= v3.219: living Coralhaven — hand-drawn townsfolk going about their day, busier streets, and the statues of Joseph and Mary ================= */
// #region the townsfolk painter: side and front views, walking frames and working poses
/* ---- the townsfolk painter: side and front views, walking frames and working poses ---- */
const FOLK_ART = {};
function folkCanvas(sp, pose, fr) {
  const key = sp.id + '|' + pose + '|' + fr;
  if (FOLK_ART[key]) return FOLK_ART[key];
  const cv = hdPaint(18, 30, { out: '#1a1220', draw: a => folkDraw(a, sp, pose, fr) });
  return (FOLK_ART[key] = hrKeep(cv));
}
function folkDraw(a, sp, pose, fr) {
  const sh = pShade,
    sk = sp.skin,
    hx = 9,
    feet = 29,
    front = pose === 'front' || pose === 'chat' || pose === 'pray',
    sit = pose === 'sit' || pose === 'fish',
    kneel = pose === 'kneel';
  const hipY = sit ? 20 : kneel ? 21 : 18.5,
    headY = sit ? 7.2 : kneel ? 8.6 : 5.4,
    shY = headY + 4.4,
    sw = fr % 2 ? 1 : -1;
  const leg = (x0, y0, x1, y1, x2, y2, c, boot) => {
    a.L(
      [
        [x0, y0],
        [x1, y1],
        [x2, y2],
      ],
      2.1,
      c
    );
    a.L(
      [
        [x0, y0],
        [x1, y1],
      ],
      1.2,
      sh(c, 0.12)
    );
    a.E(x2 + (front ? 0 : 0.7), y2, 1.5, 0.8, boot || '#3a2418');
  };
  const arm = (x0, y0, x1, y1, x2, y2, c) => {
    a.L(
      [
        [x0, y0],
        [x1, y1],
        [x2, y2],
      ],
      1.7,
      c
    );
    a.E(x2, y2, 0.85, 0.85, sk);
  };
  const pants = sp.bottom || '#3a3a4a',
    top = sp.top || '#a84a2a';
  /* legs */
  if (front) {
    leg(hx - 1.4, hipY, hx - 1.5, hipY + 5, hx - 1.6, feet - 0.6, pants);
    leg(hx + 1.4, hipY, hx + 1.5, hipY + 5, hx + 1.6, feet - 0.6, pants);
  } else if (sit) {
    leg(hx - 0.4, hipY, hx + 4, hipY + 0.2, hx + 4.4, feet - 2.6, pants);
    leg(hx + 0.4, hipY + 0.4, hx + 4.6, hipY + 0.6, hx + 5.4, feet - 2.2, sh(pants, -0.15));
  } else if (kneel) {
    leg(hx - 1, hipY, hx - 1.6, hipY + 4, hx - 5, hipY + 4.6, sh(pants, -0.15));
    leg(hx + 0.6, hipY, hx + 4, hipY + 0.6, hx + 4.2, feet - 1, pants);
  } else {
    const p = [
      [0, 0],
      [2.6, -2.4],
      [0, 0],
      [-2.6, 2.4],
    ][fr % 4];
    leg(hx, hipY, hx + p[0] * 0.6, hipY + 5, hx + p[0], feet - 0.6, sh(pants, -0.15));
    leg(hx, hipY, hx + p[1] * 0.6, hipY + 5, hx + p[1], feet - 0.6, pants);
  }
  /* body: a dress or a tunic, an apron, a sash */
  if (sp.dress) {
    const bot = sit ? hipY + 3 : feet - 4;
    a.P(
      [
        [hx - 2.6, shY],
        [hx + 2.6, shY],
        [hx + 4.2, bot],
        [hx - 4.2, bot],
      ],
      top
    );
    a.P(
      [
        [hx - 2.2, shY + 0.4],
        [hx - 0.6, shY + 0.4],
        [hx - 2.6, bot - 0.2],
        [hx - 3.8, bot - 0.2],
      ],
      sh(top, 0.12)
    );
    a.L(
      [
        [hx - 4, bot],
        [hx + 4, bot],
      ],
      0.6,
      sh(top, -0.3)
    );
  } else {
    a.P(
      [
        [hx - 2.6, shY],
        [hx + 2.6, shY],
        [hx + 2.9, hipY + 1.2],
        [hx - 2.9, hipY + 1.2],
      ],
      top
    );
    a.P(
      [
        [hx - 2.2, shY + 0.4],
        [hx - 0.8, shY + 0.4],
        [hx - 1.4, hipY + 1],
        [hx - 2.6, hipY + 1],
      ],
      sh(top, 0.14)
    );
    a.L(
      [
        [hx - 2.9, hipY],
        [hx + 2.9, hipY],
      ],
      0.9,
      sp.belt || '#4a3020'
    );
  }
  if (sp.stripes)
    for (let y = shY + 1.4; y < hipY; y += 1.6)
      a.L(
        [
          [hx - 2.6, y],
          [hx + 2.6, y],
        ],
        0.5,
        sp.stripes
      );
  if (sp.apron)
    a.P(
      [
        [hx - 2, shY + 2.6],
        [hx + 2.2, shY + 2.6],
        [hx + 2.6, sp.dress ? feet - 5 : hipY + 4],
        [hx - 2.4, sp.dress ? feet - 5 : hipY + 4],
      ],
      sp.apron
    );
  /* arms by pose */
  const ac = sp.sleeve || top;
  if (pose === 'walk') {
    arm(hx, shY + 0.6, hx + sw * 1.8, shY + 3.6, hx + sw * 2.6, shY + 6.6, sh(ac, -0.15));
  } else if (pose === 'reach') {
    arm(hx + 0.6, shY + 0.6, hx + 3.4, shY + 1.8, hx + 6.4, shY + 2.2 + Math.sin(fr * 1.6) * 0.5, ac);
  } else if (pose === 'sweep') {
    const b = fr % 2 ? 1.2 : -1.2;
    a.L(
      [
        [hx + 3 + b, shY - 1],
        [hx + 6.4 + b * 1.6, feet - 0.4],
      ],
      0.8,
      '#8a6a42'
    );
    a.P(
      [
        [hx + 5 + b * 1.6, feet - 2.4],
        [hx + 8.4 + b * 1.6, feet - 2.4],
        [hx + 9 + b * 1.6, feet],
        [hx + 4.6 + b * 1.6, feet],
      ],
      '#c8a860'
    );
    arm(hx, shY + 0.6, hx + 2, shY + 3, hx + 3.4 + b, shY + 2.6, ac);
  } else if (pose === 'fish') {
    a.L(
      [
        [hx + 3, shY + 3],
        [hx + 13, shY - 8],
      ],
      0.6,
      '#6a4a2a'
    );
    arm(hx, shY + 0.6, hx + 2.2, shY + 2.6, hx + 3.4, shY + 3, ac);
  } else if (pose === 'chat') {
    const up = fr % 2;
    arm(hx + 2.4, shY + 0.6, hx + 4.2, shY + 2.6 - up * 1.6, hx + 5, shY + (up ? -0.6 : 3.6), ac);
    arm(hx - 2.4, shY + 0.6, hx - 3, shY + 3.6, hx - 3, shY + 6.6, ac);
  } else if (pose === 'pray' || pose === 'kneel') {
    arm(hx + 0.4, shY + 0.8, hx + 2.2, shY + 3, hx + 2, shY + 1.2, ac);
    a.P(
      [
        [hx + 1.4, shY + 0.6],
        [hx + 2.6, shY + 0.6],
        [hx + 2.2, shY + 2.4],
      ],
      sk
    );
  } else if (pose === 'front') {
    arm(hx - 2.6, shY + 0.6, hx - 3.2, shY + 3.6, hx - 3.2, shY + 6.6, ac);
    arm(hx + 2.6, shY + 0.6, hx + 3.2, shY + 3.6, hx + 3.2, shY + 6.6, ac);
  } else {
    arm(hx, shY + 0.6, hx + 0.8, shY + 3.6, hx + 1.2, shY + 6.6, sh(ac, -0.1));
  }
  /* head: face, hair, beard, hat */
  a.E(hx, headY + 3.6, 1.1, 0.9, sk);
  a.E(hx, headY, 2.7, 2.9, sk);
  a.E(hx + (front ? 0 : 1), headY + 0.9, 1.4, 1.1, sh(sk, 0.08));
  const hc = sp.hair || '#5a3a1e',
    hs = sp.hairStyle || 'short';
  if (hs !== 'bald') {
    a.P(
      front
        ? [
            [hx - 2.9, headY],
            [hx - 2.6, headY - 2.6],
            [hx, headY - 3.4],
            [hx + 2.6, headY - 2.6],
            [hx + 2.9, headY],
            [hx + 2, headY - 1.6],
            [hx - 2, headY - 1.6],
          ]
        : [
            [hx - 2.8, headY + 1.4],
            [hx - 2.6, headY - 2.4],
            [hx, headY - 3.4],
            [hx + 2.4, headY - 2.6],
            [hx + 2.8, headY - 1],
            [hx + 0.6, headY - 1.8],
            [hx - 1, headY - 0.8],
            [hx - 1.2, headY + 1.8],
          ],
      hc
    );
    if (hs === 'long')
      a.P(
        front
          ? [
              [hx - 2.9, headY],
              [hx - 3.2, headY + 5],
              [hx - 1.8, headY + 4],
              [hx + 1.8, headY + 4],
              [hx + 3.2, headY + 5],
              [hx + 2.9, headY],
            ]
          : [
              [hx - 2.8, headY],
              [hx - 3.4, headY + 5.6],
              [hx - 1, headY + 4.6],
              [hx - 1, headY + 1],
            ],
        hc
      );
    if (hs === 'bun') a.E(front ? hx : hx - 2.6, headY - 2.8, 1.5, 1.3, hc);
  } else a.E(hx - 1.6, headY - 1.4, 1.6, 1.2, sh(sk, -0.06));
  if (sp.beard)
    a.P(
      front
        ? [
            [hx - 2.2, headY + 1],
            [hx + 2.2, headY + 1],
            [hx + 1.4, headY + 3.6],
            [hx, headY + 4.2],
            [hx - 1.4, headY + 3.6],
          ]
        : [
            [hx - 0.6, headY + 1.2],
            [hx + 2.6, headY + 1],
            [hx + 2, headY + 3.4],
            [hx + 0.4, headY + 3.8],
          ],
      sp.beard
    );
  if (front) {
    a.E(hx - 1, headY + 0.2, 0.36, 0.42, '#1b1012');
    a.E(hx + 1, headY + 0.2, 0.36, 0.42, '#1b1012');
    a.L(
      [
        [hx - 0.6, headY + 1.8],
        [hx + 0.6, headY + 1.8],
      ],
      0.3,
      sh(sk, -0.3)
    );
  } else {
    a.E(hx + 1.3, headY + 0.1, 0.36, 0.42, '#1b1012');
    a.P(
      [
        [hx + 2.5, headY + 0.3],
        [hx + 3.2, headY + 1.2],
        [hx + 2.5, headY + 1.4],
      ],
      sh(sk, -0.08)
    );
    a.E(hx - 1, headY + 0.4, 0.6, 0.8, sh(sk, -0.12));
  }
  if (sp.hat === 'cap')
    a.P(
      [
        [hx - 2.8, headY - 1.2],
        [hx - 2.4, headY - 3.4],
        [hx + 2.4, headY - 3.4],
        [hx + 2.8, headY - 1.2],
        [hx + 4.4, headY - 1],
      ],
      sp.hatC || '#2a3a5a'
    );
  else if (sp.hat === 'straw') {
    a.E(hx, headY - 1.6, 4.8, 1, sp.hatC || '#e8c860');
    a.E(hx, headY - 2.6, 2.6, 1.6, sh(sp.hatC || '#e8c860', -0.05));
    a.L(
      [
        [hx - 2.4, headY - 1.9],
        [hx + 2.4, headY - 1.9],
      ],
      0.5,
      '#a82a2a'
    );
  } else if (sp.hat === 'scarf')
    a.P(
      [
        [hx - 3, headY + 0.6],
        [hx - 2.8, headY - 2.6],
        [hx, headY - 3.6],
        [hx + 2.8, headY - 2.6],
        [hx + 3, headY + 0.6],
        [hx + 1.6, headY - 1.6],
        [hx - 1.6, headY - 1.6],
      ],
      sp.hatC || '#e84a6a'
    );
  else if (sp.hat === 'sou')
    a.P(
      [
        [hx - 3.6, headY - 1],
        [hx - 2.6, headY - 3.6],
        [hx + 2.6, headY - 3.6],
        [hx + 4, headY - 1],
        [hx + 5, headY + 0.4],
      ],
      '#e8c030'
    );
  if (pose === 'reach' && sp.prop === 'can') {
    a.P(
      [
        [hx + 6, shY + 1.4],
        [hx + 9, shY + 1.4],
        [hx + 9, shY + 4],
        [hx + 6, shY + 4],
      ],
      '#6a8a9a'
    );
    a.L(
      [
        [hx + 9, shY + 2],
        [hx + 11, shY + 0.6],
      ],
      0.6,
      '#6a8a9a'
    );
  }
  if (pose === 'reach' && sp.prop === 'basket') {
    a.E(hx + 6.4, shY + 3.4, 2.4, 1.4, '#c8a060');
    a.E(hx + 6.4, shY + 2.6, 2, 0.6, '#e84a4a');
  }
}
// #endregion
// #region who lives here
/* ---- who lives here ---- */
// #endregion
// #region FOLK_SP: see ../../data/1389-folk-sp.js
/* FOLK_SP: see ../../data/1389-folk-sp.js */
// #endregion
// #region places in each scene where people stop and do something
/* places in each scene where people stop and do something */
// #endregion
// #region ST_SPOTS: see ../../data/1388-st-spots.js
/* ST_SPOTS: see ../../data/1388-st-spots.js */
const ST_AMBIENT = {
  quay: [
    [
      'fisher',
      [
        'Fisher: Bites are slow today. The whirlpool scares the big ones down deep.',
        'Fisher: Hold the rod loose. Let the fish think it’s winning.',
      ],
    ],
    ['sailor', ['Sailor: Twenty years at sea and the lighthouse still makes me smile when I see it.']],
    ['sweeper', ['Sweeper: Sand gets everywhere. Everywhere.']],
  ],
  chapel: [
    [
      'friar',
      [
        'Brother Tomas: The statues were carved from a single block of white coral. Joseph and the Child on one side, Our Lady on the other.',
        'Brother Tomas: Stay a moment. The sea is quieter here.',
      ],
    ],
    ['granny', ['Old Ada: I water the lilies every morning. Saint Joseph likes them fresh.']],
    ['girl', ['Girl: Mama says Mary watches over the sailors. I leave her a rose when Papa goes out.']],
  ],
  north: [
    ['vendor', ['Fishwife: Fresh off the boats! Mackerel, bream, and one very angry crab.']],
    ['farmer', ['Farmer: Brought coconuts from the far side of the isle. Heavy as stones.']],
    ['sweeper', ['Street-sweeper: Mind the cobbles. One wobbles, near the stores.']],
  ],
  south: [
    ['granny', ['Old Ada: Every window box on this street is mine. Don’t tell the neighbours.']],
    ['sailor', ['Sailor: Shore leave! Three days of solid ground.']],
    ['girl', ['Girl: Have you seen my cat? She’s orange and bad.']],
  ],
};
// #endregion
// #region the folk who walk each scene: the town's own NPCs plus a few neighbours
/* the folk who walk each scene: the town's own NPCs plus a few neighbours */
function stFolk() {
  const sc = ST.scene;
  ST.folk = ST.folk || {};
  if (ST.folk[sc]) return ST.folk[sc];
  const list = [],
    R = dbgRng('folk' + sc),
    spots = ST_SPOTS[sc];
  const town = IM.id,
    npcs = (MAPS[town].npcs || []).filter(
      n => !n.guard && n.mon !== 'blank' && !n.ship && n.spr && (!n.when || n.when()) && stSceneOf(town, n) === sc
    );
  const spOf = n =>
    n.spr === 'man'
      ? 'harbor'
      : n.spr === 'woman2'
        ? n.y >= 17
          ? 'netmaker'
          : 'diver'
        : n.spr === 'ranger'
          ? 'ranger'
          : 'sailor';
  npcs.forEach((n, i) =>
    list.push({
      sp: town === 'coralhaven' ? FOLK_SP[spOf(n)] : { id: 'npc:' + n.spr },
      npc: n,
      static: town !== 'coralhaven' && !n.wander,
      talk: () => n.talk(),
    })
  );
  for (const [k, lines] of ST_AMBIENT[sc] || []) list.push({ sp: FOLK_SP[k] || { id: k }, talk: () => lines });
  list.forEach((f, i) => {
    const s = spots[(i * 3) % spots.length];
    if (f.static) {
      const rc = ST_SCENES[sc].rect;
      f.x = rc ? 16 + ((f.npc.x + 0.5 - rc[0]) / (rc[2] - rc[0])) * 224 : s.x;
      f.y = ST_FLOOR + 10 + ((f.npc.x * 7 + f.npc.y * 3) % 20);
      for (const d of ST_SCENES[sc].doors) if (Math.abs(d.x - f.x) < 10) f.x += 18;
      f.state = 'do';
      f.target = 0;
      f.t = 1e9;
      f.face = 1;
      f.walkT = 0;
      return;
    }
    f.x = s.x + (R() - 0.5) * 30;
    f.y = Math.max(ST_FLOOR + 6, Math.min(ST_BOT - 2, s.y + (R() - 0.5) * 10));
    f.state = 'go';
    f.target = (i * 3 + 1) % spots.length;
    f.t = R() * 3;
    f.face = 1;
    f.walkT = R() * 3;
  });
  /* keep people who stand still from piling up on one spot */ for (const f of list) {
    if (!f.static) continue;
    let k = 0;
    while (
      k++ < 12 &&
      list.some(o => o !== f && o.static && o._placed && Math.abs(o.x - f.x) < 15 && Math.abs(o.y - f.y) < 10)
    ) {
      f.x += 17;
      if (f.x > 242) f.x -= 220;
    }
    f._placed = 1;
  }
  return (ST.folk[sc] = list);
}
let stFolkTick = function (dt) {
  if (!stActive() || S.flags.solo) return;
  const L = stFolk(),
    spots = ST_SPOTS[ST.scene];
  for (const f of L) {
    if (f.static) {
      f.walkT += dt;
      continue;
    }
    if (f.hold > 0) {
      f.hold -= dt;
      continue;
    }
    const s = spots[f.target];
    if (f.state === 'go') {
      const dx = s.x - f.x,
        dy = s.y - f.y,
        d = Math.hypot(dx, dy);
      if (d < 1.2) {
        f.state = 'do';
        f.t = 4 + Math.random() * 7;
        f.face = s.face || f.face;
        /* one spot, one person */
      } else {
        const sp = 13 * dt;
        f.x += (dx / d) * Math.min(sp, d);
        f.y += (dy / d) * Math.min(sp * 0.7, d);
        if (Math.abs(dx) > 0.5) f.face = dx > 0 ? 1 : -1;
        f.walkT += dt;
      }
    } else {
      f.t -= dt;
      f.walkT += dt;
      if (f.t <= 0) {
        const busy = new Set(L.map(o => o.target));
        let n = Math.floor(Math.random() * spots.length),
          k = 0;
        while (busy.has(n) && k++ < 10) n = (n + 1) % spots.length;
        f.target = n;
        f.state = 'go';
      }
    }
  }
};
function stFolkPose(f) {
  if (f.static) return ['front', 0];
  const s = ST_SPOTS[ST.scene][f.target];
  if (f.state === 'go' || (f.hold > 0 && f.state === 'go')) return ['walk', Math.floor(f.walkT * 7) % 4];
  const act = s.act;
  return [
    act === 'kneel' ? 'kneel' : act,
    Math.floor(f.walkT * (act === 'sweep' ? 3 : act === 'chat' ? 1.6 : 1.2)) % 2,
  ];
}
// #endregion
// #region draw and bump the folk instead of the old pixel sprites
/* draw and bump the folk instead of the old pixel sprites */
hook(
  'stNPCs',
  'v3.219: draw and bump the folk instead of the old pixel…',
  sn =>
    function () {
      return [];
    }
);
hook(
  'castleUpdate',
  'v3.219: draw and bump the folk instead of the old pixel…',
  cu =>
    function (dt) {
      const r = cu.apply(this, arguments);
      if (!stActive() || S.flags.solo || S.dlg || S.paused) return r;
      stFolkTick(dt);
      for (const f of stFolk()) {
        if (Math.hypot(f.x - ST.x, (f.y - ST.y) * 1.6) < 9) {
          const a = Math.atan2(ST.y - f.y, ST.x - f.x);
          ST.x = f.x + Math.cos(a) * 9;
          ST.y = f.y + (Math.sin(a) * 9) / 1.6;
          if (INT.on && S.world.moving) {
            const key = 'folk' + f.sp.id + f.target;
            bumpT += dt;
            if (key !== bumpKey || bumpT > 1.4) {
              bumpKey = key;
              bumpT = 0;
              S.world.moving = false;
              f.hold = 5;
              f.face = ST.x > f.x ? 1 : -1;
              const lines = f.talk();
              if (lines) showDialog(lines);
            }
          }
        }
      }
      return r;
    }
);
let stDrawFolk = function (c, f) {
  const [pose, fr] = stFolkPose(f),
    s = stScale(f.y) * 0.74,
    cv = hrEnsure(folkCanvas(f.sp, pose === 'front' ? 'front' : pose, fr)),
    w = 18 * s,
    h = 30 * s,
    flip = f.face < 0 && pose !== 'front' && pose !== 'chat' ? true : pose === 'chat' ? f.face < 0 : false;
  c.fillStyle = 'rgba(16,8,8,.3)';
  c.beginPath();
  c.ellipse(f.x, f.y, 4.4 * s, 1.5 * s, 0, 0, 7);
  c.fill();
  const bob = pose === 'walk' ? (fr % 2) * 0.4 * s : 0;
  c.save();
  c.translate(f.x, f.y);
  if (flip) c.scale(-1, 1);
  c.imageSmoothingEnabled = false;
  c.drawImage(cv, -9 * s, -29 * s - bob + (pose === 'sit' ? 1.5 * s : 0), w, h);
  c.restore();
  if (pose === 'fish') {
    const tx = f.x + (f.face > 0 ? 1 : -1) * 13 * s,
      ty = f.y - 29 * s + (5.4 + 4.4 - 8) * s;
    c.strokeStyle = 'rgba(230,230,230,.7)';
    c.lineWidth = 0.3;
    c.beginPath();
    c.moveTo(tx, ty);
    c.quadraticCurveTo(tx + 8 * f.face, ty + 2, tx + 12 * f.face, ST_FLOOR - 6 + Math.sin(S.t * 2));
    c.stroke();
    c.fillStyle = '#e84a4a';
    c.fillRect(tx + 12 * f.face - 0.6, ST_FLOOR - 6.6 + Math.sin(S.t * 2), 1.2, 1.2);
  }
};
// #endregion
// #region richer street scenery and the two statues
/* ---- richer street scenery and the two statues ---- */
function stJoseph(g, x, yb) {
  const P = (pts, c) => {
      g.fillStyle = c;
      g.beginPath();
      pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      g.closePath();
      g.fill();
    },
    E = (a, b, rx, ry, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(a, b, rx, ry, 0, 0, 7);
      g.fill();
    },
    L = (pts, w, c) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      g.stroke();
    };
  /* pedestal */ P(
    [
      [x - 7, yb],
      [x + 7, yb],
      [x + 6, yb - 3],
      [x - 6, yb - 3],
    ],
    '#b8b0a0'
  );
  P(
    [
      [x - 5.4, yb - 3],
      [x + 5.4, yb - 3],
      [x + 5.4, yb - 8],
      [x - 5.4, yb - 8],
    ],
    '#d8d0c0'
  );
  P(
    [
      [x - 6, yb - 8],
      [x + 6, yb - 8],
      [x + 5.4, yb - 9.4],
      [x - 5.4, yb - 9.4],
    ],
    '#c8c0b0'
  );
  L(
    [
      [x - 4, yb - 5.4],
      [x + 4, yb - 5.4],
    ],
    0.4,
    '#a8a090'
  );
  const y0 = yb - 9.4,
    st = '#f0ead8',
    sh2 = '#c8c0ac',
    dk = '#a89c88',
    man = '#d8c8a0';
  /* staff with lilies in his right hand */ L(
    [
      [x + 4.6, y0],
      [x + 4.6, y0 - 27],
    ],
    0.7,
    '#b89870'
  );
  for (const [dx, dy] of [
    [0, -28.6],
    [-1.4, -27.4],
    [1.4, -27.6],
    [0.4, -26],
  ]) {
    P(
      [
        [x + 4.6 + dx, y0 + dy],
        [x + 3.8 + dx, y0 + dy - 1.6],
        [x + 4.6 + dx, y0 + dy - 0.8],
        [x + 5.4 + dx, y0 + dy - 1.6],
      ],
      '#ffffff'
    );
  }
  E(x + 3.8, y0 - 25, 0.9, 0.5, '#8ab86a');
  /* robe and mantle with folds */ P(
    [
      [x - 4.4, y0],
      [x + 4.6, y0],
      [x + 3.6, y0 - 15],
      [x - 3.4, y0 - 15],
    ],
    st
  );
  for (const dx of [-2.4, -0.6, 1.4, 3])
    L(
      [
        [x + dx, y0 - 0.4],
        [x + dx * 0.8, y0 - 12],
      ],
      0.35,
      sh2
    );
  P(
    [
      [x - 4.8, y0 - 1],
      [x - 3.6, y0 - 16],
      [x - 1, y0 - 20],
      [x + 1.6, y0 - 19],
      [x - 0.4, y0 - 8],
      [x - 2, y0 - 1],
    ],
    man
  );
  for (const dx of [-3.6, -2.6, -1.6])
    L(
      [
        [x + dx, y0 - 2],
        [x + dx + 0.8, y0 - 14],
      ],
      0.35,
      dk
    );
  /* right arm to the staff */ L(
    [
      [x + 2.4, y0 - 17],
      [x + 4.4, y0 - 14],
      [x + 4.6, y0 - 12.5],
    ],
    1.4,
    st
  );
  E(x + 4.6, y0 - 12.6, 0.8, 0.8, st);
  /* the Child Jesus in his left arm: a little white robe, arms open, a small halo */
  E(x - 2.6, y0 - 15.6, 2.6, 1.7, st);
  E(x - 2.4, y0 - 16, 2.2, 1.2, '#fbf8f0');
  P(
    [
      [x - 5, y0 - 15.4],
      [x - 0.6, y0 - 16.6],
      [x - 0.2, y0 - 14.6],
      [x - 4.6, y0 - 13.8],
    ],
    '#fbf8f0'
  );
  E(x - 4.4, y0 - 19, 1.9, 1.9, '#e8c8a0');
  E(x - 4.4, y0 - 20.2, 1.8, 1.1, '#c8a060');
  E(x - 4.4, y0 - 19, 2.9, 2.9, 'rgba(255,215,110,.0)');
  g.strokeStyle = 'rgba(232,184,64,.9)';
  g.lineWidth = 0.5;
  g.beginPath();
  g.arc(x - 4.4, y0 - 19.6, 2.8, 0, 7);
  g.stroke();
  L(
    [
      [x - 5.6, y0 - 17],
      [x - 7.2, y0 - 18.8],
    ],
    0.8,
    '#e8c8a0'
  );
  L(
    [
      [x - 3.2, y0 - 17],
      [x - 1.8, y0 - 18.6],
    ],
    0.8,
    '#e8c8a0'
  );
  E(x - 4.9, y0 - 19, 0.25, 0.25, '#3a2a1a');
  E(x - 3.9, y0 - 19, 0.25, 0.25, '#3a2a1a');
  /* Joseph's left arm cradling */ L(
    [
      [x - 1, y0 - 17.6],
      [x - 3, y0 - 14.6],
      [x - 5.4, y0 - 14.4],
    ],
    1.6,
    man
  );
  /* head: hair, beard, gentle face, halo */ E(x + 0.6, y0 - 21.4, 2.6, 2.8, '#e8c8a0');
  P(
    [
      [x - 1.8, y0 - 22],
      [x - 1.6, y0 - 24.4],
      [x + 0.6, y0 - 25],
      [x + 2.8, y0 - 24.2],
      [x + 3, y0 - 21.6],
      [x + 1.6, y0 - 23],
      [x - 0.6, y0 - 22.8],
    ],
    '#8a6a48'
  );
  P(
    [
      [x - 1.6, y0 - 20.8],
      [x + 2.8, y0 - 20.8],
      [x + 2.2, y0 - 18],
      [x + 0.6, y0 - 17.2],
      [x - 1, y0 - 18],
    ],
    '#9a7a58'
  );
  E(x - 0.3, y0 - 21.6, 0.3, 0.3, '#3a2a1a');
  E(x + 1.5, y0 - 21.6, 0.3, 0.3, '#3a2a1a');
  g.strokeStyle = 'rgba(232,184,64,.95)';
  g.lineWidth = 0.6;
  g.beginPath();
  g.ellipse(x + 0.6, y0 - 23.4, 3.6, 1.2, 0, 0, 7);
  g.stroke();
  /* a soft shine on the white stone */ g.fillStyle = 'rgba(255,255,255,.25)';
  g.fillRect(x - 3.6, y0 - 14, 1, 12);
}
let stMary = function (g, x, yb) {
  const P = (pts, c) => {
      g.fillStyle = c;
      g.beginPath();
      pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      g.closePath();
      g.fill();
    },
    E = (a, b, rx, ry, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(a, b, rx, ry, 0, 0, 7);
      g.fill();
    },
    L = (pts, w, c) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      g.stroke();
    };
  P(
    [
      [x - 7, yb],
      [x + 7, yb],
      [x + 6, yb - 3],
      [x - 6, yb - 3],
    ],
    '#b8b0a0'
  );
  P(
    [
      [x - 5.4, yb - 3],
      [x + 5.4, yb - 3],
      [x + 5.4, yb - 8],
      [x - 5.4, yb - 8],
    ],
    '#d8d0c0'
  );
  P(
    [
      [x - 6, yb - 8],
      [x + 6, yb - 8],
      [x + 5.4, yb - 9.4],
      [x - 5.4, yb - 9.4],
    ],
    '#c8c0b0'
  );
  /* the crescent moon and a serpent beneath her feet, carved in the pedestal top */ g.strokeStyle = '#a89c88';
  g.lineWidth = 0.6;
  g.beginPath();
  g.arc(x, yb - 9.6, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  g.stroke();
  const y0 = yb - 9.4,
    robe = '#fbf8f0',
    fold = '#d8d4c8',
    blue = '#4a86c8',
    blue2 = '#2e5e9a',
    gold = '#e8c048';
  /* white gown */ P(
    [
      [x - 3.8, y0],
      [x + 3.8, y0],
      [x + 2.6, y0 - 17],
      [x - 2.6, y0 - 17],
    ],
    robe
  );
  for (const dx of [-2, -0.4, 1.2, 2.6])
    L(
      [
        [x + dx, y0 - 0.4],
        [x + dx * 0.7, y0 - 14],
      ],
      0.35,
      fold
    );
  E(x - 0.6, y0 + 0.2, 1.2, 0.6, '#f0e0d0');
  /* the sea-blue mantle from head to hem, gold-edged and starred */ P(
    [
      [x - 5, y0 - 0.6],
      [x - 3.4, y0 - 14],
      [x - 2.6, y0 - 22],
      [x, y0 - 26],
      [x + 2.6, y0 - 22],
      [x + 3.4, y0 - 14],
      [x + 5, y0 - 0.6],
      [x + 3.2, y0 - 2],
      [x + 2.2, y0 - 13],
      [x - 2.2, y0 - 13],
      [x - 3.2, y0 - 2],
    ],
    blue
  );
  L(
    [
      [x - 5, y0 - 0.6],
      [x - 3.4, y0 - 14],
      [x - 2.6, y0 - 22],
      [x, y0 - 26],
      [x + 2.6, y0 - 22],
      [x + 3.4, y0 - 14],
      [x + 5, y0 - 0.6],
    ],
    0.5,
    gold
  );
  for (const dx of [-4, -3.4, 3.4, 4])
    L(
      [
        [x + dx, y0 - 2],
        [x + dx * 0.8, y0 - 12],
      ],
      0.4,
      blue2
    );
  for (const [dx, dy] of [
    [-3.6, -6],
    [3.8, -8],
    [-3, -12],
    [3.2, -15],
    [-2.4, -19],
  ]) {
    g.fillStyle = gold;
    g.fillRect(x + dx - 0.3, y0 + dy - 0.3, 0.6, 0.6);
  }
  /* hands folded in prayer */ P(
    [
      [x - 1, y0 - 12.6],
      [x + 1, y0 - 12.6],
      [x + 0.4, y0 - 15.8],
      [x - 0.4, y0 - 15.8],
    ],
    '#f0dcc4'
  );
  L(
    [
      [x - 2.2, y0 - 13],
      [x - 0.8, y0 - 13.6],
    ],
    1.2,
    robe
  );
  L(
    [
      [x + 2.2, y0 - 13],
      [x + 0.8, y0 - 13.6],
    ],
    1.2,
    robe
  );
  /* face under the veil */ E(x, y0 - 20.6, 2, 2.4, '#f4dcc4');
  P(
    [
      [x - 2, y0 - 22.4],
      [x, y0 - 23.6],
      [x + 2, y0 - 22.4],
      [x + 1.2, y0 - 22.8],
      [x - 1.2, y0 - 22.8],
    ],
    '#fbf8f0'
  );
  E(x - 0.8, y0 - 20.6, 0.26, 0.2, '#3a2a2a');
  E(x + 0.8, y0 - 20.6, 0.26, 0.2, '#3a2a2a');
  L(
    [
      [x - 0.5, y0 - 19.2],
      [x + 0.5, y0 - 19.2],
    ],
    0.25,
    '#c87a7a'
  );
  /* a crown of twelve stars */ for (let i = 0; i < 12; i++) {
    const a = Math.PI * (1.05 + (i * 0.9) / 11);
    const sx = x + Math.cos(a) * 4.4,
      sy = y0 - 23 + Math.sin(a) * 3;
    g.fillStyle = gold;
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 0.35 : 0.8,
        aa = (k * Math.PI) / 5 - Math.PI / 2;
      g.lineTo(sx + Math.cos(aa) * r, sy + Math.sin(aa) * r);
    }
    g.fill();
  }
  /* a red rose left at her feet */ E(x + 3.4, yb - 9.6, 0.9, 0.8, '#d8283a');
  L(
    [
      [x + 3.4, yb - 9.2],
      [x + 5.4, yb - 8.6],
    ],
    0.3,
    '#3a8a3a'
  );
  g.fillStyle = 'rgba(255,255,255,.22)';
  g.fillRect(x + 1.6, y0 - 13, 0.8, 11);
};
hook(
  'stPaint',
  'v3.219: richer street scenery and the two statues',
  sp =>
    function (id) {
      const o = sp.apply(this, arguments),
        g = o.cv.getContext('2d');
      g.setTransform(3, 0, 0, 3, 0, 0);
      const sh = pShade,
        R = dbgRng('stx' + id),
        r = (a, b) => a + R() * (b - a);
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
        line = (p, w, c) => {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.lineCap = 'round';
          g.beginPath();
          p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
        },
        poly = (p, c) => {
          g.fillStyle = c;
          g.beginPath();
          p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.closePath();
          g.fill();
        };
      const bench = (x, y) => {
        rect(x - 8, y - 6, 16, 2, '#8a5a30');
        rect(x - 8, y - 6, 16, 0.6, '#a8703a');
        rect(x - 8, y - 10, 16, 1.6, '#8a5a30');
        for (const dx of [-7, 6]) rect(x + dx, y - 10, 1.4, 10, '#3a3a40');
        rect(x - 8, y - 4.4, 16, 0.6, '#5a3a1a');
      };
      const crate = (x, y, s = 1) => {
        rect(x, y - 7 * s, 8 * s, 7 * s, '#a8804a');
        rect(x, y - 7 * s, 8 * s, 1, '#c8a060');
        line(
          [
            [x, y - 7 * s],
            [x + 8 * s, y],
          ],
          0.5,
          '#7a5a30'
        );
        line(
          [
            [x + 8 * s, y - 7 * s],
            [x, y],
          ],
          0.5,
          '#7a5a30'
        );
        g.strokeStyle = '#6a4a28';
        g.lineWidth = 0.5;
        g.strokeRect(x, y - 7 * s, 8 * s, 7 * s);
      };
      const pot = (x, y, c) => {
        poly(
          [
            [x - 3, y - 5],
            [x + 3, y - 5],
            [x + 2.2, y],
            [x - 2.2, y],
          ],
          '#c86a3a'
        );
        rect(x - 3.4, y - 5.6, 6.8, 1.2, '#a8502a');
        for (let k = 0; k < 6; k++) ell(x + r(-3, 3), y - 7 - r(0, 3), 1.2, 1.2, k % 2 ? c : '#3a8a3a');
      };
      const cat = (x, y, c) => {
        ell(x, y - 2, 3, 1.8, c);
        ell(x + 3, y - 3.6, 1.6, 1.4, c);
        poly(
          [
            [x + 2.2, y - 4.8],
            [x + 2.6, y - 6],
            [x + 3, y - 4.8],
          ],
          c
        );
        poly(
          [
            [x + 3.4, y - 4.8],
            [x + 3.8, y - 6],
            [x + 4.2, y - 4.8],
          ],
          c
        );
        line(
          [
            [x - 3, y - 2],
            [x - 5, y - 4],
            [x - 4.4, y - 6],
          ],
          0.8,
          c
        );
        ell(x + 3.6, y - 3.8, 0.25, 0.25, '#2a6a2a');
      };
      /* cobble wear: highlights, a gutter, sand drifts at the walls */
      for (let i = 0; i < 90; i++) {
        const y = r(ST_FLOOR + 4, H),
          x = r(0, W);
        ell(x, y, r(1, 2.4), r(0.3, 0.7), 'rgba(255,240,210,.18)');
      }
      rect(0, ST_FLOOR + 1, W, 1.4, 'rgba(60,40,20,.25)');
      for (let i = 0; i < 20; i++) ell(r(0, W), ST_FLOOR + 2, r(4, 10), r(0.8, 1.6), 'rgba(232,212,160,.6)');
      if (id === 'quay') {
        bench(118, 108);
        crate(140, ST_FLOOR + 6);
        crate(148, ST_FLOOR + 5, 0.8);
        crate(143, ST_FLOOR - 1, 0.7);
        for (let k = 0; k < 4; k++)
          line(
            [
              [160, ST_FLOOR - 8 + k * 1.6],
              [176, ST_FLOOR - 8 + k * 1.6],
            ],
            0.35,
            '#6a5a3a'
          );
        rect(160, ST_FLOOR - 10, 1, 12, '#5a4428');
        rect(176, ST_FLOOR - 10, 1, 12, '#5a4428');
        for (const [x, y] of [
          [8, ST_FLOOR + 4],
          [110, ST_FLOOR + 3],
        ])
          pot(x, y, '#e84a6a');
        /* coiled rope and an anchor */ g.strokeStyle = '#c8a860';
        g.lineWidth = 0.8;
        for (let k = 0; k < 3; k++) {
          g.beginPath();
          g.ellipse(232, ST_FLOOR + 6, 4 - k, 1.6 - k * 0.4, 0, 0, 7);
          g.stroke();
        }
        line(
          [
            [246, ST_FLOOR - 8],
            [246, ST_FLOOR + 2],
          ],
          1.2,
          '#4a4a56'
        );
        line(
          [
            [241, ST_FLOOR],
            [246, ST_FLOOR + 3],
            [251, ST_FLOOR],
          ],
          1.2,
          '#4a4a56'
        );
        line(
          [
            [243, ST_FLOOR - 6],
            [249, ST_FLOOR - 6],
          ],
          1,
          '#4a4a56'
        );
        cat(30, ST_FLOOR + 40, '#e8904a');
      } else if (id === 'chapel') {
        bench(92, 116);
        rect(126, ST_FLOOR - 12, 12, 12, 'rgba(0,0,0,0)');
        for (const nx of [120, 232]) {
          /* a whitewashed coral niche behind each statue */ const top = ST_FLOOR - 52;
          g.fillStyle = '#e8e0d0';
          g.beginPath();
          g.moveTo(nx - 13, ST_FLOOR - 4);
          g.lineTo(nx - 13, top + 12);
          g.quadraticCurveTo(nx - 13, top, nx, top - 2);
          g.quadraticCurveTo(nx + 13, top, nx + 13, top + 12);
          g.lineTo(nx + 13, ST_FLOOR - 4);
          g.fill();
          g.fillStyle = nx === 232 ? '#2a4a6a' : '#4a3a2a';
          g.beginPath();
          g.moveTo(nx - 10, ST_FLOOR - 6);
          g.lineTo(nx - 10, top + 12);
          g.quadraticCurveTo(nx - 10, top + 3, nx, top + 1);
          g.quadraticCurveTo(nx + 10, top + 3, nx + 10, top + 12);
          g.lineTo(nx + 10, ST_FLOOR - 6);
          g.fill();
          const sg = g.createRadialGradient(nx, top + 14, 1, nx, top + 20, 18);
          sg.addColorStop(0, nx === 232 ? 'rgba(170,210,255,.55)' : 'rgba(255,220,150,.45)');
          sg.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = sg;
          g.fillRect(nx - 10, top, 20, 48);
          g.strokeStyle = '#c8a040';
          g.lineWidth = 0.6;
          g.beginPath();
          g.moveTo(nx - 10, ST_FLOOR - 6);
          g.lineTo(nx - 10, top + 12);
          g.quadraticCurveTo(nx - 10, top + 3, nx, top + 1);
          g.quadraticCurveTo(nx + 10, top + 3, nx + 10, top + 12);
          g.lineTo(nx + 10, ST_FLOOR - 6);
          g.stroke();
        }
        g.save();
        g.translate(120, ST_FLOOR);
        g.scale(1.3, 1.3);
        stJoseph(g, 0, 0);
        g.restore();
        g.save();
        g.translate(232, ST_FLOOR);
        g.scale(1.3, 1.3);
        stMary(g, 0, 0);
        g.restore();
        for (const x of [158, 194]) pot(x, ST_FLOOR + 3, '#ffffff');
        /* candles and flowers left at the statues */ for (const x of [115, 125, 227, 237]) {
          rect(x - 0.5, ST_FLOOR - 2.6, 1, 2.6, '#f4f0e0');
          ell(x, ST_FLOOR - 3.2, 0.5, 0.8, '#ffb03a');
        }
      } else if (id === 'north') {
        bench(68, 110);
        /* a well */ ell(20, ST_FLOOR + 8, 7, 2.4, '#7a7a6a');
        rect(13, ST_FLOOR + 2, 14, 6, '#9a9a88');
        for (let x = 13; x < 27; x += 3.5)
          line(
            [
              [x, ST_FLOOR + 2],
              [x, ST_FLOOR + 8],
            ],
            0.3,
            '#6a6a5a'
          );
        ell(20, ST_FLOOR + 2, 7, 2.2, '#b8b8a8');
        ell(20, ST_FLOOR + 2, 5.6, 1.6, '#2a4a6a');
        for (const dx of [-6, 6]) rect(20 + dx - 0.6, ST_FLOOR - 10, 1.2, 12, '#6a4a2a');
        rect(13, ST_FLOOR - 11, 14, 1.4, '#6a4a2a');
        poly(
          [
            [11, ST_FLOOR - 11],
            [29, ST_FLOOR - 11],
            [24, ST_FLOOR - 16],
            [16, ST_FLOOR - 16],
          ],
          '#a84a3a'
        );
        line(
          [
            [20, ST_FLOOR - 10],
            [20, ST_FLOOR - 3],
          ],
          0.3,
          '#c8a860'
        );
        rect(18.6, ST_FLOOR - 4, 2.8, 2.4, '#8a5a30');
        crate(176, ST_FLOOR + 4);
        pot(246, ST_FLOOR + 3, '#ffd34a');
        cat(240, ST_FLOOR + 30, '#3a3a3a');
      } else {
        bench(112, 110);
        /* laundry strung between houses */ line(
          [
            [66, 40],
            [94, 44],
            [122, 40],
          ],
          0.4,
          '#e8e0d0'
        );
        const cl = ['#e84a4a', '#f4f0e6', '#4a8ae8', '#ffd34a', '#5ab88a'];
        for (let i = 0; i < 6; i++) {
          const x = 72 + i * 8,
            y = 42 + Math.sin(i) * 0.8;
          rect(x, y, 5, 6 + (i % 2) * 2, cl[i % 5]);
        }
        line(
          [
            [192, 40],
            [214, 43],
            [236, 40],
          ],
          0.4,
          '#e8e0d0'
        );
        for (let i = 0; i < 4; i++) rect(198 + i * 8, 42, 5, 7, cl[(i + 2) % 5]);
        pot(8, ST_FLOOR + 4, '#e84a6a');
        pot(144, ST_FLOOR + 3, '#e8a0f0');
        crate(246, ST_FLOOR + 4, 0.8);
        cat(130, ST_FLOOR + 28, '#e8904a');
      }
      return o;
    }
);
// #endregion
// #region gulls wheeling over the rooftops and smoke curling from chimneys
/* gulls wheeling over the rooftops and smoke curling from chimneys */
{
  layer('castleRender', 'coralhaven@14653', function (cr) {
    const __A = Array.prototype.slice.call(arguments, 1);
    const r = cr.apply(this, __A);
    if (!stActive() || IM.id !== 'coralhaven') return r;
    const c = ctx,
      t = S.t,
      n = nightAmt();
    if (n > 0.7) return r;
    c.save();
    c.globalAlpha = 1 - n;
    for (let i = 0; i < 3; i++) {
      const x = ((t * (10 + i * 4) + i * 90) % (W + 40)) - 20,
        y = 14 + i * 9 + Math.sin(t * 1.3 + i) * 4,
        f = Math.sin(t * 8 + i * 2) * 2;
      c.strokeStyle = '#ffffff';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(x - 3, y - f * 0.5);
      c.quadraticCurveTo(x - 1.4, y - 1.6, x, y);
      c.quadraticCurveTo(x + 1.4, y - 1.6, x + 3, y - f * 0.5);
      c.stroke();
    }
    c.fillStyle = 'rgba(235,235,240,.35)';
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.25 + i / 5) % 1,
        x =
          (ST.scene === 'quay' ? 94 : ST.scene === 'chapel' ? 88 : 62 + (i % 2) * 130) +
          Math.sin(u * 6 + i) * 2 +
          u * 6,
        y = 10 - u * 16 + (ST.scene === 'quay' ? 4 : 20);
      c.beginPath();
      c.ellipse(x, y, 1.6 + u * 3, 1.2 + u * 2, 0, 0, 7);
      c.fill();
    }
    c.restore();
    return r;
  });
}

// #endregion
// #region v3.219.1: Our Lady of Grace — painted, arms open, on the globe with the…
/* v3.219.1: Our Lady of Grace — painted, arms open, on the globe with the serpent beneath her feet */
stMary = function (g, x, yb) {
  const P = (pts, c) => {
      g.fillStyle = c;
      g.beginPath();
      pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      g.closePath();
      g.fill();
    },
    E = (a, b, rx, ry, c, rot) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(a, b, rx, ry, rot || 0, 0, 7);
      g.fill();
    },
    L = (pts, w, c) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      g.stroke();
    },
    Q = (pts, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i += 2)
        g.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
      g.closePath();
      g.fill();
    };
  const teal = '#3a8aa0',
    tealD = '#25607a',
    tealL = '#5aa8b8',
    gold = '#c8962a',
    goldL = '#e8c060',
    goldD = '#8a6018',
    cream = '#f2e8d0',
    creamS = '#d8c8a4',
    skin = '#f0d4bc',
    veil = '#eef0f0';
  /* the base: a dark wooden plinth, a band of sea waves, and the globe of the world */
  P(
    [
      [x - 8, yb],
      [x + 8, yb],
      [x + 8, yb - 2.4],
      [x - 8, yb - 2.4],
    ],
    '#3a2618'
  );
  P(
    [
      [x - 8, yb - 2.4],
      [x + 8, yb - 2.4],
      [x + 7, yb - 3.2],
      [x - 7, yb - 3.2],
    ],
    '#5a3a24'
  );
  P(
    [
      [x - 7, yb - 3.2],
      [x + 7, yb - 3.2],
      [x + 6.6, yb - 5.4],
      [x - 6.6, yb - 5.4],
    ],
    '#4a8a8a'
  );
  g.strokeStyle = '#bfe8e0';
  g.lineWidth = 0.35;
  g.beginPath();
  for (let k = 0; k < 6; k++) {
    const wx = x - 6 + k * 2.4;
    g.moveTo(wx, yb - 4);
    g.quadraticCurveTo(wx + 0.6, yb - 5.2, wx + 1.2, yb - 4);
  }
  g.stroke();
  const gl = g.createRadialGradient(x - 2, yb - 9, 1, x, yb - 6, 7);
  gl.addColorStop(0, '#a8804a');
  gl.addColorStop(1, '#5a3a20');
  g.fillStyle = gl;
  g.beginPath();
  g.ellipse(x, yb - 5.4, 6.4, 3.6, 0, Math.PI, 0);
  g.fill();
  /* the serpent coiled about the globe, an apple in its jaws */ L(
    [
      [x - 6, yb - 5.6],
      [x - 3, yb - 7.4],
      [x, yb - 6.6],
      [x + 3, yb - 7.6],
      [x + 5.6, yb - 6],
    ],
    0.7,
    '#4a7a4a'
  );
  E(x + 1.4, yb - 7.6, 0.9, 0.8, '#b83a2a');
  E(x + 1.2, yb - 8, 0.25, 0.25, '#e86a4a');
  const y0 = yb - 8.4;
  /* the mantle behind: falls from her shoulders down both sides to her ankles, gold lining showing at the edges */
  Q(
    [
      [x - 3.4, y0 - 24],
      [x - 8, y0 - 20],
      [x - 9.4, y0 - 12],
      [x - 9.6, y0 - 4],
      [x - 6, y0 - 1],
      [x - 4.6, y0 - 8],
      [x - 3.6, y0 - 18],
    ],
    teal
  );
  Q(
    [
      [x + 3.4, y0 - 24],
      [x + 8, y0 - 20],
      [x + 9.4, y0 - 12],
      [x + 9.6, y0 - 4],
      [x + 6, y0 - 1],
      [x + 4.6, y0 - 8],
      [x + 3.6, y0 - 18],
    ],
    teal
  );
  Q(
    [
      [x - 6, y0 - 1],
      [x - 8.6, y0 - 8],
      [x - 8.4, y0 - 16],
      [x - 6.4, y0 - 12],
      [x - 5, y0 - 3],
    ],
    gold
  );
  Q(
    [
      [x + 6, y0 - 1],
      [x + 8.6, y0 - 8],
      [x + 8.4, y0 - 16],
      [x + 6.4, y0 - 12],
      [x + 5, y0 - 3],
    ],
    gold
  );
  for (const s of [-1, 1]) {
    L(
      [
        [x + s * 7.4, y0 - 14],
        [x + s * 7.8, y0 - 6],
      ],
      0.4,
      goldL
    );
    L(
      [
        [x + s * 8.8, y0 - 12],
        [x + s * 9.2, y0 - 4],
      ],
      0.35,
      tealD
    );
    L(
      [
        [x + s * 8, y0 - 19],
        [x + s * 9, y0 - 13],
      ],
      0.4,
      tealL
    );
  }
  /* the cream gown, gathered at the waist with a gold sash, folds falling to her bare feet */
  Q(
    [
      [x - 3, y0 - 19],
      [x - 3.6, y0 - 10],
      [x - 3.8, y0],
      [x, y0 + 0.4],
      [x + 3.8, y0],
      [x + 3.6, y0 - 10],
      [x + 3, y0 - 19],
    ],
    cream
  );
  for (const dx of [-2.4, -1, 0.6, 2.2])
    L(
      [
        [x + dx * 0.7, y0 - 15],
        [x + dx, y0 - 0.4],
      ],
      0.35,
      creamS
    );
  P(
    [
      [x - 3, y0 - 15],
      [x + 3, y0 - 15],
      [x + 3.1, y0 - 14],
      [x - 3.1, y0 - 14],
    ],
    gold
  );
  L(
    [
      [x - 3, y0 - 15.1],
      [x + 3, y0 - 15.1],
    ],
    0.25,
    goldL
  );
  E(x - 1.4, y0 + 0.4, 1.1, 0.6, skin);
  E(x + 1.6, y0 + 0.4, 1.1, 0.6, skin);
  /* the inner mantle edges down the front, gold-faced */ L(
    [
      [x - 3, y0 - 19],
      [x - 3.8, y0 - 12],
      [x - 4.6, y0 - 6],
    ],
    1,
    gold
  );
  L(
    [
      [x + 3, y0 - 19],
      [x + 3.8, y0 - 12],
      [x + 4.6, y0 - 6],
    ],
    1,
    gold
  );
  /* arms open and lowered, palms forward, the mantle sleeves draping from them */
  for (const s of [-1, 1]) {
    Q(
      [
        [x + s * 2.6, y0 - 20],
        [x + s * 6, y0 - 18],
        [x + s * 8.4, y0 - 14.6],
        [x + s * 7.6, y0 - 13],
        [x + s * 5, y0 - 15.6],
        [x + s * 3, y0 - 17],
      ],
      teal
    );
    L(
      [
        [x + s * 3.4, y0 - 17],
        [x + s * 6.4, y0 - 15],
        [x + s * 8, y0 - 14],
      ],
      0.5,
      goldL
    );
    E(x + s * 9, y0 - 13.8, 1.3, 0.9, skin, s * 0.4);
    for (let k = 0; k < 4; k++)
      L(
        [
          [x + s * (9.6 + k * 0.1), y0 - 14.4 + k * 0.3],
          [x + s * (10.6 + k * 0.05), y0 - 14.6 + k * 0.45],
        ],
        0.3,
        skin
      );
    L(
      [
        [x + s * 9.2, y0 - 12.9],
        [x + s * 8.4, y0 - 12.6],
      ],
      0.35,
      skin
    );
  }
  /* the head: a white veil under the blue, a gentle face, hair parted */
  Q(
    [
      [x - 3, y0 - 19.6],
      [x - 3.4, y0 - 24],
      [x, y0 - 27.4],
      [x + 3.4, y0 - 24],
      [x + 3, y0 - 19.6],
    ],
    teal
  );
  Q(
    [
      [x - 2.4, y0 - 20],
      [x - 2.8, y0 - 24],
      [x, y0 - 26.6],
      [x + 2.8, y0 - 24],
      [x + 2.4, y0 - 20],
    ],
    veil
  );
  E(x, y0 - 23, 1.9, 2.4, skin);
  P(
    [
      [x - 1.9, y0 - 23.6],
      [x, y0 - 25.2],
      [x + 1.9, y0 - 23.6],
      [x + 1.2, y0 - 24.4],
      [x, y0 - 24.4],
      [x - 1.2, y0 - 24.4],
    ],
    '#5a3a24'
  );
  E(x - 0.75, y0 - 23, 0.28, 0.2, '#4a2e1e');
  E(x + 0.75, y0 - 23, 0.28, 0.2, '#4a2e1e');
  L(
    [
      [x - 0.3, y0 - 21.7],
      [x + 0.3, y0 - 21.7],
    ],
    0.22,
    '#c87a72'
  );
  L(
    [
      [x, y0 - 22.8],
      [x + 0.15, y0 - 22.1],
    ],
    0.18,
    '#d8b098'
  );
  P(
    [
      [x - 1.4, y0 - 20.4],
      [x + 1.4, y0 - 20.4],
      [x + 1, y0 - 19.4],
      [x - 1, y0 - 19.4],
    ],
    cream
  );
  L(
    [
      [x - 1.4, y0 - 20.2],
      [x + 1.4, y0 - 20.2],
    ],
    0.3,
    gold
  );
  /* soft highlights on the painted figure */ g.fillStyle = 'rgba(255,255,255,.18)';
  g.fillRect(x - 2.6, y0 - 13, 0.8, 11);
  E(x - 6, y0 - 17, 1, 0.5, 'rgba(255,255,255,.2)');
  /* a red rose and candles left at her feet */ E(x + 6.4, yb - 1.2, 0.9, 0.8, '#d8283a');
  L(
    [
      [x + 6.4, yb - 0.8],
      [x + 8, yb - 0.4],
    ],
    0.3,
    '#3a8a3a'
  );
};
ST.cache = {};

// #endregion
// #region v3.219.1: townsfolk drawn in the heroes' own style — the same hand-drawn…
/* v3.219.1: townsfolk drawn in the heroes' own style — the same hand-drawn figure kit as the heroes and the town's other people */
const FOLK_TF = {
  harbor: [
    'man',
    { s: '#e0b088', h: '#d8d8d8', t: '#2a3a6a', p: '#2a2a34' },
    { coat: 1, hat: '#2a3a6a', beard: '#e8e8e8' },
  ],
  diver: ['woman', { s: '#c89070', h: '#1a1210', d: '#2a8a9a' }, {}],
  ranger: ['man', { h: '#6a3a1a', t: '#3a6a3a', p: '#4a3a24' }, { hood: '#2a4a2a' }],
  netmaker: ['woman', { s: '#d8a880', h: '#8a5a2a', d: '#c8784a' }, { apron: true }],
  fisher: ['man', { s: '#d8a070', h: '#4a3020', t: '#e8c030', p: '#3a3a4a' }, { hat: '#e8c030', beard: '#4a3020' }],
  sailor: ['man', { s: '#c89068', h: '#2a1a10', t: '#f4f0e6', p: '#2a3a6a' }, { vest: '#2a4a8a', hat: '#f4f0e6' }],
  vendor: ['woman', { h: '#a83a1a', d: '#6a8a3a' }, { apron: true, flower: 1 }],
  granny: ['woman', { s: '#e8c0a0', h: '#e8e8e8', d: '#7a4a8a' }, {}],
  sweeper: ['man', { s: '#b07850', h: '#2a1a10', t: '#8a6a4a', p: '#4a3a2a' }, { apron: '#c8b890', bald: 1 }],
  girl: ['kid', { h: '#e8c048', t: '#e87a9a', p: '#c84a6a' }, {}],
  friar: ['man', { h: '#8a6a4a', t: '#6a4a2a', p: '#5a3a1e' }, { robe: 1, bald: 1 }],
  farmer: ['man', { h: '#5a3a1e', t: '#4a6aa8', p: '#6a5a3a' }, { straw: 1 }],
};
const FOLK_SPR = {};
function folkSpr(id) {
  if (FOLK_SPR[id]) return FOLK_SPR[id];
  if (id.startsWith('npc:')) return (FOLK_SPR[id] = NPCSPR[id.slice(4)]);
  const [base, pal, opts] = FOLK_TF[id],
    src = NPCSPR[base === 'kid' ? 'kid' : base === 'woman' ? 'woman' : 'man'];
  const spr = Object.assign({}, src, { pal: Object.assign({}, src.pal, pal) });
  const key = 'folk_' + id;
  NPCSPR[key] = spr;
  TF_SPEC[key] = [base, opts];
  return (FOLK_SPR[id] = spr);
}
stDrawFolk = function (c, f) {
  const [pose, fr] = stFolkPose(f),
    s = stScale(f.y),
    spr = folkSpr(f.sp.id),
    t = S.t,
    face = f.face > 0 ? 1 : -1;
  c.save();
  c.translate(f.x, f.y);
  let rot = 0,
    sy = 1,
    dy = 0;
  if (pose === 'walk') {
    rot = fr % 2 ? 0.07 : -0.07;
    dy = fr % 2 ? -0.6 * s : 0;
  } else if (pose === 'sweep') {
    rot = Math.sin(t * 5) * 0.05;
  } else if (pose === 'reach') {
    rot = face * 0.07;
  } else if (pose === 'chat') {
    dy = -Math.abs(Math.sin(t * 3 + f.x)) * 0.8 * s;
  } else if (pose === 'kneel') {
    sy = 0.8;
    rot = face * 0.08;
  } else if (pose === 'sit') {
    sy = 0.86;
    dy = 1.2 * s;
  } else {
    sy = 1 + Math.sin(t * 2 + f.x) * 0.015;
  }
  c.translate(0, dy);
  c.rotate(rot);
  c.scale(1, sy);
  /* v3.241.1: standing folk use the same hi-res art as walking folk */ if (HR.on && typeof folkDrawPose === 'function')
    folkDrawPose(c, f.sp.id, 0, 0, s, 'f', 0, face > 0);
  else isoPerson(c, { x0: 0, y0: 0, s }, spr, 0, 0, 0, { flip: face > 0 });
  c.restore();
  /* what they are doing with their hands */
  const hx = f.x + face * 5 * s,
    hy = f.y - 8 * s;
  c.save();
  if (pose === 'sweep') {
    const sw = Math.sin(t * 5) * 2 * s;
    c.strokeStyle = '#8a6a42';
    c.lineWidth = (0.8 * s) / 1.6;
    c.beginPath();
    c.moveTo(hx, hy - 2 * s);
    c.lineTo(hx + face * 3 * s + sw, f.y);
    c.stroke();
    c.fillStyle = '#c8a860';
    c.beginPath();
    c.moveTo(hx + face * 1.6 * s + sw, f.y - 1.4 * s);
    c.lineTo(hx + face * 4.6 * s + sw, f.y - 1.4 * s);
    c.lineTo(hx + face * 5.4 * s + sw, f.y + 0.4);
    c.lineTo(hx + face * 1 * s + sw, f.y + 0.4);
    c.fill();
    if (Math.sin(t * 5) > 0.9) {
      c.fillStyle = 'rgba(232,212,160,.8)';
      c.fillRect(hx + face * 6 * s, f.y - 1, 1, 1);
    }
  } else if (pose === 'fish') {
    const tx = hx + face * 8 * s,
      ty = hy - 9 * s;
    c.strokeStyle = '#6a4a2a';
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(hx, hy);
    c.lineTo(tx, ty);
    c.stroke();
    c.strokeStyle = 'rgba(230,230,230,.7)';
    c.lineWidth = 0.3;
    c.beginPath();
    c.moveTo(tx, ty);
    c.quadraticCurveTo(tx + 8 * face, ty + 2, tx + 12 * face, ST_FLOOR - 6 + Math.sin(t * 2));
    c.stroke();
    c.fillStyle = '#e84a4a';
    c.fillRect(tx + 12 * face - 0.6, ST_FLOOR - 6.6 + Math.sin(t * 2), 1.2, 1.2);
  } else if (pose === 'reach' && f.sp.id === 'granny') {
    c.fillStyle = '#6a8a9a';
    c.fillRect(hx - 1.4 * s, hy - 1.2 * s, 2.8 * s, 2.2 * s);
    c.strokeStyle = '#6a8a9a';
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(hx + face * 1.4 * s, hy - 0.6 * s);
    c.lineTo(hx + face * 3 * s, hy - 1.8 * s);
    c.stroke();
    c.fillStyle = 'rgba(150,200,255,.8)';
    for (let k = 0; k < 3; k++) {
      const u = (t * 2 + k / 3) % 1;
      c.fillRect(hx + face * 3.2 * s, hy - 1.6 * s + u * 5 * s, 0.6, 0.8);
    }
  } else if (pose === 'reach') {
    c.fillStyle = '#c8a060';
    c.beginPath();
    c.ellipse(hx, hy, 2 * s, 1.1 * s, 0, 0, 7);
    c.fill();
    c.fillStyle = f.sp.id === 'farmer' ? '#7a5a3a' : '#e84a4a';
    c.beginPath();
    c.ellipse(hx, hy - 0.7 * s, 1.5 * s, 0.6 * s, 0, 0, 7);
    c.fill();
  } else if (pose === 'chat' && Math.sin(t * 1.3 + f.x) > 0.6) {
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (let k = 0; k < 3; k++) c.fillRect(f.x + face * 3 * s + k * 1.6, f.y - 19 * s, 1, 1);
  } else if (pose === 'kneel') {
    c.fillStyle = 'rgba(255,220,150,.35)';
    c.beginPath();
    c.arc(f.x, f.y - 13 * s, 2 * s, 0, 7);
    c.fill();
  }
  c.restore();
};
ST.folk = null;

// #endregion
// #region v3.219.2: townsfolk walk like the heroes — stepping legs, and front, back…
/* v3.219.2: townsfolk walk like the heroes — stepping legs, and front, back and side views as they cross the street */
const FOLK_POSE = new Map();
function folkPose(id, view, step) {
  const sig = id + '|' + view + '|' + step;
  let cv = FOLK_POSE.get(sig);
  if (cv) return hrEnsure(cv);
  const spr = folkSpr(id),
    spec = id.startsWith('npc:') ? TF_SPEC[id.slice(4)] || tfSpecFor(spr) : TF_SPEC['folk_' + id],
    G = tfBuild(spr, spec),
    H = G.H,
    W2 = G.W,
    P = G.pal,
    C = G.C.map(r => r.slice()),
    off = H - 36;
  /* lift one foot: shift that leg's lower rows up, as the heroes' walk does */
  const lift = step === 1 ? [3, 0] : step === 2 ? [0, 3] : [0, 0],
    cx = 18;
  for (const [side, amt] of [
    [0, lift[0]],
    [1, lift[1]],
  ]) {
    if (!amt) continue;
    const x0 = side ? cx : cx - 7,
      x1 = side ? cx + 7 : cx;
    const top = off + 26;
    for (let y = top; y < H; y++)
      for (let x = x0; x < x1; x++) {
        const src = y + amt < H ? G.C[y + amt][x] : null;
        C[y][x] = src;
      }
  }
  /* seen from behind: the face becomes the back of the head */
  if (view === 'b') {
    const hair = P.h || '#3a2a1a',
      skin = P.s || '#eabf98',
      hex = c => {
        if (!c || c[0] !== '#') return null;
        const n = parseInt(c.slice(1, 7), 16);
        return [n >> 16, (n >> 8) & 255, n & 255];
      },
      sk = hex(skin);
    const headRows = off + 15;
    for (let y = 0; y < Math.min(H, headRows); y++)
      for (let x = 0; x < W2; x++) {
        const c = C[y][x],
          v = hex(c);
        if (!v) continue;
        const d = Math.abs(v[0] - sk[0]) + Math.abs(v[1] - sk[1]) + Math.abs(v[2] - sk[2]);
        const bald = spec[1] && spec[1].bald;
        if (bald) {
          if (c === '#1b1012' || c === '#f4f2ee' || (d < 90 && d > 18))
            C[y][x] = pShade(skin, (((x + y) % 3) - 1) * 0.04);
        } else if (d < 90 || c === '#1b1012' || c === '#f4f2ee') C[y][x] = pShade(hair, (((x + y) % 3) - 1) * 0.06);
      }
  }
  cv = hrKeep(hrCanvas({ W: W2, H, C }, c => c));
  FOLK_POSE.set(sig, cv);
  return hrEnsure(cv);
}
function folkDrawPose(c, id, x, y, s, view, step, flip) {
  const img = folkPose(id, view, step),
    spr = folkSpr(id),
    L = 1 / HR.Z,
    hh = spr.map.length,
    cw = img.width * L,
    ch = img.height * L;
  /* match isoPerson's size rule so walking and standing figures are the same height */ const k = hh < 15 ? 15 / hh : 1;
  c.save();
  c.translate(x, y);
  c.fillStyle = 'rgba(16,8,8,.3)';
  c.beginPath();
  c.ellipse(0, 0, 4.5 * s, 1.8 * s, 0, 0, 7);
  c.fill();
  c.scale(s * k, s * k);
  c.imageSmoothingEnabled = false;
  const ox = -6,
    oy = -hh - (step ? L : 0);
  if (flip) {
    c.scale(-1, 1);
  }
  c.drawImage(img, ox - L, oy - L, cw, ch);
  c.restore();
}
// #endregion
// #region folk now remember which way they are heading
/* folk now remember which way they are heading */
hook(
  'stFolkTick',
  'v3.219: folk now remember which way they are heading',
  ft =>
    function (dt) {
      const L = ST.folk && ST.folk[ST.scene];
      const before = L ? L.map(f => [f.x, f.y]) : null;
      ft.apply(this, arguments);
      if (L)
        L.forEach((f, i) => {
          const dx = f.x - before[i][0],
            dy = f.y - before[i][1];
          if (Math.abs(dx) + Math.abs(dy) > 0.01) {
            f.view = Math.abs(dy) * 1.4 > Math.abs(dx) ? (dy < 0 ? 'b' : 'f') : 's';
          }
        });
    }
);
hook(
  'stDrawFolk',
  'v3.219: folk now remember which way they are heading',
  sd =>
    function (c, f) {
      const [pose] = stFolkPose(f);
      if (pose !== 'walk') return sd.apply(this, arguments);
      const s = stScale(f.y),
        step = [1, 0, 2, 0][Math.floor(f.walkT * 7) % 4],
        v = f.view || 's';
      folkDrawPose(c, f.sp.id, f.x, f.y, s, v === 'b' ? 'b' : 'f', step, v === 's' ? f.face > 0 : false);
    }
);
// #endregion
