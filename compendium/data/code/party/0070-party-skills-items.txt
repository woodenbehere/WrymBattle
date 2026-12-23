/* ---------- party, skills, items ---------- */
const CL = {
  fighter: {
    name: 'Garrick',
    cls: 'Fighter',
    hp: 1480,
    mp: 0,
    spd: 9,
    str: 64,
    mag: 8,
    phys: 0.8,
    spLabel: 'Arts',
    skills: ['rage', 'guard'],
  },
  thief: {
    name: 'Vesh',
    cls: 'Thief',
    hp: 1040,
    mp: 0,
    spd: 15,
    str: 40,
    mag: 10,
    spLabel: 'Tricks',
    skills: ['steal', 'mug'],
  },
  white: {
    name: 'Ilse',
    cls: 'Cleric',
    hp: 880,
    mp: 200,
    spd: 8,
    str: 18,
    mag: 56,
    spLabel: 'White Magic',
    skills: ['cure', 'cureall', 'protect', 'revive'],
  },
  black: {
    name: 'Morrow',
    cls: 'Sorcerer',
    hp: 790,
    mp: 130,
    spd: 8,
    str: 16,
    mag: 72,
    spLabel: 'Black Magic',
    skills: ['flame', 'frost', 'thunder'],
  },
  summoner: {
    name: 'Senna',
    cls: 'Summoner',
    hp: 840,
    mp: 230,
    spd: 7,
    str: 20,
    mag: 64,
    spLabel: 'Summon',
    skills: ['undine', 'sylph', 'golem'],
  },
};
// #region SK: see ../data/0060-sk.js
/* SK: see ../data/0060-sk.js */
const ITEMS = {
  potion: { name: 'Potion', t: 'ally', d: 'Restore 500 HP' },
  hipotion: { name: 'Greater Potion', t: 'ally', d: 'Restore 1500 HP' },
  ether: { name: 'Mana Tonic', t: 'mp', d: 'Restore 60 MP' },
  feather: { name: 'Life Feather', t: 'ko', d: 'Revive with 30% HP' },
  elixir: { name: 'Elixir', t: 'ally', d: 'Fully restore HP and MP' },
  tent: { name: 'Tent', t: 'camp', d: 'Camp on the world map to restore all HP and MP' },
};
const ORDER = ['fighter', 'thief', 'white', 'black', 'summoner'];
const ROW0 = { fighter: 'front', thief: 'front', white: 'back', black: 'back', summoner: 'back' };
const homeX = h => (h.row === 'front' ? 192 : 216) + (h.i % 2) * 8;
const LB = {
  fighter: { name: 'Meteor Cleave', d: 'Leap and cleave for massive damage' },
  thief: { name: 'Shadow Flurry', d: 'Six quick strikes and a sure steal' },
  white: { name: "Seraph's Grace", d: 'Revive, fully heal and Bulwark all' },
  black: { name: 'Nova', d: 'Overwhelming non-elemental blast' },
  summoner: { name: 'Thalassa', d: 'Abyssal Wave: huge water damage' },
};

/** @type {GameState} */
let S = null,
  kb = false;
function newGame(noBattle) {
  if (!noBattle) saveFresh = true; /* a different game: the slot's old copies go with its first save */
  const mode = S ? S.mode : 'wait';
  const auto = S
    ? S.auto
    : { on: false, strat: 'balanced', who: Object.fromEntries(ORDER.map(k => [k, true])), habit: {} };
  S = {
    t: S ? S.t : 0,
    mode,
    auto,
    paused: false,
    scene: 'battle',
    log: [],
    items: {
      potion: 4,
      hipotion: 0,
      ether: 2,
      feather: 2,
      elixir: 0,
      tent: 3,
      antidote: 2,
      goldneedle: 1,
      remedy: 0,
      xpotion: 0,
      hiether: 0,
      megalixir: 0,
    },
    parts: [],
    fx: [],
    heroes: ORDER.map((k, i) => ({
      key: k,
      ...CL[k],
      maxhp: CL[k].hp,
      maxmp: CL[k].mp,
      i,
      atb: k === 'thief' ? 94 : rnd(15, 65),
      ready: false,
      queued: false,
      ko: false,
      defend: false,
      guard: false,
      protect: 0,
      dx: 0,
      flash: 0,
      cast: null,
      row: ROW0[k],
      limit: 0,
      dy: 0,
      x: 0,
      y: 55 + i * 19,
    })),
    world: {
      x: WORLD.start.x,
      y: WORLD.start.y,
      danger: 16,
      enc: true,
      face: -1,
      dist: 0,
      walkT: 0,
      steps: 0,
      moving: false,
      camping: false,
      lastLand: 'peak',
      place: '',
    },
  };
  if (WORLD && ((WORLD.isle && WORLD.isle.up) || WORLD.portUp)) buildWorld();
  for (const h of S.heroes) initHero(h);
  S.gil = 300;
  S.bag = {};
  S.wyrmDone = false;
  S.flags = { chests: {} };
  S.quests = {};
  S.kills = {};
  S.dragon = makeEnemy('wyrm');
  S.foes = [S.dragon];
  buildParty();
  if (!noBattle) startBattle('wyrm');
}
// #endregion
