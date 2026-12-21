/* ---------- v2.6: Gravemaw the Earth Dragon, and Ironhold's Royal Hall ---------- */
MON.earthicon = {
  ...MON.frosticon,
  name: 'Gravemaw',
  pal: { h: '#e8dcc0', B: '#7a6040', b: '#c8b080', e: '#7aff5a', t: '#ffffff', m: '#4a3a24', M: '#5a4a30' },
};
Object.assign(GEAR, {
  wyrmscale: { name: 'Dragonscale Mail', slot: 'body', who: ['fighter', 'thief'], def: 34, mdef: 16, price: 18000 },
});
Object.assign(NPCSPR, {
  dwarfking: { pal: VPAL({ h: '#ffd34a', b: '#e8e8f0', t: '#a82a2a', B: '#ffd34a', p: '#3a2418' }), map: VMAP.dwarf },
  dwarfqueen: { pal: VPAL({ h: '#ffd34a', b: '#c8902a', t: '#6a48b0', B: '#ffd34a', p: '#4a3a5a' }), map: VMAP.dwarf },
});
function royalAudience() {
  const f = S.flags;
  showDialog(
    [
      'King Durgan: Heroes! Gravemaw buried us alive for a full season. Our tunnels were caving in and the grain stores were nearly empty.',
      'Queen Sigrun: And you broke the dragon and opened the road! Every hearth in Ironhold is singing your names tonight.',
      'King Durgan: A debt like that deserves more than gold. It deserves the greatest secret of our kingdom.',
      'King Durgan: Five hundred years ago the Sky Folk sailed above the clouds in ships of oak and skystone. They came down the Sky Road to trade with us.',
      'Queen Sigrun: When the Ember Dragon burned their fleet, one ship escaped: the Aurora. Captain Seren flew her down the Sky Road, and our ancestors sealed the stone behind her.',
      'King Durgan: Seren’s last words were, “Wake her when the sky is clear of fire.” You slew the Ember Dragon. The sky is clear.',
      'Queen Sigrun: And that Earthheart you carry is the key. Ground into powder, it burns hot enough to break the sealing stone.',
      'King Durgan: Forgemaster Brannoc! Bring your heartfire powder. To the Sky Road, all of you!',
    ],
    () => {
      f.audience = true;
      enterInterior('ironhold', { x: 16 * CT + 8, y: 10 * CT + 8 });
      blastSequence();
    }
  );
}
MAPS.ironhall = {
  id: 'ironhall',
  name: 'Royal Hall of Ironhold',
  w: 24,
  h: 16,
  pal: DD_PAL.ironhold,
  parent: 'ironhold',
  parentPos: { x: 16 * CT + 8, y: 21 * CT + 8 },
  entry: { x: 12 * CT + 8, y: 14 * CT + 8 },
  hello: 'The Royal Hall of Ironhold. Torchlight glints on gold and polished stone.',
  leave: 'Leave the Royal Hall',
  rooms: [
    { n: 'Royal Bedchamber', x0: 1, y0: 1, x1: 5, y1: 6 },
    { n: 'Throne Room', x0: 7, y0: 1, x1: 17, y1: 10 },
    { n: 'Royal Treasury', x0: 19, y0: 1, x1: 22, y1: 6 },
    { n: 'Entrance Hall', x0: 7, y0: 11, x1: 17, y1: 14 },
  ],
  chests: { '20,1': { item: 'elixir', n: 2 }, '22,1': { gil: 8000 }, '22,5': { item: 'remedy', n: 3 } },
  build() {
    const g = gridFill(this.w, this.h, '#'),
      set = (x, y, c) => {
        g[y][x] = c;
      },
      rect = (x0, y0, x1, y1, c) => {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c);
      };
    rect(1, 1, 5, 6, 'y');
    rect(7, 1, 17, 10, 'y');
    rect(19, 1, 22, 6, 'y');
    rect(7, 11, 17, 14, 'y');
    set(6, 3, 'D');
    set(18, 3, 'D');
    for (let y = 2; y <= 14; y++) set(12, y, 'r');
    set(11, 2, 'T');
    set(13, 2, 'T');
    for (const [x, y] of [
      [9, 4],
      [15, 4],
      [9, 8],
      [15, 8],
    ])
      set(x, y, 'P');
    for (const x of [3, 9, 15, 21]) set(x, 0, 'n');
    for (const [x, y] of [
      [7, 1],
      [17, 1],
      [7, 14],
      [17, 14],
      [1, 6],
      [19, 6],
    ])
      set(x, y, 'p');
    set(2, 2, 'Q');
    set(2, 3, 'q');
    set(3, 2, 'Q');
    set(3, 3, 'q');
    set(5, 1, 't');
    set(1, 1, 't');
    for (const k in this.chests) {
      const [x, y] = k.split(',').map(Number);
      set(x, y, 'c');
    }
    set(12, 15, 'E');
    return g;
  },
  npcs: [
    {
      x: 11,
      y: 2,
      spr: 'dwarfking',
      talk: () => {
        const f = S.flags;
        if (!f.audience && !f.blasted) {
          royalAudience();
          return null;
        }
        {
          const bl = bloodKingLines('King Durgan');
          if (bl) return bl;
        }
        return [
          'King Durgan: The Aurora is yours, friends. Fly her well, and come home to Ironhold whenever you like.',
          'King Durgan: The Rune Hall and the Training Hall are open to you, free of any royal tax. Ha!',
        ];
      },
    },
    {
      x: 13,
      y: 2,
      spr: 'dwarfqueen',
      talk: () => {
        const f = S.flags;
        if (!f.audience && !f.blasted) {
          royalAudience();
          return null;
        }
        if (!f.queenGift) {
          f.queenGift = true;
          S.bag.ribbon = (S.bag.ribbon || 0) + 1;
          saveGame();
          return [
            'Queen Sigrun: Before you go, take this. A Warding Sash, woven by my grandmother.',
            'Queen Sigrun: No poison, curse or stone will touch whoever wears it.',
            'Received the Warding Sash!',
          ];
        }
        return ['Queen Sigrun: Ironhold owes you its life. Our doors are always open.'];
      },
    },
    {
      x: 10,
      y: 12,
      spr: 'dwarf',
      talk: () => [
        'Royal Guard: Bow when you reach the thrones. Or don’t. Their Majesties are in a forgiving mood today.',
      ],
    },
    { x: 14, y: 12, spr: 'dwarf', talk: () => ['Royal Guard: The King hasn’t smiled like that in forty years.'] },
    {
      x: 3,
      y: 5,
      spr: 'dwarfgirl',
      wander: [1, 4, 5, 6],
      talk: () => ['Royal Maid: Their Majesties’ bedchamber. Mind the furs, they’re older than I am.'],
    },
    {
      x: 20,
      y: 4,
      spr: 'dwarfelder',
      talk: () => [
        'Royal Treasurer: The Queen says the treasury chests are yours. Don’t tell the King how much is in them.',
      ],
    },
  ],
};
