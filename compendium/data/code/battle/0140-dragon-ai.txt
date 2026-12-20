/* ---------- dragon AI ---------- */
function pickTarget(list) {
  const a = list || alive();
  let t = pick(a);
  const f = S.heroes.find(h => h.guard && !h.ko);
  if (f && f !== t) {
    say(`${f.name} steps in front of ${t.name}!`);
    f.coverHit = true;
    t = f;
  }
  return t;
}
async function single(name, lo, hi, col, type = 'phys') {
  banner(name);
  const t = pickTarget();
  await tween(160, p => (S.dragon.dx = 16 * p));
  slashFx(t.x - 2, t.y - 8, col);
  await sleep(120);
  hurt(t, rnd(lo, hi), type);
  await tween(220, p => (S.dragon.dx = 16 * (1 - p)));
  await sleep(250);
}
async function breathAtk(name, lo, hi, big, pal = FIRE, elem) {
  banner(name);
  const d = S.dragon;
  await tween(220, p => (d.jaw = p));
  await addFx(big ? 1100 : 800, (c, p) => {
    const n = big ? 14 : 8;
    for (let k = 0; k < n; k++)
      part(d.mouth.x + d.dx, d.mouth.y, {
        vx: rnd(105, 170),
        vy: rnd(-30, 140) * (big ? 1.2 : 1),
        life: rnd(0.45, 0.7),
        c: pick(pal),
        s: pick([1, 2, 2]),
      });
  });
  if (big) {
    flash(pal === FIRE ? '#ff7a2a' : '#bfefff', 600);
    shake();
    for (let k = 0; k < 120; k++)
      part(rnd(180, 240), rnd(40, 135), {
        vx: rnd(-10, 10),
        vy: rnd(-40, -10),
        life: rnd(0.4, 0.9),
        c: pick(pal),
        s: 2,
      });
  }
  for (const h of alive()) hurt(h, rnd(lo, hi), 'mag', elem);
  await sleep(350);
  await tween(200, p => (d.jaw = 1 - p));
  await sleep(200);
}
async function dragonAct() {
  const d = S.dragon;
  d.queued = false;
  d.atb = 0;
  if (d.dead || !alive().length) return;
  d.turns++;
  if (d.variant === 'frost') return frostAct(d);
  if (d.variant === 'earth') return earthAct(d);
  if (d.variant === 'sky') return skyAct(d);
  if (d.variant === 'tide') return tideAct(d);
  const p2 = d.phase === 2;
  if (d.charging) {
    d.charging = false;
    d.lastInferno = d.turns;
    return p2 ? breathAtk('Inferno', 900, 980, true) : breathAtk('Inferno', 820, 900, true);
  }
  if ((p2 || d.hp < d.max * 0.5) && d.turns - d.lastInferno >= (p2 ? 4 : 5)) {
    d.charging = true;
    banner('');
    say('The dragon draws a long, rumbling breath…');
    await sleep(700);
    return;
  }
  if (p2) return phase2Act();
  const r = Math.random();
  if (r < 0.3) return single('Rending Claw', 600, 700, '#ff6a4a');
  if (r < 0.46) return single('Crushing Bite', 820, 920, '#ffffff');
  if (r < 0.7) {
    banner('Tail Sweep');
    await tween(200, p => (d.dx = -6 * Math.sin(p * Math.PI)));
    shake();
    for (const h of alive())
      for (let k = 0; k < 6; k++)
        part(h.x + rnd(-6, 6), h.y, { vx: rnd(-20, 20), vy: rnd(-30, -5), life: 0.4, c: '#6a4a3a' });
    for (const h of alive()) hurt(h, rnd(300, 360), 'phys');
    await sleep(500);
    return;
  }
  return breathAtk('Fire Breath', 380, 440, false);
}

async function phase2Act() {
  const r = Math.random(),
    front = alive().filter(h => h.row === 'front'),
    back = alive().filter(h => h.row === 'back');
  if (r < 0.24) return single('Molten Claw', 680, 780, '#ffb03a');
  if (r < 0.46 && front.length) return tailLash(front);
  if (r < 0.66 && back.length) return dive(back);
  if (r < 0.84) return magmaRain();
  return breathAtk('Fire Breath', 440, 500, false);
}
async function tailLash(list) {
  banner('Tail Lash');
  const d = S.dragon;
  await tween(200, p => (d.dx = -6 * Math.sin(p * Math.PI)));
  shake();
  for (const h of list) {
    slashFx(h.x - 2, h.y - 8, '#ffb03a');
    hurt(h, rnd(620, 720), 'phys');
  }
  say('It whips its tail across the front row.');
  await sleep(500);
}
async function dive(list) {
  banner('Diving Rake');
  say('The dragon lunges past the front line!');
  const d = S.dragon,
    t = pickTarget(list);
  await tween(260, p => (d.dx = 56 * p));
  slashFx(t.x - 2, t.y - 8, '#ffffff');
  shake();
  hurt(t, rnd(700, 800), 'pierce');
  await sleep(160);
  await tween(320, p => (d.dx = 56 * (1 - p)));
  await sleep(250);
}
async function magmaRain() {
  banner('Magma Rain');
  await addFx(900, () => {
    for (let k = 0; k < 3; k++)
      part(rnd(170, 250), -2, { vx: rnd(-30, -10), vy: rnd(120, 170), life: 0.9, c: pick(FIRE), s: 2 });
  });
  shake();
  for (const h of alive()) {
    for (let k = 0; k < 8; k++) part(h.x, h.y, { vx: rnd(-30, 30), vy: rnd(-40, -5), life: 0.4, c: pick(FIRE) });
    hurt(h, rnd(430, 500), 'mag');
  }
  await sleep(450);
}
