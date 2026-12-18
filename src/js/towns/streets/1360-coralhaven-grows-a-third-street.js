/* ================= v3.216: Coralhaven grows a third street — four houses to slip into at night, with the shops mixed in among them ================= */
{
  const M = MAPS.coralhaven,
    b9 = M.build;
  M.h = 26;
  M.entry = { x: 15 * CT, y: 24 * CT + 8 };
  M.build = function () {
    const g0 = b9.call(this),
      W2 = this.w,
      g = [];
    for (let y = 0; y < 26; y++) g.push(y < 17 ? g0[y].slice() : Array(W2).fill('g'));
    const set = (x, y, c) => {
      if (g[y] && x >= 0 && x < W2) g[y][x] = c;
    };
    for (let y = 17; y < 26; y++) {
      set(14, y, 's');
      set(15, y, 's');
    }
    for (let x = 1; x < W2 - 1; x++) set(x, 23, 's');
    set(14, 25, 'E');
    set(15, 25, 'E');
    const B = this.buildings,
      find = (x, y) => B.find(b => b.x === x && b.y === y);
    /* the top street: weapons, a house, the stores, a house */
    const a1 = find(8, 2);
    if (a1) {
      a1.sign = null;
      a1.roof = '#d8806a';
    }
    const a2 = find(23, 2);
    if (a2) {
      a2.sign = null;
      a2.roof = '#6a9ab8';
    }
    /* the new south street: a house, the armoury, a house, the reef library */
    const C = [
      { x: 2, y: 18, w: 5, h: 5, door: 4, roof: '#e8a07a' },
      { x: 8, y: 18, w: 5, h: 5, door: 10, roof: '#f0a07a', sign: 'armor' },
      { x: 17, y: 18, w: 5, h: 5, door: 19, roof: '#7ab89a' },
      { x: 23, y: 18, w: 5, h: 5, door: 25, roof: '#7a5ab0', sign: 'magic' },
    ];
    for (const b of C) {
      if (!find(b.x, b.y)) B.push(b);
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) set(x, y, 'H');
      set(b.door, b.y + b.h - 1, 'd');
    }
    return g;
  };
  M.grid = null;
  const D = M.doors;
  D['10,6'] = { house: ['A net-mender’s cottage. Floats and cork bobbers hang by the door.'] };
  D['25,6'] = { house: ['A coral-carver’s home. Pink dust on the step.'] };
  D['4,22'] = { house: ['A pearl diver’s house. Nets and shells hang everywhere.'] };
  D['19,22'] = { house: ['The door is locked. Someone inside is singing sea shanties.'] };
  D['10,22'] = { shop: 'carmor', toShop: 'shop_coralhaven_carmor' };
  D['25,22'] = { shop: 'cmagic', toShop: 'shop_coralhaven_cmagic' };
  if (MAPS.shop_coralhaven_carmor) MAPS.shop_coralhaven_carmor.parentPos = { x: 10 * CT + 8, y: 23 * CT + 8 };
  if (MAPS.shop_coralhaven_cmagic) MAPS.shop_coralhaven_cmagic.parentPos = { x: 25 * CT + 8, y: 23 * CT + 8 };
  if (S && S.scene === 'castle' && IM === M) {
    M.grid = M.build();
    CASTLE = M.grid;
    CH = M.h;
  }
  M.npcs.push({
    x: 6,
    y: 24,
    spr: 'woman2',
    wander: [2, 23, 12, 24],
    talk: () => [
      'Netmaker: The south street’s new. The old harbour wall came down in a storm, so we built houses where it stood.',
    ],
  });
}
