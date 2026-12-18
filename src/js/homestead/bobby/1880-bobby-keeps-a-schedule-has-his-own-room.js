/* ================= v3.159: Bobby keeps a schedule, has his own room, and plays volleyball =================
   Bobby works the homestead from 6:00 until dusk (6:30 PM), then heads indoors to his own room at the east end
   of the farmhouse. He potters about until 10 PM, then sleeps until morning. East of the house is a sand court
   with a net, where the lead hero can play a quick game of volleyball against him (the rest of the party cheers). */
function bobbyIn() {
  const m = ((S.flags && S.flags.clock) || 0) % 1440;
  return m >= 18 * 60 + 30 || m < 6 * 60;
}
function bobbyAsleep() {
  const m = ((S.flags && S.flags.clock) || 0) % 1440;
  return m >= 22 * 60 || m < 6 * 60;
}
// #region outdoors: Bobby only stands in the yard during the day
/* outdoors: Bobby only stands in the yard during the day */
hook(
  'farmNpcs',
  'v3.159: outdoors: Bobby only stands in the yard during…',
  fn1 =>
    function () {
      const L = fn1();
      return bobbyIn() ? L.filter(n => n.spr !== 'bobby') : L;
    }
);
// #endregion
// #region the farmhouse grows an east wing: Bobby's room
/* ---- the farmhouse grows an east wing: Bobby's room ---- */
{
  const M = MAPS.farmhouse,
    fb = M.build;
  M.w = 34;
  M.rooms = [...M.rooms, { n: 'Bobby’s Room', x0: 23, y0: 0, x1: 33, y1: 15 }];
  M.build = function () {
    const g = fb.call(this);
    for (let y = 1; y < this.h - 1; y++) {
      g[y][23] = '`';
      for (let x = 24; x <= 32; x++) g[y][x] = 'ʊ';
    }
    g[3][23] = 'ʊ';
    g[11][23] = 'ʊ';
    /* Bobby's things */
    g[1][25] = 'ɖ';
    g[1][27] = 'ɚ';
    g[1][28] = 'ɜ';
    g[1][30] = 'ɓ';
    g[1][31] = 'ɓ';
    g[1][32] = 'ɘ';
    g[5][27] = 'ə';
    g[5][28] = 'ɕ';
    g[9][24] = 'ɗ';
    g[12][27] = 'ɛ';
    g[12][32] = 'ɝ';
    return g;
  };
}
for (const c of 'ɖɚɜɓɘəɕɗɛɝ') C_BLOCK.add(c);
const BOBBY_THINGS = {
  'ɖ': [
    'Pegs by the door: a sweat-stained straw hat, a barn coat with a pocket full of twine, and one muddy glove whose partner went missing in 1984.',
  ],
  'ɚ': [
    'Forty years of farmer’s almanacs, every page scribbled with Bobby’s own notes. “Wrong about the frost again,” says one margin, underlined twice.',
  ],
  'ɜ': [
    'A dented brass cup: “Valemont Harvest Fair · Volleyball · Runner-up.” Bobby polishes it more than any of his first-place ribbons.',
  ],
  'ɓ': ['A narrow bed under a patchwork quilt. Every square is a different shirt he wore out.'],
  'ɘ': [
    'On the nightstand: a faded portrait of a young Bobby beside a prize pumpkin as big as a wheelbarrow, blue ribbon pinned to his overalls.',
  ],
  'ə': [
    'A rocking chair, worn smooth where his hands rest. It creaks in the exact rhythm of a song he hums but never finishes.',
  ],
  'ɕ': [
    'Bobby’s old banjo on its stand. The fifth string is newer than the rest. “Busted it at a barn dance,” he’ll tell you, grinning.',
  ],
  'ɗ': [
    'A cane fishing rod and a tackle box that rattles. A note tucked in the lid: “Willow Pond, the big one. Next year.”',
  ],
  'ɛ': [
    'A dog bed with a chewed-up rope toy. Biscuit was the best farm dog in the valley. Bobby still sets out the bed every night.',
  ],
  'ɝ': [
    'Jars of saved seed, labeled in pencil: Grandpa’s Beans, Moon Squash, Sweet Corn (the good kind). He trades them with nobody.',
  ],
};
{
  layer('interact', 'farmhouse@9444', function (ia9, tx, ty) {
    if (IM && IM.id === 'farmhouse' && !npcAt(tx, ty)) {
      const t = CASTLE[ty] && CASTLE[ty][tx];
      if (BOBBY_THINGS[t]) return showDialog(BOBBY_THINGS[t]);
    }
    return ia9(tx, ty);
  });
}
hook(
  'drawExtraTile',
  'v3.159: the farmhouse grows an east wing: Bobby’s room',
  de9 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && IM.id === 'farmhouse')) return de9(t, tx, ty, f, ch);
      const floor = () => {
        f('#7a5232', 0, 0, 16, 16);
        for (const y of [3, 8, 13]) f('#5e3c22', 0, y, 16, 1);
        f('#8a6240', (tx * 5 + ty * 3) % 12, 0, 1, 16);
      };
      if (t === 'ʊ') {
        floor();
        if (tx >= 26 && tx <= 30 && ty >= 6 && ty <= 8) {
          f('#8a3a3a', 0, 0, 16, 16);
          f('#c8a060', 0, 0, 16, 1);
          f('#c8a060', 0, 15, 16, 1);
          for (let k = 0; k < 16; k += 4) f('#6a4a7a', k, 4, 2, 8);
        }
        return;
      }
      if (!'ɖɚɜɓɘəɕɗɛɝ'.includes(t)) return de9(t, tx, ty, f, ch);
      floor();
      if (t === 'ɖ') {
        f('#5a3a1e', 1, 2, 14, 2);
        f('#c8a048', 2, 4, 8, 3);
        f('#e8c870', 3, 3, 6, 1);
        f('#a8783a', 1, 6, 10, 1);
        f('#5a6a3a', 10, 4, 4, 10);
        f('#4a5a2a', 10, 4, 4, 2);
        f('#8a6a3a', 4, 8, 3, 4);
      }
      if (t === 'ɚ') {
        f('#5a3a1e', 1, 0, 14, 15);
        f('#3a2418', 2, 1, 12, 13);
        const C = ['#c8a060', '#7a3a3a', '#3a5a7a', '#e8c870', '#4a6a3a', '#8a6a3a'];
        for (let k = 0; k < 6; k++) {
          f(C[k], 2 + k * 2, 2, 2, 5);
          f(C[(k + 3) % 6], 2 + k * 2, 8, 2, 5);
        }
        f('#5a3a1e', 2, 7, 12, 1);
      }
      if (t === 'ɜ') {
        f('#5a3a1e', 1, 0, 14, 15);
        f('#3a2418', 2, 1, 12, 13);
        f('#d8b048', 5, 3, 6, 4);
        f('#f0d870', 6, 3, 2, 2);
        f('#d8b048', 7, 7, 2, 2);
        f('#a8802a', 5, 9, 6, 2);
        f('#e8e0d0', 3, 11, 10, 2);
      }
      if (t === 'ɓ') {
        const head = ch(tx + 1, ty) !== 'ɓ';
        f('#5a3a1e', 0, 2, 16, 13);
        if (head) {
          f('#5a3a1e', 13, 0, 3, 15);
          f('#f0ece0', 8, 4, 5, 9);
          f('#d8d0c0', 8, 12, 5, 1);
        } else f('#5a3a1e', 0, 0, 3, 15);
        const Q = ['#c84a4a', '#4a7ac8', '#e8c048', '#5aa85a'];
        for (let y = 3; y < 14; y += 4)
          for (let x = head ? 0 : 3; x < (head ? 8 : 16); x += 4) f(Q[(x + y + tx) % 4], x, y, 4, Math.min(4, 14 - y));
      }
      if (t === 'ɘ') {
        f('#6a4426', 2, 6, 12, 9);
        f('#8a5a2e', 2, 6, 12, 2);
        f('#3a2418', 5, 0, 7, 6);
        f('#c8b890', 6, 1, 5, 4);
        f('#e89a3a', 7, 3, 3, 2);
        f('#3a5a8a', 9, 1, 1, 2);
      }
      if (t === 'ə') {
        f('#6a4426', 3, 2, 2, 10);
        f('#6a4426', 11, 2, 2, 10);
        f('#8a5a2e', 3, 2, 10, 2);
        f('#8a5a2e', 3, 8, 10, 2);
        f('#c84a4a', 5, 8, 6, 2);
        f('#5a3a1e', 1, 13, 14, 2);
        f('#7a4a26', 2, 12, 12, 1);
      }
      if (t === 'ɕ') {
        f('#5a3a1e', 7, 10, 2, 5);
        f('#5a3a1e', 4, 14, 8, 1);
        f('#e8e0c8', 4, 6, 8, 7);
        f('#8a6a3a', 4, 6, 8, 1);
        f('#8a6a3a', 4, 12, 8, 1);
        f('#6a4426', 7, 0, 2, 7);
        f('#c8c8d0', 8, 1, 1, 11);
        f('#c8c8d0', 6, 2, 1, 10);
      }
      if (t === 'ɗ') {
        f('#c8a060', 2, 0, 1, 14);
        f('#e8e0d0', 3, 1, 1, 6);
        f('#3a5a3a', 6, 8, 9, 6);
        f('#5a7a5a', 6, 8, 9, 2);
        f('#c8c8d0', 9, 10, 3, 1);
      }
      if (t === 'ɛ') {
        f('#7a4a2a', 1, 6, 14, 9);
        f('#a86a3a', 2, 7, 12, 7);
        f('#c8a070', 3, 8, 10, 5);
        f('#e8e0c8', 5, 9, 6, 2);
        f('#c84a4a', 5, 9, 1, 2);
        f('#c84a4a', 10, 9, 1, 2);
      }
      if (t === 'ɝ') {
        f('#6a4426', 1, 8, 14, 7);
        f('#8a5a2e', 1, 8, 14, 2);
        for (const [x, c] of [
          [2, '#c8a048'],
          [6, '#6a9a4a'],
          [10, '#c86a3a'],
        ]) {
          f('#d8e8f0', x, 2, 3, 6);
          f(c, x, 4, 3, 4);
          f('#8a6a3a', x, 1, 3, 1);
        }
      }
      return;
    }
);
// #endregion
// #region Bobby indoors: rocking-chair corner in the evening, asleep in bed late at night
/* Bobby indoors: rocking-chair corner in the evening, asleep in bed late at night */
{
  const M = MAPS.farmhouse,
    d = Object.getOwnPropertyDescriptor(M, 'npcs');
  Object.defineProperty(M, 'npcs', {
    configurable: true,
    get() {
      const L = d.get.call(this);
      if (!bobbyIn()) return L;
      if (bobbyAsleep())
        return [
          ...L,
          {
            x: 31,
            y: 1,
            spr: 'bobby',
            sleep: true,
            talk: () => ['Bobby is fast asleep under the quilt, snoring in perfect waltz time.'],
          },
        ];
      return [
        ...L,
        {
          x: 28,
          y: 6,
          spr: 'bobby',
          talk: () => [
            pick([
              'Bobby: Evenin’. Sun’s down, chores are done. Best time of day.',
              'Bobby: Pull up a chair. Not that one, that one’s mine.',
              'Bobby: Biscuit used to curl up right there. Best dog in the valley.',
              'Bobby: Fancy a game of volleyball tomorrow? I’m old, not slow.',
              'Bobby: Played that banjo at every barn dance from here to Ironhold, once upon a time.',
            ]),
          ],
        },
      ];
    },
  });
}
// #endregion
// #region when dusk or bedtime comes while you're standing there, Bobby leaves (or…
/* when dusk or bedtime comes while you're standing there, Bobby leaves (or arrives) */
{
  let st = '';
  setInterval(() => {
    if (!S || !IM || S.scene !== 'castle') return;
    const k = (bobbyIn() ? 'in' : 'out') + (bobbyAsleep() ? 'z' : '');
    if (k === st) return;
    const was = st;
    st = k;
    if (IM.id === 'farm' && was && was[0] !== k[0]) {
      if (k.startsWith('in')) {
        const n = NPCS.find(o => o.spr === 'bobby' && !o.sleep);
        if (n) {
          say('Bobby dusts off his hands. “That’s me for the day.”');
          bobbyWalk(n, bobbyRoute(n.x, n.y), () => {
            NPCS = MAPS.farm.npcs;
            try {
              SND.fx('door');
            } catch (e) {
              errNote(e, 87);
            }
          });
          return;
        }
      } else {
        NPCS = MAPS.farm.npcs;
        const n = NPCS.find(o => o.spr === 'bobby');
        if (n) {
          const hx = n.x,
            hy = n.y;
          n.x = BOBBY_DOOR[0];
          n.y = BOBBY_DOOR[1];
          n.ox = n.oy = 0;
          try {
            SND.fx('door');
          } catch (e) {
            errNote(e, 88);
          }
          bobbyWalk(
            n,
            bobbyRoute(hx, hy)
              .reverse()
              .slice(1)
              .concat([[hx, hy]]),
            () => {}
          );
          return;
        }
      }
    }
    if (IM.id === 'farm' || IM.id === 'farmhouse') {
      if (!BOB_WALK) NPCS = MAPS[IM.id].npcs;
    }
  }, 1000);
}
// #endregion
// #region Bobby walks to the farmhouse door at dusk (and back out at dawn) instead of…
/* Bobby walks to the farmhouse door at dusk (and back out at dawn) instead of vanishing.
   The route: up to the path in front of the house, along it to the door, then in. */
const BOBBY_DOOR = [19, 11];
let BOB_WALK = null;
function bobbyRoute(x, y) {
  const R = [];
  let cx = x,
    cy = y;
  while (cy > 12) {
    cy--;
    R.push([cx, cy]);
  }
  while (cx !== BOBBY_DOOR[0]) {
    cx += Math.sign(BOBBY_DOOR[0] - cx);
    R.push([cx, cy]);
  }
  R.push([BOBBY_DOOR[0], BOBBY_DOOR[1]]);
  return R;
}
function bobbyWalk(n, path, done) {
  BOB_WALK = { n, path: path.slice(), done };
  n.wander = null;
}
hook(
  'wanderNPCs',
  'v3.159: Bobby walks to the farmhouse door at dusk (and…',
  wn =>
    function (dt) {
      wn(dt);
      const W = BOB_WALK;
      if (!W) return;
      const n = W.n;
      if (!NPCS.includes(n) || !IM || IM.id !== 'farm') {
        BOB_WALK = null;
        return;
      }
      if (n.ox || n.oy) return;
      const nx = W.path[0];
      if (!nx) {
        BOB_WALK = null;
        W.done();
        return;
      }
      const p = S.cpos;
      if (Math.floor(p.x / CT) === nx[0] && Math.floor(p.y / CT) === nx[1])
        return; /* waits politely if you're in the way */
      W.path.shift();
      const dx = nx[0] - n.x,
        dy = nx[1] - n.y;
      n.x = nx[0];
      n.y = nx[1];
      n.ox = -dx * CT;
      n.oy = -dy * CT;
      if (dx) n.face = dx;
    }
);
// #endregion
// #region if you leave mid-walk, Bobby is back at his spot (or indoors) next time
/* if you leave mid-walk, Bobby is back at his spot (or indoors) next time */
hook(
  'farmNpcs',
  'v3.159: if you leave mid-walk, Bobby is back at his…',
  fn2 =>
    function () {
      const L = fn2();
      if (!BOB_WALK)
        for (const n of L)
          if (n.spr === 'bobby') {
            n.x = 15;
            n.y = 13;
            n.ox = n.oy = 0;
          }
      return L;
    }
);

// #endregion
// #region the volleyball court east of the house
/* ---- the volleyball court east of the house ---- */
const VB_X0 = 27,
  VB_X1 = 33,
  VB_Y0 = 9,
  VB_Y1 = 11,
  VB_NET = 30;
{
  const fb2 = MAPS.farm.build;
  MAPS.farm.build = function () {
    const g = fb2.call(this);
    for (let y = VB_Y0; y <= VB_Y1; y++)
      for (let x = VB_X0; x <= VB_X1; x++) if (g[y][x] === 'g') g[y][x] = x === VB_NET ? 'ʋ' : 'ɤ';
    return g;
  };
}
C_BLOCK.add('ʋ');
for (const k of 'ʋɖɚɜɓɘəɕɗɛɝ') BUMP_EXTRA.add(k);
hook(
  'drawExtraTile',
  'v3.159: the volleyball court east of the house',
  de10 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && IM.id === 'farm') || (t !== 'ɤ' && t !== 'ʋ')) return de10(t, tx, ty, f, ch);
      f('#e8d4a0', 0, 0, 16, 16);
      for (let k = 0; k < 5; k++) f('#d8c088', (tx * 7 + ty * 3 + k * 5) % 15, (k * 7 + tx) % 15, 1, 1);
      if (tx === VB_X0) f('#ffffff', 0, 0, 1, 16);
      if (tx === VB_X1) f('#ffffff', 15, 0, 1, 16);
      if (ty === VB_Y0) f('#ffffff', 0, 0, 16, 1);
      if (ty === VB_Y1) f('#ffffff', 0, 15, 16, 1);
      if (t === 'ʋ') {
        const end = ty === VB_Y0 || ty === VB_Y1;
        f('#ffffff', 7, 0, 2, 16);
        if (end) {
          f('#6a6a74', 6, 0, 4, 16);
          f('#9a9aa8', 6, 0, 1, 16);
        } else {
          for (let y = 1; y < 16; y += 3) f('rgba(40,40,50,.7)', 4, y, 8, 1);
          for (let x = 4; x < 12; x += 3) f('rgba(40,40,50,.7)', x, 0, 1, 16);
        }
      }
      return;
    }
);
{
  layer('interact', 'farm@9492', function (ia10, tx, ty) {
    if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'ʋ') {
      if (bobbyIn())
        return showDialog([
          'The net sways in the evening breeze. Bobby’s gone in for the night. It’ll keep until morning.',
        ]);
      const R = S.flags.vball || { w: 0, l: 0 };
      return askChoice(
        `Play volleyball with Bobby? First to 7.${R.w + R.l ? ` You’re ${R.w}–${R.l} against him.` : ''}`,
        ['Play', 'Not now']
      ).then(c => {
        if (c === 0) vbStart();
      });
    }
    return ia10(tx, ty);
  });
}
// #endregion
// #region Bobby will also offer a game when you talk to him by the court
/* Bobby will also offer a game when you talk to him by the court */

// #endregion
// #region the game itself: a side view, you on the left, Bobby on the right
/* ---- the game itself: a side view, you on the left, Bobby on the right ---- */
let VB = null;
function vbStart() {
  const lead = S.heroes.find(h => h.hp > 0 && !h.ko) || S.heroes[0];
  const wrap = document.createElement('div');
  wrap.id = 'vbOv';
  wrap.innerHTML =
    '<canvas width="256" height="144"></canvas><div class="vbsc"></div><div class="vbmsg" hidden></div><button type="button" class="vbx" aria-label="Quit the game">✕</button>';
  document.body.appendChild(wrap);
  const cvs = wrap.querySelector('canvas'),
    c = cvs.getContext('2d');
  c.imageSmoothingEnabled = false;
  VB = {
    wrap,
    cvs,
    c,
    lead,
    crowd: S.heroes.filter(h => h !== lead).slice(0, 4),
    p: { x: 64, h: 0, vy: 0, cd: 0 },
    a: { x: 192, h: 0, vy: 0, cd: 0, think: 0, tx: 192 },
    b: { x: 64, y: 50, vx: 0, vy: 0 },
    sc: [0, 0],
    serve: 0,
    state: 'serve',
    t: 0,
    msg: '',
    msgT: 0,
    keys: {},
    touch: null,
    cheer: 0,
    raf: 0,
  };
  S.vbOn = true;
  vbServe(0);
  const place = () => {
    const r = cv.getBoundingClientRect();
    Object.assign(wrap.style, {
      left: r.left + 'px',
      top: r.top + 'px',
      width: r.width + 'px',
      height: r.height + 'px',
    });
  };
  place();
  VB.place = place;
  const pt = e => {
    const r = cvs.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 256, y: ((e.clientY - r.top) / r.height) * 144 };
  };
  cvs.addEventListener('pointerdown', e => {
    e.preventDefault();
    cvs.setPointerCapture(e.pointerId);
    if (VB.state === 'over') {
      vbEnd();
      return;
    }
    VB.touch = pt(e);
    vbJump(VB.p);
  });
  cvs.addEventListener('pointermove', e => {
    if (VB && VB.touch) VB.touch = pt(e);
  });
  const up = () => {
    if (VB) VB.touch = null;
  };
  cvs.addEventListener('pointerup', up);
  cvs.addEventListener('pointercancel', up);
  wrap.querySelector('.vbx').onclick = () => vbEnd(true);
  VB.say = [
    'Bobby: Alright, let’s see what you’ve got!',
    'Bobby: Don’t go easy on me, now.',
    'Bobby: Winner buys the lemonade.',
  ][Math.floor(Math.random() * 3)];
  VB.msg = VB.say;
  VB.msgT = 160;
  const loop = () => {
    if (!VB) return;
    vbStep();
    vbDraw();
    VB.raf = requestAnimationFrame(loop);
  };
  loop();
}
function vbServe(side) {
  const B = VB.b;
  B.x = side ? 192 : 64;
  B.y = 40;
  B.vx = side ? -0.2 : 0.2;
  B.vy = 0;
  VB.state = 'serve';
  VB.t = 0;
  VB.serve = side;
}
function vbJump(P) {
  if (P.h <= 0.01) {
    P.vy = 3.3;
    SND.fx('tick');
  }
}
const VB_Y = 124,
  VB_NETTOP = 90;
function vbHit(P, side) {
  const B = VB.b,
    cx = P.x,
    cy = VB_Y - P.h - 9,
    dx = B.x - cx,
    dy = B.y - cy,
    d = Math.hypot(dx, dy);
  if (d > 12 || P.cd > 0) return;
  const nx = dx / (d || 1),
    ny = dy / (d || 1),
    air = P.h > 4;
  let sp = 3.4 + (air ? 0.5 : 0);
  B.vx = nx * sp + side * (air ? 1.6 : 0.9);
  B.vy = Math.min(ny * sp, -2.4);
  if (air && Math.abs(P.x - 128) < 40 && B.y < VB_NETTOP) {
    B.vx = side * 3.6;
    B.vy = -0.6;
  } /* a spike at the net */
  B.x = cx + nx * 12.5;
  B.y = cy + ny * 12.5;
  P.cd = 10;
  if (side === 1) VB.a.err = (Math.random() - 0.5) * 40 * (air ? 1.5 : 1);
  else VB.a.err = 0;
  VB.state = 'play';
  SND.fx('confirm');
}
function vbStep() {
  const V = VB,
    P = V.p,
    A = V.a,
    B = V.b;
  V.t++;
  if (V.msgT > 0) V.msgT--;
  if (V.state === 'over') {
    V.cheer += 0.1;
    return;
  }
  if (V.state === 'point') {
    if (--V.pause <= 0) vbServe(V.serve);
    return;
  }
  /* you */
  let mv = 0;
  if (V.keys.ArrowLeft || V.keys.KeyA) mv = -1;
  if (V.keys.ArrowRight || V.keys.KeyD) mv = 1;
  if (V.touch && Math.abs(V.touch.x - P.x) > 3) mv = Math.sign(V.touch.x - P.x);
  P.x = Math.max(8, Math.min(121, P.x + mv * 2));
  /* Bobby: guess where the ball comes down and get under it, a touch to the right so it goes back over */
  if (--A.think <= 0) {
    A.think = 6;
    let x = B.x,
      y = B.y,
      vx = B.vx,
      vy = B.vy;
    for (let k = 0; k < 160 && y < VB_Y - 14; k++) {
      vy += 0.09;
      x += vx;
      y += vy;
      if (x < 3 || x > 253) vx = -vx;
    }
    A.tx =
      ((B.vx > 0 || B.x > 128) && V.state !== 'serve') || V.serve === 1
        ? Math.max(136, Math.min(248, x + 5 + (A.err || 0)))
        : 192;
  }
  A.x += Math.max(-1.35, Math.min(1.35, A.tx - A.x));
  A.x = Math.max(135, Math.min(248, A.x));
  if (Math.abs(B.x - A.x) < 16 && B.y > VB_Y - 64 && B.y < VB_Y - 26 && B.vy > 0 && Math.random() < 0.18) vbJump(A);
  for (const Q of [P, A]) {
    if (Q.h > 0 || Q.vy > 0) {
      Q.h += Q.vy;
      Q.vy -= 0.17;
      if (Q.h <= 0) {
        Q.h = 0;
        Q.vy = 0;
      }
    }
    if (Q.cd > 0) Q.cd--;
  }
  /* ball */
  if (V.state === 'serve' && V.t < 40) return;
  B.vy += 0.09;
  B.x += B.vx;
  B.y += B.vy;
  if (B.x < 3) {
    B.x = 3;
    B.vx = -B.vx * 0.8;
  }
  if (B.x > 253) {
    B.x = 253;
    B.vx = -B.vx * 0.8;
  }
  if (B.y + 3 > VB_NETTOP && Math.abs(B.x - 128) < 4) {
    B.vx = -B.vx * 0.6 || (B.x < 128 ? -1 : 1);
    B.x = B.x < 128 ? 124 : 132;
  }
  if (B.y < VB_NETTOP && B.y + 3 >= VB_NETTOP - 1 && Math.abs(B.x - 128) < 3 && B.vy > 0) {
    B.vy = -B.vy * 0.6;
  }
  vbHit(P, 1);
  vbHit(A, -1);
  if (B.y >= VB_Y - 3) {
    const winner = B.x < 128 ? 1 : 0;
    V.sc[winner]++;
    V.serve = winner;
    V.state = 'point';
    V.pause = 80;
    B.y = VB_Y - 3;
    if (winner === 0) {
      V.cheer = 1;
      SND.fx('catch');
      V.msg = pick(['Point! The party goes wild.', 'Nice! Right on the line.', 'Bobby: Well, I’ll be!']);
    } else {
      SND.fx('back');
      V.msg = pick(['Bobby: Ha! Still got it.', 'Bobby: Too slow, kid.', 'Bobby scores. He does a little jig.']);
    }
    V.msgT = 80;
    if (V.sc[winner] >= 7) {
      V.state = 'over';
      const R = (S.flags.vball = S.flags.vball || { w: 0, l: 0 });
      if (winner === 0) {
        R.w++;
        V.msg = 'You win! Bobby tips his hat: “Rematch tomorrow.”';
        SND.jingle('victory', 5200);
      } else {
        R.l++;
        V.msg = 'Bobby wins! “Runner-up cup’s got company now.”';
      }
      V.msgT = 9999;
      saveGame();
    }
  }
}
function vbDraw() {
  const V = VB,
    c = V.c,
    P = V.p,
    A = V.a,
    B = V.b;
  V.place();
  c.fillStyle = '#6ab0e8';
  c.fillRect(0, 0, 256, 144);
  c.fillStyle = '#8ac4f0';
  c.fillRect(0, 40, 256, 30);
  c.fillStyle = '#f0f0f8';
  for (const [x, y, w] of [
    [30, 18, 26],
    [150, 12, 34],
    [210, 26, 20],
  ]) {
    const ox = ((x + V.t * 0.05) % 290) - 20;
    c.fillRect(ox, y, w, 4);
    c.fillRect(ox + 4, y - 3, w - 8, 3);
  }
  c.fillStyle = '#6a9a4a';
  c.fillRect(0, 96, 256, 10);
  c.fillStyle = '#8a5a2e';
  for (let x = 4; x < 256; x += 14) c.fillRect(x, 96, 2, 10);
  c.fillRect(0, 99, 256, 1);
  c.fillStyle = '#5aa83a';
  c.fillRect(0, 106, 256, 38);
  c.fillStyle = '#e8d4a0';
  c.fillRect(10, 118, 236, 12);
  c.fillStyle = '#ffffff';
  c.fillRect(10, 118, 236, 1);
  c.fillRect(10, 129, 236, 1);
  /* the net */
  c.fillStyle = '#6a6a74';
  c.fillRect(127, VB_NETTOP - 4, 2, VB_Y - VB_NETTOP + 4);
  c.fillStyle = 'rgba(30,30,40,.55)';
  for (let y = VB_NETTOP; y < VB_Y - 12; y += 3) c.fillRect(124, y, 8, 1);
  for (let x = 124; x <= 132; x += 2) c.fillRect(x, VB_NETTOP, 1, VB_Y - VB_NETTOP - 12);
  c.fillStyle = '#ffffff';
  c.fillRect(123, VB_NETTOP - 1, 10, 2);
  /* players */
  c.fillStyle = 'rgba(0,0,0,.25)';
  for (const Q of [P, A]) {
    c.beginPath();
    c.ellipse(Q.x, VB_Y + 1, 5 - Math.min(3, Q.h / 10), 1.5, 0, 0, 7);
    c.fill();
  }
  drawSprite(c, heroSpr(V.lead), Math.round(P.x), Math.round(VB_Y - P.h), { flip: true });
  drawSprite(c, NPCSPR.bobby, Math.round(A.x), Math.round(VB_Y - A.h), {});
  /* the party cheering from the sideline */
  V.crowd.forEach((h, i) => {
    const j = V.cheer > 0 ? Math.round(Math.abs(Math.sin(V.t * 0.25 + i)) * 3 * Math.min(1, V.cheer)) : 0;
    drawSprite(c, heroSpr(h), 18 + i * 16, 143 - j, { flip: true });
  });
  V.cheer = Math.max(0, V.cheer - 0.01);
  /* ball */
  c.fillStyle = 'rgba(0,0,0,.2)';
  c.beginPath();
  c.ellipse(B.x, VB_Y + 1, 3, 1, 0, 0, 7);
  c.fill();
  c.fillStyle = '#fffaf0';
  c.beginPath();
  c.arc(B.x, B.y, 3, 0, 7);
  c.fill();
  c.fillStyle = '#e8c048';
  c.fillRect(Math.round(B.x) - 3, Math.round(B.y), 6, 1);
  c.fillStyle = '#3a6ac8';
  c.fillRect(Math.round(B.x), Math.round(B.y) - 3, 1, 6);
  /* score and messages */
  const sc = `${V.lead.name} ${V.sc[0]} – ${V.sc[1]} Bobby`;
  if (V._sc !== sc) {
    V._sc = sc;
    V.wrap.querySelector('.vbsc').textContent = sc;
  }
  let m =
    V.msgT > 0
      ? V.msg
      : V.t < 300 && V.sc[0] + V.sc[1] === 0
        ? 'Drag to move · tap to jump (← → and Space on a keyboard)'
        : '';
  if (V.state === 'over') m = V.msg + ' Tap to finish.';
  if (V._m !== m) {
    V._m = m;
    const e = V.wrap.querySelector('.vbmsg');
    e.textContent = m;
    e.hidden = !m;
  }
}
function vbEnd(quit) {
  if (!VB) return;
  cancelAnimationFrame(VB.raf);
  VB.wrap.remove();
  const V = VB;
  VB = null;
  S.vbOn = false;
  if (quit && V.state !== 'over') say('Bobby: Calling it? Fair enough. Net’s not going anywhere.');
  renderMenu();
}
window.addEventListener(
  'keydown',
  e => {
    if (!VB) return;
    if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) VB.keys[e.code] = true;
    if (['Space', 'ArrowUp', 'KeyW', 'Enter', 'KeyZ'].includes(e.code)) {
      if (VB.state === 'over') vbEnd();
      else vbJump(VB.p);
    }
    if (e.code === 'Escape') vbEnd(true);
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true
);
window.addEventListener(
  'keyup',
  e => {
    if (!VB) return;
    VB.keys[e.code] = false;
    e.stopImmediatePropagation();
  },
  true
);

hook(
  'sndPick',
  'v3.159: the game itself: a side view, you on the left…',
  sp7 =>
    function () {
      if (S && S.vbOn) return 'town';
      return sp7();
    }
);
// #endregion
