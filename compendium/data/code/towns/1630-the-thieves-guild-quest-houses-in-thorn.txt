/* v3.103: the thieves' guild quest houses in Thornwick and Highmere became Hero's Diners, so each town gets a new cottage
   and the quest item moves into it */
function addCottage(id, b, text) {
  const M = MAPS[id];
  if (!M) return;
  const b0 = M.build;
  M.build = function () {
    const g = b0.call(this);
    for (let y = b.y; y < b.y + b.h; y++)
      for (let x = b.x; x < b.x + b.w; x++) if (g[y] && g[y][x] != null) g[y][x] = 'H';
    g[b.y + b.h - 1][b.door] = 'd';
    if (!this.buildings.some(o => o.x === b.x && o.y === b.y)) this.buildings.push(Object.assign({}, b));
    return g;
  };
  (M.doors || (M.doors = {}))[b.door + ',' + (b.y + b.h - 1)] = { house: text };
  M.grid = null;
  const inside = n => n.x >= b.x && n.x < b.x + b.w && n.y >= b.y && n.y <= b.y + b.h;
  for (const L of [M.npcs, M.night])
    for (const n of L || [])
      if (inside(n)) {
        n.x = b.door + (n.x < b.door ? -2 : 2);
        n.y = b.y - 2;
      }
}
addCottage('town', { x: 18, y: 12, w: 4, h: 4, door: 19, roof: '#8a6a3a' }, [
  'A farmer’s cottage by the fields. It smells of fresh bread.',
]);
addCottage('highmere', { x: 8, y: 12, w: 4, h: 4, door: 9, roof: '#4a6a9a' }, [
  'A magus’s cottage. Books are stacked to the ceiling, and a teapot pours itself.',
]);
delete QUEST_SPOT['h_town_5_13'];
delete QUEST_SPOT['h_highmere_4_14'];
QUEST_SPOT['h_town_19_15'] = { q: 1, item: 'ledger', name: 'Mayor’s Ledger' };
QUEST_SPOT['h_highmere_9_15'] = { q: 3, item: 'scroll', name: 'Moonlit Scroll' };
