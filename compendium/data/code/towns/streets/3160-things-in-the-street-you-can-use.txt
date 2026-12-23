/* v3.272: the things in a street you can use, besides doors and people. When the towns moved to street level (v3.220) only
   people came along: the mine lift in Ironhold, the murals on its Sky Road and the statues outside Coralhaven's chapel
   were left on the old map, where nobody could reach them. */
// #region where they stand, and what each does
/* scene → its fixtures: x along the street, how near you must be, and what using it says */
const mapThing = has => ({
  has,
  use() {
    const n = NPCS.find(has);
    return n ? n.talk() : null;
  },
});
const muralLines = (...at) => () => at.flatMap(k => IRON_LORE[k]);
const ST_FIXED = {
  i_plaza: [{ x: 27, r: 16, ...mapThing(n => n.lift) }],
  i_north: [
    { x: 98, r: 7, use: muralLines('10,7', '12,7') },
    { x: 158, r: 7, use: muralLines('21,7', '23,7') },
    { x: 128, r: 20, use: () => (S.flags.blasted ? ['The old Sky Road. Daylight falls all the way down the shaft.'] : IM.rubble) },
  ],
  chapel: [
    { x: 120, r: 16, ...mapThing(n => n.mon === 'blank' && n.x === JOSEPH_AT[0]) },
    { x: 230, r: 18, ...mapThing(n => n.mon === 'blank' && n.x === MARY_AT[0]) },
  ],
};
/* the fixture beside the hero, if they're standing up against the buildings */
function streetThing() {
  if (ST.y > ST_FLOOR + 22) return null;
  return (ST_FIXED[ST.scene] || []).find(f => Math.abs(f.x - ST.x) <= f.r) || null;
}
// #endregion
// #region painting the lift and the murals into their scenes
/* the mine lift: an iron cage on cables, in the gap beside the Royal Hall. (Painted once, with the street.) */
function paintStreetLift(g, rect, line, lights) {
  const x = 27,
    b = ST_FLOOR + 1;
  rect(x - 15, 26, 30, b - 26, '#120e12'); /* the shaft */
  for (const dx of [-15, 13]) rect(x + dx, 22, 2.4, b - 22, '#6a4a2a');
  rect(x - 17, 20, 35, 4, '#8a6236');
  rect(x - 17, 23, 35, 1, '#4a3018');
  g.strokeStyle = '#8a8a98';
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(x, 31, 5, 0, 7);
  g.stroke();
  for (const dx of [-5, 5])
    line(
      [
        [x + dx, 31],
        [x + dx, 56],
      ],
      0.7,
      '#b8b8c8'
    );
  rect(x - 12, 55, 24, 3, '#a8a8b8'); /* the cage */
  rect(x - 12, 57, 24, 1, '#5a5a6a');
  rect(x - 11, 58, 22, b - 62, '#2a2228');
  for (let i = 0; i <= 5; i++) rect(x - 12 + i * 4.6, 58, 1, b - 62, '#8a8a9a');
  rect(x - 13, b - 5, 26, 4, '#7a5a34');
  rect(x - 13, b - 2, 26, 1.4, '#3a2814');
  rect(x + 8, 70, 1.2, 10, '#c8c8d8'); /* the lever */
  rect(x + 7, 68, 3.2, 3, '#d8403a');
  rect(x - 1.6, 62, 3.2, 4.5, '#ffd34a');
  lights.push([x, 64, 24]);
}
/* the murals' reliefs, two on each pillar of the Sky Road arch */
function paintStreetMurals(rect, line) {
  const gold = '#c8a86a',
    dim = '#8a744a';
  const ship = (x, y) => {
    rect(x - 3, y, 6, 1.4, gold);
    rect(x - 2, y + 1.4, 4, 0.8, dim);
    rect(x - 2.4, y - 3, 4.8, 1.8, gold);
  };
  const panel = (x, y) => {
    rect(x - 4.6, y - 6, 9.2, 12, '#2e282e');
    rect(x - 4.2, y - 5.6, 8.4, 11.2, '#5e565c');
  };
  panel(98, 68);
  ship(97, 66);
  ship(99, 71);
  panel(98, 83);
  line(
    [
      [95, 80],
      [98, 83],
      [101, 79],
    ],
    0.9,
    '#d87a4a'
  );
  ship(98, 87);
  panel(158, 68);
  rect(157.4, 63, 1.2, 10, '#e8dcb0');
  ship(158, 69);
  panel(158, 83);
  rect(156.6, 80, 2.8, 2.8, '#d87a4a');
  rect(157, 83, 2, 4.6, gold);
}
// #endregion
