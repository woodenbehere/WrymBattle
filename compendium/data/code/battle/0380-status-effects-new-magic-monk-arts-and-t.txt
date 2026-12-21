/* ---------- v2.5: status effects, new magic, monk arts and thief tricks ---------- */
Object.assign(SK, {
  heal: { name: 'Heal', mp: 12, t: 'status', d: 'Cure poison, stone and confusion' },
  exit: {
    name: 'Exit',
    mp: 20,
    t: 'field',
    d: 'Outside battle: warp out of any dungeon, castle or town to the world map',
  },
  firaga: { name: 'Firestorm', mp: 52, t: 'enemy', all: true, d: 'Fire storm on every enemy' },
  blizzaga: { name: 'Glacier', mp: 52, t: 'enemy', all: true, d: 'Ice storm on every enemy' },
  thundaga: { name: 'Stormcall', mp: 52, t: 'enemy', all: true, d: 'Lightning storm on every enemy' },
  bio: { name: 'Blight', mp: 30, t: 'enemy', d: 'Toxic blast that poisons the target' },
  ifrit: { name: 'Pyralis', mp: 70, t: 'enemy', all: true, d: 'Cinderstorm: fire damage to all enemies' },
  titan: { name: 'Gaian', mp: 66, t: 'enemy', all: true, d: 'Worldbreaker: earth damage to all enemies' },
  bahamut: { name: 'Drakonis', mp: 110, t: 'enemy', all: true, d: 'Sovereign Flame: massive damage to all enemies' },
  chakra: { name: 'Inner Focus', mp: 0, t: 'self', d: 'Heal 30% HP and shake off poison and confusion' },
  pummel: { name: 'Shield Bash', mp: 0, t: 'enemy', d: 'Slam the shield into one enemy and knock its turn back' },
  wavefist: {
    name: 'Smite',
    mp: 0,
    t: 'enemy',
    d: 'A pillar of holy light strikes one enemy; full power even from the back row',
  },
  earthslash: {
    name: 'Consecration',
    mp: 0,
    t: 'enemy',
    all: true,
    d: 'Hallow the ground: holy light burns every enemy',
  },
  purify: { name: 'Purification', mp: 0, t: 'status', d: 'Cure an ally of poison, stone and confusion' },
  phoenixpalm: {
    name: 'Martyr’s Grace',
    mp: 0,
    t: 'ko',
    d: 'Give of your own life to raise a fallen ally; costs 15% of own HP',
  },
  twinstrike: { name: 'Twin Strike', mp: 0, t: 'enemy', d: 'Two lightning-fast strikes' },
  venomedge: { name: 'Venom Edge', mp: 0, t: 'enemy', d: 'Strike and poison the target' },
  smokebomb: { name: 'Smoke Bomb', mp: 0, t: 'self', d: 'Escape any battle except a boss' },
  assassinate: { name: 'Assassinate', mp: 0, t: 'enemy', d: 'Deadly strike that may slay outright' },
});
for (const id of ['undine', 'glacia', 'raijin']) SK[id].all = true;
Object.assign(POW, { firaga: 34, blizzaga: 34, thundaga: 34, bio: 22, ifrit: 36, titan: 34, bahamut: 52 });
Object.assign(SK_EL, { firaga: 'fire', blizzaga: 'ice', thundaga: 'thunder', ifrit: 'fire', titan: 'earth' });
const MONK = ['chakra', 'pummel', 'wavefist', 'earthslash', 'purify', 'phoenixpalm'];
Object.assign(TOMES, {
  heal: { who: 'white', price: 1200 },
  exit: { who: 'white', price: 800 },
  bio: { who: 'black', price: 6000, lv: 20 },
  firaga: { who: 'black', price: 9000, lv: 25 },
  blizzaga: { who: 'black', price: 9000, lv: 25 },
  thundaga: { who: 'black', price: 9000, lv: 25 },
  ifrit: { who: 'summoner', price: 9000, lv: 22 },
  titan: { who: 'summoner', price: 9000, lv: 22 },
  bahamut: { who: 'summoner', price: 24000, lv: 35 },
  chakra: { who: 'fighter', price: 3000, lv: 15 },
  pummel: { who: 'fighter', price: 5000, lv: 18 },
  wavefist: { who: 'fighter', price: 6000, lv: 20 },
  purify: { who: 'fighter', price: 4000, lv: 20 },
  phoenixpalm: { who: 'fighter', price: 9000, lv: 22 },
  earthslash: { who: 'fighter', price: 12000, lv: 25 },
  smokebomb: { who: 'thief', price: 2000, lv: 12 },
  twinstrike: { who: 'thief', price: 4000, lv: 15 },
  venomedge: { who: 'thief', price: 5000, lv: 18 },
  assassinate: { who: 'thief', price: 14000, lv: 25 },
});
Object.assign(ITEMS, {
  antidote: { name: 'Antidote', t: 'poison', d: 'Cure poison' },
  goldneedle: { name: 'Stonebalm', t: 'stone', d: 'Cure stone' },
  remedy: { name: 'Remedy', t: 'status', d: 'Cure every status ailment' },
});
Object.assign(ITEM_PRICE, { antidote: 60, goldneedle: 250, remedy: 1000 });
Object.assign(GEAR, {
  ribbon: { name: 'Warding Sash', slot: 'acc', who: ALLC, def: 6, mdef: 12, immune: true, price: 20000 },
  tigerfang: { name: 'Tiger Fangs', slot: 'weapon', who: ['fighter'], atk: 58, str: 12, spd: 2, price: 17000 },
});
SHOPS.magic.stock.push('heal', 'exit');
SHOPS.item.stock.push('antidote', 'goldneedle', 'remedy');
SHOPS.dwarfarmor.stock.push('ribbon');
SHOPS.dwarfweapon.stock.push('tigerfang');
Object.assign(SHOPS, {
  runehall: {
    name: 'Rune Hall',
    hello: 'Spells carved in dwarven runes. Old magic, and strong.',
    stock: ['shell', 'heal', 'exit', 'bio', 'firaga', 'blizzaga', 'thundaga', 'ifrit', 'titan', 'bahamut'],
  },
  dojo: {
    name: 'Training Hall',
    hello: 'Master Bryn: Steel is only half of it. Faith and a steady shield are the rest.',
    stock: [
      'chakra',
      'pummel',
      'wavefist',
      'purify',
      'phoenixpalm',
      'earthslash',
      'smokebomb',
      'twinstrike',
      'venomedge',
      'assassinate',
    ],
  },
});
// monsters that inflict status
MON.slime.atk.push({ name: 'Toxic Ooze', lo: 120, hi: 160, w: 1, type: 'mag', col: '#7ad05a', st: 'poison', ch: 0.7 });
MON.scorpion.atk.push({ name: 'Venom Sting', lo: 260, hi: 320, w: 2, col: '#a8f05a', st: 'poison', ch: 0.6 });
MON.mandrake.atk.push({
  name: 'Shriek',
  lo: 0,
  hi: 0,
  w: 1,
  all: true,
  type: 'mag',
  col: '#e88ad0',
  st: 'confuse',
  ch: 0.3,
});
MON.harpy.atk.push({
  name: 'Siren Song',
  lo: 0,
  hi: 0,
  w: 1,
  all: true,
  type: 'mag',
  col: '#bfefff',
  st: 'confuse',
  ch: 0.3,
});
MON.crag.atk.push({ name: 'Stone Gaze', lo: 0, hi: 0, w: 1, type: 'mag', col: '#c8c0b0', st: 'stone', ch: 0.4 });
MON.spider.atk.push({
  name: 'Petrifying Gaze',
  lo: 0,
  hi: 0,
  w: 1,
  type: 'mag',
  col: '#e0c8ff',
  st: 'stone',
  ch: 0.35,
});
Object.assign(MON.crawler.atk[1], { st: 'poison', ch: 0.5 });
Object.assign(MON.shade.atk[1], { st: 'confuse', ch: 0.3 });
// Ironhold's new halls
Object.assign(MAPS.ironhold.doors, { '5,18': { shop: 'runehall' }, '26,19': { shop: 'dojo' } });
MAPS.ironhold.npcs.splice(
  MAPS.ironhold.npcs.length - 1,
  0,
  {
    x: 29,
    y: 20,
    spr: 'dwarfsmith',
    talk: () => {
      const g = S.heroes.find(x => x.key === 'fighter');
      return g.cls === 'Paladin'
        ? [
            'Master Bryn: A paladin now! Then the old knightly arts are yours by right: Smite, Consecration, Martyr’s Grace. Use them well.',
          ]
        : [
            'Master Bryn: Your Fighter carries himself like a knight. I can teach him the old knightly arts: Shield Bash, Smite, Consecration and more.',
            'Master Bryn: Ironhold’s paladins learned them in this very hall. Your Thief could use a few tricks too.',
          ];
    },
  },
  {
    x: 8,
    y: 21,
    spr: 'dwarfelder',
    talk: () => [
      'Rune-sage Olla: The Rune Hall keeps the strongest spells under the earth. Firestorm, Blight, even the summons of Pyralis and Drakonis.',
      'Rune-sage Olla: Exit is a handy one too. It whisks you straight out of a dungeon.',
    ],
  }
);

// #region status effects
/* status effects */
const ST_NAME = { poison: 'Poison', stone: 'Stone', confuse: 'Confused' };
function inflict(h, st, ch) {
  if (h.ko || h.stone) return;
  if (h.immune) {
    pop(h.x, h.y - 22, 'Immune', 'lbl');
    return;
  }
  if (h[st]) return;
  if (Math.random() >= (ch == null ? 1 : ch)) {
    pop(h.x, h.y - 22, 'Resisted', 'miss');
    return;
  }
  h[st] = true;
  h.ptick = 0;
  pop(h.x, h.y - 22, ST_NAME[st], 'lbl');
  if (st === 'stone') {
    h.atb = 0;
    h.ready = false;
    h.queued = false;
    h.defend = h.guard = false;
    h.cast = null;
    S.readyQ = S.readyQ.filter(x => x !== h);
    S.actQ = S.actQ.filter(q => q.actor !== h);
    if (S.menu && S.menu.hero === h) S.menu = null;
    say(`${h.name} turns to stone!`);
  } else if (st === 'confuse') {
    if (S.menu && S.menu.hero === h) S.menu = null;
    say(`${h.name} is confused!`);
  } else say(`${h.name} is poisoned!`);
  renderMenu();
}
function cureStatus(h, only) {
  const had = only ? !!h[only] : !!(h.poison || h.stone || h.confuse);
  if (only) h[only] = false;
  else h.poison = h.stone = h.confuse = false;
  h.ptick = 0;
  pop(h.x, h.y - 22, had ? 'Cured' : 'No effect', 'lbl');
  if (had) say(`${h.name} is cured.`);
}
function poisonTick(h) {
  if (h.hp <= 1) return;
  const v = Math.min(h.hp - 1, Math.round(h.maxhp * 0.06));
  h.hp -= v;
  pop(h.x, h.y - 12, v, 'psn');
}
function poisonFoe(f, ch) {
  if (f.dead || f.kind === 'wyrm' || f.poison) return;
  if (Math.random() < ch) {
    f.poison = true;
    f.ptick = 0;
    pop(f.ax, f.ay - 14, 'Poison', 'lbl');
    say(`The ${f.label} is poisoned!`);
  } else pop(f.ax, f.ay - 14, 'Resisted', 'miss');
}
function foePoisonTick(d) {
  const v = Math.round(Math.min(d.max * 0.04, 900));
  d.hp = Math.max(0, d.hp - v);
  d.flash = 0.2;
  pop(d.ax + rnd(-6, 6), d.ay, v, 'psn');
  if (d.hp === 0) {
    d.dead = true;
    say(`The ${d.label} succumbs to poison.`);
    if (!S.busy) afterAction();
  }
}
async function statusAtk(a) {
  banner(a.name);
  const d = S.dragon,
    ts = a.all ? alive() : [pickTarget()];
  await tween(180, p => (d.dx = 12 * Math.sin(p * Math.PI)));
  for (const t of ts) {
    for (let k = 0; k < 8; k++)
      part(t.x + rnd(-6, 6), t.y - rnd(0, 14), {
        vx: rnd(-20, 20),
        vy: rnd(-30, 0),
        life: 0.45,
        c: a.col || '#ffffff',
      });
    if (a.hi > 0) hurt(t, rnd(a.lo, a.hi), a.type || 'phys');
    if (!t.ko) inflict(t, a.st, a.ch);
  }
  await sleep(550);
}
async function confusedAct(h) {
  const al = alive().filter(x => x !== h);
  if (al.length && Math.random() < 0.55) {
    const t = pick(al);
    say(`${h.name} is confused and attacks ${t.name}!`);
    await tween(160, p => (h.dx = -8 * p));
    slashFx(t.x - 2, t.y - 8, '#ee7ad6');
    await sleep(100);
    S.allyHit = true; /* an ally's blow: night encounters don't multiply it */
    try {
      hurt(t, h.str * 4.1 * rnd(0.9, 1.1), 'phys');
    } finally {
      S.allyHit = false;
    }
    await tween(160, p => (h.dx = -8 * (1 - p)));
  } else {
    say(`${h.name} lashes out wildly!`);
    await stepIn(h);
    slashFx(DX + 4, DY, '#ee7ad6');
    await sleep(100);
    strike(h, 1);
    await stepOut(h);
  }
  if (h.confuse && Math.random() < 0.3) {
    h.confuse = false;
    pop(h.x, h.y - 22, 'Clear-headed', 'lbl');
  }
  await sleep(150);
}

// #endregion
// #region field: Exit
/* field: Exit */
const exitOk = () => {
  const w = S.heroes.find(x => x.key === 'white');
  return !!(S.scene === 'castle' && IM && !IM.ship && !S.flags.solo && w.skills.includes('exit'));
};
const exitReady = () => {
  const w = S.heroes.find(x => x.key === 'white');
  return !w.ko && w.mp >= mpCost(w, SK.exit) && !S.resting && !S.cut;
};
let exitArmT = 0;
const exitArmed = () => Date.now() - exitArmT < 3000;
function armExit() {
  exitArmT = Date.now();
  setTimeout(() => {
    if (exitArmed()) return;
    if (S.scene === 'castle') renderMenu();
    if (!partyOv.hidden) drawParty();
  }, 3100);
}
async function castExit() {
  exitArmT = 0;
  if (!exitOk() || !exitReady()) return;
  const w = S.heroes.find(x => x.key === 'white');
  w.mp -= mpCost(w, SK.exit);
  S.cut = true;
  for (const k in keys) keys[k] = false;
  steer = null;
  say(`${w.name} casts Exit!`);
  await addFx(900, (c, p) => {
    const x = S.pScreen ? S.pScreen.x : W / 2,
      y = S.pScreen ? S.pScreen.y : H / 2;
    c.fillStyle = `rgba(255,255,255,${p * 0.8})`;
    c.fillRect(0, 0, W, H);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * 6.283 + p * 9,
        r = 30 * (1 - p);
      c.fillStyle = k % 2 ? '#bfefff' : '#ffffff';
      c.fillRect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r) - 1, 2, 2);
    }
  });
  S.cut = false;
  {
    const M = IM,
      par = M.parent;
    M.parent = null;
    try {
      leaveCastle();
    } finally {
      M.parent = par;
    }
  }
  flash('#ffffff', 500);
  say('A flash of light, and the party stands under open sky again.');
}

// #endregion
// #region new hero actions
/* new hero actions */
function punchFx(x, y) {
  for (let k = 0; k < 12; k++)
    part(x, y, { vx: rnd(-60, 60), vy: rnd(-60, 40), life: rnd(0.2, 0.4), c: pick(['#ffffff', '#ffd34a', '#ffb03a']) });
  return addFx(200, (c, p) => {
    c.strokeStyle = `rgba(255,240,180,${1 - p})`;
    c.beginPath();
    c.arc(x, y, 3 + p * 12, 0, 7);
    c.stroke();
  });
}
function eachFoe(fn) {
  const keep = S.dragon;
  for (const f of liveFoes()) {
    setTarget(f);
    fn(f);
  }
  if (keep && !keep.dead) setTarget(keep);
  else if (liveFoes()[0]) setTarget(liveFoes()[0]);
}
async function doHero2(h, id, tg) {
  const d = S.dragon;
  switch (id) {
    case 'heal': {
      await castPose(h, '#e6ffd8');
      healFx(tg);
      cureStatus(tg);
      await sleep(400);
      break;
    }
    case 'purify': {
      await castPose(h, '#ffd34a', 300);
      healFx(tg);
      cureStatus(tg);
      await sleep(400);
      break;
    }
    case 'chakra': {
      await castPose(h, '#ffd34a', 380);
      for (let k = 0; k < 18; k++)
        part(h.x + rnd(-8, 8), h.y - rnd(0, 16), {
          vy: rnd(-40, -15),
          life: rnd(0.4, 0.8),
          c: pick(['#ffd34a', '#fff3c4', '#ffffff']),
        });
      healFx(h);
      heal(h, h.maxhp * 0.3);
      if (h.poison || h.confuse) {
        h.poison = false;
        h.confuse = false;
        pop(h.x, h.y - 22, 'Cleansed', 'lbl');
      }
      await sleep(350);
      break;
    }
    case 'pummel': {
      await stepIn(h, 24);
      const n = 2 + Math.floor(Math.random() * 3);
      let k = 0;
      for (; k < n && !d.dead; k++) {
        punchFx(DX + rnd(-10, 10), DY + rnd(-10, 8));
        strike(h, 0.75);
        h.dx = -24 + rnd(-4, 4);
        await sleep(150);
      }
      say(`${h.name} lands ${k} blows!`);
      h.dx = -24;
      await sleep(120);
      await stepOut(h, 24);
      break;
    }
    case 'wavefist': {
      await castPose(h, '#ffd34a', 260);
      const x0 = h.x - 8,
        y0 = h.y - 8;
      await addFx(360, (c, p) => {
        const x = x0 + (DX - x0) * p,
          y = y0 + (DY - y0) * p;
        c.fillStyle = '#ffd34a';
        c.beginPath();
        c.arc(x, y, 3 + p * 3, 0, 7);
        c.fill();
        c.fillStyle = '#ffffff';
        c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
        if (Math.random() < 0.8) part(x, y, { vx: rnd(10, 30), vy: rnd(-10, 10), life: 0.25, c: '#ffd34a' });
      });
      punchFx(DX, DY);
      shake();
      strike(h, 1.6, true);
      await sleep(300);
      break;
    }
    case 'earthslash': {
      await stepIn(h, 10);
      shake();
      await addFx(650, (c, p) => {
        c.fillStyle = '#5a3a24';
        const L = Math.round(170 * p);
        c.fillRect(h.x - 14 - L, h.y - 1, L, 2);
        for (let k = 0; k < 3; k++)
          part(h.x - 14 - L + rnd(-4, 4), h.y, {
            vx: rnd(-20, 20),
            vy: rnd(-70, -30),
            g: 120,
            life: 0.5,
            c: pick(['#8a6a48', '#c8a070', '#5a3a24']),
            s: 2,
          });
      });
      eachFoe(f => {
        for (let k = 0; k < 14; k++)
          part(f.bx + rnd(-14, 14), f.by, {
            vx: rnd(-30, 30),
            vy: rnd(-90, -40),
            g: 160,
            life: rnd(0.4, 0.7),
            c: pick(['#8a6a48', '#c8a070', '#ffffff']),
            s: 2,
          });
        strike(h, 1.05, true);
      });
      shake();
      await sleep(300);
      await stepOut(h, 10);
      break;
    }
    case 'phoenixpalm': {
      const cost = Math.min(h.hp - 1, Math.round(h.maxhp * 0.15));
      h.hp -= cost;
      pop(h.x, h.y - 12, cost, '');
      await castPose(h, '#ff9a3a', 360);
      for (let k = 0; k < 26; k++)
        part(tg.x + rnd(-8, 8), tg.y - rnd(0, 6), {
          vx: rnd(-10, 10),
          vy: rnd(-60, -25),
          life: rnd(0.4, 0.9),
          c: pick(FIRE),
        });
      healFx(tg);
      revive(tg, 0.3);
      await sleep(400);
      break;
    }
    case 'twinstrike': {
      await stepIn(h, 18);
      for (let k = 0; k < 2 && !d.dead; k++) {
        slashFx(DX + 4 - k * 6, DY + k * 6, k ? '#d9b8ff' : '#ffffff');
        strike(h, 0.9);
        await sleep(150);
      }
      await sleep(120);
      await stepOut(h, 18);
      break;
    }
    case 'venomedge': {
      await stepIn(h, 18);
      slashFx(DX + 4, DY, '#a8f05a');
      await sleep(100);
      strike(h, 1);
      if (!d.dead) poisonFoe(d, 0.7);
      await sleep(250);
      await stepOut(h, 18);
      break;
    }
    case 'smokebomb': {
      for (const x of alive())
        for (let k = 0; k < 14; k++)
          part(x.x + rnd(-8, 8), x.y - rnd(0, 14), {
            vx: rnd(-25, 25),
            vy: rnd(-25, -5),
            life: rnd(0.6, 1.1),
            c: pick(['#c8c8d0', '#9a9aa8', '#e8e8f0']),
            s: 2,
          });
      if (S.foes.some(f => f.kind === 'wyrm' || (MON[f.kind] && MON[f.kind].boss))) {
        say("The smoke clears. There's no slipping away from this foe!");
        await sleep(500);
        break;
      }
      say(`${h.name} throws a smoke bomb! The party slips away.`);
      await sleep(250);
      await Promise.all(alive().map(x => tween(420, p => (x.dx = 70 * p))));
      S.escaped = true;
      break;
    }
    case 'assassinate': {
      await stepIn(h, 40);
      await sleep(150);
      const boss = d.kind === 'wyrm' || MON[d.kind].boss;
      slashFx(DX, DY, '#ee7ad6');
      if (!boss && Math.random() < 0.2) {
        flash('#000000', 300);
        pop(DX, DY - 14, 'Vital point!', 'lbl');
        say(`${h.name} strikes a vital point!`);
        hitDragon(d.hp, null, true);
      } else strike(h, 2.2, true);
      await sleep(250);
      await stepOut(h, 40);
      break;
    }
    case 'firaga': {
      await castPose(h, '#ff8a2a');
      eachFoe(f => fireFx(f.ax, f.ay));
      await sleep(560);
      hitAll(h.mag * POW.firaga, 'fire');
      await sleep(250);
      break;
    }
    case 'blizzaga': {
      await castPose(h, '#9fe6ff');
      eachFoe(f => frostFx(f.ax, f.ay));
      await sleep(620);
      hitAll(h.mag * POW.blizzaga, 'ice');
      await sleep(300);
      break;
    }
    case 'thundaga': {
      await castPose(h, '#ffe14a');
      for (const f of liveFoes()) {
        boltFx(f.ax, f.ay);
        await sleep(140);
      }
      await sleep(250);
      hitAll(h.mag * POW.thundaga, 'thunder');
      await sleep(250);
      break;
    }
    case 'bio': {
      await castPose(h, '#a8f05a');
      await addFx(650, (c, p) => {
        for (let k = 0; k < 3; k++)
          part(DX + rnd(-14, 14), DY + rnd(-10, 10), {
            vy: rnd(-30, -5),
            life: 0.5,
            c: pick(['#a8f05a', '#5aa040', '#d8ff8a']),
            s: 2,
          });
        c.globalAlpha = (1 - p) * 0.5;
        c.fillStyle = '#7ad05a';
        c.beginPath();
        c.arc(DX, DY, 6 + p * 16, 0, 7);
        c.fill();
        c.globalAlpha = 1;
      });
      hitDragon(h.mag * POW.bio * rnd(0.92, 1.08), null);
      if (!d.dead) poisonFoe(d, 0.8);
      await sleep(250);
      break;
    }
    case 'ifrit': {
      await castPose(h, '#ff7a2a', 300);
      await summonIntro('#ff7a2a');
      banner('Pyralis · Cinderstorm');
      shake();
      await addFx(1200, (c, p) => {
        c.fillStyle = `rgba(255,90,20,${0.35 * Math.sin(p * Math.PI)})`;
        c.fillRect(0, 0, W, H);
        for (let k = 0; k < 6; k++)
          part(rnd(0, 170), -2, { vx: rnd(-10, 20), vy: rnd(130, 190), life: 0.8, c: pick(FIRE), s: 2 });
      });
      eachFoe(f => fireFx(f.ax, f.ay));
      hitAll(h.mag * POW.ifrit, 'fire');
      await sleep(400);
      break;
    }
    case 'titan': {
      await castPose(h, '#c9a074', 300);
      await summonIntro('#c9a074');
      banner('Gaian · Worldbreaker');
      for (let k = 0; k < 4; k++) {
        shake();
        eachFoe(f => {
          for (let j = 0; j < 10; j++)
            part(f.bx + rnd(-18, 18), f.by, {
              vx: rnd(-25, 25),
              vy: rnd(-110, -50),
              g: 200,
              life: rnd(0.5, 0.8),
              c: pick(['#8a6a48', '#c8a070', '#5a3a24']),
              s: pick([2, 3]),
            });
        });
        await sleep(200);
      }
      hitAll(h.mag * POW.titan, 'earth');
      await sleep(400);
      break;
    }
    case 'bahamut': {
      await castPose(h, '#b48cff', 300);
      await summonIntro('#b48cff');
      banner('Drakonis · Sovereign Flame');
      await addFx(1500, (c, p) => {
        const cx = 80,
          cy = 90;
        c.fillStyle = `rgba(10,4,20,${0.6 * Math.sin(p * Math.PI)})`;
        c.fillRect(0, 0, W, H);
        if (p < 0.5) {
          c.strokeStyle = '#b48cff';
          for (let k = 0; k < 12; k++) {
            const a = (k / 12) * 6.283 + p * 6,
              r = 70 * (1 - p * 2) + 6;
            c.beginPath();
            c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7);
            c.lineTo(cx, cy);
            c.stroke();
          }
        } else {
          const r = (p - 0.5) * 2 * 120;
          c.globalAlpha = 1 - (p - 0.5) * 1.6;
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.arc(cx, cy, r, 0, 7);
          c.fill();
          c.fillStyle = '#b48cff';
          c.beginPath();
          c.arc(cx, cy, r * 0.6, 0, 7);
          c.fill();
          c.globalAlpha = 1;
        }
      });
      flash('#ffffff', 600);
      shake();
      hitAll(h.mag * POW.bahamut, null);
      await sleep(450);
      break;
    }
    default:
      await doHero3(h, id, tg);
  }
}
// #endregion
