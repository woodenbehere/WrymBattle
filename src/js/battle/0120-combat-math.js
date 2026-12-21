/* ---------- combat math ---------- */
const alive = () => S.heroes.filter(h => !h.ko && !h.stone);
function hurt(h, n, type, elem) {
  if (h.ko || h.stone) return;
  let m = 1;
  if (h.defend) m *= 0.5;
  if (h.protect > 0) m *= 0.6;
  if (type === 'phys') {
    m *= h.phys || 1;
    if (h.row === 'back') m *= 0.5;
  }
  if (type === 'pierce') m *= h.phys || 1;
  if (h.coverHit) {
    m *= 0.5;
    h.coverHit = false;
  }
  if (h.shell > 0 && type === 'mag') m *= 0.6;
  m *= type === 'mag' ? 100 / (100 + (h.mdef || 0) * 1.6) : 100 / (100 + (h.def || 0) * 1.6);
  if (elem && h.res && h.res.includes(elem)) m *= 0.5;
  const v = Math.max(1, Math.round(n * m));
  h.hp = Math.max(0, h.hp - v);
  h.flash = 0.3;
  pop(h.x, h.y - 12, v, '');
  if (h.confuse && h.hp > 0 && (type === 'phys' || type === 'pierce') && Math.random() < 0.5) {
    h.confuse = false;
    pop(h.x, h.y - 22, 'Snapped out', 'lbl');
  }
  if (h.hp === 0) {
    knockOut(h);
    for (const a of alive()) gainLimit(a, 12);
  } else gainLimit(h, (v / h.maxhp) * 95);
}
function gainLimit(h, n) {
  if (h.ko || h.limit >= 100) return;
  h.limit = Math.min(100, h.limit + n);
  if (h.limit >= 100) {
    pop(h.x, h.y - 22, 'Fury!', 'lim');
    say(`${h.name}'s limit gauge is full!`);
    if (S.menu && S.menu.hero === h && S.menu.view === 'root') renderMenu(true);
  }
}
function knockOut(h) {
  h.ko = true;
  h.poison = h.stone = h.confuse = false;
  h.hp = 0;
  h.atb = 0;
  h.ready = false;
  h.queued = false;
  h.defend = h.guard = false;
  h.protect = 0;
  h.haste = 0;
  h.shell = 0;
  h.regen = 0;
  h.cast = null;
  S.readyQ = S.readyQ.filter(x => x !== h);
  S.actQ = S.actQ.filter(a => a.actor !== h);
  if (S.menu && S.menu.hero === h) S.menu = null;
  say(`${h.name} falls!`);
  renderMenu();
}
function heal(h, n) {
  if (h.ko) return;
  const v = Math.min(Math.round(n), h.maxhp - h.hp);
  h.hp += v;
  pop(h.x, h.y - 12, Math.round(n), 'heal');
}
function revive(h, f) {
  if (!h.ko) return;
  h.ko = false;
  h.hp = Math.max(1, Math.round(h.maxhp * f));
  h.atb = 0;
  h.ready = false;
  h.queued = false;
  pop(h.x, h.y - 12, h.hp, 'heal');
  say(`${h.name} is back on their feet.`);
}
function hitDragon(v, elem, crit) {
  const d = S.dragon;
  if (d.dead) return;
  v = Math.round(v);
  const m = elemMult(elem),
    wy = d.kind === 'wyrm';
  if (m < 0) {
    d.hp = Math.min(d.max, d.hp + v);
    pop(DX, DY, v, 'heal');
    if (wy && !d.variant) say(S.noted.fire ? 'The flame only feeds it.' : 'The dragon drinks the flame and heals!');
    else if (!S.noted['a' + elem]) say(`${d.variant ? d.name : 'The ' + d.name} absorbs ${elem}!`);
    S.noted.fire = 1;
    S.noted['a' + elem] = 1;
    return;
  }
  v = Math.round(v * m);
  d.hp = Math.max(0, d.hp - v);
  d.flash = 0.28;
  pop(DX + rnd(-8, 8), DY + rnd(-8, 8), v, crit ? 'crit' : '');
  const p2 = d.phase === 2,
    nk = elem + (wy ? d.phase : '');
  if (elem && !S.noted[nk]) {
    if (wy && !d.variant && elem === 'ice') {
      S.noted[nk] = 1;
      say(
        p2
          ? 'The frost flashes into steam. Ice barely scratches it now.'
          : 'Frost bites deep. The dragon is weak to ice!'
      );
    } else if (wy && !d.variant && elem === 'water') {
      S.noted[nk] = 1;
      say(
        p2 ? 'Water cracks the molten hide! It takes double damage.' : 'The tide hisses on its scales. Water hurts it.'
      );
    } else if ((!wy || d.variant) && m > 1) {
      S.noted[nk] = 1;
      say(`${d.variant ? d.name : 'The ' + d.name} is weak to ${elem}!`);
    }
  }
  if (d.hp === 0) d.dead = true;
}
function strike(h, mult, noRow, o) {
  const crit = (o && o.crit) || Math.random() < 0.1;
  const rw = !noRow && h.row === 'back' ? 0.5 : 1;
  hitDragon(h.str * 8.2 * mult * rw * rnd(0.88, 1.12) * (crit ? 2 : 1), null, crit);
}
async function stepIn(h, dist = 12) {
  await tween(150, p => (h.dx = -dist * p));
}
async function stepOut(h, dist = 12) {
  await tween(150, p => (h.dx = -dist * (1 - p)));
}
async function castPose(h, col, ms = 420) {
  h.cast = col;
  await sleep(ms);
  h.cast = null;
}
function validTarget(type, h) {
  if (type === 'ko') return h.ko;
  if (type === 'poison') return !h.ko && !!h.poison;
  if (type === 'stone') return !h.ko && !!h.stone;
  if (type === 'status') return !h.ko && !!(h.poison || h.stone || h.confuse);
  if (type === 'mp') return !h.ko && h.maxmp > 0;
  return !h.ko;
}
function trySteal(h, chance) {
  const d = S.dragon;
  if (d.steals <= 0) {
    say("There's nothing left to take.");
    return;
  }
  if (Math.random() < chance) {
    const r = Math.random();
    const id =
      d.kind === 'wyrm'
        ? r < 0.42
          ? 'potion'
          : r < 0.68
            ? 'ether'
            : r < 0.88
              ? 'feather'
              : 'elixir'
        : pick(MON[d.kind].steal);
    S.items[id] = (S.items[id] || 0) + 1;
    d.steals--;
    S.stolen++;
    stealFx(h);
    pop(h.x, h.y - 12, 'Stole!', 'lbl');
    say(`${h.name} stole ${id === 'elixir' ? 'an' : 'a'} ${ITEMS[id].name}!`);
  } else {
    pop(DX, DY - 10, 'Miss', 'miss');
    say(`${h.name} couldn't grab anything.`);
  }
}
