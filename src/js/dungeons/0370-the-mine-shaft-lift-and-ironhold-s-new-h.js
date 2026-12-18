/* ---------- v3.7: the mine shaft lift, and Ironhold's new houses ---------- */
const LIFT_STOPS = [
  ['dd1', 'Level 1 · Deepdelve Mine'],
  ['dd2', 'Level 2 · Crystal Galleries'],
  ['dd3', 'Level 3 · Old Sky Road'],
  ['dd4', 'Level 4'],
  ['dd5', 'Level 5'],
  ['ironhold', 'Ironhold'],
];
MON.lift = {
  name: 'Mine Lift',
  hp: 1,
  scale: 1,
  weak: [],
  pal: { p: '#5a3a1e', P: '#8a5a2a', c: '#a8a8b8', r: '#6a6a7a', g: '#ffd34a', d: '#2a1a10' },
  map: [
    'pppppppppppppp',
    'pPPPPPPPPPPPPp',
    'p.c........c.p',
    'p.c........c.p',
    'p.c.rrrrrr.c.p',
    'p.c.r....r.c.p',
    'p.c.r....r.c.p',
    'p.c.r....r.c.p',
    'p.c.r.gg.r.c.p',
    'p.c.rrrrrr.c.p',
    'pdddddddddddp.',
    'pPPPPPPPPPPPPp',
  ],
};
MON.lift.h = 12;
MON.lift.w = 14;
function liftSpot(M) {
  if (M.liftAt) return M.liftAt;
  if (!M.grid || M.dynamic) M.grid = M.build();
  const g = M.grid,
    ex = Math.floor(M.entry.x / CT),
    ey = Math.floor(M.entry.y / CT);
  if (M.id === 'ironhold') {
    M.liftAt = { x: 12, y: 22 };
    return M.liftAt;
  }
  const ok = (x, y) =>
    g[y] && g[y][x] && !C_BLOCK.has(g[y][x]) && !'EUN*'.includes(g[y][x]) && !(M.links && M.links[x + ',' + y]);
  const seen = new Set([ex + ',' + ey]),
    q = [[ex, ey, 0]];
  let best = null;
  while (q.length) {
    const [x, y, d] = q.shift();
    if (d >= 2 && d <= 6 && ok(x, y) && ok(x, y + 1)) {
      let open = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (ok(x + dx, y + dy)) open++;
      if (open >= 8) {
        best = { x, y };
        break;
      }
    }
    if (d > 12) continue;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const k = x + dx + ',' + (y + dy);
      if (!seen.has(k) && ok(x + dx, y + dy)) {
        seen.add(k);
        q.push([x + dx, y + dy, d + 1]);
      }
    }
  }
  M.liftAt = best || { x: ex, y: Math.max(1, ey - 2) };
  return M.liftAt;
}
function liftNpc(M) {
  if (M.npcs && M.npcs.some(n => n.lift)) return;
  const L = liftSpot(M);
  (M.npcs || (M.npcs = [])).push({
    x: L.x,
    y: L.y,
    mon: 'lift',
    lift: true,
    talk: () => {
      liftMenu();
      return null;
    },
  });
}
function liftMenu() {
  const f = S.flags,
    seen = f.ddSeen || {},
    here = IM.id;
  const stops = LIFT_STOPS.filter(([id]) => id !== here && seen[id] && (id !== 'ironhold' || f.worm));
  if (!stops.length) {
    say('The lift creaks on its cables. It can only take you to levels you’ve already reached.');
    return;
  }
  askChoice('The mine lift. Pull the lever for which level?', [...stops.map(s => s[1]), 'Stay here']).then(c => {
    if (c >= stops.length) return;
    const id = stops[c][0],
      M = ensureMap(id);
    liftNpc(M);
    const L = liftSpot(M);
    S.resting = true;
    addFx(900, (c2, p) => {
      c2.fillStyle = `rgba(0,0,0,${Math.sin(p * Math.PI)})`;
      c2.fillRect(0, 0, W, H);
      c2.fillStyle = `rgba(168,168,184,${Math.sin(p * Math.PI) * 0.6})`;
      for (let k = 0; k < 2; k++) c2.fillRect(W / 2 - 8 + k * 16, 0, 1, H);
    }).then(() => {
      S.resting = false;
    });
    setTimeout(() => {
      enterInterior(id, { x: L.x * CT + 8, y: (L.y + 1) * CT + 8 });
      say(`The lift rattles to a stop. ${stops[c][1]}.`);
    }, 450);
  });
}
hook(
  'enterInterior',
  'v3.7: the mine shaft lift and ironhold s new h',
  ei1 =>
    function (id, pos) {
      const M = ensureMap(id);
      if (M && LIFT_STOPS.some(s => s[0] === id)) {
        (S.flags.ddSeen || (S.flags.ddSeen = {}))[id] = 1;
        liftNpc(M);
      }
      return ei1(id, pos);
    }
);

// #region Ironhold's upper ward and south lane: more homes (and more for Vesh to visit…
/* Ironhold's upper ward and south lane: more homes (and more for Vesh to visit at night) */
const IRON_HOUSES = [
  { x: 2, y: 1, w: 3, h: 3, door: 3, roof: '#6a5a4a', wall: '#a89a88' },
  { x: 6, y: 1, w: 3, h: 3, door: 7, roof: '#4a5a6a', wall: '#9a8c7a' },
  { x: 25, y: 1, w: 3, h: 3, door: 26, roof: '#5a4a6a', wall: '#a89a88' },
  { x: 29, y: 1, w: 3, h: 3, door: 30, roof: '#6a4a3a', wall: '#9a8c7a' },
  { x: 2, y: 20, w: 4, h: 3, door: 4, roof: '#3a5a4a', wall: '#a89a88' },
];
Object.assign(MAPS.ironhold.doors, {
  '3,3': { house: ['A miner’s cottage. Boots by the door, and a pick hung over the hearth.'] },
  '7,3': { house: ['Someone is practicing the bagpipes inside. Badly.'] },
  '26,3': { house: ['A gem merchant’s house. The door has three locks.'] },
  '30,3': { house: ['A retired smith lives here. The knocker is a tiny anvil.'] },
  '4,22': { house: ['A brewer’s home. It smells of barley and stone-root ale.'] },
});
// #endregion
