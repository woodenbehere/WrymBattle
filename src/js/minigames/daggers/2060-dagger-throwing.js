/* ================= v3.177: dagger throwing — special daggers, a Throw command for Vesh, and a dagger board in every thieves' guild ================= */
const DAGGERS = {
  plain: { n: 'Throwing Knives', d: 'Plain balanced knives. Vesh always gathers them back.', col: '#c8c8d8', pow: 0.9 },
  flame: {
    n: 'Flame Dagger',
    elem: 'fire',
    pow: 1.3,
    price: 90,
    col: '#ff7a2a',
    d: 'Bursts into flame on impact. Fire damage.',
  },
  frost: { n: 'Frost Dagger', elem: 'ice', pow: 1.3, price: 90, col: '#86e0ff', d: 'Rimed in frost. Ice damage.' },
  thunder: {
    n: 'Thunder Dagger',
    elem: 'thunder',
    pow: 1.3,
    price: 90,
    col: '#ffe14a',
    d: 'Crackles with lightning. Thunder damage.',
  },
  tide: {
    n: 'Tide Dagger',
    elem: 'water',
    pow: 1.3,
    price: 90,
    col: '#5ab8f2',
    d: 'Strikes like a breaking wave. Water damage.',
  },
  venom: { n: 'Venom Dagger', pow: 1, poison: 0.8, price: 80, col: '#a8f05a', d: 'Poisons the target (80% chance).' },
  jester: {
    n: 'Jester’s Dagger',
    pow: 0.9,
    confuse: 0.6,
    price: 140,
    col: '#ee7ad6',
    d: 'Confuses the target (60% chance). A confused foe may strike its own allies.',
  },
  shadow: {
    n: 'Shadow Dagger',
    pow: 1,
    stun: true,
    price: 110,
    col: '#8a7ad8',
    d: 'Pins the target’s shadow, knocking its next turn back.',
  },
};
const daggersHave = () => S.daggers || (S.daggers = {});
const DG_SPECIAL = ['flame', 'frost', 'thunder', 'tide', 'venom', 'jester', 'shadow'];
function giveDaggers(id, n) {
  daggersHave()[id] = (daggersHave()[id] || 0) + n;
  return `${n} ${DAGGERS[id].n}${n > 1 ? 's' : ''}`;
}
Object.assign(GEAR, {
  ironfang: { name: 'Ironfang', slot: 'weapon', who: ['thief'], atk: 52, spd: 3, throwB: 1.15, price: 24000 },
  whisperfang: { name: 'Whisperfang', slot: 'weapon', who: ['thief'], atk: 70, spd: 5, throwB: 1.3, price: 36000 },
});
try {
  Object.assign(GEAR_FLAVOR, {
    ironfang: 'Grubb Ironfingers’ own throwing blade, forged deep under Ironhold. Thrown daggers hit 15% harder.',
    whisperfang: 'Whisper’s blade. It leaves the hand without a sound. Thrown daggers hit 30% harder.',
  });
} catch (e) {
  errNote(e, 98);
}

// #region confusion on foes: a confused foe may lash out at its own side
/* ---- confusion on foes: a confused foe may lash out at its own side ---- */
function confuseFoe(f, ch) {
  if (f.dead) return;
  if (f.kind === 'wyrm' || (MON[f.kind] && MON[f.kind].boss)) {
    pop(f.ax, f.ay - 14, 'Immune', 'miss');
    return;
  }
  if (f.confuse) return;
  if (Math.random() < ch) {
    f.confuse = true;
    pop(f.ax, f.ay - 14, 'Confused', 'lbl');
    say(`The ${f.label} is confused!`);
  } else pop(f.ax, f.ay - 14, 'Resisted', 'miss');
}
async function foeConfusedAct(d) {
  if (Math.random() < 0.3) {
    d.confuse = false;
    pop(d.ax, d.ay - 14, 'Clear-headed', 'lbl');
    say(`The ${d.label} shakes off its confusion.`);
    await sleep(250);
    return;
  }
  const others = liveFoes().filter(f => f !== d),
    t = others.length && Math.random() < 0.7 ? pick(others) : d;
  await tween(200, p => (d.dx = 8 * Math.sin(p * Math.PI * 2)));
  d.dx = 0;
  setTarget(t);
  slashFx(t.ax, t.ay, '#ee7ad6');
  hitDragon(Math.min(t.max * rnd(0.1, 0.16), 2500), null, false);
  say(
    t === d ? `The ${d.label} is confused and hurts itself!` : `The ${d.label} is confused and attacks the ${t.label}!`
  );
  setTarget(d.dead ? liveFoes()[0] || d : d);
  await sleep(380);
}
{
  const ma = monsterAct;
  monsterAct = async function () {
    const d = S.dragon;
    if (d && d.confuse && !d.dead && alive().length) {
      d.queued = false;
      d.atb = 0;
      d.turns++;
      return foeConfusedAct(d);
    }
    return ma.apply(this, arguments);
  };
}

// #endregion
// #region battle: Vesh's Throw command
/* ---- battle: Vesh's Throw command ---- */
async function throwDagger(h, id) {
  if (id !== 'plain' && !(daggersHave()[id] > 0)) id = 'plain';
  const D = DAGGERS[id] || DAGGERS.plain,
    d = S.dragon;
  if (!d || d.dead) return;
  if (id !== 'plain') daggersHave()[id]--;
  const sx = h.x - 10,
    sy = h.y - 12;
  h.dx = 5;
  await sleep(70);
  h.dx = -4;
  SND.fx('tick');
  await tween(Math.max(160, Math.min(300, Math.abs(sx - DX) * 1.2)), p => {
    S.daggerFx = {
      x: sx + (DX - sx) * p,
      y: sy + (DY - sy) * p - Math.sin(p * Math.PI) * 8,
      a: -p * Math.PI * 6,
      col: D.col,
    };
  });
  S.daggerFx = null;
  h.dx = 0;
  const W = h.eq && GEAR[h.eq.weapon],
    bonus = (W && W.throwB) || 1,
    crit = Math.random() < 0.14,
    v = h.str * 8.2 * D.pow * bonus * rnd(0.9, 1.1) * (crit ? 2 : 1);
  for (let k = 0; k < (D.elem ? 14 : 6); k++)
    part(DX, DY, {
      vx: rnd(-60, 60),
      vy: rnd(-70, 10),
      g: 80,
      life: rnd(0.25, 0.55),
      c: D.elem ? D.col : '#ffffff',
      s: 2,
    });
  hitDragon(v, D.elem || null, crit);
  if (D.poison && !d.dead) poisonFoe(d, D.poison);
  if (D.confuse && !d.dead) confuseFoe(d, D.confuse);
  if (D.stun && !d.dead) {
    d.atb = 0;
    d.queued = false;
    pop(DX, DY - 18, 'Pinned!', 'lbl');
  }
  if (id !== 'plain' && !(daggersHave()[id] > 0)) say(`That was ${h.name}’s last ${D.n}.`);
  await sleep(160);
}
function drawDaggerFx(c) {
  const F = S.daggerFx;
  if (!F) return;
  c.save();
  c.translate(Math.round(F.x), Math.round(F.y));
  c.rotate(F.a || 0);
  c.fillStyle = '#e8e8f0';
  c.fillRect(-6, -1, 7, 2);
  c.fillStyle = '#ffffff';
  c.fillRect(-6, -1, 6, 1);
  c.fillStyle = F.col;
  c.fillRect(1, -1, 1, 2);
  c.fillStyle = '#c8a050';
  c.fillRect(1, -3, 1, 6);
  c.fillStyle = '#3a2a1a';
  c.fillRect(2, -1, 4, 2);
  c.fillStyle = F.col;
  c.fillRect(6, -1, 2, 2);
  c.restore();
}
hook(
  'battleRender',
  'v3.177: battle: Vesh’s Throw command',
  br2 =>
    function (dt) {
      const r = br2.apply(this, arguments);
      try {
        drawDaggerFx(ctx);
        for (const f of S.foes) {
          if (!f.confuse || f.dead) continue;
          const m = MON[f.kind],
            top = f.by - (m ? m.h * f.s : 20) - 4,
            a = S.t * 6;
          ctx.fillStyle = '#ffd34a';
          ctx.fillRect(Math.round(f.bx + Math.cos(a) * 6) - 1, Math.round(top), 2, 2);
          ctx.fillStyle = '#ee7ad6';
          ctx.fillRect(Math.round(f.bx - Math.cos(a) * 6) - 1, Math.round(top + 1), 2, 2);
          ctx.fillStyle = '#86e0ff';
          ctx.fillRect(Math.round(f.bx + Math.sin(a) * 6) - 1, Math.round(top - 1), 2, 2);
        }
      } catch (e) {
        errNote(e, 99);
      }
      return r;
    }
);

// #endregion
// #region the dagger board and dagger case in every thieves' guild cellar
/* ---- the dagger board and dagger case in every thieves' guild cellar ---- */
const DG_ORDER = ['village', 'town', 'ironhold', 'highmere'];
const DG_MASTER = {
  village: { lvl: 0, mean: 6.2, amp: [0, 0, 10] },
  town: { lvl: 1, mean: 7.1, amp: [0, 8, 14] },
  ironhold: { lvl: 2, mean: 7.9, amp: [0, 12, 20] },
  highmere: { lvl: 3, mean: 8.7, amp: [8, 16, 26] },
};
const dgRec = () => S.flags.dgRec || (S.flags.dgRec = { best: 0, plays: 0, beat: {}, wins: {} });
for (const t of DG_ORDER) {
  const M = MAPS['tg_' + t];
  if (!M) continue;
  const b0 = M.build;
  M.build = function () {
    const g = b0.call(this);
    g[1][7] = 'ʗ';
    g[1][8] = 'ʘ';
    return g;
  };
}
for (const c of 'ʗʘ') {
  C_BLOCK.add(c);
  BUMP_EXTRA.add(c);
}
hook(
  'drawExtraTile',
  'v3.177: the dagger board and dagger case in every…',
  de16 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && IM.id && IM.id.startsWith('tg_')) || !'ʗʘ'.includes(t)) return de16(t, tx, ty, f, ch);
      f('#9a6a3a', 0, 0, 16, 16);
      for (let y = 3; y < 16; y += 5) f('#7a4a24', 0, y, 16, 1);
      f('#aa7a48', 1, 0, 14, 1);
      if (t === 'ʗ') {
        f('#3a2414', 7, 0, 2, 3);
        f('#3a2414', 2, 12, 2, 4);
        f('#3a2414', 12, 12, 2, 4);
        for (const [r, col] of [
          [7, '#5a3a1e'],
          [6, '#c8a060'],
          [5, '#f4f0e6'],
          [4, '#2a2a30'],
          [3, '#3a6ac8'],
          [2, '#c8302a'],
          [1, '#ffd34a'],
        ]) {
          for (let y = -r; y <= r; y++) {
            const w = Math.round(Math.sqrt(r * r - y * y));
            f(col, 8 - w, 8 + y, w * 2, 1);
          }
        }
        f('#3a2a4a', 4, 5, 1, 3);
        f('#d0d0d8', 5, 6, 1, 1);
        f('#3a2a4a', 11, 9, 1, 3);
        f('#d0d0d8', 10, 10, 1, 1);
        return;
      }
      f('#4a3018', 2, 6, 12, 9);
      f('#6a4426', 2, 6, 12, 2);
      f('#2a1a10', 2, 14, 12, 1);
      f('#c8a050', 7, 9, 2, 2);
      for (let x = 3; x < 13; x += 2) {
        f('#d0d0d8', x, 1, 1, 5);
        f('#ffffff', x, 1, 1, 1);
        f(['#ff7a2a', '#86e0ff', '#ffe14a', '#5ab8f2', '#a8f05a', '#ee7ad6'][x % 6], x, 5, 1, 1);
      }
    }
);
{
  layer('interact', 'id@10558', function (ia15, tx, ty) {
    if (IM && IM.id && IM.id.startsWith('tg_') && !npcAt(tx, ty) && CASTLE[ty] && 'ʗʘ'.includes(CASTLE[ty][tx])) {
      dgOffer(IM.id.slice(3), CASTLE[ty][tx] === 'ʘ');
      return;
    }
    return ia15(tx, ty);
  });
}
function dgCanChallenge(t) {
  const i = DG_ORDER.indexOf(t),
    R = dgRec();
  if (thiefRank() < i)
    return `${GUILD_MASTERS[t].name} won’t take a challenge from someone without the rank of ${RANK_NAME[i]}.`;
  if (i > 0 && !R.beat[DG_ORDER[i - 1]])
    return `${GUILD_MASTERS[t].name}: Beat ${GUILD_MASTERS[DG_ORDER[i - 1]].name} at the board first. Then we’ll talk.`;
  return '';
}
function dgOffer(town, crate) {
  if (crate) return dgCaseOpen();
  const R = dgRec(),
    G = GUILD_MASTERS[town],
    lock = dgCanChallenge(town),
    beat = R.beat[town];
  askChoice(
    `The dagger board. ${R.plays ? `Best practice score: ${R.best} of 90.` : 'Nine daggers, three distances. Score up to 90.'}${beat ? ` You’ve beaten ${G.name}.` : ''}`,
    ['Practice round', `Challenge ${G.name}${beat ? ' again' : ''}`, 'Dagger case', 'How it works', 'Leave']
  ).then(c => {
    if (c === 0) dgStart('practice', town);
    else if (c === 1) {
      if (lock) showDialog([lock]);
      else showDialog([pick(DG_TAUNT[town])], () => dgStart('duel', town));
    } else if (c === 2) dgCaseOpen();
    else if (c === 3)
      showDialog([
        'Hold to wind up. While you hold, the dagger rocks with its spin: the meter on the left rises and falls. Let go when it’s in the gold so the point lands first.',
        'Let go early and the dagger turns too little and sinks low. Let go late and it over-spins and lands high. Too far off and the hilt hits the board and it clangs off for no points.',
        'Drag (or use the arrow keys) to aim. Your hand sways a little, so time the release as the sight crosses the gold. At longer range the board may swing on its rope.',
        'Practice: score 50 or more for special daggers. Challenge: throw against the guild master, one dagger each, nine rounds. Each guild’s master is better than the last, and their boards swing harder.',
      ]);
  });
}
const DG_TAUNT = {
  village: ['Silk: A match? Sweet of you. Loser buys the drinks.'],
  town: ['Old Mags: Heh. My eyes are going, little mouse, but my wrist isn’t.'],
  ironhold: ['Grubb Ironfingers: Ha! Dwarves throw axes for fun. A knife’s a toothpick.'],
  highmere: ['Whisper: …', '(Whisper rises, and draws a blade you never saw them carry.)'],
};
const DG_PRIZE = {
  village: () => [giveDaggers('flame', 5), giveDaggers('venom', 5)],
  town: () => [giveDaggers('jester', 6), giveDaggers('frost', 5)],
  ironhold: () => {
    S.bag.ironfang = (S.bag.ironfang || 0) + 1;
    return ['the Ironfang', giveDaggers('thunder', 6), giveDaggers('tide', 6)];
  },
  highmere: () => {
    S.bag.whisperfang = (S.bag.whisperfang || 0) + 1;
    return ['Whisperfang', giveDaggers('shadow', 6), giveDaggers('jester', 6)];
  },
};
const DG_WIN = {
  village: 'Silk: Well! Aren’t you full of surprises. Take these, and don’t tell Nim.',
  town: 'Old Mags: Hah! Beaten by a mouse. Take my jester blades. They’ll make a fool of anything.',
  ironhold: 'Grubb Ironfingers: Stone and steel, you can THROW. Take Ironfang. My grandda forged it.',
  highmere: 'Whisper: … Then you are the Dagger Master now. Take Whisperfang.',
};
const DG_LOSE = {
  village: 'Silk: Close, sweetheart. Come back when your wrist remembers.',
  town: 'Old Mags: Not today, little mouse. Not today.',
  ironhold: 'Grubb Ironfingers: Ha! Back to the whetstone with you.',
  highmere: 'Whisper: …',
};
{
  for (const t of DG_ORDER) {
    const G = GUILD_MASTERS[t],
      t0 = G.talk.bind(G);
    G.talk = function () {
      const r = t0();
      if (
        Array.isArray(r) &&
        !dgCanChallenge(t) &&
        !dgRec().beat[t] &&
        (t === 'village' || thiefRank() > DG_ORDER.indexOf(t))
      )
        r.push(`${G.name}: And if you ever fancy a match at the dagger board, I’m right here.`);
      return r;
    };
  }
}

// #endregion
// #region the dagger case: special daggers for sale, in fives
/* ---- the dagger case: special daggers for sale, in fives ---- */
let DC = null;
function dgCaseOpen() {
  if (DC) return;
  const w = document.createElement('div');
  w.id = 'dcOv';
  w.className = 'mgpanel';
  document.body.appendChild(w);
  DC = { w };
  dcDraw();
  w.addEventListener('click', e => {
    const b = e.target.closest('[data-dc]');
    if (!b || b.disabled) return;
    const [k, id] = b.dataset.dc.split(':');
    if (k === 'x') {
      w.remove();
      DC = null;
      saveGame();
      renderMenu();
      return;
    }
    if (k === 'buy') {
      const cost = DAGGERS[id].price * 5;
      if (S.gil < cost) return;
      S.gil -= cost;
      giveDaggers(id, 5);
      SND.fx('sell');
      DC.note = `Bought 5 ${DAGGERS[id].n}s. Vesh can throw them with the Throw command in battle.`;
    }
    dcDraw();
  });
}
function dcDraw() {
  const w = DC.w;
  w.innerHTML = `<div class="mgcard"><div class="mghead"><b>Dagger case</b><span>${fmtG(S.gil)}</span><button type="button" data-dc="x:" class="mgx">Back ↩</button></div>
   <p class="mgnote">${esc(DC.note || 'Balanced blades for Vesh to throw in battle. Plain throwing knives are always free.')}</p>
   <p class="lab">Daggers (bundles of 5)</p>${DG_SPECIAL.map(id => {
     const D = DAGGERS[id];
     return `<div class="srow"><div class="sinfo"><b><span class="ardot" style="background:${D.col}"></span>${D.n}</b><span>${esc(D.d)}</span></div><div class="sbuy"><span class="price">${fmtG(D.price * 5)}</span><span class="own">Have ${daggersHave()[id] || 0}</span><button type="button" class="btn sm" data-dc="buy:${id}"${S.gil < D.price * 5 ? ' disabled' : ''}>Buy 5</button></div></div>`;
   }).join('')}</div>`;
  const r = cv.getBoundingClientRect();
  Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
}

// #endregion
// #region the dagger game: a view of the board across the cellar
/* ---- the dagger game: a view of the board across the cellar ---- */
let DG = null;
const DG_DIST = [
    { n: '3 paces', r: 30, sway: 3, rate: 0.85 },
    { n: '5 paces', r: 21, sway: 4.5, rate: 1.05 },
    { n: '7 paces', r: 14, sway: 6, rate: 1.25 },
  ],
  DG_CX = 128,
  DG_CY = 60,
  DG_GOLD = 0.84;
function dgStart(mode, town) {
  const lead = S.heroes.find(h => h.key === 'thief') || S.heroes.find(h => !h.ko) || S.heroes[0],
    M = DG_MASTER[town] || DG_MASTER.village;
  const w = document.createElement('div');
  w.id = 'agOv';
  w.innerHTML =
    '<canvas width="256" height="144"></canvas><div class="vbsc"></div><div class="vbmsg" hidden></div><button type="button" class="vbx" aria-label="Leave the board">✕</button>';
  document.body.appendChild(w);
  const cvs = w.querySelector('canvas'),
    c = cvs.getContext('2d');
  c.imageSmoothingEnabled = false;
  DG = {
    w,
    cvs,
    c,
    lead,
    mode,
    town,
    M,
    mname: (GUILD_MASTERS[town] || { name: 'Master' }).name,
    lvl: mode === 'duel' ? M.lvl : 0,
    amp: mode === 'duel' ? M.amp : [0, 0, 10],
    round: 0,
    shot: 0,
    score: 0,
    mscore: 0,
    hits: [],
    drops: [],
    aim: { x: DG_CX, y: DG_CY + 4 },
    holdT: 0,
    winding: false,
    state: 'aim',
    msg: '',
    msgT: 0,
    t: 0,
    fly: null,
    keys: {},
    drag: null,
    raf: 0,
  };
  S.dgOn = true;
  const place = () => {
    const r = cv.getBoundingClientRect();
    Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  };
  place();
  DG.place = place;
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
    if (DG.state === 'over') {
      dgEnd();
      return;
    }
    if (DG.state !== 'aim') return;
    DG.drag = pt(e);
    dgWind();
  });
  cvs.addEventListener('pointermove', e => {
    if (!DG || !DG.drag) return;
    const p = pt(e);
    DG.aim.x += (p.x - DG.drag.x) * 0.6;
    DG.aim.y += (p.y - DG.drag.y) * 0.6;
    DG.drag = p;
  });
  const up = () => {
    if (!DG) return;
    DG.drag = null;
    if (DG.winding) dgRelease();
  };
  cvs.addEventListener('pointerup', up);
  cvs.addEventListener('pointercancel', up);
  w.querySelector('.vbx').onclick = () => dgEnd(true);
  DG.msg =
    mode === 'duel'
      ? `${DG.mname} throws after you, dagger for dagger. ${DG_DIST[0].n}.`
      : `${DG_DIST[0].n}. Hold to wind up, let go in the gold.`;
  DG.msgT = 260;
  const loop = () => {
    if (!DG) return;
    dgStep();
    dgDraw();
    DG.raf = requestAnimationFrame(loop);
  };
  loop();
}
const dgRate = () => DG_DIST[DG.round].rate * (1 + DG.lvl * 0.12);
const dgSpin = () => {
  const ph = (DG.holdT * dgRate()) % 1;
  return { v: (1 - Math.cos(ph * Math.PI * 2)) / 2, rising: ph < 0.5 };
};
const dgTX = () => {
  const a = DG.amp[DG.round] || 0;
  return DG_CX + a * Math.sin((DG.t / 60) * (1.1 + DG.lvl * 0.25));
};
function dgSway() {
  const G = DG,
    a = DG_DIST[G.round].sway * (G.winding ? 0.85 : 1.2),
    t = G.t / 60;
  return {
    x: Math.sin(t * 1.9) * a + Math.sin(t * 4.7) * a * 0.25,
    y: Math.sin(t * 2.6 + 1) * a * 0.75 + Math.cos(t * 5.3) * a * 0.2,
  };
}
function dgWind() {
  DG.winding = true;
  DG.holdT = 0;
  SND.fx('tick');
}
function dgRelease() {
  const G = DG,
    sp = dgSpin(),
    sw = dgSway();
  G.winding = false;
  let ix = G.aim.x + sw.x + rnd(-0.6, 0.6),
    iy = G.aim.y + sw.y + rnd(-0.6, 0.6),
    stick = true;
  if (sp.v < DG_GOLD) {
    if (sp.v < 0.5) stick = false;
    else iy += (sp.rising ? 1 : -1) * (DG_GOLD - sp.v) * 80;
  }
  G.fly = { x0: 204, y0: 128, x: ix, y: iy, t: 0, stick, who: 'you', spins: 2 + G.round };
  G.state = 'fly';
  SND.fx('tick');
}
function dgGauss() {
  let u = 0,
    v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function dgMasterThrow() {
  const G = DG,
    r = DG_DIST[G.round].r;
  let pts = Math.max(0, Math.min(10, Math.round(G.M.mean + dgGauss() * 1.3 - G.round * 0.3)));
  if (Math.random() < 0.03) pts = 0;
  const tx = dgTX(),
    ang = Math.random() * Math.PI * 2,
    rr = pts ? ((10 - pts + rnd(0.15, 0.85)) / 10) * r : r * rnd(0.3, 0.8);
  G.fly = {
    x0: 52,
    y0: 130,
    x: tx + Math.cos(ang) * rr,
    y: DG_CY + Math.sin(ang) * rr,
    t: 0,
    stick: pts > 0,
    who: 'master',
    pts,
    spins: 3,
  };
  G.state = 'mfly';
  SND.fx('tick');
}
function dgLand() {
  const G = DG,
    F = G.fly,
    D = DG_DIST[G.round],
    tx = dgTX();
  const dist = Math.hypot(F.x - tx, F.y - DG_CY) / D.r,
    pts = F.who === 'master' ? F.pts : !F.stick || dist > 1 ? 0 : Math.max(1, 10 - Math.floor(dist * 10));
  if (!F.stick) {
    G.drops.push({ x: F.x, y: F.y, vx: rnd(-30, 30), vy: -40, a: 0, t: 0 });
    SND.fx('back');
  } else {
    const onB = dist <= 1.18;
    G.hits.push(onB ? { dx: F.x - tx, dy: F.y - DG_CY, who: F.who, board: true } : { x: F.x, y: F.y, who: F.who });
    SND.fx(pts >= 9 ? 'catch' : pts ? 'confirm' : 'back');
  }
  if (F.who === 'master') {
    G.mscore += pts;
    G.msg = `${G.mname}: ${pts ? pts : 'Clang! Off the board'}` + (pts === 10 ? '. Dead centre.' : '.');
    G.msgT = 80;
    G.state = 'wait';
    G.wait = 60;
    G.next = 'after';
    return;
  }
  G.score += pts;
  G.shot++;
  G.msg = !F.stick
    ? pick(['Clang! Hilt first.', 'Clang! It bounced off.', 'The hilt hits and it drops.'])
    : pts === 10
      ? 'Bullseye! 10  ' + pick(['Point-first, dead centre.', 'Clean spin.', 'Thunk. Perfect.'])
      : pts
        ? `${pts}`
        : 'Stuck in the wall. Miss!';
  G.msgT = 75;
  G.state = 'wait';
  G.wait = 55;
  G.next = G.mode === 'duel' ? 'master' : 'after';
}
function dgStep() {
  const G = DG;
  G.t++;
  if (G.msgT > 0) G.msgT--;
  const k = G.keys,
    mv = 1.2;
  if (k.ArrowLeft || k.KeyA) G.aim.x -= mv;
  if (k.ArrowRight || k.KeyD) G.aim.x += mv;
  if (k.ArrowUp || k.KeyW) G.aim.y -= mv;
  if (k.ArrowDown || k.KeyS) G.aim.y += mv;
  G.aim.x = Math.max(30, Math.min(226, G.aim.x));
  G.aim.y = Math.max(12, Math.min(120, G.aim.y));
  if (G.winding) G.holdT += 1 / 60;
  for (const d of G.drops) {
    d.t += 1 / 60;
    d.vy += 260 / 60;
    d.x += d.vx / 60;
    d.y += d.vy / 60;
    d.a += 0.35;
  }
  G.drops = G.drops.filter(d => d.y < 160);
  if (G.state === 'fly' || G.state === 'mfly') {
    const F = G.fly;
    F.t += 1 / (G.state === 'mfly' ? 16 : 15);
    if (F.t >= 1) {
      F.t = 1;
      dgLand();
    }
  }
  if (G.state === 'wait' && --G.wait <= 0) {
    if (G.next === 'master') return dgMasterThrow();
    if (G.shot % 3 === 0) {
      if (G.round === 2) return dgFinish();
      G.round++;
      G.hits = [];
      G.msg =
        `${DG_DIST[G.round].n}.` +
        (G.amp[G.round] ? ' The board starts to swing.' : ' The board looks smaller already.');
      G.msgT = 120;
    }
    G.state = 'aim';
    G.holdT = 0;
    G.winding = false;
  }
}
function dgFinish() {
  const G = DG,
    R = dgRec();
  G.state = 'over';
  const prize = [];
  if (G.mode === 'practice') {
    R.plays++;
    const best = G.score > R.best;
    if (best) R.best = G.score;
    if (G.score >= 85) prize.push(giveDaggers(pick(['jester', 'shadow']), 4));
    if (G.score >= 70) prize.push(giveDaggers(pick(DG_SPECIAL), 4));
    if (G.score >= 50) prize.push(giveDaggers(pick(DG_SPECIAL), 2));
    G.msg = `${G.score} of 90${best ? ' (new best!)' : ''}. ${prize.length ? 'You win ' + prize.join(', ') + '.' : 'Score 50 or more to win daggers.'} Tap to finish.`;
  } else {
    const win = G.score > G.mscore,
      first = win && !R.beat[G.town];
    R.wins[G.town] = (R.wins[G.town] || 0) + (win ? 1 : 0);
    if (first) {
      R.beat[G.town] = true;
      prize.push(...DG_PRIZE[G.town]());
    } else if (win) prize.push(giveDaggers(pick(DG_SPECIAL), 3));
    G.msg = `${G.lead.name} ${G.score} – ${G.mscore} ${G.mname}. ${win ? DG_WIN[G.town] + ' You win ' + prize.join(', ') + '.' : (G.score === G.mscore ? 'A tie goes to the master. ' : '') + DG_LOSE[G.town]} Tap to finish.`;
    if (first && G.town === 'highmere')
      G.msg = `${G.lead.name} ${G.score} – ${G.mscore} Whisper. ${DG_WIN.highmere} ${G.lead.name} is the Dagger Master of all four guilds! You win ${prize.join(', ')}. Tap to finish.`;
    G.win = win;
  }
  G.msgT = 99999;
  SND.jingle('victory', (G.mode === 'duel' ? G.win : G.score >= 70) ? 5600 : 3000);
  saveGame();
}
function dgDagger(c, x, y, ang, s, grip, blade) {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  c.scale(s, s);
  c.fillStyle = '#1a1410';
  c.beginPath();
  c.moveTo(-4, -3);
  c.lineTo(0, -38);
  c.lineTo(4, -3);
  c.closePath();
  c.fill();
  c.fillStyle = blade || '#c8c8d4';
  c.beginPath();
  c.moveTo(-3, -3);
  c.lineTo(0, -36);
  c.lineTo(3, -3);
  c.closePath();
  c.fill();
  c.fillStyle = '#f4f4fa';
  c.beginPath();
  c.moveTo(-1, -4);
  c.lineTo(0, -33);
  c.lineTo(0, -4);
  c.closePath();
  c.fill();
  c.fillStyle = '#1a1410';
  c.fillRect(-9, -4, 18, 4);
  c.fillStyle = '#c8a050';
  c.fillRect(-8, -3, 16, 2);
  c.fillStyle = '#ffe08a';
  c.fillRect(-8, -3, 16, 1);
  c.fillStyle = '#1a1410';
  c.fillRect(-3, 0, 6, 16);
  c.fillStyle = grip;
  c.fillRect(-2, 0, 4, 15);
  c.fillStyle = 'rgba(0,0,0,.35)';
  for (let k = 2; k < 15; k += 3) c.fillRect(-2, k, 4, 1);
  c.fillStyle = '#c8a050';
  c.beginPath();
  c.arc(0, 17, 3, 0, 7);
  c.fill();
  c.restore();
}
function dgDraw() {
  const G = DG,
    c = G.c,
    D = DG_DIST[G.round];
  G.place();
  /* the cellar wall: dark stone, lit by two candles */
  c.fillStyle = '#2e2a34';
  c.fillRect(0, 0, 256, 112);
  c.fillStyle = '#24202a';
  for (let r = 0; r < 8; r++) {
    c.fillRect(0, r * 14 + 13, 256, 1);
    for (let x = (r % 2) * 16; x < 256; x += 32) c.fillRect(x, r * 14, 1, 13);
  }
  c.fillStyle = '#3a3440';
  for (let i = 0; i < 30; i++) c.fillRect((i * 71) % 256, (i * 37) % 110, 3, 1);
  c.fillStyle = '#5a3a22';
  c.fillRect(0, 112, 256, 32);
  c.fillStyle = '#4a2e1a';
  for (let y = 117; y < 144; y += 7) c.fillRect(0, y, 256, 1);
  c.fillStyle = '#6a4428';
  c.fillRect(0, 112, 256, 1);
  for (const cx of [28, 228]) {
    const fl = Math.sin(G.t * 0.3 + cx) * 1 + Math.sin(G.t * 0.7) * 0.6,
      g = c.createRadialGradient(cx, 40, 1, cx, 40, 48);
    g.addColorStop(0, 'rgba(255,190,100,.35)');
    g.addColorStop(1, 'rgba(255,190,100,0)');
    c.fillStyle = g;
    c.fillRect(cx - 48, 0, 96, 96);
    c.fillStyle = '#4a4450';
    c.fillRect(cx - 5, 52, 10, 3);
    c.fillRect(cx - 1, 55, 2, 8);
    c.fillStyle = '#e8e0c8';
    c.fillRect(cx - 2, 42, 4, 10);
    c.fillStyle = '#ffb040';
    c.beginPath();
    c.ellipse(cx, 38 + fl * 0.3, 2, 4 + fl * 0.4, 0, 0, 7);
    c.fill();
    c.fillStyle = '#fff3c4';
    c.fillRect(cx, 39, 1, 2);
  }
  /* the board, a slab of log on two ropes; at range it may swing */
  const tx = dgTX(),
    ty = DG_CY,
    r = D.r,
    R5 = r + 6;
  c.strokeStyle = '#8a7048';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(DG_CX - 14, 0);
  c.lineTo(tx - R5 * 0.6, ty - R5 * 0.8);
  c.moveTo(DG_CX + 14, 0);
  c.lineTo(tx + R5 * 0.6, ty - R5 * 0.8);
  c.stroke();
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.beginPath();
  c.arc(tx + 3, ty + 4, R5, 0, 7);
  c.fill();
  c.fillStyle = '#4a2e18';
  c.beginPath();
  c.arc(tx, ty, R5, 0, 7);
  c.fill();
  c.fillStyle = '#b8905a';
  c.beginPath();
  c.arc(tx, ty, R5 - 2, 0, 7);
  c.fill();
  c.strokeStyle = 'rgba(90,58,30,.35)';
  for (let k = 3; k < R5 - 2; k += 3) {
    c.beginPath();
    c.arc(tx, ty, k, 0, 7);
    c.stroke();
  }
  for (const [f, col] of [
    [1, '#f4f0e6'],
    [0.8, '#2a2a30'],
    [0.6, '#3a6ac8'],
    [0.4, '#c8302a'],
    [0.2, '#ffd34a'],
  ]) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(tx, ty, r * f, 0, 7);
    c.fill();
  }
  c.strokeStyle = 'rgba(0,0,0,.25)';
  c.lineWidth = 0.5;
  for (let i = 1; i < 10; i++) {
    c.beginPath();
    c.arc(tx, ty, (r * i) / 10, 0, 7);
    c.stroke();
  }
  /* daggers already thrown, sticking out of the board (or the wall) */
  for (const H of G.hits) {
    const x = H.board ? tx + H.dx : H.x,
      y = H.board ? ty + H.dy : H.y,
      gc = H.who === 'master' ? '#c8302a' : '#3a2a4a';
    c.fillStyle = '#1a1410';
    c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
    c.fillStyle = gc;
    c.fillRect(Math.round(x), Math.round(y) + 1, 2, 4);
    c.fillStyle = '#c8a050';
    c.fillRect(Math.round(x) - 1, Math.round(y), 4, 1);
    c.fillRect(Math.round(x), Math.round(y) + 5, 2, 1);
  }
  for (const d of G.drops) dgDagger(c, d.x, d.y, d.a, 0.3, '#3a2a4a');
  /* dagger in flight, spinning end over end */
  if (G.state === 'fly' || G.state === 'mfly') {
    const F = G.fly,
      p = F.t,
      x = F.x0 + (F.x - F.x0) * p,
      y = F.y0 + (F.y - F.y0) * p - Math.sin(p * Math.PI) * 12,
      s = 1 - p * 0.8;
    dgDagger(c, x, y, p * Math.PI * 2 * F.spins, s * 0.9, F.who === 'master' ? '#c8302a' : '#3a2a4a');
  }
  /* sight */
  if (G.state === 'aim') {
    const sw = dgSway(),
      sx = G.aim.x + sw.x,
      sy = G.aim.y + sw.y,
      sp = dgSpin(),
      gold = G.winding && sp.v >= DG_GOLD;
    c.strokeStyle = gold ? '#ffd34a' : '#ffffff';
    c.fillStyle = c.strokeStyle;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(sx, sy, 5, 0, 7);
    c.stroke();
    c.fillRect(Math.round(sx) - 9, Math.round(sy), 5, 1);
    c.fillRect(Math.round(sx) + 5, Math.round(sy), 5, 1);
    c.fillRect(Math.round(sx), Math.round(sy) - 9, 1, 5);
    c.fillRect(Math.round(sx), Math.round(sy) + 5, 1, 5);
  }
  /* the dagger in hand, held point-up at the right; it draws back and rocks with the spin as you wind up */
  if (G.state === 'aim') {
    const sp = dgSpin(),
      wb = G.winding ? Math.min(1, G.holdT * 4) : 0;
    dgDagger(c, 206 + wb * 14, 130 + wb * 8, -0.32 + wb * 0.5 + (G.winding ? (sp.v - 0.5) * 0.5 : 0), 1, '#3a2a4a');
  }
  /* the master's hand, in a duel */
  if (G.mode === 'duel' && G.state !== 'mfly' && G.state !== 'over') {
    dgDagger(c, 46, 134, 0.32, 0.85, '#c8302a');
  }
  /* spin meter: gold at the top */
  const sp = dgSpin(),
    mh = 72,
    gz = Math.round(mh * (1 - DG_GOLD));
  c.fillStyle = 'rgba(10,8,14,.75)';
  c.fillRect(8, 30, 10, mh + 2);
  c.fillStyle = '#c8a050';
  c.fillRect(9, 31, 8, gz);
  c.strokeStyle = '#ffd34a';
  c.strokeRect(8.5, 30.5, 9, gz + 1);
  if (G.winding) {
    const hh = Math.round(mh * sp.v);
    c.fillStyle = sp.v >= DG_GOLD ? '#ffd34a' : sp.v < 0.5 ? '#e85a3a' : '#9df29a';
    c.fillRect(10, 31 + mh - hh, 6, hh);
    c.fillStyle = '#ffffff';
    c.fillRect(8, 31 + mh - hh, 10, 1);
  }
  const sc =
    G.mode === 'duel'
      ? `${G.lead.name} ${G.score} – ${G.mscore} ${G.mname} · ${D.n} · dagger ${Math.min(9, G.shot + 1)} of 9`
      : `${G.lead.name} · ${D.n} · dagger ${Math.min(9, G.shot + 1)} of 9 · ${G.score} pts`;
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
function dgEnd(quit) {
  if (!DG) return;
  cancelAnimationFrame(DG.raf);
  DG.w.remove();
  DG = null;
  S.dgOn = false;
  if (quit) say('You pull the daggers out of the board and put them away.');
  renderMenu();
  try {
    repaintLost();
  } catch (e) {
    errNote(e, 100);
  }
}
window.addEventListener(
  'keydown',
  e => {
    if (!DG) return;
    DG.keys[e.code] = true;
    if (e.code === 'Escape') dgEnd(true);
    else if (e.code === 'Space' || e.code === 'Enter') {
      if (DG.state === 'over') dgEnd();
      else if (DG.state === 'aim' && !DG.winding) dgWind();
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true
);
window.addEventListener(
  'keyup',
  e => {
    if (!DG) return;
    DG.keys[e.code] = false;
    if ((e.code === 'Space' || e.code === 'Enter') && DG.winding) dgRelease();
    e.stopImmediatePropagation();
  },
  true
);
// #endregion
