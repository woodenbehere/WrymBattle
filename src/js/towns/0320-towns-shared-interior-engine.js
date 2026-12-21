/* ---------- towns: shared interior engine ---------- */
let IM = null;
const chestKey = (x, y) => (IM && IM.id !== 'castle' ? IM.id + ':' : '') + x + ',' + y;
const VMAP = {
  man: [
    '...hhhh.....',
    '..hhhhhh....',
    '..hseseh....',
    '..hssssh....',
    '...ssss.....',
    '..ttttttt...',
    '.sttttttts..',
    '.sttttttts..',
    '..ttttttt...',
    '..pppppp....',
    '..pp..pp....',
    '.kkk..kkk...',
  ],
  woman: [
    '...hhhh.....',
    '..hhhhhh....',
    '.hhseseh....',
    '.hhssssh....',
    '.hh.ss.h....',
    '..ddddddd...',
    '.sdddddds...',
    '..ddddddd...',
    '..dddddddd..',
    '.dddddddddd.',
    '.dddddddddd.',
    '..kk...kk...',
  ],
  kid: [
    '....hhhh....',
    '...hseseh...',
    '...hsssh....',
    '....tttt....',
    '...sttttss..',
    '....tttt....',
    '....pppp....',
    '....p..p....',
    '...kk..kk...',
  ],
};
const VPAL = o => Object.assign({ s: '#eabf98', e: '#1b1012', k: '#3a2418' }, o);
Object.assign(NPCSPR, {
  farmer: { pal: VPAL({ h: '#d8b060', t: '#5a8a3a', p: '#6e5a3a' }), map: VMAP.man },
  bobby: { pal: VPAL({ h: '#1c1a20', t: '#5a8a3a', p: '#6e5a3a' }), map: VMAP.man },
  man: { pal: VPAL({ h: '#5a3a24', t: '#a83a3a', p: '#3a3a58' }), map: VMAP.man },
  elder: { pal: VPAL({ h: '#e8e8f0', t: '#6a4a8a', p: '#4a4a5a' }), map: VMAP.man },
  adventurer: { pal: VPAL({ h: '#c8c8d8', t: '#8a6a3a', p: '#5a3a24' }), map: VMAP.man },
  ranger: { pal: VPAL({ h: '#2f8a4a', t: '#3e6e2c', p: '#5a3a24' }), map: VMAP.man },
  guildmaster: { pal: VPAL({ h: '#3a3a3a', t: '#2a5a3a', p: '#3a3a3a' }), map: VMAP.man },
  woman: { pal: VPAL({ h: '#8a4a24', d: '#3a7ac8' }), map: VMAP.woman },
  woman2: { pal: VPAL({ h: '#e0b040', d: '#c85a8a' }), map: VMAP.woman },
  mage: { pal: VPAL({ h: '#2a2a3a', d: '#7a48b0' }), map: VMAP.woman },
  kid: { pal: VPAL({ h: '#c86a2a', t: '#e8c040', p: '#3a5ab0' }), map: VMAP.kid },
  kid2: { pal: VPAL({ h: '#3a2418', t: '#d85a5a', p: '#4a4a5a' }), map: VMAP.kid },
});
const MAPS = {
  castle: {
    id: 'castle',
    name: 'Castle Valemont',
    w: 33,
    h: 24,
    npcs: NPCS_C,
    rooms: ROOMS_C,
    chests: CHESTS_C,
    entry: { x: 16 * CT + 8, y: 21 * CT + 8 },
    hello: 'Castle Valemont. Guards snap to attention as you enter.',
    leave: 'Leave castle',
    out: 'You step back out onto the castle grounds.',
    build: () => buildCastle(),
  },
  village: {
    id: 'village',
    name: 'Valemont Village',
    w: 34,
    h: 26,
    entry: { x: 17 * CT, y: 23 * CT + 8 },
    hello: 'Valemont Village. Shops and the Adventurers’ Guild line the streets.',
    leave: 'Leave village',
    out: 'You head back onto the castle road.',
    build() {
      const g = gridFill(this.w, this.h, 'g'),
        set = (x, y, c) => {
          if (x >= 0 && y >= 0 && x < this.w && y < this.h) g[y][x] = c;
        };
      for (let x = 0; x < this.w; x++) {
        set(x, 0, 'W');
        set(x, this.h - 1, 'W');
      }
      for (let y = 0; y < this.h; y++) {
        set(0, y, 'W');
        set(this.w - 1, y, 'W');
      }
      for (let x = 1; x < this.w - 1; x++) {
        set(x, 7, 's');
        set(x, 8, 's');
        set(x, 20, 's');
        set(x, 21, 's');
      }
      for (let y = 7; y < this.h - 1; y++) {
        set(16, y, 's');
        set(17, y, 's');
      }
      for (let y = 9; y <= 14; y++) for (let x = 13; x <= 20; x++) set(x, y, 's');
      for (const [dx, dy] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ])
        set(16 + dx, 11 + dy, 'F');
      for (const [x, y] of [
        [14, 10],
        [19, 10],
        [14, 13],
        [19, 13],
      ])
        set(x, y, 'v');
      for (const [x, y] of [
        [12, 9],
        [21, 9],
        [12, 14],
        [21, 14],
      ])
        set(x, y, 'l');
      for (const [x, y] of [
        [3, 10],
        [6, 12],
        [9, 10],
        [10, 13],
        [23, 10],
        [26, 12],
        [29, 10],
        [30, 13],
        [3, 23],
        [8, 23],
        [25, 23],
        [30, 23],
        [11, 24],
        [22, 24],
        [14, 16],
        [19, 17],
      ])
        set(x, y, 'Y');
      for (const [x, y] of [
        [5, 11],
        [8, 11],
        [24, 11],
        [27, 11],
        [13, 23],
        [20, 23],
        [15, 17],
        [18, 16],
        [5, 23],
        [28, 24],
        [2, 13],
        [31, 9],
      ])
        set(x, y, 'o');
      this.buildings = [
        { x: 2, y: 2, w: 5, h: 5, door: 4, roof: '#a8402a', sign: 'weapon' },
        { x: 8, y: 2, w: 5, h: 5, door: 10, roof: '#3a5ab0', sign: 'armor' },
        { x: 14, y: 1, w: 6, h: 6, door: 16, roof: '#8a2a2a', sign: 'guild', wall: '#d8c8a0' },
        { x: 21, y: 2, w: 5, h: 5, door: 23, roof: '#7a48b0', sign: 'magic' },
        { x: 27, y: 2, w: 5, h: 5, door: 29, roof: '#5a7a3a' },
        { x: 2, y: 15, w: 5, h: 5, door: 4, roof: '#3e8a46', sign: 'item' },
        { x: 8, y: 15, w: 6, h: 5, door: 10, roof: '#c8902a', sign: 'inn' },
        { x: 20, y: 15, w: 5, h: 5, door: 22, roof: '#a85a3a' },
        { x: 26, y: 15, w: 6, h: 5, door: 28, roof: '#4a6aa8' },
      ];
      for (const b of this.buildings) {
        for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) set(x, y, 'H');
        set(b.door, b.y + b.h - 1, 'd');
      }
      this.fountain = { x: 16, y: 11 };
      set(16, this.h - 1, 'E');
      set(17, this.h - 1, 'E');
      return g;
    },
    doors: {
      '4,6': { shop: 'weapon' },
      '10,6': { shop: 'armor' },
      '16,6': { guild: true },
      '23,6': { shop: 'magic' },
      '29,6': { house: ['The door is locked. A note says: “Gone fishing.”'] },
      '4,19': { shop: 'item' },
      '10,19': { inn: true },
      '22,19': { house: ['Someone calls from inside: “We’re not buying anything!”'] },
      '28,19': { house: ['The house is quiet. Through the window you see a cat asleep on a stack of books.'] },
    },
    npcs: [
      {
        x: 15,
        y: 23,
        spr: 'guard',
        talk: () => ['Gate guard: Welcome to Valemont Village. The castle road is just outside the gate.'],
      },
      {
        x: 18,
        y: 23,
        spr: 'guard',
        talk: () => ['Gate guard: Keep your weapons sheathed in town, and we’ll get along fine.'],
      },
      {
        x: 9,
        y: 9,
        spr: 'farmer',
        wander: [2, 9, 12, 14],
        talk: () => ['Farmer: Thornhares got into my cabbages again. If you’re heading out, give ’em a scare for me.'],
      },
      {
        x: 22,
        y: 12,
        spr: 'woman',
        wander: [21, 9, 31, 14],
        talk: () => ['Villager: The Adventurers’ Guild posts bounties on its board. Good gold for good work!'],
      },
      { x: 15, y: 9, spr: 'kid', wander: [13, 9, 20, 14], talk: () => ['Kid: Tag! You’re it! …Hey, come back!'] },
      {
        x: 18,
        y: 14,
        spr: 'kid2',
        wander: [13, 9, 20, 14],
        talk: () => ['Kid: When I grow up I’m going to slay a dragon too. A bigger one.'],
      },
      {
        x: 5,
        y: 21,
        spr: 'elder',
        wander: [2, 20, 14, 22],
        talk: () => ['Elder: Silversteel is expensive, but it’s worth every gold. Ask the armor shop.'],
      },
      {
        x: 25,
        y: 21,
        spr: 'woman2',
        wander: [19, 20, 31, 22],
        talk: () => ['Innkeeper’s daughter: The inn is only 80 gold a night. Best beds this side of the castle!'],
      },
      {
        x: 24,
        y: 8,
        spr: 'adventurer',
        wander: [2, 7, 31, 8],
        talk: () => [
          S.flags.ogre
            ? 'Adventurer: You took down the Hill Ogre? The whole guild is talking about it.'
            : 'Adventurer: Hill Ogres roam the eastern hills. Don’t fight one under-leveled.',
        ],
      },
      {
        x: 11,
        y: 22,
        spr: 'man',
        wander: [2, 22, 14, 24],
        talk: () => ['Merchant: Business is good since the dragon fell. Caravans run every week now.'],
      },
    ],
  },
  town: {
    id: 'town',
    name: 'Thornwick',
    w: 24,
    h: 18,
    entry: { x: 12 * CT, y: 15 * CT + 8 },
    hello: 'Thornwick. Farmers wave from the fields.',
    leave: 'Leave town',
    out: 'You leave Thornwick behind.',
    build() {
      const g = gridFill(this.w, this.h, 'g'),
        set = (x, y, c) => {
          if (x >= 0 && y >= 0 && x < this.w && y < this.h) g[y][x] = c;
        };
      for (let x = 0; x < this.w; x++) {
        set(x, 0, 'f');
        set(x, this.h - 1, 'f');
      }
      for (let y = 0; y < this.h; y++) {
        set(0, y, 'f');
        set(this.w - 1, y, 'f');
      }
      for (let x = 1; x < this.w - 1; x++) {
        set(x, 7, 'a');
        set(x, 8, 'a');
      }
      for (let y = 7; y < this.h - 1; y++) {
        set(11, y, 'a');
        set(12, y, 'a');
      }
      for (let y = 10; y <= 14; y++) for (let x = 14; x <= 21; x++) if (y % 2 === 0) set(x, y, 'k');
      for (const [x, y] of [
        [2, 9],
        [8, 10],
        [2, 15],
        [9, 15],
        [21, 2],
        [22, 5],
        [15, 2],
        [20, 16],
      ])
        set(x, y, 'Y');
      for (const [x, y] of [
        [5, 15],
        [7, 9],
        [19, 8],
        [14, 15],
      ])
        set(x, y, 'o');
      this.buildings = [
        { x: 2, y: 2, w: 5, h: 5, door: 4, roof: '#3e8a46', sign: 'item' },
        { x: 13, y: 2, w: 6, h: 5, door: 15, roof: '#c8902a', sign: 'inn' },
        { x: 3, y: 10, w: 5, h: 4, door: 5, roof: '#a85a3a' },
        { x: 7, y: 2, w: 4, h: 4, door: 9, roof: '#7a5a3a' },
      ];
      for (const b of this.buildings) {
        for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) set(x, y, 'H');
        set(b.door, b.y + b.h - 1, 'd');
      }
      set(11, this.h - 1, 'E');
      set(12, this.h - 1, 'E');
      return g;
    },
    doors: {
      '4,6': { shop: 'item' },
      '15,6': { inn: true },
      '5,13': { house: ['A farmer’s cottage. It smells of fresh bread.'] },
      '9,5': { house: ['The barn door is barred. Something inside goes “moo.”'] },
    },
    npcs: [
      {
        x: 16,
        y: 12,
        spr: 'farmer',
        wander: [14, 9, 21, 15],
        talk: () => ['Farmer: Fields have been quiet since the dragon fell. Bless you for that.'],
      },
      {
        x: 6,
        y: 8,
        spr: 'woman',
        wander: [1, 7, 22, 8],
        talk: () => [
          'Villager: Valemont Village has more shops, and the Adventurers’ Guild. It’s inside the castle walls to the east.',
        ],
      },
      {
        x: 10,
        y: 12,
        spr: 'kid',
        wander: [8, 9, 13, 16],
        talk: () => ['Kid: I saw a Dusk Bat once! It was THIS big!'],
      },
      {
        x: 19,
        y: 7,
        spr: 'elder',
        talk: () => ['Old man: Rest at the inn before you head into the desert. Those scorpions don’t play fair.'],
      },
    ],
  },
  guild: {
    id: 'guild',
    name: 'Adventurers’ Guild',
    w: 14,
    h: 10,
    entry: { x: 7 * CT, y: 8 * CT + 8 },
    hello: 'The Adventurers’ Guild hall. Mugs clink and a quest board hangs on the far wall.',
    leave: 'Leave the guild',
    parent: 'village',
    parentPos: { x: 16 * CT + 8, y: 7 * CT + 8 },
    build() {
      const g = gridFill(this.w, this.h, 'u'),
        set = (x, y, c) => {
          g[y][x] = c;
        };
      for (let x = 0; x < this.w; x++) {
        set(x, 0, '#');
        set(x, this.h - 1, '#');
      }
      for (let y = 0; y < this.h; y++) {
        set(0, y, '#');
        set(this.w - 1, y, '#');
      }
      set(6, 0, 'J');
      set(7, 0, 'J');
      set(3, 0, 'n');
      set(10, 0, 'n');
      for (let x = 2; x <= 5; x++) set(x, 3, 'x');
      for (const [x, y] of [
        [9, 4],
        [10, 4],
        [9, 6],
        [10, 6],
        [2, 6],
        [3, 6],
      ])
        set(x, y, 't');
      set(1, 1, 'p');
      set(12, 1, 'p');
      set(12, 8, 'p');
      set(6, this.h - 1, 'E');
      set(7, this.h - 1, 'E');
      return g;
    },
    npcs: [
      {
        x: 3,
        y: 2,
        spr: 'guildmaster',
        talk: () => {
          showDialog(
            [
              'Guildmaster Orla: Welcome, heroes. Bounties are posted on the board.',
              'Guildmaster Orla: Take on what you can handle. Finish a job and I’ll pay you here.',
            ],
            () => openGuild(false)
          );
          return null;
        },
      },
      {
        x: 11,
        y: 5,
        spr: 'ranger',
        talk: () => ['Ranger: Mandrakes drink water like it’s ale. Don’t bother summoning Undine on them.'],
      },
      {
        x: 4,
        y: 7,
        spr: 'mage',
        wander: [1, 7, 12, 8],
        talk: () => ['Mage: Ward Orbs soak up ice magic. Holy light cracks them, though.'],
      },
      {
        x: 8,
        y: 5,
        spr: 'adventurer',
        talk: () => ['Adventurer: Climb the ranks and the guild trusts you with the big bounties.'],
      },
    ],
  },
};
function gridFill(w, h, c) {
  const g = [];
  for (let y = 0; y < h; y++) g.push(Array(w).fill(c));
  return g;
}
/* The room tiles later features add, newest first: each draws its own tiles and returns PASS for any other. A
   tile that sits on the floor draws the floor first with below('u'), which asks the tiles after it in the list. */
const PASS = Symbol('pass');
const EXTRA_TILES = [
  practiceWardTiles /* v3.251: the practice ward in magic shops */,
  caneFieldTiles /* v3.234: sugarcane in the field */,
  stableTiles /* v3.200: the empty lot, and the stable once it's built */,
  daggerBoardTiles /* v3.177: the dagger board and dagger case */,
  archeryRangeTiles /* v3.176: the archery range on the west lawn */,
  porchTiles /* v3.170: the front porch */,
  chessTableTiles /* v3.160: the chess table in Bobby's room */,
  volleyballTiles /* v3.159: the volleyball court east of the house */,
  bobbyRoomTiles /* v3.159: the farmhouse's east wing: Bobby's room */,
  dinerFloorTiles /* v3.150: v3.154: each diner's chosen floor */,
  orchardTiles /* v3.134: the orchard, the vineyard, the hives and the brewing buildings on the farm */,
  houseFurnitureTiles /* v3.66: the farmhouse's bedroom, kitchen and living-room furniture, on the floor */,
  dinerBoardTiles /* v3.70: a diner's chalkboard menu and till, on the floor */,
  woodRoomTiles /* v3.11: wood-panelled rooms (the farmhouse and the diners): walls with windows, and rugs on the farmhouse floor */,
  farmFieldTiles /* v3.8: v3.157: the farm's and the greenhouse's fields, crops and well */,
  aviaryTiles /* v3.8: v3.157: the aviary's perches */,
  rabbitryTiles /* v3.8: v3.141: the rabbitry's hutches */,
  coopBarnTiles /* v3.8: v3.123: straw and boards in the coop and the barn */,
  pondTiles /* v3.8: the farm's breeding ponds */,
  shipDeckTiles /* v3.3: the airship's decks */,
];
function drawExtraTile(t, tx, ty, f, ch) {
  extraTileFrom(0, t, tx, ty, f, ch);
}
/* the first tile drawer from position i in EXTRA_TILES that draws tile t, or else the town's own tiles */
function extraTileFrom(i, t, tx, ty, f, ch) {
  for (; i < EXTRA_TILES.length; i++) {
    const k = i;
    if (EXTRA_TILES[k](t, tx, ty, f, ch, t2 => extraTileFrom(k + 1, t2, tx, ty, f, ch)) !== PASS) return;
  }
  drawTownTile(t, tx, ty, f, ch);
}
/* the tiles of the towns' rooms: grass, cobbles, counters, barrels, beds, crates and the rest */
function drawTownTile(t, tx, ty, f, ch) {
  const r = k => ((((tx * 73856093) ^ (ty * 19349663) ^ (k * 83492791)) >>> 0) % 1000) / 1000;
  const grass = () => {
    f('#48a838', 0, 0, 16, 16);
    for (let k = 0; k < 3; k++) {
      const x = 1 + ((r(k) * 12) | 0),
        y = 1 + ((r(k + 4) * 12) | 0);
      f('#2f7c24', x, y);
      f('#2f7c24', x + 2, y);
      f('#2f7c24', x + 1, y + 1);
    }
  };
  const cobble = () => {
    f('#a89c80', 0, 0, 16, 16);
    for (const [x, y, w] of [
      [0, 0, 7],
      [8, 0, 8],
      [3, 5, 9],
      [0, 10, 6],
      [7, 10, 9],
    ]) {
      f('#c8bca0', x + 1, y + 1, w - 2, 3);
      f('#b4a88c', x + 1, y + 3, w - 2, 1);
    }
  };
  switch (t) {
    case 'g':
      grass();
      break;
    case 's':
    case 'H':
    case 'd':
    case 'F':
    case 'v':
    case 'l':
      cobble();
      if (t === 'v') {
        f('#5a3418', 2, 6, 12, 2);
        f('#8a5a2a', 2, 4, 12, 3);
        f('#5a3418', 3, 8, 2, 4);
        f('#5a3418', 11, 8, 2, 4);
      }
      if (t === 'l') {
        f('#3a3a46', 7, 4, 2, 12);
        f('#3a3a46', 5, 1, 6, 4);
        f('#ffd34a', 6, 2, 4, 2);
      }
      break;
    case 'a':
      f('#c8a870', 0, 0, 16, 16);
      for (let k = 0; k < 4; k++) f(k % 2 ? '#a88a58' : '#dcc08a', (r(k) * 15) | 0, (r(k + 6) * 15) | 0, 2, 1);
      break;
    case 'Y':
      grass();
      f('#174d1e', 2, 2, 12, 11);
      f('#2a7a2e', 3, 1, 10, 11);
      f('#4aa040', 4, 2, 4, 3);
      f('#14421a', 4, 11, 8, 2);
      f('#5a3a24', 7, 12, 2, 4);
      break;
    case 'o':
      grass();
      for (let k = 0; k < 5; k++)
        f(
          ['#e84040', '#ffd34a', '#ffffff', '#e88ad0', '#ff9a3a'][k],
          (r(k) * 13 + 1) | 0,
          (r(k + 7) * 13 + 1) | 0,
          2,
          2
        );
      break;
    case 'W': {
      f('#7a7a8a', 0, 0, 16, 16);
      for (let row = 0; row < 4; row++) {
        const y = row * 4 + 3;
        f('#55556a', 0, y, 16, 1);
        const off = row % 2 ? 4 : 0;
        f('#55556a', off + 3, y - 3, 1, 3);
        f('#55556a', off + 11, y - 3, 1, 3);
      }
      if (ch(tx, ty - 1) !== 'W') {
        f('#5a5a6a', 0, 0, 16, 3);
        for (let x = 0; x < 16; x += 4) f('#b8b8c8', x, 0, 2, 2);
      }
      if (ch(tx, ty + 1) !== 'W') f('#44444f', 0, 14, 16, 2);
      break;
    }
    case 'f':
      grass();
      f('#7a5a34', 1, 3, 2, 11);
      f('#7a5a34', 13, 3, 2, 11);
      f('#a07a48', 0, 5, 16, 2);
      f('#a07a48', 0, 10, 16, 2);
      break;
    case 'k':
      f('#8a6a40', 0, 0, 16, 16);
      for (let x = 1; x < 16; x += 4) {
        f('#6e5030', x, 0, 1, 16);
        f('#5ab848', x + 1, 3, 2, 2);
        f('#5ab848', x + 1, 10, 2, 2);
        f('#7ad05a', x + 1, 3, 1, 1);
      }
      break;
    case 'u':
      f('#9a6a3a', 0, 0, 16, 16);
      for (let y = 3; y < 16; y += 5) f('#7a4a24', 0, y, 16, 1);
      f('#7a4a24', ((tx + ty) % 2) * 8 + 4, 0, 1, 16);
      f('#aa7a48', 1, 0, 14, 1);
      break;
    case 'x':
      f('#9a6a3a', 0, 0, 16, 16);
      f('#3a2418', 0, 2, 16, 14);
      f('#8a5a2a', 0, 2, 16, 4);
      f('#a8703a', 0, 2, 16, 1);
      f('#5a3418', 0, 6, 16, 10);
      break;
    case 'J': {
      f('#5a5a6a', 0, 0, 16, 16);
      f('#7a4a24', 1, 2, 14, 12);
      f('#b8884a', 2, 3, 12, 10);
      for (const [x, y] of [
        [3, 4],
        [8, 5],
        [4, 9],
        [9, 9],
      ]) {
        f('#f0e8d0', x, y, 4, 3);
        f('#a82a2a', x + 1, y, 1, 1);
      }
      break;
    }
    default:
      drawMtTile(t, tx, ty, f, ch);
  }
}
function drawOverlays(c) {
  if (!IM) return;
  if (IM.fountain) {
    const X = IM.fountain.x * CT,
      Y = IM.fountain.y * CT,
      f = (col, x, y, w = 1, h = 1) => {
        c.fillStyle = col;
        c.fillRect(X + x, Y + y, w, h);
      };
    f('#6a6a7a', 2, 4, 28, 26);
    f('#9a9aac', 3, 4, 26, 24);
    f('#3a6ad0', 6, 8, 20, 16);
    f('#6aa8f0', 7, 9, 8, 3);
    f('#c8c8d8', 14, 6, 4, 14);
    f('#e8e8f0', 15, 4, 2, 4);
    f('#bfe0f8', 12, 3, 8, 2);
    f('#ffffff', 10, 12, 1, 1);
    f('#ffffff', 21, 17, 1, 1);
  }
  /* houses drawn their own way: farm buildings (v3.125), Gloamhollow's hat houses (v3.21) and churches (v3.22);
     a house with more than one of these marks is drawn as the last in that list */
  const L = IM.buildings || [];
  for (const b of L) if (!b.farmb && !b.hat && !b.church) drawTownHouse(c, b);
  for (const b of L) if (b.farmb && !b.hat && !b.church) drawFarmBuilding(c, b);
  for (const b of L) if (b.hat && !b.church) drawHatHouse(c, b);
  for (const b of L) if (b.church) drawChurch(c, b);
  /* the art laid over particular rooms */
  const id = IM.id;
  if (id === 'chapel') {
    chapelArt(c); /* v3.22: pews, the runner and the altar */
    tabernacleArt(c); /* v3.23 */
  }
  if (id === 'coralhaven') roseGardenArt(c); /* v3.24 */
  if (id === 'chapel') chapelFixturesArt(c); /* v3.24: the confessional */
  if (/^sk\d+$/.test(id)) skyVinesArt(c); /* v3.115: the Sky Tree */
  if (/^rh\d+$/.test(id)) warrenArt(c); /* v3.116: the Rabbit Hole */
  if (/^wd\d+$/.test(id)) denArt(c); /* v3.120: the Wolf Den */
  if (id === 'coralhaven') lilyGardenArt(c); /* v3.113: St. Joseph's garden */
}
/* an ordinary town house: wall, windows, a sloping roof, the door and its sign */
function drawTownHouse(c, b) {
  const X = b.x * CT,
    Y = b.y * CT,
    w = b.w * CT,
    h = b.h * CT,
    f = (col, x, y, ww = 1, hh = 1) => {
      c.fillStyle = col;
      c.fillRect(X + x, Y + y, ww, hh);
    },
    rh = Math.round(h * 0.46);
  f('#3a2418', 0, rh - 2, w, h - rh + 2);
  f(b.wall || '#e8d8b0', 1, rh, w - 2, h - rh - 1);
  f('#a88a5a', 1, rh, w - 2, 2);
  for (let i = 0; i < b.w; i++) {
    if (b.x + i === b.door) continue;
    f('#3a2418', i * 16 + 4, rh + 7, 8, 8);
    f('#7ab0e0', i * 16 + 5, rh + 8, 6, 6);
    f('#bfe0f8', i * 16 + 5, rh + 8, 2, 2);
    f('#a88a5a', i * 16 + 4, rh + 15, 8, 1);
  }
  for (let y = 0; y < rh; y++) {
    const ins = Math.round((rh - 1 - y) * 0.3);
    f(b.roof, ins, y, w - 2 * ins, 1);
    if (y % 4 === 3) f('#00000030', ins, y, w - 2 * ins, 1);
  }
  f('#ffffff30', Math.round((rh - 1) * 0.3), 0, w - 2 * Math.round((rh - 1) * 0.3), 1);
  f('#00000055', 0, rh - 1, w, 1);
  if (b.sign === 'guild') {
    for (const x of [6, w - 12]) {
      f('#a82a2a', x, rh + 2, 6, 12);
      f('#d8a840', x, rh + 2, 6, 1);
      f('#d8a840', x + 2, rh + 6, 2, 2);
    }
  }
  const dx = (b.door - b.x) * 16;
  f('#3a2418', dx + 2, h - 16, 12, 16);
  f(b.sign === 'guild' ? '#5a2a1a' : '#7a4a24', dx + 3, h - 15, 10, 15);
  f('#5a3418', dx + 8, h - 15, 1, 15);
  f('#ffd34a', dx + 10, h - 8, 1, 2);
  if (b.sign) {
    const sx = X + dx + 8,
      sy = Y + rh + 7;
    c.fillStyle = '#5a3a24';
    c.fillRect(sx - 7, sy - 5, 14, 10);
    c.fillStyle = '#e8d0a0';
    c.fillRect(sx - 6, sy - 4, 12, 8);
    const fa = (col, x, y, ww = 1, hh = 1) => {
      c.fillStyle = col;
      c.fillRect(Math.round(x), Math.round(y), ww, hh);
    };
    if (b.sign === 'guild') {
      for (let k = 0; k < 7; k++) {
        fa('#8a8a9a', sx - 3 + k, sy - 3 + k);
        fa('#8a8a9a', sx + 3 - k, sy - 3 + k);
      }
      fa('#d8a840', sx - 1, sy - 1, 2, 2);
    } else drawSign(fa, b.sign, sx, sy);
  }
}
function wanderNPCs(dt) {
  /* everyone who moves about a room by themselves, one frame (dt seconds) */
  barnAnimalsRest(dt); /* v3.204 */
  barnAnimalsWander(dt); /* v3.203 */
  wanderTownsfolk(dt);
  villagersGoHome(dt); /* v3.4 */
  guardsInvestigate(dt); /* v3.57 */
  bobbyWalkStep(dt); /* v3.159 */
  horseWalkStep(dt); /* v3.200 */
  farmhouseWalkStep(dt); /* v3.223 */
  bobbyWorkWalkStep(dt); /* v3.224 */
}
/* townsfolk with a wander area take a step now and then */
function wanderTownsfolk(dt) {
  const p = S.cpos,
    ptx = Math.floor(p.x / CT),
    pty = Math.floor(p.y / CT);
  for (const n of NPCS) {
    if (n.ox) {
      n.ox -= Math.sign(n.ox) * Math.min(Math.abs(n.ox), 36 * dt);
    }
    if (n.oy) {
      n.oy -= Math.sign(n.oy) * Math.min(Math.abs(n.oy), 36 * dt);
    }
    if (!n.wander || S.dlg || n.ox || n.oy) continue;
    n.wt = (n.wt || rnd(0.5, 2.5)) - dt;
    if (n.wt > 0) continue;
    n.wt = rnd(1.2, 3.5);
    const [dx, dy] = pick([
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [0, 0],
    ]);
    if (!dx && !dy) continue;
    const tx = n.x + dx,
      ty = n.y + dy,
      [x0, y0, x1, y1] = n.wander;
    if (
      tx < x0 ||
      tx > x1 ||
      ty < y0 ||
      ty > y1 ||
      C_BLOCK.has(CASTLE[ty][tx]) ||
      CASTLE[ty][tx] === 'E' ||
      (tx === ptx && ty === pty) ||
      NPCS.some(o => o !== n && o.x === tx && o.y === ty)
    )
      continue;
    n.x = tx;
    n.y = ty;
    n.ox = -dx * CT;
    n.oy = -dy * CT;
    if (dx) n.face = dx;
  }
}
function enterInterior(id, pos) {
  S.sitting = null; /* v3.240: whoever was sitting stands up */
  const r = enterShipRoom(id, pos);
  /* the pictures of the room left behind are let go: the big farm buildings (v3.197), the isometric dungeons
     (v3.198) and, once out of the dungeons, their painted floors (v3.258) */
  BIGART = null;
  BIGCAM = null;
  DUN = null;
  if (!(IM && IM.dungeon)) DFL_CACHE = {};
  /* v3.217: a town with street scenes puts the hero in the right scene */
  if (typeof STOWNS !== 'undefined' && STOWNS[id])
    stPlace(pos && !(pos.x === MAPS[id].entry.x && pos.y === MAPS[id].entry.y) ? pos : null);
  wizardsTick(); /* v3.226.1: Highmere's folk are wizards */
  blackMagesTick(); /* v3.226.2: Gloamhollow's are black mages */
  return r;
}
/* between the airship's decks, the hero first climbs the ladder (v3.191) or sinks through the hatch (v3.190): the
   move waits until that's done (castleUpdate carries it out), and the new deck shows the climb finishing */
function enterShipRoom(id, pos) {
  if (IM && IM.id === 'ship_below' && id === 'ship_top' && !S._ladGo && S.scene === 'castle') {
    if (!S._lad) S._lad = { t0: S.t, dir: 1, args: [id, pos] };
    return;
  }
  const from = IM && IM.id;
  let r;
  if (IM && IM.id === 'ship_top' && id === 'ship_below' && !S._hatchGo && S.scene === 'castle') {
    if (!S._hatch) {
      S._hatch = { t0: S.t, dir: -1, args: [id, pos] };
    }
  } else {
    r = enterRoom(id, pos);
    if (id === 'ship_top' && from === 'ship_below') {
      S._hatch = { t0: S.t, dir: 1 };
    }
    if (id !== 'ship_top') {
      SHIPART = null;
      SHIPGROUND = null;
    }
  }
  if (id === 'ship_below' && from === 'ship_top') S._lad = { t0: S.t, dir: -1 };
  return r;
}
/* entering a room, and everything later features do on the way in and once inside */
function enterRoom(id, pos) {
  const prev = IM,
    from = IM && S.scene === 'castle' ? IM.id : null;
  if (S.scene === 'castle' || S.scene === 'map') SND.fx('door'); /* v3.150 */
  benchForRoom(id); /* v3.21 */
  if (/^tw\d+$/.test(id)) S.flags.twEntered = true; /* v3.9: the Maelstrom's tower */
  liftStop(id); /* v3.7 */
  wasHomeTime = null; /* v3.4 */
  const r = openRoom(id, pos);
  /* v3.4: villagers head home at dusk; entering the Thieves' Guild shows its sign */
  villagersHome();
  if (id.startsWith('tg_') && !(from && from.startsWith('tg_'))) thiefSign();
  villagersReset(); /* v3.4 */
  /* v3.17: the fog of war on dungeon minimaps */
  S.fogKey = null;
  if (isFogMap()) fogReveal();
  guardsClearAtNight(); /* v3.35.2 */
  inkwellArrives(); /* v3.40 */
  warpRemember(id); /* v3.59 */
  furnitureRehome(id); /* v3.66 */
  /* the cached pictures of the room left: its isometric art (v3.187), the farmhouse's furniture (v3.188) */
  if (prev && prev.iso && prev !== IM) prev.isoArt = null;
  if (prev !== IM) {
    HOMEART = {};
    HOME_CUR = null;
  }
  return r;
}
/* the room itself: its map, the hero's place in it, its people and its picture */
function openRoom(id, pos) {
  const M = ensureMap(id);
  IM = M;
  CW = M.w;
  CH = M.h;
  NPCS = S.flags && S.flags.solo && M.night ? M.night : M.npcs || [];
  CHESTS = M.chests || {};
  ROOMS = M.rooms || [];
  if (!M.grid || M.dynamic) M.grid = M.build();
  CASTLE = M.grid;
  ctex.width = CW * CT;
  ctex.height = CH * CT;
  drawCastleTex();
  S.scene = 'castle';
  S.imap = id;
  S.cpos = pos ? { x: pos.x, y: pos.y } : { ...M.entry };
  S.world.townLock = true;
  S.world.moving = false;
  for (const k in keys) keys[k] = false;
  steer = null;
  S.croom = roomName();
  S.cam = null;
  bumpKey = '';
  S.soloLast = null;
  stage.classList.remove('map');
  stage.classList.add('castle');
  S.parts = [];
  say(M.hello);
  if (M.onEnter) M.onEnter();
  renderMenu();
  saveGame();
}
