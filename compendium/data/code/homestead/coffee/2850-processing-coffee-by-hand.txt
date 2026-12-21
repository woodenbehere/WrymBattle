/* ================= v3.235: processing coffee by hand — a general step runner (shared with the roaster), and the coffee steps ================= */
let PRG = null;
// #region run a list of steps in the overlay; cfg: {title, steps:[keys],…
/* run a list of steps in the overlay. cfg: title (shown before the step), leave (the ✕ button's label), steps (keys),
   defs ({key: step}), scoreOr (count a step with no score as this; otherwise such steps are left out),
   finish(quality) -> {lines, head, note, btn, ...}, summary(c, over, t) (draw the result card's middle instead of the
   lines), bg (the room behind the card), close(done, quit). The coffee steps, the roaster and the sugar mill all use it. */
function prRun(cfg) {
  if (PRG) return;
  const w = document.createElement('div');
  w.id = 'smOv';
  w.innerHTML = `<canvas width="768" height="432"></canvas><div class="vbsc"></div><div class="smteach"></div><div class="vbmsg" hidden></div><div class="smbtns"></div><button type="button" class="vbx" aria-label="${esc(cfg.leave || 'Leave')}">✕</button>`;
  document.body.appendChild(w);
  const cvs = w.querySelector('canvas'),
    c = cvs.getContext('2d');
  PRG = { cfg, w, cvs, c, steps: cfg.steps.slice(), i: -1, s: null, scores: [], t: 0, raf: 0 };
  S.smOn = true;
  const place = () => {
    const r = cv.getBoundingClientRect();
    Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  };
  place();
  PRG.place = place;
  addEventListener('resize', place);
  const pt = e => {
    const r = cvs.getBoundingClientRect(),
      sc = Math.min(r.width / 256, r.height / 144),
      ox = r.left + (r.width - 256 * sc) / 2,
      oy = r.top + (r.height - 144 * sc) / 2;
    return { x: (e.clientX - ox) / sc, y: (e.clientY - oy) / sc };
  };
  cvs.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (!PRG || !PRG.s) return;
    if (PRG.over) return prEnd();
    const D = PRG.cfg.defs[PRG.steps[PRG.i]];
    if (D.tap && !PRG.s.done) {
      const p = pt(e);
      D.tap(PRG.s, p.x, p.y);
    }
  });
  w.querySelector('.vbx').addEventListener('click', () => prEnd(true));
  const bb = w.querySelector('.smbtns');
  const hold = (v, e) => {
    const b = e.target.closest('button');
    if (!b || !PRG || !PRG.s) return;
    if (b.dataset.h) {
      PRG.s.hold = v;
      b.classList.toggle('on', v);
    }
  };
  bb.addEventListener('pointerdown', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || !PRG || !PRG.s) return;
    e.preventDefault();
    if (PRG.over) {
      if (b.dataset.a === 'close') prEnd();
      return;
    }
    if (b.dataset.h) {
      hold(true, e);
      return;
    }
    const D = PRG.cfg.defs[PRG.steps[PRG.i]];
    if (D.act && !PRG.s.done) D.act(PRG.s, b.dataset.a, PRG);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) bb.addEventListener(ev, e => hold(false, e));
  prNext();
  let last = performance.now();
  const loop = now => {
    if (!PRG) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    try {
      prTick(dt);
      prDraw();
    } catch (e) {
      errNote(e, 'proc:loop');
    }
    PRG.raf = requestAnimationFrame(loop);
  };
  PRG.raf = requestAnimationFrame(loop);
}
function prNext() {
  const G = PRG;
  if (G.s && G.cfg.scoreOr != null) G.scores.push(G.s.score || G.cfg.scoreOr);
  else if (G.s && G.s.score != null) G.scores.push(G.s.score);
  G.i++;
  if (G.i >= G.steps.length) return prFinish();
  const D = G.cfg.defs[G.steps[G.i]];
  G.s = {};
  D.init(G.s, G);
  const n = G.steps.length;
  G.w.querySelector('.vbsc').textContent =
    `${G.cfg.title ? G.cfg.title + ' · ' : ''}Step ${G.i + 1} of ${n} · ${D.title}`;
  G.w.querySelector('.smteach').textContent = D.teach;
  G.lastBtns = '';
  prBtns();
}
function prBtns() {
  const G = PRG,
    D = G.cfg.defs[G.steps[G.i]];
  if (!D) return;
  if (!D.btns) {
    if (G.lastBtns !== '-') {
      G.lastBtns = '-';
      G.w.querySelector('.smbtns').innerHTML = '';
    }
    return;
  }
  const L = D.btns(G.s),
    sig = JSON.stringify(L) + (G.s.done ? 1 : 0);
  if (sig === G.lastBtns) return;
  G.lastBtns = sig;
  G.w.querySelector('.smbtns').innerHTML = L.map(
    ([a, l, dis, h]) =>
      `<button type="button" class="btn" data-a="${a}"${h ? ' data-h="1"' : ''}${dis || G.s.done ? ' disabled' : ''}>${esc(l)}</button>`
  ).join('');
}
function prTick(dt) {
  const G = PRG;
  G.t += dt;
  if (G.over) return;
  const s = G.s,
    D = G.cfg.defs[G.steps[G.i]];
  if (!s) return;
  D.update(s, dt, G);
  const m = G.w.querySelector('.vbmsg');
  if (s.msg) {
    m.textContent = s.msg;
    m.hidden = false;
    s.msgT = 2.6;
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
      prNext();
      return;
    }
  }
  prBtns();
}
function prDraw() {
  const G = PRG,
    c = G.c;
  c.setTransform(3, 0, 0, 3, 0, 0);
  c.imageSmoothingEnabled = true;
  if (G.over) return prDrawSummary(c);
  const D = G.cfg.defs[G.steps[G.i]];
  if (D && G.s) D.draw(c, G.s, G.t, G);
}
function prFinish() {
  const G = PRG,
    q = G.scores.length ? G.scores.reduce((a, b) => a + b, 0) / G.scores.length : 0.5,
    r = G.cfg.finish(q, G) || {};
  G.over = { q, ...r };
  G.w.querySelector('.vbsc').textContent = r.head || 'Done';
  G.w.querySelector('.smteach').textContent = r.note || '';
  G.w.querySelector('.smbtns').innerHTML =
    `<button type="button" class="btn" data-a="close">${esc(r.btn || 'Done')}</button>`;
}
function prDrawSummary(c) {
  const G = PRG,
    O = G.over,
    t = G.t;
  (G.cfg.bg || smRoomBg)(c, t);
  smRR(c, 40, 20, 176, 96, 6, 'rgba(20,12,16,.82)', '#c8a040', 1);
  const stars = O.q > 0.85 ? 3 : O.q > 0.6 ? 2 : 1;
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(104 + i * 24, 36);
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
  if (G.cfg.summary) G.cfg.summary(c, O, t);
  let y = 56;
  for (const [l, col] of O.lines || []) {
    smLabel(c, l, 128, y, col || '#ffffff', 6.5);
    y += 11;
  }
  if (O.art) O.art(c, t);
}
function prEnd(quit) {
  const G = PRG;
  if (!G) return;
  cancelAnimationFrame(G.raf);
  removeEventListener('resize', G.place);
  G.w.remove();
  PRG = null;
  S.smOn = false;
  if (G.cfg.close) G.cfg.close(!!G.over, quit);
  renderMenu();
  BIGART = null;
  try {
    repaintLost();
  } catch (e) {
    errNote(e, 'proc:end');
  }
}
layer('tickClock', 'proc-minigame', function (next, dt) {
  if (PRG) return;
  return next(dt);
});

// #endregion
// #region the grove scenery behind the coffee steps
/* the grove scenery behind the coffee steps */
function gcBg(c, t) {
  c.fillStyle = '#8ac8e8';
  c.fillRect(0, 0, 256, 144);
  c.fillStyle = '#a8d8f0';
  c.fillRect(0, 0, 256, 30);
  for (let i = 0; i < 14; i++) {
    const x = i * 20 - 6,
      h = 40 + ((i * 7) % 18);
    c.fillStyle = '#4a3420';
    c.fillRect(x + 8, 58 - h * 0.2, 3, 40);
    for (let k = 0; k < 6; k++)
      smEll(
        c,
        x + 10 + Math.sin(k * 2 + i) * 8,
        58 - h + k * 5,
        10,
        6,
        ['#1e4a1c', '#2a5a22', '#36702a'][(k + i) % 3],
        false
      );
  }
  c.fillStyle = '#5a8a3a';
  c.fillRect(0, 92, 256, 52);
  for (let i = 0; i < 60; i++) {
    c.fillStyle = i % 2 ? '#4a7a30' : '#6a9a48';
    c.fillRect((i * 41) % 256, 94 + ((i * 17) % 48), 1, 3);
  }
}
// #endregion
// #region a coffee branch: paired leaves and clusters of cherries
/* a coffee branch: paired leaves and clusters of cherries */
function gcBranch(c, cherries, t) {
  smLine(
    c,
    [
      [0, 52],
      [60, 48],
      [130, 50],
      [200, 44],
      [256, 46],
    ],
    '#6a5030',
    3
  );
  smLine(
    c,
    [
      [0, 52],
      [60, 48],
      [130, 50],
      [200, 44],
      [256, 46],
    ],
    '#8a6a40',
    1
  );
  for (let i = 0; i < 9; i++) {
    const x = 14 + i * 28,
      y = 48 + Math.sin(i) * 2;
    for (const d of [-1, 1]) {
      c.save();
      c.translate(x, y);
      c.rotate(d * 0.5 + Math.sin(t + i) * 0.05);
      smEll(c, 0, d * -10, 5, 11, i % 2 ? '#2a6a2a' : '#327a30', '#1a3a18', 0.5);
      smLine(
        c,
        [
          [0, 0],
          [0, d * -19],
        ],
        '#4a8a3a',
        0.4
      );
      c.restore();
    }
  }
  for (const q of cherries) {
    if (q.gone) continue;
    const col = { r: '#c8182a', d: '#7a0a1a', g: '#5aa040', y: '#e0c040', o: '#e8702a' }[q.k];
    smCirc(c, q.x, q.y + (q.fall || 0), 4, col);
    c.fillStyle = 'rgba(255,255,255,.45)';
    c.fillRect(q.x - 2, q.y - 2 + (q.fall || 0), 1.4, 1.2);
    c.fillStyle = '#3a2414';
    c.fillRect(q.x - 0.5, q.y - 4.5 + (q.fall || 0), 1, 1);
  }
}
const GC_STEPS = {
  pick: {
    title: 'Selective picking',
    teach:
      'Coffee cherries on one branch ripen at different times. Pick only the deep red ones; green, yellow and orange cherries are not ripe and make a sour, grassy cup. Real pickers go over the same bush again and again.',
    init(s) {
      const kinds = 'rrrrrrrrrgggyyoo'.split(''),
        N = kinds.length;
      s.ch = [];
      for (let i = 0; i < N; i++) {
        const k = kinds.splice(Math.floor(Math.random() * kinds.length), 1)[0];
        s.ch.push({ x: 22 + i * 14, y: 60 + (i % 3) * 9, k });
      }
      s.good = 0;
      s.bad = 0;
      s.reds = s.ch.filter(q => q.k === 'r').length;
    },
    tap(s, x, y) {
      const q = s.ch.find(q => !q.gone && Math.hypot(x - q.x, y - q.y) < 6);
      if (!q) return;
      if (q.k === 'r') {
        q.gone = true;
        s.good++;
      } else {
        s.bad++;
        s.msg = q.k === 'g' ? 'Still green! Leave it to ripen.' : 'Not quite ripe yet. Only the deep red ones.';
        q.shake = 0.4;
      }
      if (s.good >= s.reds) {
        s.score = Math.max(0.2, 1 - s.bad * 0.15);
        s.end = s.bad
          ? `A full basket, with ${s.bad} unripe pick${s.bad > 1 ? 's' : ''} caught in time.`
          : 'Every cherry perfectly ripe. A picker’s pick!';
        s.done = 1.3;
      }
    },
    update(s, dt) {
      for (const q of s.ch) if (q.shake) q.shake = Math.max(0, q.shake - dt);
    },
    draw(c, s, t) {
      gcBg(c, t);
      c.save();
      c.translate(0, 0);
      gcBranch(
        c,
        s.ch.map(q => ({ ...q, x: q.x + (q.shake ? Math.sin(t * 60) * 1.5 : 0) })),
        t
      );
      c.restore();
      smRR(c, 180, 100, 60, 30, 4, '#a8804a');
      smRR(c, 183, 102, 54, 10, 3, '#8a6a3a', false);
      for (let i = 0; i < s.good; i++)
        smCirc(c, 188 + ((i * 7) % 46), 106 + Math.floor(i / 7) * 3, 2.5, '#c8182a', false);
      smLabel(c, `Red cherries: ${s.good}/${s.reds}`, 210, 124, '#f4ecd8', 5);
    },
  },
  method: {
    title: 'Choose a method',
    teach:
      'Washed: strip off the fruit, let the beans ferment a day in water, wash them clean and dry them. Bright and clean in the cup. Natural: dry the whole cherries in the sun, then knock the dried fruit off. Sweet and fruity.',
    init(s) {
      s.pick = null;
    },
    btns: s => [
      ['w', 'Washed', false],
      ['n', 'Natural', false],
    ],
    act(s, a, G) {
      s.pick = a;
      const rest = a === 'w' ? ['depulp', 'ferment', 'wash', 'dryw'] : ['spread', 'dryn'];
      G.steps.splice(G.i + 1, 0, ...rest);
      G.method = a;
      s.score = null;
      s.end = a === 'w' ? 'Washed it is. To the depulper!' : 'Natural it is. Out to the drying beds!';
      s.done = 0.9;
    },
    update() {},
    draw(c, s, t) {
      gcBg(c, t);
      smRR(c, 30, 30, 90, 70, 6, 'rgba(244,236,216,.92)', '#8a6a3a', 1);
      smRR(c, 136, 30, 90, 70, 6, 'rgba(244,236,216,.92)', '#8a6a3a', 1);
      smLabel(c, 'Washed', 75, 40, '#2a5a8a', 7);
      for (let i = 0; i < 6; i++) smEll(c, 52 + i * 9, 62, 3.5, 2.2, '#e8d8a8', '#8a7a4a', 0.4);
      for (let k = 0; k < 3; k++)
        smLine(
          c,
          [
            [44 + k * 22, 78],
            [56 + k * 22, 80],
          ],
          '#5a9ac0',
          1.2
        );
      smLabel(c, 'clean · bright', 75, 92, '#3a2a1a', 5);
      smLabel(c, 'Natural', 181, 40, '#8a2a20', 7);
      for (let i = 0; i < 6; i++) smCirc(c, 158 + i * 9, 64, 3.6, i % 2 ? '#5a1a14' : '#7a2a1a');
      smCirc(c, 214, 46, 6, '#ffd34a', false);
      smLabel(c, 'sweet · fruity', 181, 92, '#3a2a1a', 5);
    },
  },
  depulp: {
    title: 'Pulp',
    teach:
      'Each cherry holds two beans inside a sweet fruit. The depulper’s spiked drum squeezes the beans out. Turn steadily: too fast and the beans get nicked.',
    init(s) {
      s.sp = 0;
      s.prog = 0;
      s.tot = 0;
      s.inb = 0;
      s.ang = 0;
    },
    btns: s => [['crank', 'Turn the crank (hold)', false, 1]],
    update(s, dt) {
      s.sp += (s.hold ? 0.8 : -0.6) * dt;
      s.sp = Math.max(0, Math.min(1, s.sp));
      s.ang += s.sp * dt * 7;
      s.tot += dt;
      const ok = s.sp > 0.4 && s.sp < 0.75;
      if (ok) {
        s.inb += dt;
        s.prog = Math.min(1, s.prog + dt * 0.14);
      }
      if (s.sp > 0.9) s.msg = 'Easy! Too fast nicks the beans.';
      if (s.prog >= 1 && !s.done) {
        s.score = Math.min(1, (s.inb / Math.max(1, s.tot)) * 1.3);
        s.end = 'A pail of slippery beans, and a heap of red pulp for the compost.';
        s.done = 1.2;
      }
    },
    draw(c, s, t) {
      gcBg(c, t);
      const cx = 110,
        cy = 66;
      smPoly(
        c,
        [
          [cx - 30, 30],
          [cx + 30, 30],
          [cx + 14, 50],
          [cx - 14, 50],
        ],
        '#8a6a3a'
      );
      for (let i = 0; i < 8; i++) smCirc(c, cx - 20 + i * 6, 34, 3.4, '#c8182a');
      smRR(c, cx - 34, 48, 68, 40, 4, '#6a6a74');
      smCirc(c, cx, 68, 15, '#9a9aa8');
      for (let i = 0; i < 10; i++) {
        const a = s.ang + (i / 10) * Math.PI * 2;
        smCirc(c, cx + Math.cos(a) * 13, 68 + Math.sin(a) * 13, 1.2, '#3a3a44', false);
      }
      const gx = cx + 46,
        gy = 62;
      smCirc(c, gx, gy, 14, '#3a3a44');
      smCirc(c, gx, gy, 11, '#6a6a74');
      for (let i = 0; i < 4; i++) {
        const a = s.ang + (i * Math.PI) / 2;
        smLine(
          c,
          [
            [gx, gy],
            [gx + Math.cos(a) * 11, gy + Math.sin(a) * 11],
          ],
          '#3a3a44',
          1.5
        );
      }
      const hx = gx + Math.cos(s.ang) * 10,
        hy = gy + Math.sin(s.ang) * 10;
      smRR(c, hx - 1.5, hy - 5, 3, 8, 1, '#a8703a');
      smRR(c, cx - 40, 98, 26, 14, 3, '#8a8a96');
      for (let i = 0; i < Math.floor(s.prog * 8); i++) smEll(c, cx - 35 + i * 3, 104, 1.8, 1.2, '#e8d8a8', false);
      smPoly(
        c,
        [
          [cx + 16, 100],
          [cx + 40, 100],
          [cx + 44, 112],
          [cx + 12, 112],
        ],
        '#a8283a'
      );
      for (let i = 0; i < s.prog * 10; i++) smCirc(c, cx + 18 + i * 2.4, 104 - (i % 3), 1.6, '#c8283a', false);
      smGauge(c, 6, 24, 66, s.sp, 0.4, 0.75, 'Crank speed');
      smGauge(c, 184, 58, 66, s.prog, 0, 0, 'Cherries pulped');
    },
  },
  ferment: {
    title: 'Ferment',
    teach:
      'The beans rest in a tank of water while the last sticky fruit layer (the mucilage) breaks down. Rub a handful: slimy means not yet; gritty and clean, like pebbles, means ready. Too long and the coffee tastes sour.',
    init(s) {
      s.h = 0;
      s.rub = null;
    },
    btns: s => [
      ['rub', 'Rub a handful', false],
      ['drain', 'Drain the tank', false],
    ],
    act(s, a) {
      if (a === 'rub') {
        s.rub =
          s.h < 16
            ? 'Slimy and slippery. Not yet.'
            : s.h < 30
              ? 'Gritty, like clean pebbles. Ready!'
              : 'They smell sour… too long!';
        s.msg = s.rub;
      }
      if (a === 'drain') {
        s.score = s.h >= 16 && s.h < 30 ? 1 : s.h < 16 ? 0.45 : 0.4;
        s.end =
          s.h >= 16 && s.h < 30
            ? `Drained after ${Math.round(s.h)} hours. Perfect.`
            : s.h < 16
              ? `Drained after ${Math.round(s.h)} hours. Still a bit slimy; the washing will take longer.`
              : `Drained after ${Math.round(s.h)} hours. A little sour.`;
        s.done = 1.3;
      }
    },
    update(s, dt) {
      if (!s.done) s.h += dt * 3;
      if (s.h > 44 && !s.done) {
        s.score = 0.3;
        s.end = 'The tank went sour while you waited. Drain sooner next time.';
        s.done = 1.3;
      }
    },
    draw(c, s, t) {
      gcBg(c, t);
      const cx = 118;
      smRR(c, cx - 50, 44, 100, 60, 3, '#8a8a7a');
      smRR(c, cx - 46, 48, 92, 52, 2, '#4a5a4a', false);
      c.fillStyle = smMix('#6a8a7a', '#8a8a5a', Math.min(1, s.h / 40));
      c.fillRect(cx - 46, 56, 92, 44);
      for (let i = 0; i < 40; i++)
        smEll(c, cx - 42 + ((i * 13) % 84), 90 - Math.floor(i / 8) * 4, 2.2, 1.3, '#e8d8a8', false);
      for (let k = 0; k < 6; k++) {
        const u = (t * 0.6 + k / 6) % 1;
        smCirc(c, cx - 36 + k * 14, 96 - u * 40, 0.8 + u, 'rgba(255,255,255,.3)', false);
      }
      smCirc(c, 214, 46, 16, '#f4ecd8', '#3a2418', 1);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        smLine(
          c,
          [
            [214 + Math.cos(a) * 13, 46 + Math.sin(a) * 13],
            [214 + Math.cos(a) * 15, 46 + Math.sin(a) * 15],
          ],
          '#3a2418',
          0.6
        );
      }
      const ha = (s.h / 24) * Math.PI * 2 - Math.PI / 2;
      smLine(
        c,
        [
          [214, 46],
          [214 + Math.cos(ha) * 11, 46 + Math.sin(ha) * 11],
        ],
        '#c8182a',
        1.2
      );
      smLabel(c, `${Math.round(s.h)} hours`, 214, 70, '#f4ecd8', 6);
    },
  },
  wash: {
    title: 'Wash and float',
    teach:
      'The beans are pushed through a channel of running water. Good beans are heavy and sink; light, damaged ones float. Skim the floaters off, and the rest come out clean.',
    init(s) {
      s.fl = [];
      s.sk = 0;
      s.need = 6;
      s.sp = 0;
    },
    tap(s, x, y) {
      const f = s.fl.find(f => !f.gone && Math.hypot(x - f.x, y - f.y) < 8);
      if (f) {
        f.gone = 0.3;
        s.sk++;
        if (s.sk >= s.need && !s.done) {
          s.score = Math.max(0.4, Math.min(1, 1.2 - s.tt / 25));
          s.end = 'Clean, pale beans in their papery parchment skins.';
          s.done = 1.2;
        }
      }
    },
    update(s, dt) {
      s.tt = (s.tt || 0) + dt;
      s.sp -= dt;
      if (s.sp <= 0 && s.fl.filter(f => !f.gone).length < 3 && s.sk + s.fl.filter(f => !f.gone).length < s.need) {
        s.sp = 0.8;
        s.fl.push({ x: 30, y: 58 + Math.random() * 10 });
      }
      for (const f of s.fl) {
        if (!f.gone) {
          f.x += dt * 22;
          if (f.x > 230) {
            f.gone = 0.01;
            s.msg = 'One got away downstream!';
          }
        } else f.gone -= dt;
      }
      s.fl = s.fl.filter(f => !f.gone || f.gone > 0);
    },
    draw(c, s, t) {
      gcBg(c, t);
      smRR(c, 10, 52, 236, 30, 3, '#7a5a38');
      smRR(c, 14, 56, 228, 22, 2, '#6a9ab8', false);
      for (let k = 0; k < 14; k++) {
        const x = ((k * 20 + t * 30) % 228) + 14;
        smLine(
          c,
          [
            [x, 62 + (k % 3) * 4],
            [x + 8, 63 + (k % 3) * 4],
          ],
          '#c8e4f4',
          0.8
        );
      }
      for (let i = 0; i < 30; i++) smEll(c, 18 + ((i * 7.5) % 222), 75, 2, 1.2, '#d8c898', false);
      for (const f of s.fl) {
        c.globalAlpha = f.gone ? f.gone / 0.3 : 1;
        smEll(c, f.x, f.y, 3, 2, '#a89060', '#5a4a2a', 0.5);
        c.globalAlpha = 1;
      }
      smLabel(c, `Floaters skimmed: ${s.sk}/${s.need}`, 128, 40, '#ffffff', 6);
    },
  },
  spread: {
    title: 'Spread the cherries',
    teach:
      'For a natural, the whole cherries are spread thin on raised beds in the sun. Heaped up, they stay wet in the middle and go moldy, so spread every pile out flat.',
    init(s) {
      s.heaps = [{ x: 60 }, { x: 110 }, { x: 160 }, { x: 200 }].map(h => ({ ...h, sp: 0 }));
    },
    tap(s, x, y) {
      const h = s.heaps.find(h => h.sp < 1 && Math.abs(x - h.x) < 20 && y > 50 && y < 90);
      if (h) {
        h.sp = Math.min(1, h.sp + 0.34);
        if (s.heaps.every(h => h.sp >= 1) && !s.done) {
          s.score = 1;
          s.end = 'One thin, even layer. The sun can reach every cherry.';
          s.done = 1.1;
        }
      }
    },
    update() {},
    draw(c, s, t) {
      gcBg(c, t);
      smRR(c, 20, 70, 216, 8, 2, '#8a6a3a');
      for (let x = 26; x < 236; x += 40) {
        smRR(c, x, 78, 4, 24, 1, '#6a4a2a');
      }
      c.fillStyle = '#3a3a3a';
      c.fillRect(22, 68, 212, 2);
      for (const h of s.heaps) {
        const w = 10 + h.sp * 18,
          ht = 12 * (1 - h.sp) + 2;
        for (let i = 0; i < 14; i++) {
          const u = i / 13;
          smCirc(
            c,
            h.x - w + u * w * 2,
            68 - Math.sin(u * Math.PI) * ht + (i % 2),
            2.6,
            i % 3 ? '#c8182a' : '#a8102a',
            false
          );
        }
      }
      smLabel(c, 'Tap each heap to spread it', 128, 40, '#ffffff', 6);
    },
  },
  dryn: {
    title: 'Dry in the sun',
    teach:
      'The cherries dry for weeks in real life, shriveling to dark raisins. Rake and turn them often so they dry evenly and don’t mold, cover them if rain comes, and stop when they’re down to about 11% moisture.',
    init(s) {
      s.m = 60;
      s.mold = 0;
      s.rain = 0;
      s.cov = false;
      s.next = 4;
    },
    btns: s => [
      ['rake', 'Rake and turn', false],
      ['cover', s.cov ? 'Uncover the beds' : 'Cover the beds', false],
      ['stop', 'They’re dry: bag them', false],
    ],
    act(s, a) {
      if (a === 'rake') {
        s.mold = Math.max(0, s.mold - 0.45);
        s.rk = 0.4;
      }
      if (a === 'cover') s.cov = !s.cov;
      if (a === 'stop') {
        const ok = s.m <= 12.5 && s.m >= 9.5;
        s.score = Math.max(0.2, (ok ? 1 : 0.55) - s.mold * 0.3);
        s.end = ok
          ? `Dried to ${s.m.toFixed(1)}%. Rattling, dark and sweet.`
          : s.m > 12.5
            ? `Bagged at ${s.m.toFixed(1)}%. A bit too damp; it may go musty.`
            : `Bagged at ${s.m.toFixed(1)}%. Over-dry and brittle.`;
        s.done = 1.3;
      }
    },
    update(s, dt) {
      s.next -= dt;
      if (s.next <= 0 && !s.rain) {
        s.rain = 4;
        s.next = 9;
        s.msg = 'Rain clouds coming!';
      }
      if (s.rain) {
        s.rain -= dt;
        if (s.rain <= 0) s.rain = 0;
      }
      const wet = s.rain > 0 && s.rain < 3 && !s.cov;
      if (wet) {
        s.m = Math.min(60, s.m + dt * 3);
        s.mold += dt * 0.12;
      } else if (!s.cov) s.m = Math.max(6, s.m - dt * 2.4);
      s.mold = Math.min(1, s.mold + dt * 0.05);
      if (s.rk) s.rk = Math.max(0, s.rk - dt);
      if (s.mold >= 1 && !s.done) {
        s.score = 0.2;
        s.end = 'Mold got into the beds. Rake more often next time.';
        s.done = 1.3;
      }
    },
    draw(c, s, t) {
      gcBg(c, t);
      if (s.rain > 0 && s.rain < 3) {
        c.fillStyle = 'rgba(60,70,90,.35)';
        c.fillRect(0, 0, 256, 144);
        for (let i = 0; i < 40; i++) {
          const x = (i * 29 + t * 60) % 256,
            y = (i * 17 + t * 140) % 140;
          smLine(
            c,
            [
              [x, y],
              [x - 2, y + 6],
            ],
            'rgba(200,220,255,.7)',
            0.6
          );
        }
      } else if (s.rain >= 3) {
        smEll(c, 60 + (4 - s.rain) * 40, 24, 30, 10, '#8a90a0', false);
      }
      smRR(c, 20, 70, 216, 8, 2, '#8a6a3a');
      for (let x = 26; x < 236; x += 40) smRR(c, x, 78, 4, 24, 1, '#6a4a2a');
      const dryp = Math.max(0, Math.min(1, (60 - s.m) / 48)),
        col = smMix('#c8182a', '#3a0a10', dryp);
      for (let i = 0; i < 60; i++)
        smCirc(c, 26 + i * 3.5 + (s.rk ? Math.sin(i + t * 30) : 0), 68 - (i % 2), 2.4 - dryp * 0.6, col, false);
      for (let i = 0; i < s.mold * 20; i++) smCirc(c, 30 + ((i * 37) % 200), 66, 1.4, 'rgba(220,230,200,.8)', false);
      if (s.cov) smRR(c, 18, 56, 220, 10, 2, '#c8b890', '#8a7a5a', 0.6);
      smGauge(c, 6, 24, 66, 1 - (s.m - 6) / 54, 1 - (12.5 - 6) / 54, 1 - (9.5 - 6) / 54, `Moisture ${s.m.toFixed(1)}%`);
      smGauge(c, 184, 58, 66, s.mold, 0, 0.4, 'Mold risk');
    },
  },
  dryw: {
    title: 'Dry the parchment',
    teach:
      'Washed beans still wear a thin papery skin, the parchment. They dry on the beds for a week or two in real life. Cover them when it rains, and stop at about 11% moisture.',
    init(s) {
      s.m = 50;
      s.rain = 0;
      s.cov = false;
      s.next = 3.5;
    },
    btns: s => [
      ['cover', s.cov ? 'Uncover the beds' : 'Cover the beds', false],
      ['stop', 'They’re dry: bag them', false],
    ],
    act(s, a) {
      if (a === 'cover') s.cov = !s.cov;
      if (a === 'stop') {
        const ok = s.m <= 12.5 && s.m >= 9.5;
        s.score = ok ? 1 : 0.55;
        s.end = ok
          ? `Dried to ${s.m.toFixed(1)}%. They rattle like gravel.`
          : s.m > 12.5
            ? `Bagged at ${s.m.toFixed(1)}%. Too damp; it may go musty.`
            : `Bagged at ${s.m.toFixed(1)}%. Over-dry.`;
        s.done = 1.3;
      }
    },
    update(s, dt) {
      s.next -= dt;
      if (s.next <= 0 && !s.rain) {
        s.rain = 4;
        s.next = 8;
        s.msg = 'Rain clouds coming!';
      }
      if (s.rain) {
        s.rain -= dt;
        if (s.rain <= 0) s.rain = 0;
      }
      const wet = s.rain > 0 && s.rain < 3 && !s.cov;
      if (wet) s.m = Math.min(50, s.m + dt * 3);
      else if (!s.cov) s.m = Math.max(6, s.m - dt * 2.6);
    },
    draw(c, s, t) {
      gcBg(c, t);
      if (s.rain > 0 && s.rain < 3) {
        c.fillStyle = 'rgba(60,70,90,.35)';
        c.fillRect(0, 0, 256, 144);
        for (let i = 0; i < 40; i++) {
          const x = (i * 29 + t * 60) % 256,
            y = (i * 17 + t * 140) % 140;
          smLine(
            c,
            [
              [x, y],
              [x - 2, y + 6],
            ],
            'rgba(200,220,255,.7)',
            0.6
          );
        }
      } else if (s.rain >= 3) smEll(c, 60 + (4 - s.rain) * 40, 24, 30, 10, '#8a90a0', false);
      smRR(c, 20, 70, 216, 8, 2, '#8a6a3a');
      for (let x = 26; x < 236; x += 40) smRR(c, x, 78, 4, 24, 1, '#6a4a2a');
      for (let i = 0; i < 60; i++)
        smEll(c, 26 + i * 3.5, 68 - (i % 2), 2, 1.3, smMix('#e8e0c0', '#d8c898', (50 - s.m) / 40), false);
      if (s.cov) smRR(c, 18, 56, 220, 10, 2, '#c8b890', '#8a7a5a', 0.6);
      smGauge(c, 6, 24, 66, 1 - (s.m - 6) / 44, 1 - (12.5 - 6) / 44, 1 - (9.5 - 6) / 44, `Moisture ${s.m.toFixed(1)}%`);
    },
  },
  hull: {
    title: 'Hull and winnow',
    teach:
      'Pounding in the mortar cracks off the dry husk around each bean. Then toss everything in a flat basket in the breeze: the light chaff blows away and the heavy green beans fall back.',
    init(s, G) {
      s.hits = 0;
      s.need = 8;
      s.win = 0;
      s.ph = 0;
      s.nat = G.method === 'n';
    },
    btns: s => (s.hits < s.need ? [['pound', 'Pound!', false]] : [['toss', 'Toss in the breeze (hold)', false, 1]]),
    act(s, a) {
      if (a === 'pound' && s.hits < s.need) {
        s.hits++;
        s.ph = 0.25;
        if (s.hits >= s.need) s.msg = 'Husks cracked. Now winnow!';
      }
    },
    update(s, dt) {
      if (s.ph) s.ph = Math.max(0, s.ph - dt);
      if (s.hits >= s.need && s.hold) {
        s.win = Math.min(1, s.win + dt * 0.35);
      }
      if (s.win >= 1 && !s.done) {
        s.score = 1;
        s.end = 'Clean green coffee beans! Grayish green, hard as pebbles.';
        s.done = 1.2;
      }
    },
    draw(c, s, t) {
      gcBg(c, t);
      const cx = 80;
      smRR(c, cx - 22, 64, 44, 40, 4, '#6a4a2a');
      smEll(c, cx, 64, 22, 6, '#8a6a3a');
      smEll(c, cx, 64, 15, 4, '#3a2414');
      const py = s.ph ? 50 + (0.25 - s.ph) * 60 : 30;
      smRR(c, cx - 4, py - 40, 8, 44, 3, '#a8804a');
      for (let i = 0; i < Math.min(s.hits, 8); i++)
        smLine(
          c,
          [
            [cx - 8 + i * 2, 62],
            [cx - 6 + i * 2, 58],
          ],
          '#e8d8a8',
          0.6
        );
      const bx = 180,
        by = 86 + (s.hold ? Math.sin(t * 14) * 4 : 0);
      smEll(c, bx, by, 32, 8, '#a8804a', '#6a4a2a', 0.8);
      smEll(c, bx, by - 1, 26, 5, '#c8a868', false);
      for (let i = 0; i < 14; i++)
        smEll(
          c,
          bx - 18 + i * 2.6,
          by - 2 - (s.hold ? Math.abs(Math.sin(t * 14 + i)) * 6 : 0),
          1.6,
          1.1,
          '#9aa078',
          false
        );
      if (s.hold)
        for (let i = 0; i < 10; i++) {
          const u = (t * 1.5 + i / 10) % 1;
          smEll(
            c,
            bx + 10 + u * 60,
            by - 10 - u * 30 + Math.sin(i + t * 5) * 4,
            1.6,
            0.6,
            `rgba(232,216,168,${(1 - u).toFixed(2)})`,
            false
          );
        }
      smGauge(c, 6, 24, 66, s.hits / s.need, 0, 0, 'Husks cracked');
      smGauge(c, 184, 24, 66, s.win, 0, 0, 'Chaff blown off');
    },
  },
  sort: {
    title: 'Sort',
    teach:
      'Every bean is checked by eye. Black, broken or bug-bitten beans are picked out: just one bad bean can make a whole pot taste off.',
    init(s) {
      s.b = [];
      const bad = new Set();
      while (bad.size < 6) bad.add(Math.floor(Math.random() * 32));
      for (let i = 0; i < 32; i++)
        s.b.push({
          x: 44 + (i % 8) * 22,
          y: 44 + Math.floor(i / 8) * 16,
          bad: bad.has(i) ? ['black', 'broken', 'bug'][i % 3] : null,
        });
      s.got = 0;
      s.miss = 0;
    },
    tap(s, x, y) {
      const q = s.b.find(q => !q.gone && Math.abs(x - q.x) < 8 && Math.abs(y - q.y) < 6);
      if (!q) return;
      if (q.bad) {
        q.gone = true;
        s.got++;
        if (s.got >= 6 && !s.done) {
          s.score = Math.max(0.3, 1 - s.miss * 0.12);
          s.end = s.miss
            ? 'Sorted, though a few good beans went in the cup too.'
            : 'Every bad bean found. Specialty grade!';
          s.done = 1.2;
        }
      } else {
        s.miss++;
        s.msg = 'That one was fine!';
        q.wig = 0.3;
      }
    },
    update(s, dt) {
      for (const q of s.b) if (q.wig) q.wig = Math.max(0, q.wig - dt);
    },
    draw(c, s, t) {
      gcBg(c, t);
      smRR(c, 30, 34, 196, 72, 4, '#8a6a3a');
      smRR(c, 34, 38, 188, 64, 3, '#c8a868', false);
      for (const q of s.b) {
        if (q.gone) continue;
        const x = q.x + (q.wig ? Math.sin(t * 60) : 0),
          col = q.bad === 'black' ? '#2a2018' : '#a8b088';
        c.save();
        c.translate(x, q.y);
        c.rotate(((q.x * 7) % 5) / 5);
        smEll(c, 0, 0, 5, 3.4, col, '#5a6a4a', 0.5);
        smLine(
          c,
          [
            [-3.5, 0],
            [3.5, 0],
          ],
          q.bad === 'black' ? '#1a1410' : '#7a8a60',
          0.5
        );
        if (q.bad === 'broken') {
          c.fillStyle = '#c8a868';
          c.beginPath();
          c.moveTo(1, -4);
          c.lineTo(6, -4);
          c.lineTo(6, 4);
          c.lineTo(3, 4);
          c.fill();
        }
        if (q.bad === 'bug') {
          smCirc(c, -2, -1, 0.9, '#2a2018', false);
          smCirc(c, 1.5, 1, 0.7, '#2a2018', false);
        }
        c.restore();
      }
      smLabel(c, `Bad beans found: ${s.got}/6`, 128, 118, '#ffffff', 6);
    },
  },
};
function gcStart() {
  const G = grove();
  if (G.cherries < 10) return showDialog(['You need at least 10 pounds of ripe cherries.']);
  const n = Math.min(G.cherries, 30);
  prRun({
    title: 'Coffee',
    steps: ['pick', 'method', 'hull', 'sort'],
    defs: GC_STEPS,
    bg: gcBg,
    finish(q, R) {
      const F = farm(),
        m = R.method || 'w',
        k = m === 'w' ? 'greencoffee_w' : 'greencoffee_n',
        out = Math.max(1, Math.round((n / 5) * (0.85 + 0.3 * q)));
      G.cherries -= n;
      F.crates[k] = (F.crates[k] || 0) + out;
      const first = !G.learned;
      G.learned = true;
      G.method = m;
      G.runs++;
      saveGame();
      return {
        head: first ? 'Your first green coffee!' : 'Batch done',
        lines: [
          [`${n} lbs of cherries became`, '#f4ecd8'],
          [`${out} lbs of ${GOODS[k].n}`, '#d8e8b0'],
          ['about 5 lbs of fruit for every 1 lb of beans', '#c8b898'],
        ],
        note: first
          ? `From now on the grove can process cherries on its own: start a batch at any station, or hire pickers to do it all. The green coffee goes to the farm crates, ready for roasting.`
          : 'Hand-processed beans come out a little better than the crew’s.',
        btn: 'Carry the sacks out',
        art: c => {
          for (let i = 0; i < 3; i++) {
            smRR(c, 96 + i * 22, 96, 16, 16, 4, '#a8885a');
            smCirc(c, 104 + i * 22, 104, 2, '#c8182a', false);
          }
        },
      };
    },
  });
}
// #endregion
