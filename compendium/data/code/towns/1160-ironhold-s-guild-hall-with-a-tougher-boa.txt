/* ---------- v3.62: Ironhold's guild hall, with a tougher board of its own ---------- */
QUESTS.push(
  {
    id: 'iron_crawlers',
    board: 'iron',
    name: 'Tunnel Crawlers',
    desc: 'Deep Crawlers chew through the mine’s timbers. Defeat 6.',
    kind: 'crawler',
    n: 6,
    rank: 0,
    rew: { gil: 1500, exp: 800, items: { xpotion: 2 } },
  },
  {
    id: 'iron_moles',
    board: 'iron',
    name: 'Undermined',
    desc: 'Burrow Moles keep collapsing the lower tunnels. Defeat 5.',
    kind: 'mole',
    n: 5,
    rank: 0,
    rew: { gil: 1800, exp: 900, items: { hiether: 2 } },
  },
  {
    id: 'iron_spiders',
    board: 'iron',
    name: 'Crystal Thieves',
    desc: 'Crystal Spiders are stripping the Galleries bare. Defeat 6.',
    kind: 'spider',
    n: 6,
    rank: 1,
    rew: { gil: 2600, exp: 1200, gear: 'ironring' },
  },
  {
    id: 'iron_shades',
    board: 'iron',
    name: 'Shades on the Sky Road',
    desc: 'Gloom Shades haunt the Old Sky Road. Defeat 6.',
    kind: 'shade',
    n: 6,
    rank: 1,
    rew: { gil: 3200, exp: 1500, items: { elixir: 2 } },
  },
  {
    id: 'iron_yetis',
    board: 'iron',
    name: 'Yeti Hunt',
    desc: 'Mountain Yetis raid the dwarf caravans on Frostfang. Defeat 3.',
    kind: 'yeti',
    n: 3,
    rank: 1,
    rew: { gil: 3000, exp: 1400, gear: 'frostward' },
  },
  {
    id: 'iron_slugs',
    board: 'iron',
    name: 'Molten Menace',
    desc: 'Magma Slugs are melting the deep rails. Defeat 5.',
    kind: 'slug',
    n: 5,
    rank: 2,
    rew: { gil: 4500, exp: 2200, gear: 'magusring' },
  },
  {
    id: 'iron_golems',
    board: 'iron',
    name: 'Rogue Golems',
    desc: 'Wild Golems smash anything that moves on Frostfang. Defeat 4.',
    kind: 'golem',
    n: 4,
    rank: 2,
    rew: { gil: 4000, exp: 2000, gear: 'giantbelt' },
  },
  {
    id: 'iron_panthers',
    board: 'iron',
    name: 'Night Prowlers',
    desc: 'Shadow Panthers stalk the forests after dark. Defeat 3.',
    kind: 'n_panther',
    n: 3,
    rank: 2,
    rew: { gil: 6000, exp: 3000, items: { megalixir: 1 } },
  },
  {
    id: 'iron_lions',
    board: 'iron',
    name: 'The Dusk Lions',
    desc: 'Dusk Lions hunt the grass and sands by night. Defeat 3.',
    kind: 'n_lion',
    n: 3,
    rank: 3,
    rew: { gil: 9000, exp: 4000, items: { megalixir: 2 }, gear: 'heroring' },
  }
);
const gBoard = () => (S.scene === 'castle' && IM && IM.id === 'ironguild' ? 'iron' : 'main');
MAPS.ironguild = {
  id: 'ironguild',
  name: 'Ironhold Guild Hall',
  w: 14,
  h: 10,
  entry: { x: 7 * CT, y: 8 * CT + 8 },
  hello:
    'Ironhold’s guild hall. Dwarven miners swap tales over stone mugs, and the board is thick with deep-tunnel bounties.',
  parent: 'ironhold',
  parentPos: { x: 29 * CT + 8, y: 23 * CT + 8 },
  pal: DD_PAL.ironhold,
  build() {
    return MAPS.guild.build.call(this);
  },
  doors: {},
  npcs: [
    {
      x: 3,
      y: 2,
      spr: 'dwarfelder',
      talk: () => {
        showDialog(
          [
            'Guildmaster Torva: So you’re the ones who broke Gravemaw. The surface board is for beginners.',
            'Guildmaster Torva: Down here the bounties bite back, and they pay like it. Pick your work from the board.',
          ],
          () => openGuild(false)
        );
        return null;
      },
    },
    {
      x: 10,
      y: 5,
      spr: 'dwarf',
      talk: () => ['Miner: Crystal Spiders turn you to stone with a look. Bring Stonebalm, or a Warding Sash.'],
    },
    {
      x: 5,
      y: 6,
      spr: 'dwarfsmith',
      talk: () => ['Smith: The Dusk Lions only come out at night. Big as a cart, and twice as mean.'],
    },
    {
      x: 8,
      y: 7,
      spr: 'dwarfgirl',
      wander: [1, 7, 12, 8],
      talk: () => ['Dwarf: Bounties from either board count toward your rank, you know.'],
    },
  ],
};
{
  const b0 = MAPS.ironhold.build;
  MAPS.ironhold.build = function () {
    const g = b0.call(this);
    const B = { x: 27, y: 20, w: 5, h: 3, door: 29, roof: '#7a5a2a', wall: '#a89a88', sign: 'guild' };
    if (!this.buildings.some(b => b.x === B.x && b.y === B.y)) this.buildings.push(B);
    for (let y = B.y; y < B.y + B.h; y++) for (let x = B.x; x < B.x + B.w; x++) g[y][x] = 'H';
    g[B.y + B.h - 1][B.door] = 'd';
    return g;
  };
}
MAPS.ironhold.doors['29,22'] = { to: 'ironguild' };
{
  const bryn = MAPS.ironhold.npcs.find(n => n.x === 29 && n.y === 20);
  if (bryn) {
    bryn.x = 25;
    bryn.y = 20;
  }
}
