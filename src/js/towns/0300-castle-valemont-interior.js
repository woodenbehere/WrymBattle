/* ---------- Castle Valemont interior ---------- */
let CW = 33,
  CH = 24;
const CT = 16;
// #region NPCSPR: see ../data/0290-npcspr.js
/* NPCSPR: see ../data/0290-npcspr.js */
const ROOMS_C = [
  { n: 'Royal Bedchamber', x0: 1, y0: 1, x1: 8, y1: 6 },
  { n: 'Guest Rooms', x0: 1, y0: 8, x1: 8, y1: 12 },
  { n: 'Throne Room', x0: 12, y0: 1, x1: 20, y1: 12 },
  { n: 'Royal Vault', x0: 24, y0: 1, x1: 31, y1: 6 },
  { n: 'Armory', x0: 24, y0: 8, x1: 31, y1: 12 },
  { n: 'Great Hall', x0: 1, y0: 14, x1: 31, y1: 15 },
  { n: 'Entrance Hall', x0: 13, y0: 16, x1: 19, y1: 23 },
  { n: 'Corridor', x0: 10, y0: 1, x1: 10, y1: 13 },
  { n: 'Corridor', x0: 22, y0: 1, x1: 22, y1: 13 },
];
const CHESTS_C = {
  '24,12': { gear: 'ironhelm' },
  '31,12': { gear: 'chainvest' },
  '31,8': { item: 'hipotion', n: 2 },
  '25,2': { gil: 3000 },
  '30,2': { item: 'elixir', n: 2 },
  '25,5': { gear: 'sagestaff' },
  '30,5': { gear: 'dragoncrest' },
  '28,1': { gear: 'royalblade', grand: true },
};
const NPCS_C = [
  {
    x: 15,
    y: 2,
    spr: 'king',
    talk: () => {
      const f = S.flags;
      {
        const bl = bloodKingLines('King Aldous');
        if (bl) return bl;
      }
      if (f.islandUp && !f.port) {
        f.port = true;
        buildWorld();
        placeBoat();
        saveGame();
        return [
          'King Aldous: An island risen from the sea in the northwest? I felt the whole castle shake!',
          'King Aldous: And its winds turn away your airship… Then you need a ship of the sea. My shipwrights have been idle for years!',
          '(Weeks pass as Valemont’s shipwrights work day and night…)',
          'King Aldous: It is done! A port stands on the coast just east of the castle, with a sturdy ship tied at the end of the pier.',
          'King Aldous: Walk out along the pier to board her. On our island she can only tie up at that pier, but she can land on any beach of the isle. Fair winds, heroes!',
        ];
      }
      if (f.port && !f.skyWyrm && f.sentinel)
        return ['King Aldous: Your ship waits at the Eastern Port. Climb that tower, and bring the sky back to us.'];
      if (!f.ogre)
        return [
          'King Aldous: So you are the heroes who slew the Ember Dragon! Valemont is in your debt.',
          'King Aldous: Yet another beast plagues us. A Hill Ogre raids the farms out in the hills.',
          'King Aldous: Slay it, and I will open the royal vault to you.',
        ];
      if (!f.key) {
        f.key = true;
        buildCastle();
        saveGame();
        return [
          'King Aldous: The Hill Ogre is slain! The farmers sing your names.',
          'King Aldous: As promised, take the Royal Key. The vault lies in the northeast of the castle.',
          'Received the Royal Key!',
        ];
      }
      if (!f.sentinel)
        return [
          'King Aldous: An old sentinel guards the vault. My grandfather built it, and it knows no friend.',
        ].concat(
          f.wyrm2
            ? []
            : [
                'King Aldous: And when you are ready, Frostfang, the Rime Dragon, still nests atop the peak in the great mountain range.',
              ]
        );
      if (f.wyrm2)
        return [
          'King Aldous: Valemont will never forget what you have done.',
          'King Aldous: A dwarf scout came up from the northern cape. Deepdelve Mine is unsealed, by my order. Go with my blessing.',
        ];
      return [
        'King Aldous: Valemont will never forget what you have done.',
        'King Aldous: One more trial remains. Frostfang, the Rime Dragon, nests atop the peak in the great mountain range. Slay it, and the realm will trust you with anything.',
      ];
    },
  },
  {
    x: 17,
    y: 2,
    spr: 'queen',
    talk: () => [
      'Queen Mirelle: Welcome to Valemont, travelers.',
      'Queen Mirelle: The guest rooms in the west wing are yours. Rest whenever you like.',
    ],
  },
  {
    x: 22,
    y: 2,
    spr: 'guard',
    talk: () => {
      const f = S.flags;
      if (!f.key)
        return [
          'Captain Brann: Halt. Behind this door lies the royal vault.',
          "Captain Brann: No one passes without the King's key.",
        ];
      if (!f.sentinel)
        return [
          "Captain Brann: The King's key. Very well, the way is open.",
          'Captain Brann: Mind the sentinel inside. It has never let anyone near the treasure.',
        ];
      return ["Captain Brann: You beat the sentinel? I'll be telling that story for years."];
    },
  },
  { x: 14, y: 21, spr: 'guard', talk: () => ['Guard: Welcome to Castle Valemont. The throne room is straight ahead.'] },
  {
    x: 18,
    y: 21,
    spr: 'guard',
    talk: () => ['Guard: The royal bedchamber and guest rooms are in the west wing. The armory and vault are east.'],
  },
  {
    x: 28,
    y: 11,
    spr: 'smith',
    talk: () => ['Armorer Hesk: Spare gear is in the chests here. The King says heroes get first pick.'],
  },
  {
    x: 5,
    y: 12,
    spr: 'maid',
    talk: () => ['Maid Tilda: The guest beds are freshly made. Lie down any time to rest, free of charge.'],
  },
  {
    x: 28,
    y: 4,
    spr: 'sentinel',
    when: () => !S.flags.sentinel,
    talk: () => {
      vaultFight();
      return null;
    },
  },
];
let ROOMS = ROOMS_C,
  CHESTS = CHESTS_C,
  NPCS = NPCS_C;
const C_BLOCK = new Set([
  '#',
  'w',
  'n',
  'T',
  'B',
  'b',
  'Q',
  'q',
  'P',
  'p',
  't',
  'K',
  'c',
  'C',
  'L',
  'Y',
  'W',
  'H',
  'd',
  'f',
  'x',
  'J',
  'v',
  'l',
  'F',
  'R',
  'I',
  'j',
  'e',
  'G',
  'M',
  'X',
  'O',
  'V',
  'Z',
]);
let CASTLE = null;
const ctex = document.createElement('canvas');
ctex.width = CW * CT;
ctex.height = CH * CT;
function buildCastle() {
  const g = [];
  for (let y = 0; y < CH; y++) g.push(Array(CW).fill('#'));
  const room = (x0, y0, x1, y1) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = '.';
  };
  const at = (x, y, c) => {
    g[y][x] = c;
  };
  for (const r of ROOMS) room(r.x0, r.y0, r.x1, r.y1);
  room(15, 16, 17, 16);
  at(9, 3, 'D');
  at(9, 10, 'D');
  at(11, 6, 'D');
  at(21, 6, 'D');
  at(16, 13, 'D');
  at(23, 10, 'D');
  at(23, 3, S.flags && S.flags.key ? 'D' : 'L');
  at(16, 23, 'E');
  for (let y = 3; y <= 12; y++) at(16, y, 'r');
  for (let y = 14; y <= 22; y++) at(16, y, 'r');
  at(16, 2, 'r');
  at(15, 2, 'T');
  at(17, 2, 'T');
  at(15, 0, 'n');
  at(17, 0, 'n');
  at(13, 0, 'w');
  at(19, 0, 'w');
  at(4, 0, 'w');
  at(6, 0, 'w');
  for (const [x, y] of [
    [13, 3],
    [19, 3],
    [13, 7],
    [19, 7],
    [13, 11],
    [19, 11],
  ])
    at(x, y, 'P');
  at(12, 1, 'p');
  at(20, 1, 'p');
  at(14, 15, 'p');
  at(18, 15, 'p');
  at(3, 2, 'Q');
  at(3, 3, 'q');
  at(4, 2, 'Q');
  at(4, 3, 'q');
  at(7, 1, 't');
  at(1, 1, 'p');
  at(8, 6, 'p');
  at(1, 6, 't');
  for (const x of [2, 4, 6]) { /* (v3.272: the third used to stand in the doorway, x 8, and sealed the room) */
    at(x, 9, 'B');
    at(x, 10, 'b');
  }
  at(1, 12, 't');
  for (const x of [25, 26, 27, 29, 30]) at(x, 8, 'K');
  for (const k in CHESTS) {
    const [x, y] = k.split(',').map(Number);
    at(x, y, CHESTS[k].grand ? 'C' : 'c');
  }
  MAPS.castle.grid = g;
  if (IM === MAPS.castle) {
    CASTLE = g;
    drawCastleTex();
  }
  return g;
}
function drawCastleMini() {
  castleMini = castleMini || document.createElement('canvas');
  castleMini.width = CW * 3;
  castleMini.height = CH * 3;
  const c = castleMini.getContext('2d');
  const MCC = {
    'ƥ': '#3a72c0',
    R: '#5a5048',
    m: '#8a7a68',
    i: '#e8f0f8',
    I: '#a8d8f8',
    j: '#1a1820',
    U: '#ffd34a',
    N: '#ffd34a',
    '*': '#86b4f2',
    z: '#e8f0f8',
    e: '#bfefff',
    '#': '#3a3a46',
    w: '#3a3a46',
    n: '#3a3a46',
    r: '#a82a2a',
    T: '#a82a2a',
    D: '#8a6a3a',
    L: '#7a4a24',
    E: '#ffd34a',
    c: '#d8a840',
    C: '#d8a840',
    '.': '#a89e8a',
    g: '#48a838',
    o: '#48a838',
    s: '#c8b890',
    a: '#c8a870',
    Y: '#1d5a24',
    W: '#d0d0d8',
    H: '#c84a2a',
    d: '#ffd34a',
    u: '#9a6a3a',
    F: '#4a88e0',
    f: '#8a6a3a',
    J: '#ffd34a',
    x: '#5a3418',
    v: '#c8b890',
    l: '#c8b890',
    k: '#7ab04a',
    Z: '#5a3418',
    A: '#b48cff',
    y: '#5a5868',
    X: '#a8987a',
    O: '#e84a8a',
    V: '#ff7a2a',
    G: '#b48cff',
    M: '#86e0ff',
  };
  const P = IM && IM.pal,
    col = t =>
      P && t === 'm' ? P.f[0] : P && (t === 'R' || t === 'M') ? P.r[1] : P && t === 'G' ? P.g[0] : MCC[t] || '#6a6a7a';
  for (let y = 0; y < CH; y++)
    for (let x = 0; x < CW; x++) {
      c.fillStyle = col(CASTLE[y][x]);
      c.fillRect(x * 3, y * 3, 3, 3);
    }
}
function drawCastleTex() {
  drawCastleMini();
  const c = ctex.getContext('2d'),
    g = CASTLE,
    opened = k => S.flags && S.flags.chests[k];
  const ch = (x, y) => (y < 0 || y >= CH || x < 0 || x >= CW ? '#' : g[y][x]);
  for (let ty = 0; ty < CH; ty++)
    for (let tx = 0; tx < CW; tx++) {
      const t = g[ty][tx],
        X = tx * CT,
        Y = ty * CT,
        f = (col, x, y, w = 1, h = 1) => {
          c.fillStyle = col;
          c.fillRect(X + x, Y + y, w, h);
        };
      const floor = () => {
        f('#b4ab98', 0, 0, 16, 16);
        f('#9a9282', 0, 0, 16, 1);
        f('#9a9282', 0, 0, 1, 16);
        f('#c4bba8', 1, 1, 14, 1);
        if ((tx * 7 + ty * 3) % 5 === 0) f('#a69d8a', 6, 9, 2, 1);
      };
      const wall = () => {
        f('#5a5a6a', 0, 0, 16, 16);
        for (let r = 0; r < 4; r++) {
          f('#44444f', 0, r * 4 + 3, 16, 1);
          const off = r % 2 ? 4 : 0;
          f('#44444f', off + 3, r * 4, 1, 3);
          f('#44444f', off + 11, r * 4, 1, 3);
        }
        if (!C_BLOCK.has(ch(tx, ty + 1)) || 'DLE.r'.includes(ch(tx, ty + 1))) {
          f('#7a7a8a', 0, 13, 16, 1);
          f('#3a3a46', 0, 15, 16, 1);
        }
      };
      switch (t) {
        case '#':
          wall();
          break;
        case 'w':
          wall();
          f('#3a3a46', 4, 3, 8, 9);
          f('#7ab0e0', 5, 4, 6, 7);
          f('#bfe0f8', 5, 4, 2, 3);
          f('#3a3a46', 7, 4, 1, 7);
          break;
        case 'n':
          wall();
          f('#a82a2a', 5, 1, 6, 11);
          f('#d8a840', 5, 1, 6, 1);
          f('#d8a840', 7, 5, 2, 2);
          f('#a82a2a', 5, 12, 2, 2);
          f('#a82a2a', 9, 12, 2, 2);
          break;
        case '.':
          floor();
          break;
        case 'r': {
          drawCastleTexR(ch, ty, tx, f);
          break;
        }
        case 'D':
          drawCastleTexD(ch, ty, tx, f, floor);
          break;
        case 'L':
          drawCastleTexL(f, floor);
          break;
        case 'E':
          drawCastleTexE(ch, ty, tx, f, floor);
          break;
        case 'T':
          drawCastleTexT(f);
          break;
        case 'P':
          floor();
          f('#6e685c', 4, 14, 9, 2);
          f('#c8c0b0', 4, 0, 8, 15);
          f('#e0d8c8', 5, 0, 2, 15);
          f('#8a8478', 10, 0, 2, 15);
          break;
        case 'p':
          floor();
          f('#3a9a3a', 3, 1, 10, 7);
          f('#5abf4a', 5, 1, 4, 3);
          f('#2a6a2a', 9, 5, 4, 3);
          f('#a85a2a', 4, 8, 8, 7);
          f('#c87a3a', 4, 8, 8, 1);
          break;
        case 't':
          floor();
          f('#5a3418', 1, 3, 14, 12);
          f('#9a6a3a', 2, 3, 12, 8);
          f('#b8884a', 2, 3, 12, 1);
          f('#5a3418', 2, 13, 2, 2);
          f('#5a3418', 12, 13, 2, 2);
          break;
        case 'K':
          drawCastleTexK(f, wall);
          break;
        case 'B':
        case 'Q': {
          drawCastleTexQ(t, f, floor);
          break;
        }
        case 'b':
        case 'q': {
          const roy = t === 'q';
          floor();
          f('#5a3418', 1, 0, 14, 14);
          f(roy ? '#7a48b0' : '#3858c0', 2, 0, 12, 12);
          f(roy ? '#46286e' : '#24348a', 2, 6, 12, 1);
          f(roy ? '#d8a840' : '#7a4a24', 1, 12, 14, 2);
          break;
        }
        case 'c':
        case 'C': {
          drawCastleTexC(opened, ch, ty, tx, t, f, floor);
          break;
        }
        default:
          drawExtraTile(t, tx, ty, f, ch);
      }
    }
  drawOverlays(c);
}
/* part of drawCastleTex */
function drawCastleTexR(ch, ty, tx, f) {
  f('#a82a2a', 0, 0, 16, 16);
  f('#8a1e1e', 4, 4, 1, 1);
  f('#8a1e1e', 11, 11, 1, 1);
  f('#8a1e1e', 11, 4, 1, 1);
  f('#8a1e1e', 4, 11, 1, 1);
  const rc = q => 'rDTE'.includes(q);
  if (!rc(ch(tx - 1, ty))) f('#d8a840', 0, 0, 2, 16);
  if (!rc(ch(tx + 1, ty))) f('#d8a840', 14, 0, 2, 16);
}
/* part of drawCastleTex */
function drawCastleTexD(ch, ty, tx, f, floor) {
  floor();
  if (C_BLOCK.has(ch(tx, ty - 1)) && C_BLOCK.has(ch(tx, ty + 1))) {
    f('#3a2a1e', 0, 0, 16, 2);
    f('#3a2a1e', 0, 14, 16, 2);
  } else {
    f('#3a2a1e', 0, 0, 2, 16);
    f('#3a2a1e', 14, 0, 2, 16);
  }
}
/* part of drawCastleTex */
function drawCastleTexL(f, floor) {
  floor();
  f('#5a3418', 1, 0, 14, 16);
  f('#7a4a24', 2, 1, 12, 15);
  for (const x of [5, 9]) f('#5a3418', x, 1, 1, 15);
  f('#3a3a48', 2, 4, 12, 2);
  f('#3a3a48', 2, 11, 12, 2);
  f('#ffd34a', 10, 7, 3, 3);
  f('#3a2a1e', 11, 8, 1, 1);
}
/* part of drawCastleTex */
function drawCastleTexE(ch, ty, tx, f, floor) {
  if (IM && IM.dungeon) drawMtTile('m', tx, ty, f, ch);
  else floor();
  f('#a82a2a', 2, 2, 12, 12);
  f('#d8a840', 2, 2, 12, 1);
  f('#d8a840', 2, 13, 12, 1);
  f('#ffd34a', 7, 5, 2, 6);
  f('#ffd34a', 5, 9, 6, 1);
  f('#ffd34a', 6, 10, 4, 1);
}
/* part of drawCastleTex */
function drawCastleTexT(f) {
  f('#a82a2a', 0, 0, 16, 16);
  f('#7a5a18', 3, 0, 10, 14);
  f('#d8a840', 4, 0, 8, 13);
  f('#f2d070', 5, 0, 2, 12);
  f('#a82a2a', 5, 8, 6, 5);
  f('#c84a3a', 5, 8, 6, 1);
  f('#7a5a18', 3, 13, 2, 3);
  f('#7a5a18', 11, 13, 2, 3);
}
/* part of drawCastleTex */
function drawCastleTexK(f, wall) {
  wall();
  f('#7a4a24', 1, 3, 14, 2);
  f('#7a4a24', 1, 11, 14, 2);
  for (const x of [3, 7, 11]) {
    f('#c8c8d8', x, 1, 2, 12);
    f('#e8e8f0', x, 1, 1, 10);
    f('#d8a840', x - 1, 10, 4, 1);
  }
}
/* part of drawCastleTex */
function drawCastleTexQ(t, f, floor) {
  const roy = t === 'Q';
  floor();
  f('#5a3418', 1, 1, 14, 15);
  f(roy ? '#d8a840' : '#7a4a24', 1, 1, 14, 2);
  f('#f0f0f0', 3, 3, 10, 5);
  f('#d8d8e0', 3, 7, 10, 1);
  f(roy ? '#7a48b0' : '#3858c0', 2, 9, 12, 7);
  f(roy ? '#b48cff' : '#6888e8', 2, 9, 12, 1);
}
/* part of drawCastleTex */
function drawCastleTexC(opened, ch, ty, tx, t, f, floor) {
  if (IM && IM.dungeon) drawMtTile('m', tx, ty, f, ch);
  else floor();
  const k = chestKey(tx, ty),
    op = opened(k),
    gr = t === 'C';
  f('#3a2418', 1, 4, 14, 11);
  f(gr ? '#c89a3a' : '#8a5a2a', 2, 5, 12, 9);
  f(gr ? '#f2d070' : '#5a3418', 2, 8, 12, 1);
  f(gr ? '#f2d070' : '#5a3418', 7, 5, 2, 9);
  if (op) {
    f('#1a1008', 2, 2, 12, 4);
    f(gr ? '#c89a3a' : '#8a5a2a', 2, 1, 12, 2);
  } else {
    f(gr ? '#d8a840' : '#a8703a', 2, 4, 12, 2);
    f('#ffd34a', 7, 8, 2, 2);
  }
}
const ctileAt = (x, y) => {
  const tx = Math.floor(x / CT),
    ty = Math.floor(y / CT);
  return ty < 0 || ty >= CH || tx < 0 || tx >= CW ? '#' : CASTLE[ty][tx];
};
const BUMP_EXTRA = new Set();
/* and tiles you can use only in one kind of place, where the same character may be plain scenery elsewhere: map id
   ('diner' for every diner) → its characters */
const USE_HERE = {};
/* can the hero use what's on this tile: a person, or something that answers? The Use button, the keys and the "beside you"
   search all ask this (v3.271). A new thing with an interact() answer needs adding to BUMP_EXTRA or USE_HERE; the smoke
   test fails if it isn't. */
function canUse(tx, ty) {
  if (npcAt(tx, ty)) return true;
  const ch = CASTLE[ty] && CASTLE[ty][tx];
  if (!ch) return false;
  return (
    'LcCBbQqKwdJMXZ@_&[]'.includes(ch) ||
    BUMP_EXTRA.has(ch) ||
    (USE_HERE[/^diner_/.test(IM.id) ? 'diner' : IM.id] || '').includes(ch)
  );
}
const npcAt = (tx, ty) => NPCS.find(n => n.x === tx && n.y === ty && (!n.when || n.when()));
const cwalk = (x, y) => !C_BLOCK.has(ctileAt(x, y)) && !npcAt(Math.floor(x / CT), Math.floor(y / CT));
function roomName() {
  const tx = Math.floor(S.cpos.x / CT),
    ty = Math.floor(S.cpos.y / CT);
  const r = ROOMS.find(r => tx >= r.x0 && tx <= r.x1 && ty >= r.y0 && ty <= r.y1);
  return r ? r.n : IM ? IM.name : 'Castle Valemont';
}
function msgSide() {
  if (S.scene !== 'castle' || !S.cpos || !S.camOff) return;
  const sy = (S.cpos.y - S.camOff.y) / (czActive() ? S.zoom : 1),
    top = stage.classList.contains('msgTop');
  if (!top && sy > H * 0.56) stage.classList.add('msgTop');
  else if (top && sy < H * 0.44) stage.classList.remove('msgTop');
}
function castleRender() {
  msgSide();
  const CZ = czActive() ? S.zoom : 1,
    VW = W * CZ,
    VH = H * CZ;
  const p = S.cpos,
    cm = S.cam || p,
    cx = Math.max(0, Math.min(CW * CT - VW, Math.round(cm.x - VW / 2))),
    cy = Math.max(0, Math.min(CH * CT - VH, Math.round(cm.y - VH / 2)));
  S.camOff = { x: cx, y: cy };
  ctx.fillStyle = '#22222e';
  ctx.fillRect(0, 0, VW, VH);
  ctx.drawImage(ctex, cx, cy, VW, VH, 0, 0, VW, VH);
  for (const n of NPCS) {
    if (n.when && !n.when()) continue;
    const sx = n.x * CT + 8 - cx + (n.ox || 0),
      sy = n.y * CT + 15 - cy + (n.oy || 0);
    if (!n.ship && (sx < -16 || sx > VW + 16 || sy < -4 || sy > VH + 20)) continue;
    if (n.ship) {
      drawShip(
        ctx,
        sx + 8,
        sy - Math.round((S.shipRise || 0) * 200) + Math.round(Math.sin(S.t * 1.8) * 1.5),
        3,
        false,
        true
      );
      continue;
    }
    if (n.spr === 'sentinel' || n.mon) {
      if (n.mon === 'waystone') wsGlow(n, sx, sy);
      if (n.glow) n.glow(n, sx, sy);
      drawMon(
        ctx,
        MON[n.mon === 'waystone' && wsCharge(n) >= 2 ? 'waystoneP' : n.mon || 'sentinel'],
        sx,
        sy,
        false,
        n.sc || 1
      );
      continue;
    }
    if (n.sit && !(n.ox || n.oy)) {
      drawRocker(
        ctx,
        sx,
        sy,
        n.heroSit ? heroSpr(S.heroes.find(h => !h.ko) || S.heroes[0]) : NPCSPR[n.spr],
        !n.heroSit
      );
      continue;
    }
    if (n.sleep) {
      drawSprite(ctx, NPCSPR[n.spr], sx + 2, sy - 3, { lie: true });
      const wk = n.wake || 0;
      ctx.fillStyle = wk > 0.66 ? '#ff6a6a' : wk > 0.33 ? '#ffd34a' : '#e8e8f0';
      ctx.font = '6px monospace';
      ctx.fillText(
        wk > 0.66 ? '?!' : 'z',
        sx + 5 + Math.round(Math.sin(S.t * 2) * 1),
        sy - 12 - Math.round((S.t * 6) % 4)
      );
      continue;
    }
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ell(ctx, sx, sy, 5, 1.4);
    drawSprite(ctx, NPCSPR[n.spr], sx, sy, {});
  }
  const lead = S.flags.solo ? thief() : S.heroes.find(h => !h.ko) || S.heroes[0],
    w = S.world,
    bob = w.moving && Math.floor(w.walkT * 8) % 2 ? 1 : 0,
    px = Math.round(p.x - cx),
    py = Math.round(p.y - cy) + 7;
  if (!S.porchSit) {
    if (horseRiding()) drawRider(ctx, px, py, w.moving, w.face > 0, lead);
    else {
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ell(ctx, px, py, 5, 1.5);
      drawSprite(ctx, heroSpr(lead), px, py - bob - (typeof jumpH === 'function' ? Math.round(jumpH()) : 0), {
        flip: w.face > 0,
      });
    }
  }
  S.pScreen = { x: px / CZ, y: (py - 7) / CZ };
  S.pRaw = { x: px, y: py - 7 };
  /* v3.129.3: a wall (or anything solid) in the row below the hero is in front of them, so redraw it over their feet */
  {
    const ty = Math.floor(p.y / CT) + 1,
      top = ty * CT;
    if (py + cy + 2 > top && CASTLE[ty]) {
      for (let tx = Math.floor((p.x - 9) / CT); tx <= Math.floor((p.x + 9) / CT); tx++) {
        const t = CASTLE[ty][tx];
        if (t == null || !C_BLOCK.has(t)) continue;
        const x0 = Math.max(tx * CT, Math.round(p.x) - 10),
          x1 = Math.min(tx * CT + CT, Math.round(p.x) + 10),
          hh = Math.min(CT, py + cy + 3 - top);
        if (x1 > x0 && hh > 0) {
          ctx.drawImage(ctex, x0, top, x1 - x0, hh, x0 - cx, top - cy, x1 - x0, hh);
        }
      }
    }
  }
  for (const b of IM.buildings || []) {
    if (b.hat) continue;
    const X = b.x * CT,
      Y = b.y * CT,
      w = b.w * CT,
      rh = Math.round(b.h * CT * 0.46);
    if (X - cx > VW || X + w - cx < 0 || Y - cy > VH || Y + 14 - cy < 0) continue;
    for (let y = 0; y < Math.min(14, rh); y++) {
      const ins = Math.round((rh - 1 - y) * 0.3);
      ctx.drawImage(ctex, X + ins, Y + y, w - 2 * ins, 1, X + ins - cx, Y + y - cy, w - 2 * ins, 1);
    }
  }
}
let bumpKey = '',
  bumpT = 0;
function castleUpdate(dt) {
  const ox = ST.x,
    oy = ST.y,
    street = stActive(),
    stream = street && ST_WATER[ST.scene];
  unstickCheck(dt); /* v3.247 */
  /* v3.247.4: a step always gets a seated hero up (not during a chess game) */
  if (S.sitting && !S.dlg && !S.cut && !S.lock && !S.chOn && moveKeysHeld()) sitStand();
  if (!stillSeated(dt)) castleMove(dt); /* v3.240 */
  /* v3.244: the jump runs its course */
  if (JUMP.t >= 0) {
    JUMP.t += dt || 0;
    if (JUMP.t >= JUMP.D) {
      JUMP.t = -1;
      try {
        SND.fx('tick');
      } catch (e) {
        errNote(e, 'jump');
      }
    }
  }
  /* street scenes: the stream (v3.247.7) and the obstacles (v3.248) */
  if (stream && stActive() && ST_WATER[ST.scene] && stWet(ST.scene, ST.x, ST.y)) streetStreamBank(ox, oy);
  if (street && stActive()) streetObstacles(ox, oy);
}
/* true while a move key is down or the stick is pushed */
function moveKeysHeld() {
  return !!(
    keys.arrowleft ||
    keys.a ||
    keys.arrowright ||
    keys.d ||
    keys.arrowup ||
    keys.w ||
    keys.arrowdown ||
    keys.s ||
    (steer && Math.hypot(steer.x, steer.y) > 5)
  );
}
/* a step in a street scene (v3.217, v3.218 for Vesh's night work) or in a room */
function castleMove(dt) {
  if (stActive()) {
    if (S.flags.solo) streetSoloWalk(dt);
    else streetWalk(dt);
  } else roomMove(dt);
  streetFolkStep(dt); /* v3.219 */
  streetFixtures(dt); /* v3.220 */
}
/* a step in a room: bumping into things only counts here (v3.199), and afterwards the way the hero faces (v3.199)
   and the way the horse heads (v3.205) are noted */
function roomMove(dt) {
  const p = S.cpos,
    x0 = p && p.x,
    y0 = p && p.y;
  INT.bump = true;
  try {
    roomStep(dt);
  } finally {
    INT.bump = false;
  }
  if (p && S.cpos === p) {
    const dx = p.x - x0,
      dy = p.y - y0;
    if (Math.abs(dx) + Math.abs(dy) > 0.05) INT.dir = [dx, dy];
  }
  if (p && horseRiding()) horseTrack(x0, y0);
}
/* dungeons (v3.198), the big farm buildings (v3.197) and the airship's decks (v3.190) walk the isometric way while
   the step runs; climbing the ship's ladder (v3.191) or through its hatch (v3.190) takes the place of a step */
function roomStep(dt) {
  let iso = null;
  if (IM && !IM.iso) {
    if (IM.dungeon) iso = 'dun';
    else if (IM.isoBig) iso = 'big';
  }
  if (iso) IM.iso = iso;
  try {
    if (shipLadderClimb() || shipDeckStep(dt)) return;
    isoSteer(dt);
  } finally {
    if (iso) IM.iso = undefined;
  }
}
/* on the airship's decks: the hatch, then the isometric walk */
function shipDeckStep(dt) {
  if (!(IM && IM.isoShip && !IM.iso && !IM.isoHome)) return shipHatchClimb();
  IM.iso = 'ship';
  try {
    if (!shipHatchClimb()) isoSteer(dt);
  } finally {
    IM.iso = undefined;
  }
  return true;
}
/* the walk itself; afterwards the way Vesh last moved (for throwing a stone, v3.57) and the stone's cooldown */
function castleWalk(dt) {
  const p = S.cpos,
    ox = p.x,
    oy = p.y;
  castleStep(dt);
  if (S.scene === 'castle' && S.cpos) {
    const dx = S.cpos.x - ox,
      dy = S.cpos.y - oy,
      L = Math.hypot(dx, dy);
    if (L > 0.2) S.lastDir = { x: dx / L, y: dy / L };
  }
  if (stoneCd > 0) stoneCd -= dt;
}
/* one step of walking in a room: the people move, the keys or stick move the hero, and walking into something
   uses it */
function castleStep(dt) {
  const w = S.world,
    p = S.cpos;
  if (!S.paused && !S.lock) wanderNPCs(dt);
  if (S.paused || S.dlg || S.cut || S.lock) {
    w.moving = false;
    return;
  }
  if (S.flags.solo && soloTick(dt)) return;
  let vx = 0,
    vy = 0;
  if (keys.arrowleft || keys.a) vx -= 1;
  if (keys.arrowright || keys.d) vx += 1;
  if (keys.arrowup || keys.w) vy -= 1;
  if (keys.arrowdown || keys.s) vy += 1;
  if (steer) {
    const L = Math.hypot(steer.x, steer.y);
    if (L > 5) {
      vx = steer.x / L;
      vy = steer.y / L;
    }
  }
  const L = Math.hypot(vx, vy);
  w.moving = L > 0;
  if (!L) return;
  vx /= L;
  vy /= L;
  const sp =
    (S.flags.solo && S.sneak ? 28 : 60) *
    dt *
    (horseRiding() ? 1.7 * horseMul() : 1) *
    (IM && IM.dungeon && S.scene === 'castle' ? 0.66 : 1);
  const ox = p.x,
    oy = p.y,
    nx = p.x + vx * sp,
    ny = p.y + vy * sp;
  let moved = false;
  if (cwalk(nx, p.y)) {
    p.x = nx;
    moved = true;
  }
  if (cwalk(p.x, ny) && !(ny > p.y && C_BLOCK.has(ctileAt(p.x, ny + 6)))) {
    p.y = ny;
    moved = true;
  }
  if (moved && S.flags) stObj().px += Math.hypot(p.x - ox, p.y - oy);
  if (Math.abs(vx) > 0.2) w.face = vx > 0 ? 1 : -1;
  w.walkT += dt;
  // bump into something: talk, open, rest
  const ax = Math.abs(vx) > Math.abs(vy),
    tx = Math.floor((p.x + (ax ? Math.sign(vx) * 9 : 0)) / CT),
    ty = Math.floor((p.y + (ax ? 0 : Math.sign(vy) * 9)) / CT);
  const key = tx + ',' + ty;
  bumpT += dt;
  if (
    !(tx === Math.floor(p.x / CT) && ty === Math.floor(p.y / CT)) &&
    canUse(tx, ty)
  ) {
    if (key !== bumpKey || bumpT > 1.4) {
      bumpKey = key;
      bumpT = 0;
      w.moving = false;
      interact(tx, ty);
      return;
    }
  } else if (moved) bumpKey = '';
  if (ctileAt(p.x, p.y) === 'E') {
    if (S.flags.solo && !IM.parent) {
      p.x = ox;
      p.y = oy;
      if (performance.now() - (S.soloSayT || 0) > 2500) {
        S.soloSayT = performance.now();
        say('Vesh can’t leave town alone. Choose Return to bed when the night’s work is done.');
      }
      return;
    }
    leaveCastle();
    return;
  }
  {
    const ct = ctileAt(p.x, p.y),
      ptx = Math.floor(p.x / CT),
      pty = Math.floor(p.y / CT);
    if ((ct === 'U' || ct === 'N') && IM.links) {
      const L = IM.links[ptx + ',' + pty];
      if (L) {
        enterInterior(L.to, { x: L.x * CT + 8, y: L.y * CT + 8 });
        return;
      }
    }
    if (ct === '*') {
      const key = IM.id + ':' + ptx + ',' + pty;
      if (S.lastSaveKey !== key) {
        S.lastSaveKey = key;
        S.lastSave = { map: IM.id, x: ptx * CT + 8, y: pty * CT + 8 };
        say('A save circle. Progress saved, and you can camp here safely.');
        saveGame();
        renderMenu();
      }
    }
    if (ct === 'z') {
      if (!S.flags.lilies) S.flags.lilies = {};
      const k2 = chestKey(ptx, pty);
      if (!S.flags.lilies[k2]) {
        S.flags.lilies[k2] = true;
        drawCastleTex();
        const nl = Object.keys(S.flags.lilies).length;
        showDialog(
          [`Picked a Frost Lily! (${Math.min(nl, 3)} of 3)`].concat(
            nl >= 3 && !S.flags.hermitDone ? ['The hermit on the Icy Ledges wanted these.'] : []
          )
        );
        saveGame();
        return;
      }
    }
    if (moved) {
      S.pdist = (S.pdist || 0) + Math.hypot(p.x - ox, p.y - oy);
      while (S.pdist >= CT * 2) {
        S.pdist -= CT * 2;
        poisonStep();
      }
    }
    if (IM.enc && moved && ct !== '*' && S.world.enc) {
      S.cdist = (S.cdist || 0) + Math.hypot(p.x - ox, p.y - oy);
      while (S.cdist >= CT) {
        S.cdist -= CT;
        S.cdanger = (S.cdanger == null ? 16 : S.cdanger) - 1;
        if (S.cdanger <= 0) {
          S.cdanger = 12 + Math.floor(Math.random() * 12);
          dungeonEncounter(pick(IM.enc));
          return;
        }
      }
    }
  }
  const rn = roomName();
  if (rn !== S.croom) {
    S.croom = rn;
    renderMenu();
  }
}
function interact(tx, ty) {
  const n = npcAt(tx, ty);
  if (n) {
    const lines = n.talk();
    if (lines) showDialog(lines);
    return;
  }
  const t = CASTLE[ty][tx],
    k = tx + ',' + ty;
  if (t === 'd') {
    const D = (IM.doors || {})[k];
    if (!D) return;
    if (S.flags.solo) {
      if (D.inn) {
        askChoice('Back at the inn. Slip into bed and end the night?', ['Return to bed', 'Not yet']).then(c => {
          if (c === 0) endSolo('Vesh slips back under the covers.');
        });
        return;
      }
      if (D.house) return tryHouse(k);
      return say('Shuttered and dark for the night.');
    }
    if (D.shop) return openShop(D.shop);
    if (D.inn) return innEnter(k);
    if (D.guild) return enterInterior('guild');
    if (D.to) return enterInterior(D.to);
    if (D.house) return showDialog(D.house);
    return;
  }
  if (t === 'J') return openGuild(false);
  if (t === 'Z') return showDialog(pick(IM.books || [['Rows of dusty books.']]));
  if (t === 'M') return showDialog((IM.lore || {})[k] || ['Faded carvings cover the stone.']);
  if (t === 'X') return showDialog(IM.rubble || ['A wall of fused rubble blocks the way.']);
  if (t === 'L') return showDialog(['The vault door is locked tight. The lock bears the royal crest.']);
  if (t === 'w') return showDialog(['Through the window you can see the village rooftops.']);
  if (t === 'K') return showDialog(['Racks of spears and polished swords for the castle guard.']);
  if (t === 'Q' || t === 'q') return showDialog(["The King's own bed. Best not to nap in it."]);
  if ((t === 'B' || t === 'b') && S.flags.solo) {
    noiseBurst(0.25);
    return say('Someone is asleep there. Best not.');
  }
  if (t === 'B' || t === 'b') return showDialog(['A soft guest bed. The party lies down to rest…'], guestRest);
  if (t === 'c' || t === 'C') {
    const C = CHESTS[k],
      ck = chestKey(tx, ty);
    if (S.flags.chests[ck]) return showDialog(['The chest is empty.']);
    if (typeof SND !== 'undefined') SND.fx('chest');
    if (C.loot || C.quest) return openLootChest(C, ck);
    if (C.grand && !S.flags.sentinel) return vaultFight();
    let msg;
    if (C.flag) {
      S.flags[C.flag] = true;
      msg = C.msg;
    } else if (C.gear) {
      S.bag[C.gear] = (S.bag[C.gear] || 0) + 1;
      msg = `Found ${GEAR[C.gear].name}!`;
    } else if (C.gil) {
      S.gil += C.gil;
      msg = `Found ${fmtG(C.gil)}!`;
    } else {
      S.items[C.item] = (S.items[C.item] || 0) + C.n;
      msg = `Found ${C.n > 1 ? C.n + ' ' : 'a '}${ITEMS[C.item].name}${C.n > 1 ? 's' : ''}!`;
    }
    S.flags.chests[ck] = true;
    drawCastleTex();
    saveGame();
    renderMenu();
    return showDialog([msg].concat(C.gear ? ['Equip it from the Party menu.'] : []));
  }
}
function vaultFight() {
  showDialog(["The sentinel's eyes flare blue!", '“INTRUDERS IN THE ROYAL VAULT. REMOVING.”'], async () => {
    S.battleReturn = 'castle';
    for (let i = 0; i < 2; i++) {
      flash('#86b4f2', 140);
      await sleep(170);
    }
    startBattle(['wardorb', 'sentinel', 'wardorb']);
    flash('#000000', 450);
  });
}
async function guestRest() {
  const rw = await restWhen('A soft bed.');
  if (!rw) return;
  S.resting = true;
  await addFx(1600, (c, p) => {
    const a = p < 0.3 ? p / 0.3 : p > 0.75 ? (1 - p) / 0.25 : 1;
    c.fillStyle = `rgba(6,6,24,${a * 0.85})`;
    c.fillRect(0, 0, W, H);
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
  say(rw === 'night' ? 'Up again at nightfall. HP and MP fully restored.' : 'Well rested. HP and MP fully restored.');
  saveGame();
}
function enterCastle(pos) {
  enterInterior('castle', pos);
}
function leaveCastle() {
  if (IM && IM.parent) return enterInterior(IM.parent, IM.parentPos);
  S.scene = 'map';
  stage.classList.remove('castle');
  stage.classList.add('map');
  S.world.townLock = true;
  {
    const tx = Math.floor(S.world.x / TS),
      ty = Math.floor(S.world.y / TS),
      opts = [
        [0, 1],
        [-1, 0],
        [1, 0],
        [0, -1],
      ];
    if (IM && IM.id === 'village' && WORLD.castle)
      opts.sort((a, b) => Math.abs(tx + a[0] - WORLD.castle.x) - Math.abs(tx + b[0] - WORLD.castle.x));
    for (const [dx, dy] of opts) {
      const t = WORLD.at(tx + dx, ty + dy);
      if (!BLOCKED.has(t) && !ENTRANCES.has(t) && t !== T_PORT) {
        S.world.x = (tx + dx) * TS + TS / 2;
        S.world.y = (ty + dy) * TS + TS / 2;
        S.world.townLock = false;
        break;
      }
    }
  }
  if (IM && IM.id === 'farm') outsideHomestead(); /* its picture covers several tiles (world/3190) */
  say((IM && IM.out) || 'You step back out into the fields.');
  renderMenu();
  saveGame();
}
function toCastle(msg) {
  for (const h of S.heroes)
    Object.assign(h, {
      atb: 0,
      ready: false,
      queued: false,
      defend: false,
      guard: false,
      protect: 0,
      haste: 0,
      shell: 0,
      regen: 0,
      dx: 0,
      dy: 0,
      flash: 0,
      cast: null,
      coverHit: false,
      confuse: false,
      ptick: 0,
    });
  Object.assign(S, {
    scene: 'castle',
    over: false,
    busy: false,
    menu: null,
    actQ: [],
    readyQ: [],
    fx: [],
    parts: [],
    onContinue: null,
  });
  $('over').hidden = true;
  bannerEl.hidden = true;
  popsEl.innerHTML = '';
  stage.classList.remove('map');
  stage.classList.add('castle');
  drawCastleTex();
  if (msg) say(msg);
  renderMenu();
  saveGame();
}
// #endregion
