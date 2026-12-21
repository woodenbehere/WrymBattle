/* The turns of the four dragons after the first: Frostfang (ice), Gravemaw (earth), Zephyrion (sky) and Maelstrom
   (water). dragonAct (battle/0140) hands each its turn by variant. They were first written beside each dragon's lair
   (in the steeple, Gravemaw, Highmere and isles files) and gathered here in v3.259. Each follows the Ember Dragon's
   pattern: every fourth turn it charges, then unleashes a big breath; otherwise it picks an attack at random. */
// #region Frostfang, the Rime Dragon
async function frostAct(d) {
  if (d.charging) {
    d.charging = false;
    d.lastInferno = d.turns;
    return breathAtk('Blizzard', 900, 1000, true, ICE, 'ice');
  }
  if (d.turns - d.lastInferno >= 4) {
    d.charging = true;
    banner('');
    say('Frostfang rears back. The air turns bitterly cold…');
    await sleep(700);
    return;
  }
  const r = Math.random(),
    front = alive().filter(h => h.row === 'front');
  if (r < 0.28) return single('Glacial Claw', 680, 780, '#bfefff');
  if (r < 0.45 && front.length) return tailLash(front);
  if (r < 0.62) return iceSpikes();
  return breathAtk('Frost Breath', 480, 560, false, ICE, 'ice');
}
async function iceSpikes() {
  banner('Ice Spikes');
  const t = pickTarget();
  for (let k = 0; k < 3; k++) {
    frostFx(t.x - 4, t.y - 8);
    await sleep(160);
  }
  hurt(t, rnd(560, 660), 'mag', 'ice');
  await sleep(300);
}
// #endregion
// #region Gravemaw, the Earth Dragon
const SAND = ['#e8d090', '#c8b080', '#a08858', '#7a6040', '#ffffff'];
async function rockfall() {
  banner('Rockfall');
  await addFx(900, () => {
    for (let k = 0; k < 3; k++)
      part(rnd(170, 250), -2, { vx: rnd(-20, 0), vy: rnd(130, 180), life: 0.9, c: pick(SAND), s: pick([2, 3]) });
  });
  shake();
  for (const h of alive()) {
    for (let k = 0; k < 8; k++) part(h.x, h.y, { vx: rnd(-30, 30), vy: rnd(-40, -5), life: 0.4, c: pick(SAND) });
    hurt(h, rnd(420, 500), 'phys', 'earth');
  }
  await sleep(450);
}
async function landslide() {
  banner('Landslide');
  const d = S.dragon;
  await tween(260, p => (d.dx = -8 * Math.sin(p * Math.PI)));
  flash('#c8b080', 600);
  shake();
  await addFx(1000, (c, p) => {
    const lvl = H - Math.sin(p * Math.PI) * 90;
    c.fillStyle = 'rgba(122,96,64,.75)';
    c.fillRect(170, lvl, W - 170, H - lvl);
    for (let k = 0; k < 4; k++)
      part(rnd(170, W), lvl, { vx: rnd(-20, 20), vy: rnd(-60, -20), g: 120, life: 0.5, c: pick(SAND), s: 2 });
  });
  for (const h of alive()) hurt(h, rnd(880, 980), 'phys', 'earth');
  say('The cavern wall comes crashing down on the party!');
  await sleep(400);
}
async function earthAct(d) {
  if (d.charging) {
    d.charging = false;
    d.lastInferno = d.turns;
    return landslide();
  }
  if (d.turns - d.lastInferno >= 4) {
    d.charging = true;
    banner('');
    say('Gravemaw digs its claws into the stone. The whole cavern trembles…');
    await sleep(700);
    return;
  }
  const r = Math.random(),
    front = alive().filter(h => h.row === 'front');
  if (r < 0.25) return single('Granite Claw', 700, 800, '#c8b080');
  if (r < 0.42 && front.length) return tailLash(front);
  if (r < 0.58)
    return statusAtk({ name: 'Petrifying Glare', lo: 200, hi: 260, type: 'mag', col: '#7aff5a', st: 'stone', ch: 0.3 });
  if (r < 0.8) return rockfall();
  return breathAtk('Sand Breath', 460, 540, false, SAND, 'earth');
}
// #endregion
// #region Zephyrion, the Sky Dragon
const STORM = ['#ffffff', '#fff6c0', '#ffe14a', '#86e0ff', '#bfefff'];
async function cyclone() {
  banner('Cyclone');
  await addFx(1000, (c, p) => {
    for (let k = 0; k < 4; k++) {
      const a = p * 20 + k * 1.6,
        r = 30 - p * 10;
      part(212 + Math.cos(a) * r, 90 + Math.sin(a) * r * 1.4, {
        vx: -Math.sin(a) * 40,
        vy: Math.cos(a) * 40,
        life: 0.4,
        c: pick(STORM),
      });
    }
  });
  shake();
  for (const h of alive()) hurt(h, rnd(600, 700), 'mag');
  say('A cyclone tears through the party!');
  await sleep(400);
}
async function skyAct(d) {
  if (d.charging) {
    d.charging = false;
    d.lastInferno = d.turns;
    return breathAtk('Tempest', 1000, 1100, true, STORM, 'thunder');
  }
  if (d.turns - d.lastInferno >= 4) {
    d.charging = true;
    banner('');
    say('Zephyrion spreads its wings. Thunderheads boil around the tower…');
    await sleep(700);
    return;
  }
  const r = Math.random(),
    back = alive().filter(h => h.row === 'back');
  if (r < 0.22) return single('Gale Talon', 820, 920, '#e8f8ff');
  if (r < 0.38 && back.length) return dive(back);
  if (r < 0.54)
    return statusAtk({
      name: 'Siren Gale',
      lo: 300,
      hi: 360,
      all: true,
      type: 'mag',
      col: '#bfefff',
      st: 'confuse',
      ch: 0.25,
    });
  if (r < 0.76) return cyclone();
  return breathAtk('Lightning Breath', 560, 640, false, STORM, 'thunder');
}
// #endregion
// #region Maelstrom, the Water Dragon
const TIDE = ['#ffffff', '#bfefff', '#86e0ff', '#5ab8d8', '#2a6ab8'];
async function tideAct(d) {
  if (d.charging) {
    d.charging = false;
    d.lastInferno = d.turns;
    return breathAtk('Tidal Wave', 950, 1050, true, TIDE, 'water');
  }
  if (d.turns - d.lastInferno >= 4) {
    d.charging = true;
    banner('');
    say('Maelstrom sinks beneath the waves. The whole sea begins to turn…');
    await sleep(700);
    return;
  }
  const r = Math.random();
  if (r < 0.24) return single('Riptide Fang', 800, 900, '#bfefff');
  if (r < 0.42)
    return statusAtk({
      name: 'Undertow',
      lo: 300,
      hi: 360,
      all: true,
      type: 'mag',
      col: '#5ab8d8',
      st: 'confuse',
      ch: 0.2,
    });
  if (r < 0.58)
    return statusAtk({
      name: 'Brine Spray',
      lo: 280,
      hi: 340,
      all: true,
      type: 'mag',
      col: '#7ae8c8',
      st: 'poison',
      ch: 0.4,
    });
  if (r < 0.7 && d.hp < d.max * 0.8) {
    banner('Rising Tide');
    const v = 4000;
    d.hp = Math.min(d.max, d.hp + v);
    pop(DX, DY, v, 'heal');
    say('The sea pours into Maelstrom’s wounds!');
    await sleep(600);
    return;
  }
  return breathAtk('Water Jet', 580, 660, false, TIDE, 'water');
}
// #endregion
