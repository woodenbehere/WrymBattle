/* ================= v3.224: Bobby's working day — he walks the homestead from stop to stop, doing the chores at each ================= */
const BOB_DAY = [
  {
    t: 360,
    k: 'porch',
    at: [18, 12],
    sit: true,
    lines: [
      'Bobby: Mornin’! Coffee first. Always coffee first.',
      'Bobby: Listen to that rooster. Never once been late.',
    ],
  },
  {
    t: 390,
    k: 'coop',
    at: [11, 21],
    need: F => F.built.coop,
    prop: 'basket',
    lines: ['Bobby: Here chick-chick-chick! Breakfast!', 'Bobby: Three eggs apiece, every one of ’em. Good girls.'],
  },
  {
    t: 450,
    k: 'rabbitry',
    at: [11, 25],
    need: F => F.built.rabbitry,
    prop: 'greens',
    lines: ['Bobby: Carrot tops for the rabbits. They’d eat the whole garden if I let ’em.'],
  },
  {
    t: 480,
    k: 'barn',
    at: [11, 17],
    need: F => F.built.barn,
    prop: 'pail',
    lines: ['Bobby: Easy, Bessie. Easy. There we go.', 'Bobby: Fresh hay, fresh milk. That’s a barn running right.'],
  },
  {
    t: 540,
    k: 'vines',
    at: [4, 16],
    out: 1,
    need: F => Object.keys(F.vines || {}).length,
    prop: 'shears',
    lines: [
      'Bobby: Tie ’em up to the wire and they climb right along.',
      'Bobby: Grapes like a hard life. Makes the wine better.',
    ],
  },
  {
    t: 570,
    k: 'field',
    at: [5, 6],
    out: 1,
    prop: 'hoe',
    lines: [
      'Bobby: Weeds grow faster than anything I ever planted.',
      'Bobby: Good soil. My pa’s pa broke this ground.',
    ],
  },
  {
    t: 600,
    k: 'field',
    at: [11, 6],
    out: 1,
    prop: 'can',
    lines: ['Bobby: A little water, a little sun, a lot of patience.'],
  },
  {
    t: 630,
    k: 'field',
    at: [17, 6],
    out: 1,
    prop: 'hoe',
    lines: ['Bobby: That scarecrow’s doing a fine job. Better than me some days.'],
  },
  {
    t: 660,
    k: 'well',
    at: [21, 5],
    need: F => F.built.well,
    out: 1,
    prop: 'pail',
    lines: ['Bobby: Cold well water. Best drink on the whole farm, don’t tell the brewery.'],
  },
  {
    t: 675,
    k: 'orchard',
    at: [26, 3],
    out: 1,
    prop: 'shears',
    lines: [
      'Bobby: Prune ’em hard in the cold and they thank you in the warm.',
      'Bobby: Cherry, peach, apple, orange. One for every season.',
    ],
  },
  {
    t: 720,
    k: 'porch',
    at: [18, 12],
    sit: true,
    lines: [
      'Bobby: Lunch, then forty winks. Doctor’s orders. I’m the doctor.',
      'Bobby: Nothing better than a sandwich on the porch.',
    ],
  },
  {
    t: 780,
    k: 'hives',
    at: [32, 14],
    out: 1,
    need: F => season() !== 'Winter' && Object.keys(F.hives || {}).length,
    prop: 'smoker',
    lines: ['Bobby: Slow and calm. Bees can smell a hurry.', 'Bobby: Honey’s coming along sweet this year.'],
  },
  {
    t: 810,
    k: 'brewery',
    at: [30, 17],
    need: F => F.built.brewery,
    prop: 'paddle',
    lines: [
      'Bobby: Got to stir the kettles or the mash sticks.',
      'Bobby: The ale’s nearly ready. Don’t tell the poker boys.',
    ],
  },
  {
    t: 885,
    k: 'winery',
    at: [30, 21],
    need: F => F.built.winery,
    prop: 'barrel',
    lines: [
      'Bobby: Turn the barrels a quarter every day. Keeps it honest.',
      'Bobby: Smell that? That’s last fall, getting better.',
    ],
  },
  {
    t: 945,
    k: 'aviary',
    at: [30, 26],
    need: F => F.built.aviary,
    prop: 'bucket',
    lines: ['Bobby: Careful round the harpies. They bite, and they hold a grudge.'],
  },
  {
    t: 975,
    k: 'stable',
    at: [22, 21],
    need: F => F.built.stable,
    prop: 'brush',
    lines: [
      'Bobby: Fresh water and a good brushing. Your horse is spoiled rotten.',
      'Bobby: Fine animal. Fine animal.',
    ],
  },
  {
    t: 1020,
    k: 'ponds',
    at: [19, 16],
    out: 1,
    prop: 'feed',
    lines: [
      'Bobby: Feeding time! Watch ’em come up.',
      'Bobby: Biggest one in there’s named after my brother. Ugly fella.',
    ],
  },
];
const BOB_RAIN = {
  k: 'barn',
  lines: ['Bobby: Too wet out there. Plenty to fix in here.', 'Bobby: Rain’s good for the crops and bad for my knees.'],
};
function bobJob() {
  const F = S.flags.farm ? farm() : null;
  if (!F) return BOB_DAY[0];
  F.built = F.built || {};
  const m = (S.flags.clock || 0) % 1440;
  let i = BOB_DAY.length - 1;
  for (let k = 0; k < BOB_DAY.length; k++) if (m >= BOB_DAY[k].t) i = k;
  const ok = e => !e.need || e.need(F);
  let e = BOB_DAY[i];
  for (let k = i; k < BOB_DAY.length && !ok(e); k++) e = BOB_DAY[k];
  if (!ok(e)) e = BOB_DAY[0];
  if (e.out && typeof wxRainy === 'function' && wxRainy()) {
    const b = BOB_DAY.find(q => q.k === (F.built.barn ? 'barn' : F.built.brewery ? 'brewery' : 'porch'));
    return Object.assign({}, b, { lines: BOB_RAIN.lines, rain: 1 });
  }
  return e;
}
// #region walk by the real paths of the farm (the porch boards and his own chair are…
/* walk by the real paths of the farm (the porch boards and his own chair are fine to step onto) */
function bobPath(sx, sy, tx, ty) {
  const G = CASTLE,
    ok = (x, y) => {
      const c = G[y] && G[y][x];
      if (!c) return false;
      if (x === tx && y === ty) return true;
      if ('ɧɥ'.includes(c)) return true;
      return !C_BLOCK.has(c) && !'H9dE'.includes(c);
    },
    key = (x, y) => y * 100 + x,
    prev = new Map([[key(sx, sy), null]]),
    Q = [[sx, sy]];
  while (Q.length) {
    const [x, y] = Q.shift();
    if (x === tx && y === ty) {
      const P = [];
      let k = key(x, y);
      while (k !== key(sx, sy)) {
        P.unshift([k % 100, Math.floor(k / 100)]);
        k = prev.get(k);
      }
      return P;
    }
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx,
        ny = y + dy,
        k = key(nx, ny);
      if (!prev.has(k) && ok(nx, ny)) {
        prev.set(k, key(x, y));
        Q.push([nx, ny]);
      }
    }
  }
  return null;
}
bobbyRoute = function (x, y) {
  const p = bobPath(x, y, BOBBY_DOOR[0], BOBBY_DOOR[1] + 1);
  return p ? p.concat([[BOBBY_DOOR[0], BOBBY_DOOR[1]]]) : [[BOBBY_DOOR[0], BOBBY_DOOR[1]]];
};
const bobBusy = () =>
  !!(
    S.dlg ||
    S.cut ||
    S.lock ||
    S.porchSit ||
    S.chOn ||
    document.querySelector('#vbOv,#bcOv,#chOv,#pkOv,#agOv,#flOv,#dcOv')
  );
// #endregion
// #region coming back to the farm: Bobby is already at the current job
/* coming back to the farm: Bobby is already at the current job */
hook(
  'farmNpcs',
  'v3.224: coming back to the farm: Bobby is already at…',
  fn =>
    function () {
      const L = fn();
      if (bobbyIn() || BOB_WALK) return L;
      const J = bobJob();
      for (const n of L)
        if (n.spr === 'bobby') {
          n.x = J.at[0];
          n.y = J.at[1];
          n.ox = n.oy = 0;
          n.sit = !!J.sit;
          n._job = J;
          if (!n._jt) {
            n._jt = 1;
            const t0 = n.talk;
            n.talk = () => {
              const j = n._job;
              if (j && !j.sit && !BOB_WALK && Math.random() < 0.6) return [pick(j.lines)];
              return t0();
            };
          }
        }
      return L;
    }
);
// #endregion
// #region the day moves on: walk to the next job
/* the day moves on: walk to the next job */
every(
  700,
  () => {
    try {
      if (!S || !IM || IM.id !== 'farm' || S.scene !== 'castle' || bobbyIn() || BOB_WALK || bobBusy()) return;
      const n = NPCS.find(o => o.spr === 'bobby');
      if (!n || n.ox || n.oy) return;
      const J = bobJob();
      n._job = J;
      if (n.x === J.at[0] && n.y === J.at[1]) {
        n.sit = !!J.sit;
        return;
      }
      const p = bobPath(n.x, n.y, J.at[0], J.at[1]);
      if (!p || !p.length) return;
      n.sit = false;
      bobbyWalk(n, p, () => {
        n.sit = !!J.sit;
        n.face = J.at[0] > 15 ? -1 : 1;
      });
    } catch (e) {
      errNote(e, 122);
    }
  },
  'Bobby next job'
);
// #endregion
// #region Bobby walks briskly between jobs
/* Bobby walks briskly between jobs */
hook(
  'wanderNPCs',
  'v3.224: Bobby walks briskly between jobs',
  wn =>
    function (dt) {
      wn(dt);
      const W = BOB_WALK;
      if (!W || !IM || IM.id !== 'farm') return;
      const n = W.n;
      if (n.ox) n.ox -= Math.sign(n.ox) * Math.min(Math.abs(n.ox), 22 * dt);
      if (n.oy) n.oy -= Math.sign(n.oy) * Math.min(Math.abs(n.oy), 22 * dt);
    }
);
// #endregion
// #region the props in his hands, and a little life at each job
/* the props in his hands, and a little life at each job */
{
  layer('castleRender', 'farm@15230', function (cr) {
    const __A = Array.prototype.slice.call(arguments, 1);
    const r = cr.apply(this, __A);
    try {
      if (!IM || IM.id !== 'farm' || bobbyIn()) return r;
      const n = NPCS.find(o => o.spr === 'bobby');
      if (!n || n.sit || !n._job || BOB_WALK) return r;
      const J = n._job,
        cm = S.camOff;
      if (!cm) return r;
      const c = ctx,
        t = S.t,
        x = n.x * CT + 8 - cm.x,
        y = n.y * CT + 15 - cm.y,
        f = (col, a, b, w, h) => {
          c.fillStyle = col;
          c.fillRect(Math.round(x + a), Math.round(y + b), w, h);
        },
        sw = Math.sin(t * 4),
        up = Math.sin(t * 3) > 0;
      c.save();
      switch (J.prop) {
        case 'basket':
          f('#8a5a2a', 4, -8, 6, 4);
          f('#a8783a', 4, -8, 6, 1);
          f('#f4eee0', 5, -9, 2, 1);
          f('#e8d8b8', 7, -9, 2, 1);
          for (let k = 0; k < 5; k++) {
            const u = (t * 1.2 + k / 5) % 1;
            f('#e8c048', -6 - u * 8 + k, -6 + u * 7, 1, 1);
          }
          break;
        case 'pail':
          f('#9aa0ac', 4, -6, 5, 5);
          f('#c8ccd4', 4, -6, 5, 1);
          f('#f4f4f0', 5, -5, 3, 1);
          f('#5a5a64', 5, -8, 3, 1);
          break;
        case 'hoe': {
          const a = up ? -1 : 1;
          c.strokeStyle = '#8a6a3a';
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(x + 4, y - 9);
          c.lineTo(x + 9, y - 1 + a);
          c.stroke();
          f('#7a7a84', 8, a - 1, 3, 1);
          if (!up) for (let k = 0; k < 3; k++) f('#6a4a2a', 9 + k, -1 - (k % 2), 1, 1);
          break;
        }
        case 'can':
          f('#5a8a5a', 4, -7, 5, 4);
          f('#3a6a3a', 9, -7, 3, 1);
          for (let k = 0; k < 4; k++) {
            const u = (t * 3 + k / 4) % 1;
            f('#86c8f0', 12, -6 + u * 7, 1, 1);
          }
          break;
        case 'shears':
          f('#8a8a96', 5, -8, 1, 4);
          f('#8a8a96', 7, -8, 1, 4);
          f('#a83a2a', 5, -4, 1, 2);
          f('#a83a2a', 7, -4, 1, 2);
          if (Math.sin(t * 5) > 0.6) for (let k = 0; k < 2; k++) f('#3a8a2a', 6 + k * 2, -11 - k, 1, 1);
          break;
        case 'smoker':
          f('#a8a8b0', 4, -7, 3, 5);
          f('#6a6a74', 4, -8, 3, 1);
          for (let k = 0; k < 4; k++) {
            const u = (t * 0.6 + k / 4) % 1;
            c.fillStyle = `rgba(230,230,235,${0.6 * (1 - u)})`;
            c.fillRect(x + 5 + u * 4, y - 9 - u * 8, 2, 2);
          }
          c.fillStyle = '#ffd34a';
          for (let k = 0; k < 4; k++)
            c.fillRect(x + 10 + Math.sin(t * 3 + k * 1.7) * 6, y - 12 + Math.cos(t * 2.6 + k) * 4, 1, 1);
          break;
        case 'paddle':
          f('#a8783a', 5, -12 + sw, 1, 9);
          f('#a8783a', 4, -4 + sw, 3, 2);
          for (let k = 0; k < 3; k++) {
            const u = (t * 0.8 + k / 3) % 1;
            c.fillStyle = `rgba(240,220,170,${0.7 * (1 - u)})`;
            c.fillRect(x + 8 + k * 2, y - 6 - u * 6, 1, 1);
          }
          break;
        case 'barrel':
          f('#7a4a24', 4, -7, 6, 7);
          f('#3a3a40', 4, -6, 6, 1);
          f('#3a3a40', 4, -2, 6, 1);
          f('#8a5a30', 5, -7, 2, 7);
          break;
        case 'brush':
          f('#6a4a2a', 5, -6 + sw, 5, 2);
          f('#c8a060', 5, -4 + sw, 5, 1);
          break;
        case 'greens':
          f('#e8802a', 5, -6, 1, 3);
          f('#e8802a', 7, -6, 1, 3);
          f('#4aa83a', 4, -9, 5, 3);
          break;
        case 'bucket':
          f('#7a5a3a', 4, -6, 5, 5);
          f('#a8783a', 4, -6, 5, 1);
          f('#c83a3a', 5, -7, 3, 1);
          break;
        case 'feed':
          f('#d8c8a0', 4, -7, 4, 4);
          for (let k = 0; k < 4; k++) {
            const u = (t * 1.4 + k / 4) % 1;
            f('#e8c048', 4 + (k % 2 ? u * 9 : -u * 9), -5 + u * 6, 1, 1);
          }
          c.fillStyle = 'rgba(255,255,255,.7)';
          for (let k = 0; k < 3; k++) {
            const u = (t * 0.9 + k / 3) % 1;
            c.fillRect(x + (k % 2 ? 10 : -10), y + 2 - u * 2, 1, 1);
          }
          break;
      }
      c.restore();
    } catch (e) {
      errNote(e, 123);
    }
    return r;
  });
}
// #endregion
