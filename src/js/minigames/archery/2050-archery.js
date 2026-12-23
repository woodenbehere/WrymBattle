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
/* (v3.176) the archery range on the west lawn — one of the extra tiles (EXTRA_TILES); PASS if the tile isn't one of these */
function archeryRangeTiles(t, tx, ty, f, ch) {
  if (!(IM && IM.id === 'farm') || !'ʔʒʓʕʖ'.includes(t)) return PASS;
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
  AG = aimOpen({
    leave: 'Leave the range',
    press: arDrawStart,
    held: () => AG.drawing,
    release: arRelease,
    end: arEnd,
    step: arStep,
    draw: arDraw,
    state: {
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
      hits: [],
    },
  });
  S.agOn = true;
  arNewArrow();
  AG.msg = `${AR_DIST[0].n}. Hold to draw, drag to aim, let go to loose.`;
  AG.msgT = 260;
  aimRun(AG);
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
  return aimSway(t, a, [1.7, 4.3, 2.3, 0.8, 5.1]);
}
function arScore(x, y) {
  const D = AR_DIST[AG.round],
    d = Math.hypot(x - TCX, y - 62) / D.r;
  return ringScore(d);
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
function arEnd(quit) {
  if (!AG) return;
  aimClose(AG);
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
