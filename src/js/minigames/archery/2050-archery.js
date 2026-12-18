/* ================= v3.176: archery — bows for the High Cleric, special arrows, and a range at the homestead ================= */
// #region bows: weapons only Ilse can use, and only once she is a High Cleric
/* ---- bows: weapons only Ilse can use, and only once she is a High Cleric ---- */
Object.assign(GEAR, {
  shortbow: { name: 'Shortbow', slot: 'weapon', who: ['white'], promo: true, bow: true, atk: 16, price: 900 },
  longbow: { name: 'Longbow', slot: 'weapon', who: ['white'], promo: true, bow: true, atk: 26, price: 2400 },
  elvenbow: {
    name: 'Elven Bow',
    slot: 'weapon',
    who: ['white'],
    promo: true,
    bow: true,
    atk: 34,
    mag: 6,
    spd: 1,
    price: 5200,
  },
  seraphbow: {
    name: 'Seraph Bow',
    slot: 'weapon',
    who: ['white'],
    promo: true,
    bow: true,
    atk: 44,
    mag: 12,
    price: 9800,
  },
});
function gearOk(it, h) {
  return !!it && it.who.includes(h.key) && (!it.promo || promoted(h.key));
}
function isArcher(h) {
  const g = h && h.eq && GEAR[h.eq.weapon];
  return !!(g && g.bow);
}
// #endregion
// #region arrows: plain ones never run out; the rest are bought or won
/* ---- arrows: plain ones never run out; the rest are bought or won ---- */
const ARROWS = {
  plain: { n: 'Wooden Arrows', d: 'Plain arrows. You never run out.', col: '#c8a060', pow: 1 },
  fire: { n: 'Fire Arrow', elem: 'fire', pow: 1.15, price: 40, col: '#ff7a2a', d: 'Bursts into flame. Fire damage.' },
  frost: { n: 'Frost Arrow', elem: 'ice', pow: 1.15, price: 40, col: '#86e0ff', d: 'Rimed in frost. Ice damage.' },
  storm: {
    n: 'Storm Arrow',
    elem: 'thunder',
    pow: 1.15,
    price: 40,
    col: '#ffe14a',
    d: 'Crackles with lightning. Thunder damage.',
  },
  tide: {
    n: 'Tide Arrow',
    elem: 'water',
    pow: 1.15,
    price: 40,
    col: '#5ab8f2',
    d: 'Hits like a breaking wave. Water damage.',
  },
  holy: {
    n: 'Holy Arrow',
    elem: 'holy',
    pow: 1.25,
    price: 90,
    col: '#fff3c4',
    d: 'Blessed by the Seraph. Holy damage.',
  },
  venom: { n: 'Venom Arrow', pow: 0.9, poison: 0.7, price: 50, col: '#a8f05a', d: 'Poisons the target (70% chance).' },
  pin: {
    n: 'Pinning Arrow',
    pow: 0.8,
    stun: true,
    price: 60,
    col: '#c8c8d8',
    d: 'Pins the target, knocking its next turn back.',
  },
  leech: {
    n: 'Leech Arrow',
    pow: 0.9,
    leech: 0.35,
    price: 70,
    col: '#c84a8a',
    d: 'Heals the archer by about a third of the damage.',
  },
  pierce: {
    n: 'Piercing Arrow',
    pow: 1,
    crit: 0.4,
    price: 60,
    col: '#e8e8f0',
    d: 'Hardened head: 40% chance of a critical hit.',
  },
};
const arrowsHave = () => S.arrows || (S.arrows = {});
function quiverId() {
  const q = S.quiver || 'plain';
  return q !== 'plain' && !(arrowsHave()[q] > 0) ? 'plain' : q;
}
// #endregion
// #region equip screens and the optimiser respect the High Cleric requirement
/* equip screens and the optimiser respect the High Cleric requirement */
// #endregion
// #region (the who-checks in the equip code are rewritten to gearOk by the build step)
/* (the who-checks in the equip code are rewritten to gearOk by the build step) */

// #endregion
// #region battle: Shoot and Quiver for an archer
/* ---- battle: Shoot and Quiver for an archer ---- */
async function shootArrow(h) {
  const id = quiverId(),
    A = ARROWS[id],
    d = S.dragon;
  if (!d || d.dead) return;
  if (id !== 'plain') {
    arrowsHave()[id]--;
  }
  const sx = h.x - 10,
    sy = h.y - 10;
  h.dx = 4;
  await sleep(90);
  SND.fx('tick');
  await tween(Math.max(180, Math.min(340, Math.abs(sx - DX) * 1.4)), p => {
    S.arrowFx = {
      x: sx + (DX - sx) * p,
      y: sy + (DY - sy) * p - Math.sin(p * Math.PI) * 14,
      a: Math.atan2(DY - sy - Math.cos(p * Math.PI) * 14 * Math.PI, DX - sx),
      col: A.col,
    };
  });
  S.arrowFx = null;
  h.dx = 0;
  const crit = Math.random() < (A.crit || 0.1),
    v = h.str * 8.2 * A.pow * rnd(0.88, 1.12) * (crit ? 2 : 1);
  if (A.elem)
    for (let k = 0; k < 14; k++)
      part(DX, DY, { vx: rnd(-60, 60), vy: rnd(-70, 10), g: 80, life: rnd(0.3, 0.6), c: A.col, s: 2 });
  const before = d.hp;
  hitDragon(v, A.elem || null, crit);
  const dealt = Math.max(0, before - d.hp);
  if (A.poison && !d.dead) poisonFoe(d, A.poison);
  if (A.stun && !d.dead) {
    d.atb = 0;
    d.queued = false;
    pop(DX, DY - 18, 'Pinned!', 'lbl');
  }
  if (A.leech && dealt > 0) {
    const hv = Math.min(h.maxhp - h.hp, Math.round(dealt * A.leech));
    if (hv > 0) {
      h.hp += hv;
      pop(h.x, h.y - 12, hv, 'heal');
    }
  }
  if (id !== 'plain' && !(arrowsHave()[id] > 0)) {
    say(`That was ${h.name}’s last ${A.n}. Back to wooden arrows.`);
    S.quiver = 'plain';
  }
  await sleep(160);
}
// #endregion
// #region draw the arrow in flight over the battle scene
/* draw the arrow in flight over the battle scene */
function drawArrowFx(c) {
  const F = S.arrowFx;
  if (!F) return;
  c.save();
  c.translate(Math.round(F.x), Math.round(F.y));
  c.rotate(F.a || 0);
  c.fillStyle = '#8a5a2a';
  c.fillRect(-12, -1, 12, 1);
  c.fillStyle = '#e8e0d0';
  c.fillRect(-13, -2, 3, 1);
  c.fillRect(-13, 1, 3, 1);
  c.fillStyle = F.col;
  c.fillRect(0, -1, 3, 2);
  c.restore();
}

// #endregion
// #region the archery range on the homestead's west lawn: shooting line on the east…
/* ---- the archery range on the homestead's west lawn: shooting line on the east end, targets on the west ---- */
const AR = { rack: [14, 10], line: 12, lane: [4, 13], rows: [9, 10, 11], tx: 3, bale: 2 };
{
  const fb6 = MAPS.farm.build;
  MAPS.farm.build = function () {
    const g = fb6.call(this);
    for (const y of AR.rows) for (let x = AR.lane[0]; x <= AR.lane[1]; x++) if (g[y][x] === 'g') g[y][x] = 'ʔ';
    for (const y of AR.rows) {
      g[y][AR.tx] = 'ʒ';
      if (g[y][AR.bale] === 'g') g[y][AR.bale] = 'ʓ';
    }
    g[AR.rack[1]][AR.rack[0]] = 'ʕ';
    g[AR.rack[1] + 1][AR.rack[0]] = 'ʖ';
    return g;
  };
}
for (const c of 'ʒʓʕʖ') C_BLOCK.add(c);
for (const c of 'ʒʕʖ') BUMP_EXTRA.add(c);
hook(
  'drawExtraTile',
  'v3.176: the archery range on the homestead’s west lawn…',
  de15 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && IM.id === 'farm') || !'ʔʒʓʕʖ'.includes(t)) return de15(t, tx, ty, f, ch);
      const lane = () => {
        f('#b89a62', 0, 0, 16, 16);
        for (let k = 0; k < 6; k++) f('#a8885a', (tx * 7 + ty * 5 + k * 5) % 15, (k * 6 + tx) % 15, 2, 1);
        if (ty === AR.rows[0]) f('#8a7048', 0, 0, 16, 1);
        if (ty === AR.rows[2]) f('#8a7048', 0, 15, 16, 1);
      };
      if (t === 'ʔ') {
        lane();
        if (tx === AR.line) f('#f4f0e6', 7, 0, 2, 16);
        return;
      }
      if (t === 'ʒ') {
        lane();
        f('#4a3018', 3, 10, 2, 6);
        f('#4a3018', 11, 10, 2, 6);
        f('#c8a858', 1, 1, 14, 13);
        f('#a8883a', 1, 12, 14, 2);
        for (const [r, col] of [
          [6, '#f4f0e6'],
          [5, '#2a2a30'],
          [4, '#3a6ac8'],
          [3, '#c8302a'],
          [1, '#ffd34a'],
        ]) {
          for (let y = -r; y <= r; y++) {
            const w = Math.round(Math.sqrt(r * r - y * y));
            f(col, 8 - w, 7 + y, w * 2, 1);
          }
        }
        return;
      }
      if (t === 'ʓ') {
        f('#7ab04a', 0, 0, 16, 16);
        f('#c8a858', 1, 4, 14, 11);
        f('#a8883a', 1, 12, 14, 3);
        f('#e8c878', 2, 5, 12, 1);
        for (let x = 2; x < 14; x += 3) f('#a8883a', x, 7, 1, 5);
        f('#6a5020', 1, 8, 14, 1);
        return;
      }
      if (t === 'ʕ') {
        f('#7ab04a', 0, 0, 16, 16);
        f('#5a3a1e', 2, 2, 2, 13);
        f('#5a3a1e', 12, 2, 2, 13);
        f('#7a4a26', 2, 4, 12, 2);
        f('#7a4a26', 2, 10, 12, 2);
        f('#8a5a2a', 5, 1, 1, 14);
        f('#e8e0d0', 5, 1, 1, 1);
        f('#6a4022', 8, 2, 1, 12);
        f('#c8a060', 10, 1, 1, 13);
        f('#f4f0e6', 4, 7, 1, 1);
        f('#f4f0e6', 9, 6, 1, 1);
        return;
      }
      if (t === 'ʖ') {
        f('#7ab04a', 0, 0, 16, 16);
        f('#6a4426', 2, 5, 12, 9);
        f('#8a5a2e', 2, 5, 12, 2);
        f('#4a3018', 2, 13, 12, 1);
        for (let x = 4; x < 13; x += 2) {
          f('#8a5a2a', x, 1, 1, 5);
          f(['#ff7a2a', '#86e0ff', '#ffe14a', '#a8f05a', '#e8e0d0'][x % 5], x, 0, 1, 2);
        }
        return;
      }
    }
);
{
  layer('interact', 'farm@10380', function (ia14, tx, ty) {
    if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && 'ʒʕʖ'.includes(CASTLE[ty][tx])) {
      arOffer(CASTLE[ty][tx] === 'ʖ');
      return;
    }
    return ia14(tx, ty);
  });
}
function arOffer(shop) {
  const R = S.flags.archery || { best: 0, plays: 0 };
  if (shop) return fletcherOpen();
  askChoice(
    `The archery range. ${R.plays ? `Best score: ${R.best} of 90.` : 'Nine arrows, three distances. Score up to 90.'}`,
    ['Shoot a round', 'Fletcher’s crate', 'How it works', 'Leave']
  ).then(c => {
    if (c === 0) arStart();
    else if (c === 1) fletcherOpen();
    else if (c === 2)
      showDialog([
        'Hold to draw the bow. Let go when the draw meter is in the gold zone: too early and the arrow drops short; hold too long and your arms start to shake.',
        'Drag (or use the arrow keys) to aim. The sight always sways a little, so time your release as it crosses the gold.',
        'Watch the wind flag. It pushes the arrow sideways, more at longer range, so aim into it.',
        'Three arrows at 20, 40 and 60 paces. A score of 50 or more wins special arrows; 70 wins more; 85 wins a bundle of Holy Arrows.',
      ]);
  });
}

// #endregion
// #region the fletcher's crate: bows and arrows for sale
/* ---- the fletcher's crate: bows and arrows for sale ---- */
let FL = null;
function fletcherOpen() {
  if (FL) return;
  const w = document.createElement('div');
  w.id = 'flOv';
  w.className = 'mgpanel';
  document.body.appendChild(w);
  FL = { w };
  S.flOn = true;
  flDraw();
  w.addEventListener('click', e => {
    const b = e.target.closest('[data-fl]');
    if (!b) return;
    const [k, id] = b.dataset.fl.split(':');
    if (k === 'x') {
      w.remove();
      FL = null;
      S.flOn = false;
      saveGame();
      renderMenu();
      return;
    }
    if (k === 'bow') {
      const it = GEAR[id];
      if (S.gil < it.price) return;
      S.gil -= it.price;
      S.bag[id] = (S.bag[id] || 0) + 1;
      SND.fx('sell');
      FL.note =
        `Bought a ${it.name}.` +
        (S.heroes.some(h => h.key === 'white' && promoted('white'))
          ? ' Equip it on Ilse from the Equip menu.'
          : ' Only a High Cleric can draw it.');
    }
    if (k === 'arr') {
      const A = ARROWS[id],
        cost = A.price * 10;
      if (S.gil < cost) return;
      S.gil -= cost;
      arrowsHave()[id] = (arrowsHave()[id] || 0) + 10;
      SND.fx('sell');
      FL.note = `Bought 10 ${A.n}s.`;
    }
    flDraw();
  });
}
function flDraw() {
  const w = FL.w,
    hc = S.heroes.some(h => h.key === 'white' && promoted('white'));
  w.innerHTML = `<div class="mgcard"><div class="mghead"><b>Fletcher’s crate</b><span>${fmtG(S.gil)}</span><button type="button" data-fl="x:" class="mgx">Back ↩</button></div>
   <p class="mgnote">${esc(FL.note || (hc ? 'Bows for Ilse, and arrows for every occasion.' : 'Bows can only be drawn by a High Cleric. Ilse will need to earn the Seraph’s blessing first.'))}</p>
   <p class="lab">Bows</p>${['shortbow', 'longbow', 'elvenbow', 'seraphbow']
     .map(id => {
       const it = GEAR[id];
       return `<div class="srow"><div class="sinfo"><b>${it.name}</b><span>Attack ${it.atk}${it.mag ? ` · Magic +${it.mag}` : ''}${it.spd ? ` · Speed +${it.spd}` : ''} · High Cleric only</span></div><div class="sbuy"><span class="price">${fmtG(it.price)}</span><span class="own">Have ${S.bag[id] || 0}</span><button type="button" class="btn sm" data-fl="bow:${id}"${S.gil < it.price ? ' disabled' : ''}>Buy</button></div></div>`;
     })
     .join('')}
   <p class="lab">Arrows (bundles of 10)</p>${Object.entries(ARROWS)
     .filter(([k]) => k !== 'plain')
     .map(
       ([id, A]) =>
         `<div class="srow"><div class="sinfo"><b><span class="ardot" style="background:${A.col}"></span>${A.n}</b><span>${esc(A.d)}</span></div><div class="sbuy"><span class="price">${fmtG(A.price * 10)}</span><span class="own">Have ${arrowsHave()[id] || 0}</span><button type="button" class="btn sm" data-fl="arr:${id}"${S.gil < A.price * 10 ? ' disabled' : ''}>Buy 10</button></div></div>`
     )
     .join('')}</div>`;
  const r = cv.getBoundingClientRect();
  Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
}

// #endregion
// #region the archery game: a view down the range
/* ---- the archery game: a view down the range ---- */
let AG = null;
const TCX = 100;
const AR_DIST = [
  { n: '20 paces', r: 30, wind: 0.6, sway: 4 },
  { n: '40 paces', r: 20, wind: 1.1, sway: 5.5 },
  { n: '60 paces', r: 13, wind: 1.7, sway: 7 },
];
function arStart() {
  const lead = S.heroes.find(h => h.key === 'white' && !h.ko) || S.heroes.find(h => !h.ko) || S.heroes[0];
  const w = document.createElement('div');
  w.id = 'agOv';
  w.innerHTML =
    '<canvas width="256" height="144"></canvas><div class="vbsc"></div><div class="vbmsg" hidden></div><button type="button" class="vbx" aria-label="Leave the range">✕</button>';
  document.body.appendChild(w);
  const cvs = w.querySelector('canvas'),
    c = cvs.getContext('2d');
  c.imageSmoothingEnabled = false;
  AG = {
    w,
    cvs,
    c,
    lead,
    round: 0,
    shot: 0,
    score: 0,
    ends: [[], [], []],
    aim: { x: TCX, y: 66 },
    draw: 0,
    drawing: false,
    holdT: 0,
    wind: 0,
    state: 'aim',
    msg: '',
    msgT: 0,
    t: 0,
    hits: [],
    fly: null,
    keys: {},
    drag: null,
    raf: 0,
  };
  S.agOn = true;
  arNewArrow();
  const place = () => {
    const r = cv.getBoundingClientRect();
    Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  };
  place();
  AG.place = place;
  const pt = e => {
    const r = cvs.getBoundingClientRect(),
      s = Math.min(r.width / 256, r.height / 144),
      ox = r.left + (r.width - 256 * s) / 2,
      oy = r.top + (r.height - 144 * s) / 2;
    return { x: (e.clientX - ox) / s, y: (e.clientY - oy) / s };
  };
  cvs.addEventListener('pointerdown', e => {
    e.preventDefault();
    cvs.setPointerCapture(e.pointerId);
    if (AG.state === 'over') {
      arEnd();
      return;
    }
    if (AG.state !== 'aim') return;
    AG.drag = pt(e);
    arDrawStart();
  });
  cvs.addEventListener('pointermove', e => {
    if (!AG || !AG.drag) return;
    const p = pt(e);
    AG.aim.x += (p.x - AG.drag.x) * 0.6;
    AG.aim.y += (p.y - AG.drag.y) * 0.6;
    AG.drag = p;
  });
  const up = () => {
    if (!AG) return;
    AG.drag = null;
    if (AG.drawing) arRelease();
  };
  cvs.addEventListener('pointerup', up);
  cvs.addEventListener('pointercancel', up);
  w.querySelector('.vbx').onclick = () => arEnd(true);
  AG.msg = `${AR_DIST[0].n}. Hold to draw, drag to aim, let go to loose.`;
  AG.msgT = 260;
  const loop = () => {
    if (!AG) return;
    arStep();
    arDraw();
    AG.raf = requestAnimationFrame(loop);
  };
  loop();
}
function arNewArrow() {
  AG.wind = (Math.random() * 2 - 1) * AR_DIST[AG.round].wind;
  AG.draw = 0;
  AG.drawing = false;
  AG.holdT = 0;
  AG.state = 'aim';
}
function arDrawStart() {
  AG.drawing = true;
  AG.holdT = 0;
  AG.draw = 0;
  SND.fx('tick');
}
function arRelease() {
  const G = AG,
    D = AR_DIST[G.round];
  G.drawing = false;
  const sw = arSway(),
    under = Math.max(0, 0.86 - G.draw) / 0.86;
  const ix = G.aim.x + sw.x + G.wind * (10 + G.round * 6) + rnd(-0.6, 0.6),
    iy = G.aim.y + sw.y + under * (26 + G.round * 10) + rnd(-0.6, 0.6);
  G.fly = { x0: 150, y0: 100, x: ix, y: iy, t: 0 };
  G.state = 'fly';
  SND.fx('tick');
}
function arSway() {
  const G = AG,
    D = AR_DIST[G.round],
    t = G.t / 60,
    tired = Math.max(0, G.holdT - 2.2) * 2.2,
    steady = G.drawing ? (G.draw > 0.86 ? 0.75 : 1) : 1.2,
    a = D.sway * steady * (1 + tired);
  return {
    x: Math.sin(t * 1.7) * a + Math.sin(t * 4.3) * a * 0.25,
    y: Math.sin(t * 2.3 + 1) * a * 0.8 + Math.cos(t * 5.1) * a * 0.2,
  };
}
function arScore(x, y) {
  const D = AR_DIST[AG.round],
    d = Math.hypot(x - TCX, y - 62) / D.r;
  return d > 1 ? 0 : Math.max(1, 10 - Math.floor(d * 10));
}
function arStep() {
  const G = AG;
  G.t++;
  if (G.msgT > 0) G.msgT--;
  const k = G.keys,
    mv = 1.2;
  if (k.ArrowLeft || k.KeyA) G.aim.x -= mv;
  if (k.ArrowRight || k.KeyD) G.aim.x += mv;
  if (k.ArrowUp || k.KeyW) G.aim.y -= mv;
  if (k.ArrowDown || k.KeyS) G.aim.y += mv;
  G.aim.x = Math.max(40, Math.min(216, G.aim.x));
  G.aim.y = Math.max(14, Math.min(124, G.aim.y));
  if (G.drawing) {
    G.holdT += 1 / 60;
    G.draw = Math.min(1, G.draw + 1 / 55);
  }
  if (G.state === 'fly') {
    const F = G.fly;
    F.t += 1 / 14;
    if (F.t >= 1) {
      const pts = arScore(F.x, F.y);
      G.hits.push({ x: F.x, y: F.y, pts });
      G.ends[G.round].push(pts);
      G.score += pts;
      G.shot++;
      G.msg = pts === 10 ? 'Bullseye! 10' : pts ? `${pts}` : 'Miss!';
      if (pts === 10) G.msg += '  ' + pick(['Perfect release.', 'Dead centre.', 'Straight through the gold.']);
      G.msgT = 70;
      SND.fx(pts >= 9 ? 'catch' : pts ? 'confirm' : 'back');
      G.state = 'wait';
      G.wait = 55;
    }
  }
  if (G.state === 'wait' && --G.wait <= 0) {
    if (G.shot % 3 === 0) {
      if (G.round === 2) return arFinish();
      G.round++;
      G.hits = [];
      G.msg = `${AR_DIST[G.round].n}. The target looks smaller already.`;
      G.msgT = 120;
    }
    arNewArrow();
  }
}
function arFinish() {
  const G = AG,
    R = (S.flags.archery = S.flags.archery || { best: 0, plays: 0 });
  R.plays++;
  const best = G.score > R.best;
  if (best) R.best = G.score;
  G.state = 'over';
  const prize = [];
  const give = (id, n) => {
    arrowsHave()[id] = (arrowsHave()[id] || 0) + n;
    prize.push(`${n} ${ARROWS[id].n}${n > 1 ? 's' : ''}`);
  };
  const sp = ['fire', 'frost', 'storm', 'tide', 'venom', 'pin', 'leech', 'pierce'];
  if (G.score >= 85) give('holy', 10);
  if (G.score >= 70) give(pick(sp), 5);
  if (G.score >= 50) give(pick(sp), 3);
  G.msg = `${G.score} of 90${best ? ' (new best!)' : ''}. ${prize.length ? 'You win ' + prize.join(', ') + '.' : 'Score 50 or more to win arrows.'} Tap to finish.`;
  G.msgT = 99999;
  SND.jingle(G.score >= 70 ? 'victory' : 'victory', G.score >= 70 ? 5600 : 3000);
  saveGame();
}
function arDraw() {
  const G = AG,
    c = G.c,
    D = AR_DIST[G.round];
  G.place();
  /* sky, treeline, the lane, and the butt with its target face */
  /* the sky follows the clock: dawn, day, dusk and night */
  const mn = clockMin(),
    dark = nightAmt(),
    mix = (p, q, t) => {
      const rgb = s =>
          s[0] === '#'
            ? [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]
            : s.match(/\d+/g).map(Number),
        A = rgb(p),
        B = rgb(q);
      return `rgb(${A.map((v, i) => Math.round(v * (1 - t) + B[i] * t)).join(',')})`;
    };
  const glow =
    Math.max(0, 1 - Math.abs(mn - 6 * 60) / 80) + Math.max(0, 1 - Math.abs(mn - 19 * 60) / 80); /* sunrise and sunset */
  const top = mix(mix('#6aaee8', '#0e1430', dark), '#d86a4a', Math.min(1, glow) * 0.55),
    low = mix(mix('#b8dcf8', '#1e2848', dark), '#f8b060', Math.min(1, glow) * 0.75);
  const grd = c.createLinearGradient(0, 0, 0, 70);
  grd.addColorStop(0, top);
  grd.addColorStop(1, low);
  c.fillStyle = grd;
  c.fillRect(0, 0, 256, 70);
  if (dark > 0.3) {
    c.fillStyle = `rgba(255,255,240,${(dark - 0.3).toFixed(2)})`;
    for (let i = 0; i < 40; i++) {
      const x = (i * 97) % 256,
        y = (i * 53) % 56;
      if ((i + Math.floor(G.t / 40)) % 7) c.fillRect(x, y, 1, 1);
    }
  }
  /* the sun crosses the sky from 6 AM to 7 PM; the moon rises after */
  const dayP = (mn - 6 * 60) / (13 * 60);
  if (dayP > -0.05 && dayP < 1.05) {
    const sx = 20 + dayP * 216,
      sy = 62 - Math.sin(Math.max(0, Math.min(1, dayP)) * Math.PI) * 50;
    c.fillStyle = glow > 0.3 ? '#ffb060' : '#fff0a0';
    c.beginPath();
    c.arc(sx, sy, 6, 0, 7);
    c.fill();
    c.fillStyle = 'rgba(255,240,160,.25)';
    c.beginPath();
    c.arc(sx, sy, 10, 0, 7);
    c.fill();
  } else {
    const nm = ((mn - 19 * 60 + 1440) % 1440) / (11 * 60),
      mx = 20 + nm * 216,
      my = 60 - Math.sin(Math.min(1, nm) * Math.PI) * 46;
    c.fillStyle = '#f0ecd8';
    c.beginPath();
    c.arc(mx, my, 5, 0, 7);
    c.fill();
    c.fillStyle = top;
    c.beginPath();
    c.arc(mx + 2, my - 1, 4, 0, 7);
    c.fill();
  }
  c.fillStyle = mix('#4a7a3a', '#16241e', dark * 0.85);
  for (let x = 0; x < 256; x += 9) c.fillRect(x, 58 - ((x * 7) % 9), 10, 14 + ((x * 7) % 9));
  c.fillStyle = mix('#6aa84a', '#1e3424', dark * 0.85);
  c.fillRect(0, 70, 256, 74);
  c.fillStyle = mix('#b89a62', '#3a3428', dark * 0.6);
  c.beginPath();
  c.moveTo(TCX - 18, 72);
  c.lineTo(TCX + 18, 72);
  c.lineTo(200, 144);
  c.lineTo(-10, 144);
  c.closePath();
  c.fill();
  const cx = TCX,
    cy = 62,
    r = D.r;
  c.fillStyle = '#a8883a';
  c.fillRect(cx - r - 6, cy - r - 5, (r + 6) * 2, (r + 5) * 2 + 6);
  c.fillStyle = '#c8a858';
  c.fillRect(cx - r - 5, cy - r - 4, (r + 5) * 2, (r + 4) * 2);
  for (const [f, col] of [
    [1, '#f4f0e6'],
    [0.8, '#2a2a30'],
    [0.6, '#3a6ac8'],
    [0.4, '#c8302a'],
    [0.2, '#ffd34a'],
  ]) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(cx, cy, r * f, 0, 7);
    c.fill();
  }
  c.strokeStyle = 'rgba(0,0,0,.25)';
  c.lineWidth = 0.5;
  for (let i = 1; i < 10; i++) {
    c.beginPath();
    c.arc(cx, cy, (r * i) / 10, 0, 7);
    c.stroke();
  }
  for (const H of G.hits) {
    c.fillStyle = '#4a2a14';
    c.fillRect(Math.round(H.x) - 1, Math.round(H.y) - 1, 2, 2);
    c.fillStyle = '#e8e0d0';
    c.fillRect(Math.round(H.x), Math.round(H.y) - 3, 1, 2);
  }
  if (dark > 0) {
    c.fillStyle = `rgba(8,12,34,${(dark * 0.5).toFixed(2)})`;
    const bx0 = cx - r - 6,
      bx1 = cx + r + 6,
      by1 = cy + r + 7;
    c.fillRect(0, 70, bx0, 74);
    c.fillRect(bx1, 70, 256 - bx1, 74);
    c.fillRect(bx0, by1, bx1 - bx0, 144 - by1);
    c.fillRect(bx0, cy - r - 5, bx1 - bx0, by1 - (cy - r - 5));
  }
  if (dark > 0.5) {
    const lg = c.createRadialGradient(cx, cy, 2, cx, cy, r + 24);
    lg.addColorStop(0, 'rgba(255,200,120,.28)');
    lg.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = lg;
    c.fillRect(cx - r - 30, cy - r - 30, (r + 30) * 2, (r + 30) * 2);
  } /* a lantern lights the target after dark */
  /* wind flag */
  const wf = G.wind / 1.7;
  c.fillStyle = '#5a3a1e';
  c.fillRect(226, 22, 2, 40);
  c.fillStyle = '#e85a3a';
  c.beginPath();
  c.moveTo(227, 24);
  c.lineTo(227 + wf * 22 + Math.sin(G.t * 0.3) * 2, 28);
  c.lineTo(227, 32);
  c.closePath();
  c.fill();
  /* the arrow in flight */
  if (G.state === 'fly') {
    const F = G.fly,
      p = F.t,
      x = F.x0 + (F.x - F.x0) * p,
      y = F.y0 + (F.y - F.y0) * p - Math.sin(p * Math.PI) * 18,
      s = 1 - p * 0.75;
    c.fillStyle = '#8a5a2a';
    c.fillRect(Math.round(x) - 1, Math.round(y), 2, Math.max(2, Math.round(22 * s)));
    c.fillStyle = '#e8e0d0';
    c.fillRect(Math.round(x) - 2, Math.round(y + 20 * s), 4, 2);
  }
  /* sight */
  if (G.state === 'aim') {
    const sw = arSway(),
      sx = G.aim.x + sw.x,
      sy = G.aim.y + sw.y;
    c.strokeStyle = G.draw > 0.86 ? '#ffd34a' : '#ffffff';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(sx, sy, 6, 0, 7);
    c.stroke();
    c.fillStyle = c.strokeStyle;
    c.fillRect(Math.round(sx) - 10, Math.round(sy), 6, 1);
    c.fillRect(Math.round(sx) + 5, Math.round(sy), 6, 1);
    c.fillRect(Math.round(sx), Math.round(sy) - 10, 1, 6);
    c.fillRect(Math.round(sx), Math.round(sy) + 5, 1, 6);
  }
  /* the bow, bending as you draw */
  /* first-person: the bow stands just right of centre, and the arrow runs from the bottom-right corner across the rest toward the target */
  const bend = G.drawing ? G.draw : 0,
    gx = 150,
    gy = 104,
    skin = (heroSpr(G.lead).pal || {}).s || '#c48a5e';
  /* limbs, flexing as you draw */
  const limb = (x0, y0, x1, y1, qx, qy) => {
    c.strokeStyle = '#3a2410';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(qx, qy, x1, y1);
    c.stroke();
    c.strokeStyle = '#e8dcc0';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(qx, qy, x1, y1);
    c.stroke();
    c.strokeStyle = '#ffffff';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x0 - 1, y0);
    c.quadraticCurveTo(qx - 1, qy, x1 - 1, y1);
    c.stroke();
  };
  limb(156, 52, 170 + bend * 8, -12, 158 + bend * 2, 18);
  limb(146, 150, 140 - bend * 4, 176, 144, 162);
  /* the riser: a carved grip of dark wood with a red-lacquered sight window */
  c.fillStyle = '#2a160a';
  c.beginPath();
  c.moveTo(152, 48);
  c.lineTo(160, 48);
  c.lineTo(152, 152);
  c.lineTo(143, 152);
  c.closePath();
  c.fill();
  c.fillStyle = '#b8302a';
  c.beginPath();
  c.moveTo(153, 50);
  c.lineTo(159, 50);
  c.lineTo(156, 92);
  c.lineTo(150, 92);
  c.closePath();
  c.fill();
  c.fillStyle = '#e8584a';
  c.fillRect(154, 52, 1, 36);
  c.fillStyle = '#6a3a1e';
  c.beginPath();
  c.moveTo(150, 92);
  c.lineTo(156, 92);
  c.lineTo(152, 150);
  c.lineTo(145, 150);
  c.closePath();
  c.fill();
  c.fillStyle = '#c8a050';
  c.fillRect(148, 95, 8, 3); /* the arrow rest */
  /* the arrow, shaft tinted by the arrow type */
  const A = ARROWS[S.quiver && arrowsHave()[S.quiver] > 0 ? S.quiver : 'plain'],
    rx = 147,
    ry = 96,
    nx2 = 262,
    ny2 = 176,
    ux = rx - nx2,
    uy = ry - ny2,
    L = Math.hypot(ux, uy),
    dx = ux / L,
    dy = uy / L;
  if (G.state === 'aim') {
    const ext = (1 - bend) * 22 + 5,
      hx = rx + dx * ext,
      hy = ry + dy * ext,
      shaft = A === ARROWS.plain ? '#8a5a2a' : A.col;
    c.strokeStyle = '#1e1410';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(nx2, ny2);
    c.lineTo(hx, hy);
    c.stroke();
    c.strokeStyle = shaft;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(nx2, ny2);
    c.lineTo(hx, hy);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.45)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(nx2, ny2 - 1);
    c.lineTo(hx, hy - 1);
    c.stroke();
    c.fillStyle = '#d0d0d8';
    c.beginPath();
    c.moveTo(hx + dx * 7, hy + dy * 7);
    c.lineTo(hx - dy * 3, hy + dx * 3);
    c.lineTo(hx + dy * 3, hy - dx * 3);
    c.closePath();
    c.fill();
    c.fillStyle = '#ffffff';
    c.fillRect(Math.round(hx + dx * 3), Math.round(hy + dy * 3), 1, 1);
  }
  /* draw meter: gold zone is full draw */
  c.fillStyle = 'rgba(10,8,14,.7)';
  c.fillRect(8, 40, 10, 74);
  c.fillStyle = '#c8a050';
  c.fillRect(9, 41, 8, Math.round(72 * 0.14));
  c.fillStyle = G.holdT > 2.2 ? '#e85a3a' : '#9df29a';
  const hh = Math.round(72 * G.draw);
  c.fillRect(10, 113 - hh, 6, hh);
  c.strokeStyle = '#ffd34a';
  c.lineWidth = 1;
  c.strokeRect(8.5, 40.5, 9, Math.round(72 * 0.14) + 1);
  c.fillStyle = '#e8e8f0';
  c.fillRect(8, 41 + Math.round(72 * 0.14), 10, 1);
  const wn = Math.round((Math.abs(G.wind) / AR_DIST[2].wind) * 3),
    wa = wn ? (G.wind < 0 ? '←' : '→').repeat(wn) : 'calm',
    sc = `${G.lead.name} · ${D.n} · arrow ${Math.min(9, G.shot + 1)} of 9 · wind ${wa} · ${G.score} pts`;
  if (G._sc !== sc) {
    G._sc = sc;
    G.w.querySelector('.vbsc').textContent = sc;
  }
  const m = G.msgT > 0 ? G.msg : '';
  if (G._m !== m) {
    G._m = m;
    const e = G.w.querySelector('.vbmsg');
    e.textContent = m;
    e.hidden = !m;
  }
}
function arEnd(quit) {
  if (!AG) return;
  cancelAnimationFrame(AG.raf);
  AG.w.remove();
  AG = null;
  S.agOn = false;
  if (quit) say('You unstring the bow and hang it back on the rack.');
  renderMenu();
  try {
    repaintLost();
  } catch (e) {
    errNote(e, 96);
  }
}
window.addEventListener(
  'keydown',
  e => {
    if (!AG) return;
    AG.keys[e.code] = true;
    if (e.code === 'Escape') arEnd(true);
    else if (e.code === 'Space' || e.code === 'Enter') {
      if (AG.state === 'over') arEnd();
      else if (AG.state === 'aim' && !AG.drawing) arDrawStart();
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true
);
window.addEventListener(
  'keyup',
  e => {
    if (!AG) return;
    AG.keys[e.code] = false;
    if ((e.code === 'Space' || e.code === 'Enter') && AG.drawing) arRelease();
    e.stopImmediatePropagation();
  },
  true
);
hook(
  'sndPick',
  'v3.176: the archery game: a view down the range',
  sp10 =>
    function () {
      if (S && (S.agOn || S.flOn)) return 'homestead';
      return sp10();
    }
);

hook(
  'battleRender',
  'v3.176: the archery game: a view down the range',
  br =>
    function (dt) {
      const r = br.apply(this, arguments);
      try {
        drawArrowFx(ctx);
      } catch (e) {
        errNote(e, 97);
      }
      return r;
    }
);
// #endregion
