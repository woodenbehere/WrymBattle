/* ---------- v3.3: walking the decks of the Aurora, and the battle simulator ---------- */
const SHIP_T = new Set(['~', '}', '=', '|', '@', '%', '&', '[', ']', '+', '_', '!']);
for (const c of ['~', '}', '=', '|', '@', '%', '&', '[', ']', '_', '!']) C_BLOCK.add(c);
OUTDOOR.add('ship_top');
function drawShipTile(t, tx, ty, f, ch) {
  const plank = () => {
    f('#a87440', 0, 0, 16, 16);
    for (let k = 0; k < 4; k++) {
      f('#7a4a24', k * 4 + 3, 0, 1, 16);
      f('#b88450', k * 4, 0, 1, 16);
      f('#5a3418', k * 4 + 1, ((tx * 5 + ty * 3 + k * 7) % 14) + 1, 1, 1);
    }
    if ((tx + ty) % 3 === 0) f('#7a4a24', 0, ((tx * 7) % 3) * 5 + 3, 16, 1);
  };
  const hull = () => {
    f('#5a3418', 0, 0, 16, 16);
    for (const y of [0, 4, 8, 12]) {
      f('#7a4a24', 0, y, 16, 1);
      f('#3a2010', 0, y + 3, 16, 1);
    }
    f('#3a2010', ((tx + ty) % 2) * 8 + 3, 0, 1, 16);
    if (!C_BLOCK.has(ch(tx, ty + 1))) {
      f('#2a1608', 0, 14, 16, 2);
    }
  };
  switch (t) {
    case 'u':
      plank();
      break;
    case '~': {
      f('#7ab0e8', 0, 0, 16, 16);
      f('#8ec0f0', 0, 0, 16, 6);
      const h = (tx * 7 + ty * 13) % 9;
      if (h === 0) {
        f('#ffffff', 2, 7, 10, 3);
        f('#ffffff', 4, 5, 5, 2);
        f('#e8f0ff', 2, 10, 10, 1);
      } else if (h === 4) {
        f('#f0f6ff', 6, 3, 7, 2);
        f('#ffffff', 8, 2, 3, 1);
      }
      break;
    }
    case '=': {
      plank();
      const sky = q => q === '~';
      const horiz = sky(ch(tx, ty - 1)) || sky(ch(tx, ty + 1));
      if (horiz) {
        f('#5a3418', 0, 6, 16, 3);
        f('#c89a5a', 0, 6, 16, 1);
        for (const x of [1, 7, 13]) {
          f('#5a3418', x, 3, 2, 11);
          f('#8a5a2a', x, 3, 1, 11);
        }
      } else {
        f('#5a3418', 6, 0, 3, 16);
        f('#c89a5a', 6, 0, 1, 16);
        for (const y of [1, 7, 13]) {
          f('#5a3418', 3, y, 10, 2);
          f('#8a5a2a', 3, y, 10, 1);
        }
      }
      break;
    }
    case '|':
      plank();
      f('#3a2010', 3, 0, 10, 16);
      f('#7a4a24', 4, 0, 8, 16);
      f('#a8703a', 5, 0, 3, 16);
      f('#d8c090', 3, 4, 10, 1);
      f('#d8c090', 3, 11, 10, 1);
      break;
    case '@':
      plank();
      f('#3a2010', 7, 9, 2, 7);
      f('#5a3418', 4, 1, 8, 2);
      f('#5a3418', 4, 11, 8, 2);
      f('#5a3418', 2, 3, 2, 8);
      f('#5a3418', 12, 3, 2, 8);
      f('#8a5a2a', 7, 0, 2, 14);
      f('#8a5a2a', 1, 6, 14, 2);
      f('#d8a840', 6, 5, 4, 4);
      f('#ffd34a', 7, 6, 2, 2);
      break;
    case '%':
      plank();
      if ((tx + ty) % 2) {
        f('#3a2010', 3, 1, 10, 14);
        f('#9a6a3a', 4, 1, 8, 14);
        f('#b88450', 5, 1, 2, 14);
        f('#3a3a46', 3, 4, 10, 1);
        f('#3a3a46', 3, 11, 10, 1);
      } else {
        f('#5a3418', 1, 2, 14, 13);
        f('#b07a40', 2, 3, 12, 11);
        f('#7a4a24', 2, 8, 12, 1);
        f('#7a4a24', 7, 3, 1, 11);
        f('#c89a5a', 2, 3, 12, 1);
      }
      break;
    case '}':
      hull();
      if (ty === 0 && tx % 5 === 2) {
        f('#c8a870', 5, 4, 6, 6);
        f('#86b4f2', 6, 5, 4, 4);
        f('#bfe0f8', 6, 5, 2, 2);
      }
      break;
    case '!':
      hull();
      f('#3a2a1e', 7, 2, 2, 2);
      f('#3a2a1e', 5, 4, 6, 1);
      f('#ffd34a', 6, 5, 4, 5);
      f('#fff3c4', 7, 6, 2, 2);
      f('#3a2a1e', 5, 10, 6, 1);
      break;
    case '[':
      plank();
      f('#3a2010', 1, 1, 14, 15);
      f('#7a4a24', 1, 1, 14, 2);
      f('#f0f0f0', 3, 3, 10, 4);
      f('#d8d8e0', 3, 6, 10, 1);
      f('#3a7a5a', 2, 9, 12, 7);
      f('#5aa07a', 2, 9, 12, 1);
      break;
    case ']':
      plank();
      f('#3a2010', 1, 0, 14, 14);
      f('#3a7a5a', 2, 0, 12, 11);
      f('#2a5a44', 2, 6, 12, 1);
      f('#7a4a24', 1, 12, 14, 2);
      break;
    case '+':
      f('#34405e', 0, 0, 16, 16);
      f('#46567a', 0, 0, 16, 1);
      f('#46567a', 0, 0, 1, 16);
      if ((tx + ty) % 2 === 0) f('#3c4a6a', 1, 1, 15, 15);
      break;
    case '&':
      f('#34405e', 0, 0, 16, 16);
      f('#5a5a6a', 3, 11, 10, 5);
      f('#8a8a9a', 3, 11, 10, 1);
      f('#5ab8f0', 5, 5, 6, 4);
      f('#86e0ff', 6, 2, 4, 9);
      f('#bfefff', 7, 1, 2, 11);
      f('#ffffff', 7, 3, 1, 3);
      break;
    case '_':
      plank();
      f('#3a2418', 0, 2, 16, 14);
      f('#8a5a2a', 0, 2, 16, 4);
      f('#a8703a', 0, 2, 16, 1);
      f('#5a3418', 0, 6, 16, 10);
      if (tx % 2) {
        f('#e84040', 3, 3, 2, 2);
        f('#86b4f2', 9, 3, 2, 2);
      } else {
        f('#a8f05a', 4, 3, 2, 2);
        f('#ffd34a', 10, 3, 3, 2);
      }
      break;
    case 'U':
    case 'N':
      plank();
      f('#2a1608', 1, 1, 14, 14);
      f('#8a5a2a', 2, 1, 2, 14);
      f('#8a5a2a', 12, 1, 2, 14);
      for (const y of [2, 6, 10]) f('#c89a5a', 3, y, 10, 2);
      break;
  }
}
hook(
  'drawExtraTile',
  'v3.3: walking the decks of the aurora and',
  de0 =>
    function (t, tx, ty, f, ch) {
      if (IM && IM.ship && (SHIP_T.has(t) || t === 'u' || t === 'U' || t === 'N'))
        return drawShipTile(t, tx, ty, f, ch);
      return de0(t, tx, ty, f, ch);
    }
);

SHOPS.aurora = {
  name: 'Aurora Stores',
  hello: 'Quartermaster Hilde: Everything a crew needs between ports. No haggling at altitude.',
  stock: ['potion', 'hipotion', 'xpotion', 'ether', 'hiether', 'antidote', 'goldneedle', 'remedy', 'feather', 'tent'],
};

MAPS.ship_top = {
  id: 'ship_top',
  ship: true,
  name: 'Aurora · Top Deck',
  w: 24,
  h: 15,
  entry: { x: 12 * CT + 8, y: 11 * CT + 8 },
  hello: 'The Aurora’s top deck. Wind hums in the rigging.',
  leave: 'Take the helm',
  rooms: [{ n: 'Top Deck', x0: 0, y0: 0, x1: 23, y1: 14 }],
  links: { '16,7': { to: 'ship_below', x: 12, y: 11 } },
  build() {
    const g = gridFill(this.w, this.h, '~'),
      HW = { 1: 2, 2: 4, 3: 6, 4: 7, 13: 7 };
    const deck = (x, y) => {
      if (y < 1 || y > 13) return false;
      const hw = HW[y] || 8;
      return x >= 12 - hw && x <= 11 + hw;
    };
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (deck(x, y))
          g[y][x] = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(([dx, dy]) => !deck(x + dx, y + dy))
            ? '='
            : 'u';
    g[5][12] = '|';
    g[9][12] = '|';
    g[12][12] = '@';
    g[7][16] = 'N';
    for (const [x, y] of [
      [6, 8],
      [6, 9],
      [7, 9],
      [18, 11],
      [17, 11],
      [18, 6],
    ])
      g[y][x] = '%';
    return g;
  },
  npcs: [
    {
      x: 14,
      y: 12,
      spr: 'dwarf2',
      talk: () => [
        'Helmsman Borin: She practically flies herself. The skystone engine never tires.',
        'Helmsman Borin: Take the wheel whenever you’re ready, or head below through the hatch for a bunk and a bite.',
      ],
    },
    {
      x: 12,
      y: 2,
      spr: 'dwarf',
      talk: () => [
        pick([
          'Lookout Pell: Clear skies from up here. Well… mostly.',
          'Lookout Pell: I can see Ironhold’s chimneys smoking from here! Probably.',
          'Lookout Pell: If the clouds go dark and start throwing lightning, that’s the storm wall. Don’t argue with it.',
        ]),
      ],
    },
  ],
};

MAPS.ship_below = {
  id: 'ship_below',
  ship: true,
  name: 'Aurora · Below Deck',
  w: 24,
  h: 14,
  entry: { x: 12 * CT + 8, y: 11 * CT + 8 },
  hello: 'Below deck. Lanterns sway with the hull.',
  leave: 'Take the helm',
  rooms: [
    { n: 'Crew Quarters', x0: 1, y0: 1, x1: 7, y1: 12 },
    { n: 'Quartermaster', x0: 9, y0: 1, x1: 14, y1: 5 },
    { n: 'Gangway', x0: 9, y0: 6, x1: 14, y1: 12 },
    { n: 'Training Room', x0: 16, y0: 1, x1: 22, y1: 12 },
  ],
  links: { '12,12': { to: 'ship_top', x: 16, y: 8 } },
  build() {
    const g = gridFill(this.w, this.h, '}'),
      rect = (x0, y0, x1, y1, c) => {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = c;
      };
    rect(1, 1, 7, 12, 'u');
    rect(9, 1, 14, 5, 'u');
    rect(9, 7, 14, 12, 'u');
    rect(16, 1, 22, 12, '+');
    g[6][12] = 'u';
    g[9][8] = 'u';
    g[9][15] = 'u';
    for (const [x, y] of [
      [2, 2],
      [5, 2],
      [2, 6],
      [5, 6],
      [2, 10],
      [5, 10],
    ]) {
      g[y][x] = '[';
      g[y + 1][x] = ']';
    }
    for (let x = 10; x <= 13; x++) g[3][x] = '_';
    g[1][9] = '%';
    g[1][14] = '%';
    g[7][14] = '%';
    g[12][9] = '%';
    g[3][19] = '&';
    g[12][12] = 'U';
    for (const [x, y] of [
      [4, 0],
      [11, 0],
      [19, 0],
      [10, 6],
      [0, 5],
      [23, 6],
    ])
      g[y][x] = '!';
    return g;
  },
  npcs: [
    {
      x: 11,
      y: 2,
      spr: 'dwarfgirl',
      talk: () => {
        openShop('aurora');
        return null;
      },
    },
    {
      x: 4,
      y: 9,
      spr: 'dwarf2',
      wander: [1, 4, 7, 12],
      talk: () => [
        'Deckhand Tobb: Bunks are free, and they don’t even creak. Much.',
        'Deckhand Tobb: Lie down in one whenever the party needs a rest.',
      ],
    },
    { x: 21, y: 6, spr: 'magus2', talk: () => simTalk() },
  ],
};

function shipRest() {
  if (S.resting) return;
  restWhen('The bunks are made up.').then(async rw => {
    if (!rw) return;
    S.resting = true;
    renderMenu();
    await addFx(1600, (c2, p) => {
      const a = p < 0.3 ? p / 0.3 : p > 0.75 ? (1 - p) / 0.25 : 1;
      c2.fillStyle = `rgba(6,6,24,${a * 0.85})`;
      c2.fillRect(0, 0, W, H);
    });
    for (const h of S.heroes) {
      h.ko = false;
      h.hp = h.maxhp;
      h.mp = h.maxmp;
      h.poison = h.stone = h.confuse = false;
    }
    if (rw === 'morning') toMorning();
    else toNightfall();
    S.resting = false;
    say('The hum of the engine lulls everyone to sleep. HP and MP fully restored.');
    renderMenu();
    saveGame();
  });
}
function enterShip() {
  if (!(S.flags.ship && S.flags.ship.boarded)) return;
  enterInterior('ship_top', { x: 12 * CT + 8, y: 11 * CT + 8 });
}
function leaveShip() {
  S.scene = 'map';
  stage.classList.remove('castle');
  stage.classList.add('map');
  S.world.townLock = false;
  S.world.moving = false;
  for (const k in keys) keys[k] = false;
  steer = null;
  say('Back at the helm of the Aurora.');
  renderMenu();
  saveGame();
}
hook(
  'leaveCastle',
  'v3.3: walking the decks of the aurora and',
  lc0 =>
    function () {
      if (IM && IM.ship) return leaveShip();
      return lc0();
    }
);
{
  layer('interact', 'ship@3696', function (ia0, tx, ty) {
    if (IM && IM.ship && !npcAt(tx, ty)) {
      const t = CASTLE[ty][tx];
      if (t === '@') return leaveShip();
      if (t === '_') return openShop('aurora');
      if (t === '&') return openSim();
      if (t === '[' || t === ']') return shipRest();
    }
    return ia0(tx, ty);
  });
}
hook(
  'mapCmd',
  'v3.3: walking the decks of the aurora and',
  mc0 =>
    function (a) {
      if (a === 'deck') return enterShip();
      return mc0(a);
    }
);

// #region the battle simulator
/* the battle simulator */
const simKinds = () => {
  const seen = Object.assign({}, S.flags.seen || {});
  for (const k in S.kills) if (S.kills[k]) seen[k] = 1;
  return Object.keys(seen)
    .filter(k => MON[k] && MON[k].hp > 1 && !/wyrm|icon/.test(k))
    .sort((a, b) => MON[a].hp - MON[b].hp || MON[a].name.localeCompare(MON[b].name));
};
function simTalk() {
  const n = simKinds().length;
  return [
    'Tactician Ysolde: Welcome to the training room. The crystal remembers every creature you have faced.',
    'Tactician Ysolde: Touch it, pick a foe and how many, and it conjures them for a practice bout.',
    'Tactician Ysolde: Nothing here is real. No experience, no gold, no spoils. And no one can truly fall: when the fight ends, everyone is put back exactly as they were, potions and all.',
    n
      ? `Tactician Ysolde: It holds ${n} creature${n > 1 ? 's' : ''} so far. Try out a new strategy before you meet the real thing.`
      : 'Tactician Ysolde: It holds nothing yet. Go fight something!',
  ];
}
let simN = 1;
const simOv = document.createElement('div');
simOv.className = 'sheet';
simOv.id = 'simOv';
simOv.setAttribute('role', 'dialog');
simOv.setAttribute('aria-modal', 'true');
simOv.setAttribute('aria-label', 'Battle Simulator');
simOv.hidden = true;
simOv.innerHTML =
  '<div class="card help"><div class="shop-h"><h2>Battle Simulator</h2><span class="gil" id="simCount"></span></div><p class="tip">Practice bouts against any creature you have fought. No EXP, gold or items, and no real harm: when the fight ends, win or lose, the party is restored to exactly how it started.</p><p class="lab">How many</p><div class="chips" id="simTabs"></div><div class="slist" id="simList"></div><div class="arow"><button class="btn" id="simClose" type="button">Back ↩</button></div></div>';
$('shopOv').parentNode.appendChild(simOv);
$('simClose').onclick = () => {
  closeSheet(simOv);
  renderMenu();
};
// #endregion
// #region v3.172.1: the simulator list sorts like the Bestiary
/* v3.172.1: the simulator list sorts like the Bestiary */
const SIM_REG = {
  plains: 'Plains',
  hills: 'Hills',
  forest: 'Forest',
  mtn: 'Mountains',
  storm: 'Storm lands',
  desert: 'Desert',
  deep: 'The deep mine',
  ash: 'Ashlands',
  vault: 'Vaults',
  magma: 'Magma caves',
  umbral: 'Umbral depths',
  crystal: 'Crystal caves',
  sea: 'At sea',
  skytree: 'Skytree',
  warren: 'Warren',
  wolfden: 'Wolf den',
  alphalair: 'Alpha’s lair',
  swamp: 'Swamp',
  tower: 'Tower of Aether',
  skycloud: 'Above the clouds',
  moonhollow: 'Moon Hollow',
};
function drawSim() {
  const ks = simKinds(),
    so = S.flags.simSort || 'easy';
  $('simCount').textContent = ks.length + ' known';
  $('simTabs').innerHTML = [1, 2, 3]
    .map(n => `<button type="button" class="chip" data-n="${n}" aria-pressed="${n === simN}">×${n}</button>`)
    .join('');
  const nm = k => MON[k].name,
    reg = k => SIM_REG[MON[k].bg] || 'Elsewhere',
    wk = k => {
      const w = MON[k].weak || [];
      return w.length ? 'Weak to ' + w[0] : 'No weakness';
    },
    kl = k => S.kills[k] || 0;
  const cmp = {
    easy: (a, b) => MON[a].hp - MON[b].hp,
    hard: (a, b) => MON[b].hp - MON[a].hp,
    name: (a, b) => nm(a).localeCompare(nm(b)),
    kills: (a, b) => kl(b) - kl(a),
    exp: (a, b) => (MON[b].exp || 0) - (MON[a].exp || 0),
    gil: (a, b) => (MON[b].gil || 0) - (MON[a].gil || 0),
    region: (a, b) => reg(a).localeCompare(reg(b)),
    weak: (a, b) => wk(a).localeCompare(wk(b)),
  }[so];
  ks.sort((a, b) => cmp(a, b) || nm(a).localeCompare(nm(b)));
  const grp = so === 'region' ? reg : so === 'weak' ? wk : null;
  const SO = [
    ['easy', 'Weakest'],
    ['hard', 'Toughest'],
    ['name', 'Name'],
    ['kills', 'Most defeated'],
    ['exp', 'EXP'],
    ['gil', 'Gold'],
    ['region', 'Region'],
    ['weak', 'Weakness'],
  ];
  let last = null;
  $('simList').innerHTML =
    `<div class="bsort" role="group" aria-label="Sort the simulator list"><span>Sort:</span>${SO.map(([k, n]) => `<button type="button" data-ss="${k}" aria-pressed="${k === so}">${n}</button>`).join('')}</div>` +
    (ks.length
      ? ks
          .map(k => {
            const m = MON[k],
              w = (m.weak || []).join(', '),
              g = grp && grp(k);
            const head =
              g && g !== last
                ? ((last = g), `<p class="lab">${esc(g)} · ${ks.filter(x => grp(x) === g).length}</p>`)
                : '';
            const extra =
              so === 'exp'
                ? ` · ${(m.exp || 0).toLocaleString()} EXP`
                : so === 'gil'
                  ? ` · ${(m.gil || 0).toLocaleString()} G`
                  : '';
            return (
              head +
              `<div class="srow"><div class="sinfo"><b>${esc(m.name)}</b><span>${m.hp.toLocaleString()} HP${extra}${w ? ' · weak to ' + esc(w) : ''}${m.absorb ? ' · absorbs ' + esc(m.absorb) : ''} · defeated ${kl(k)}</span></div><div class="sbuy"><button type="button" class="btn sm" data-sim="${k}">Fight</button></div></div>`
            );
          })
          .join('')
      : '<p class="tip">The crystal is empty. Fight some monsters out in the world first.</p>');
}
simOv.addEventListener('click', e => {
  const c = e.target.closest('[data-n]');
  if (c) {
    simN = +c.dataset.n;
    drawSim();
    return;
  }
  const s = e.target.closest('[data-ss]');
  if (s) {
    S.flags.simSort = s.dataset.ss;
    SND.fx('tick');
    drawSim();
    return;
  }
  const b = e.target.closest('[data-sim]');
  if (b) {
    closeSheet(simOv);
    simStart(Array(simN).fill(b.dataset.sim));
  }
});
function openSim() {
  drawSim();
  openSheet(simOv, $('simClose'));
}
const simPrim = h => {
  const o = {};
  for (const k in h) {
    const v = h[k];
    if (v === null || ['number', 'boolean', 'string'].includes(typeof v)) o[k] = v;
  }
  return o;
};
function simStart(kinds) {
  S.sim = {
    heroes: Object.fromEntries(S.heroes.map(h => [h.key, simPrim(h)])),
    items: { ...S.items },
    bag: { ...S.bag },
    gil: S.gil,
    kills: { ...S.kills },
  };
  S.battleReturn = 'castle';
  flash('#86e0ff', 500);
  startBattle(kinds);
  const b2 = bg.getContext('2d');
  b2.fillStyle = 'rgba(30,90,180,.28)';
  b2.fillRect(0, 0, W, H);
  b2.fillStyle = 'rgba(134,224,255,.16)';
  for (let x = 0; x < W; x += 16) b2.fillRect(x, 0, 1, H);
  for (let y = 0; y < H; y += 16) b2.fillRect(0, y, W, 1);
  say('The crystal flares. Simulation begins!');
}
function simRestore() {
  const q = S.sim;
  if (!q) return;
  S.sim = null;
  for (const h of S.heroes) if (q.heroes[h.key]) Object.assign(h, q.heroes[h.key]);
  const put = (o, src) => {
    for (const k in o) delete o[k];
    Object.assign(o, src);
  };
  put(S.items, q.items);
  put(S.bag, q.bag);
  put(S.kills, q.kills);
  S.gil = q.gil;
}
hook(
  'startBattle',
  'v3.3: v3.172.1: the simulator list sorts like the…',
  sb0 =>
    function (kind) {
      if (!S.sim) {
        const ks = Array.isArray(kind) ? kind : [kind];
        const seen = S.flags.seen || (S.flags.seen = {});
        for (const k of ks) if (MON[k]) seen[k] = 1;
      }
      return sb0(kind);
    }
);
hook(
  'showOver',
  'v3.3: v3.172.1: the simulator list sorts like the…',
  so0 =>
    function (win) {
      if (!S.sim) return so0(win);
      $('overT').textContent = win ? 'Simulation complete' : 'Simulation ended';
      $('overP').textContent = win
        ? `All foes down in ${fmt(S.clock)}. The simulator grants no EXP, gold or items. The party will be restored to how it stood before the fight.`
        : `The party fell after ${fmt(S.clock)}. No harm done: the crystal restores everyone to how they stood before the fight.`;
      $('again').textContent = 'Back to the ship';
      S.onContinue = () => toCastle();
      $('over').hidden = false;
      $('again').focus({ preventScroll: true });
    }
);
hook(
  'toCastle',
  'v3.3: v3.172.1: the simulator list sorts like the…',
  tc0 =>
    function (msg) {
      if (S.sim) {
        const ran = msg === 'The party fell back.',
          tr = S.sim.trial;
        simRestore();
        msg = tr
          ? ran
            ? 'You step away from the trial. Everyone is restored.'
            : 'The trial is over. Everyone is restored.'
          : ran
            ? 'You step out of the simulation. The crystal restores the party.'
            : 'The crystal dims. The party is just as it was before the fight.';
      }
      return tc0(msg);
    }
);
// #endregion
