/* ================= v3.250: a stable aboard the Aurora — your horse flies with you ================= */
{
  const M = MAPS.ship_below;
  M.h = 23;
  M.rooms.push({ n: 'Stable', x0: 8, y0: 14, x1: 16, y1: 21 });
  const b0 = M.build;
  M.build = function () {
    const g = b0.call(this);
    for (let y = 14; y <= 21; y++) for (let x = 8; x <= 16; x++) g[y][x] = 'u';
    g[13][10] = 'u';
    for (let y = 14; y <= 17; y++) for (let x = 13; x <= 16; x++) g[y][x] = 'ȿ';
    for (let y = 14; y <= 16; y++) g[y][12] = 'Ⱦ';
    g[14][16] = 'ȴ';
    g[14][8] = 'ȱ';
    g[15][8] = 'ȱ';
    g[17][8] = 'ȳ';
    g[21][8] = 'Ȱ';
    g[21][9] = 'Ȱ';
    g[20][16] = 'ȱ';
    g[21][16] = 'ȱ';
    g[21][15] = 'Ȱ';
    return g;
  };
  const gw = BELOW_ROOMS.find(r => r.n === 'Gangway');
  gw.doors.front = [[1, 2]];
  BELOW_ROOMS.push({
    n: 'Stable',
    x: 8,
    z: 14,
    W: 9,
    D: 8,
    st: Object.assign({}, SHIPWOOD, { wall: '#6e4a2c', wall2: '#7a5434', floor: '#86603c' }),
    doors: { back: [[2, 3]] },
    win: {},
    ports: { left: [[3.5]], back: [[6.5]] },
    lights: [
      [0, 2.4, 1.2],
      [0, 2.4, 6],
      [4.4, 2.4, 0],
    ],
    straw: true,
  });
}
// #region straw on the floor of the stall
/* straw on the floor of the stall */
hook(
  'belowDeco',
  'v3.250: straw on the floor of the stall',
  bd =>
    function (a, K, v, R) {
      bd.apply(this, arguments);
      if (R.straw)
        try {
          isoFloorDecals(a, K, R);
        } catch (e) {
          errNote(e, 'shst1');
        }
    }
);
const shipHorse = () => {
  const H = horse();
  return H && H.ship ? H : null;
};
const SHIP_HORSE = {
  x: 14,
  y: 15,
  face: -1,
  talk: () => {
    shipHorseMenu();
    return null;
  },
};
Object.defineProperty(SHIP_HORSE, 'spr', {
  configurable: true,
  get() {
    const H = horse();
    return 'horse_' + (horseSpr(H ? H.coat : 'chestnut', 0), H ? H.coat : 'chestnut');
  },
});
{
  const base = MAPS.ship_below.npcs;
  Object.defineProperty(MAPS.ship_below, 'npcs', {
    configurable: true,
    get() {
      return shipHorse() ? base.concat([SHIP_HORSE]) : base;
    },
  });
}
function shipHorseRefresh() {
  if (S.scene === 'castle' && IM && IM.id === 'ship_below') NPCS = MAPS.ship_below.npcs;
  if (S.scene === 'castle' && IM && IM.id === 'farm') NPCS = MAPS.farm.npcs;
  renderMenu();
}
async function shipHorseMenu() {
  const H = shipHorse();
  if (!H) return;
  const today = S.flags.day || 1,
    brushed = H.brushed === today;
  const c = await askChoice(
    `${H.name} is stabled aboard the Aurora · bond ${Math.min(10, H.bond || 0)}/10. ${pick(['The hull hums and an ear flicks at the sound.', 'A soft whicker as the ship banks.', 'Hay crunches. Flying agrees with them.', 'A nose pokes over the rail at you.'])} When the Aurora lands, ${H.name} comes down the ramp with you.`,
    [
      brushed ? `Brush ${H.name} (already gleaming today)` : `Brush ${H.name}`,
      `Send ${H.name} home to the homestead`,
      'Rename',
      'Not now',
    ]
  );
  if (c === 0) {
    if (brushed) return showDialog([`${H.name} is already gleaming. Come back tomorrow.`]);
    H.brushed = today;
    H.bond = Math.min(10, (H.bond || 0) + 1);
    saveGame();
    return showDialog([
      `You brush ${H.name} down while the clouds slide past the porthole. ${H.bond >= 10 ? `${H.name} leans into you. Best friends.` : `${H.name} whickers happily. (Bond ${H.bond}/10.)`}`,
    ]);
  }
  if (c === 1) {
    H.ship = false;
    H.map = null;
    H.riding = false;
    saveGame();
    shipHorseRefresh();
    return showDialog([
      `Deckhand Tobb: Right you are. We'll drop ${H.name} off at the homestead next time we pass. Bobby will have the trough filled.`,
    ]);
  }
  if (c === 2) horsePicker(true);
}
// #endregion
// #region the stable's fixtures aboard, and the empty stall
/* the stable's fixtures aboard, and the empty stall */
{
  layer('interact', 'shipstable@1', function (ia, tx, ty) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (IM && IM.id === 'ship_below' && !npcAt(tx, ty) && ty >= 14) {
      const t = CASTLE[ty] && CASTLE[ty][tx],
        H = horse(),
        nm = H ? H.name : 'a horse';
      if (t === 'ȴ' || t === 'Ⱦ') {
        if (!H)
          return showDialog([
            'An empty stall with fresh straw and a full water trough. It is waiting for a horse. Build a stable at the homestead and Bobby will help you choose one.',
          ]);
        if (H.ship) return showDialog([`${nm}’s trough, sloshing gently with the ship. Tobb keeps it topped up.`]);
        return (async () => {
          const c = await askChoice(
            `An empty stall with fresh straw. Bring ${nm} aboard? From now on, ride up to the Aurora and ${nm} walks straight into this stall, and comes down the ramp with you whenever you land.`,
            [`Fetch ${nm} now`, 'Not now']
          );
          if (c !== 0) return;
          H.ship = true;
          H.riding = false;
          H.map = null;
          saveGame();
          shipHorseRefresh();
          showDialog([
            `Deckhand Tobb: Off I go. … And back! ${nm} wasn't sure about the gangplank, but an apple sorted that out.`,
          ]);
        })();
      }
      if (t === 'ȳ')
        return showDialog([`A grooming box: curry comb, soft brush and a hoof pick. Talk to ${nm} to brush them.`]);
      if (t === 'ȱ') return showDialog(['Sweet meadow hay, lashed down so it won’t shift when the ship banks.']);
      if (t === 'Ȱ') return showDialog(['Sacks of rolled oats, roped to the bulkhead.']);
    }
    return ia.apply(this, __A);
  });
}
// #endregion
// #region only one horse at a time: while aboard, the homestead's stall and paddock…
/* only one horse at a time: while aboard, the homestead's stall and paddock are empty */
hook(
  'farmNpcs',
  'v3.250: only one horse at a time: while aboard, the…',
  fn =>
    function () {
      const L = fn.apply(this, arguments);
      return shipHorse() ? L.filter(n => n !== HORSE_NPC) : L;
    }
);
{
  const d = Object.getOwnPropertyDescriptor(MAPS.stable, 'npcs');
  Object.defineProperty(MAPS.stable, 'npcs', {
    configurable: true,
    get() {
      return shipHorse() ? [] : d.get.call(this);
    },
  });
}
{
  const d = Object.getOwnPropertyDescriptor(MAPS.stable, 'hello');
  Object.defineProperty(MAPS.stable, 'hello', {
    configurable: true,
    get() {
      const H = shipHorse();
      return H ? `Clean straw and an empty stall. ${H.name} is away in the Aurora’s stable.` : d.get.call(this);
    },
  });
}
// #endregion
// #region boarding while riding leads the horse aboard; landing brings it back down,…
/* boarding while riding leads the horse aboard; landing brings it back down, saddled */
{
  let was = null;
  const fu = update;
  update = function (dt) {
    const r = fu.apply(this, arguments);
    try {
      const sh = S.flags && S.flags.ship,
        H = horse(),
        on = !!(sh && sh.boarded);
      if (was !== null && on !== was && H) {
        if (on && (H.riding || H.ship)) {
          const fresh = !H.ship;
          H.ship = true;
          H.riding = false;
          H.map = null;
          saveGame();
          renderMenu();
          if (fresh)
            setTimeout(() => say(`${H.name} clatters up the ramp and into the Aurora’s stable below deck.`), 1600);
        } else if (!on && H.ship && S.scene === 'map') {
          H.ship = false;
          H.riding = true;
          H.map = null;
          saveGame();
          renderMenu();
          setTimeout(() => say(`${H.name} trots down the ramp and you swing up into the saddle.`), 1600);
        }
      }
      was = on;
    } catch (e) {
      errNote(e, 'shst2');
    }
    return r;
  };
}

// #endregion
// #region v3.250.1: the stall rails are solid (the old block list held a look-alike…
/* v3.250.1: the stall rails are solid (the old block list held a look-alike letter) */
C_BLOCK.add('Ⱦ');

// #endregion
// #region v3.251
/* ================= v3.251 */
// #endregion
