/* data: STOWNS — plain values only, moved out of towns/streets/2610-every-town-at-street-level.js (which uses it) so the logic there reads on its own */
const STOWNS = {
  coralhaven: { entry: 'quay', scenes: ['quay', 'chapel', 'north', 'south'], theme: 'coral', outdoor: 1 },
  village: {
    entry: 'v_square',
    theme: 'village',
    outdoor: 1,
    hatch: { scene: 'v_west', x: 24, y: 132 },
    scenes: {
      v_west: {
        name: 'Market Row',
        rect: [0, 0, 13, 26],
        right: 'v_square',
        doors: [
          { k: '4,6', x: 36, kind: 'weapon' },
          { k: '10,6', x: 98, kind: 'armor' },
          { k: '4,19', x: 160, kind: 'item' },
          { k: '10,19', x: 224, kind: 'inn' },
        ],
      },
      v_square: {
        name: 'Valemont Green',
        rect: [13, 0, 21, 26],
        left: 'v_west',
        right: 'v_east',
        bottom: 'leave',
        doors: [{ k: '16,6', x: 128, kind: 'guild', big: 1 }],
      },
      v_east: {
        name: 'Mill Lane',
        rect: [21, 0, 34, 26],
        left: 'v_square',
        doors: [
          { k: '23,6', x: 36, kind: 'magic' },
          { k: '29,6', x: 98, kind: 'house', v: 0 },
          { k: '22,19', x: 160, kind: 'diner' },
          { k: '28,19', x: 224, kind: 'house', v: 1 },
        ],
      },
    },
    folk: ['farmer', 'granny', 'girl', 'sweeper', 'vendor'],
    lines: [
      'Villager: Valemont’s quiet since the dragon fell. Quiet is good.',
      'Villager: The miller says the wind’s turned. Rain by evening.',
      'Villager: Have you tried the diner? The pie is honest.',
    ],
  },
  town: {
    entry: 't_lane',
    theme: 'farm',
    outdoor: 1,
    hatch: { scene: 't_lane', x: 226, y: 130 },
    scenes: {
      t_main: {
        name: 'Thornwick Row',
        rect: [0, 0, 24, 9],
        right: 't_lane',
        doors: [
          { k: '4,6', x: 52, kind: 'item' },
          { k: '9,5', x: 128, kind: 'barn', v: 0 },
          { k: '15,6', x: 204, kind: 'inn' },
        ],
      },
      t_lane: {
        name: 'Thornwick Green',
        rect: [0, 9, 24, 18],
        left: 't_main',
        bottom: 'leave',
        doors: [
          { k: '5,13', x: 70, kind: 'diner' },
          { k: '19,15', x: 196, kind: 'house', v: 2 },
        ],
      },
    },
    folk: ['farmer', 'granny', 'girl', 'sweeper'],
    lines: [
      'Farmer: Thornwick grows the best turnips on the island. Ask anyone. Ask the turnips.',
      'Farmer: Harvest’s in. Now we just pray for no more dragons.',
    ],
  },
  ironhold: {
    entry: 'i_plaza',
    theme: 'dwarf',
    outdoor: 0,
    hatch: { scene: 'i_east', x: 226, y: 132 },
    scenes: {
      i_north: {
        name: 'The Sky Road',
        rect: [0, 0, 34, 8],
        right: 'i_west',
        doors: [
          { k: '3,3', x: 30, kind: 'house', v: 0 },
          { k: '7,3', x: 78, kind: 'house', v: 1 },
          { k: '26,3', x: 180, kind: 'house', v: 2 },
          { k: '30,3', x: 228, kind: 'house', v: 3 },
        ],
        skyroad: 1,
      },
      i_west: {
        name: 'Forge Row',
        rect: [0, 8, 13, 26],
        left: 'i_north',
        right: 'i_plaza',
        doors: [
          { k: '5,13', x: 36, kind: 'weapon' },
          { k: '11,13', x: 98, kind: 'armor' },
          { k: '5,18', x: 160, kind: 'magic' },
          { k: '4,22', x: 224, kind: 'diner' },
        ],
        lava: 1,
      },
      i_plaza: {
        name: 'Ironhold Plaza',
        rect: [13, 8, 21, 26],
        left: 'i_west',
        right: 'i_east',
        bottom: 'link:16,24',
        doors: [{ k: '16,20', x: 128, kind: 'hall', big: 1 }],
      },
      i_east: {
        name: 'Anvil Street',
        rect: [21, 8, 34, 26],
        left: 'i_plaza',
        doors: [
          { k: '22,13', x: 36, kind: 'item' },
          { k: '28,13', x: 98, kind: 'inn' },
          { k: '26,19', x: 160, kind: 'dojo' },
          { k: '29,22', x: 224, kind: 'guild' },
        ],
      },
    },
    folk: ['npc:dwarf', 'npc:dwarf2', 'npc:dwarfgirl', 'npc:miner'],
    lines: [
      'Dwarf: Mind the sparks. Everything in Ironhold is either hot, heavy or both.',
      'Dwarf: Five hundred years under stone and still the forges have never gone cold.',
      'Miner: Deepdelve’s busy again. Good ore in the lower galleries.',
    ],
  },
  highmere: {
    entry: 'h_lane',
    theme: 'arcane',
    outdoor: 1,
    hatch: { scene: 'h_main', x: 236, y: 132 },
    scenes: {
      h_main: {
        name: 'Spire Walk',
        rect: [0, 0, 26, 9],
        left: 'h_lane',
        doors: [
          { k: '3,6', x: 36, kind: 'weapon' },
          { k: '8,6', x: 98, kind: 'item' },
          { k: '17,6', x: 160, kind: 'magic' },
          { k: '22,6', x: 224, kind: 'inn' },
        ],
      },
      h_lane: {
        name: 'Highmere Terrace',
        rect: [0, 9, 26, 18],
        right: 'h_main',
        bottom: 'leave',
        doors: [
          { k: '4,14', x: 50, kind: 'diner' },
          { k: '9,15', x: 122, kind: 'house', v: 0 },
          { k: '21,15', x: 206, kind: 'house', v: 1 },
        ],
      },
    },
    folk: ['npc:magus', 'npc:sorceress2', 'npc:kid', 'npc:mage'],
    lines: [
      'Apprentice: Don’t touch the floating lamps. They bite.',
      'Magus: The library holds every spell ever written, and three that were only dreamed.',
    ],
  },
  stormhaven: {
    entry: 's_quay',
    theme: 'storm',
    outdoor: 1,
    hatch: { scene: 's_square', x: 236, y: 132 },
    scenes: {
      s_north: {
        name: 'Rod Street',
        rect: [0, 0, 30, 9],
        right: 's_quay',
        doors: [
          { k: '4,6', x: 32, kind: 'weapon' },
          { k: '10,6', x: 94, kind: 'armor' },
          { k: '19,6', x: 160, kind: 'item' },
          { k: '25,6', x: 224, kind: 'magic' },
        ],
      },
      s_quay: {
        name: 'Storm Quay',
        rect: [0, 9, 14, 18],
        left: 's_north',
        right: 's_square',
        bottom: 'leave',
        doors: [
          { k: '4,14', x: 40, kind: 'inn' },
          { k: '10,14', x: 112, kind: 'guild' },
        ],
        sea: 1,
      },
      s_square: {
        name: 'Thunder Square',
        rect: [14, 9, 30, 18],
        left: 's_quay',
        doors: [
          { k: '19,13', x: 60, kind: 'diner' },
          { k: '25,13', x: 186, kind: 'house', v: 0 },
        ],
      },
    },
    folk: ['sailor', 'fisher', 'sweeper', 'granny'],
    lines: [
      'Sailor: Another storm. There’s always another storm.',
      'Storm-watcher: Count the seconds between the flash and the thunder. Then run.',
    ],
  },
  umbra: {
    entry: 'g_dock',
    theme: 'gloam',
    outdoor: 0,
    scenes: {
      g_west: {
        name: 'Lantern Row',
        rect: [0, 0, 13, 25],
        right: 'g_dock',
        doors: [
          { k: '5,12', x: 36, kind: 'weapon' },
          { k: '10,12', x: 98, kind: 'armor' },
          { k: '5,20', x: 160, kind: 'inn' },
          { k: '11,20', x: 224, kind: 'house', v: 0 },
        ],
      },
      g_dock: {
        name: 'The Chasm Dock',
        rect: [13, 0, 21, 25],
        left: 'g_west',
        right: 'g_east',
        bottom: 'leave',
        doors: [],
        ship: 1,
      },
      g_east: {
        name: 'Whisper Way',
        rect: [21, 0, 34, 25],
        left: 'g_dock',
        doors: [
          { k: '24,12', x: 36, kind: 'item' },
          { k: '29,12', x: 98, kind: 'magic' },
          { k: '23,20', x: 160, kind: 'house', v: 1 },
          { k: '28,20', x: 224, kind: 'house', v: 2 },
        ],
      },
    },
    folk: ['npc:bwiz1', 'npc:bwiz3', 'npc:bwiz4'],
    lines: [
      'Black Wizard: The lanterns never go out. Nobody remembers who lights them.',
      'Black Wizard: Up there they fear the dark. Down here we read by it.',
    ],
  },
};
