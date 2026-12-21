/* The pieces every multi-floor dungeon shares: the Tower of Aether (towns/0400), the Gloamhollow Depths (towns/0750),
   the Sky Tree (1450), the Rabbit Hole (1460) and the Wolf Den (1480). Each was first written as a copy of the one
   before; since v3.260 they share these, so a fix (say, to the guide's shortcut) is made once. Each dungeon still
   supplies its own floors' sizes and seeds, monsters, loot, boss, words and art. */
// #region the floors: registering a dungeon, the stairs, the loot, the encounters
/* every climbing dungeon by its id prefix: how many floors and how to make one. ensureMap (towns/0400) builds a
   floor the first time it's asked for, from here */
const CLIMB = {};
function climbDungeon(pre, floors, make) {
  CLIMB[pre] = { floors, make };
}
function climbEnsure(id) {
  const m = /^([a-z]+)(\d+)$/.exec(id || ''),
    D = m && CLIMB[m[1]];
  if (!D || MAPS[id]) return;
  const n = +m[2];
  if (n >= 1 && n <= D.floors) MAPS[id] = D.make(n);
}
/* the stairs: up to the floor above (arriving at its way back down), down to the floor below (arriving at its start) */
function climbUp(links, r, pre, gen, n) {
  const p = gen(n - 1);
  links[r.up.x + ',' + r.up.y] = { to: pre + (n - 1), x: p.back.x, y: p.back.y };
}
function climbDown(links, r, pre, gen, n) {
  const q = gen(n + 1);
  links[r.down.x + ',' + r.down.y] = { to: pre + (n + 1), x: q.start.x, y: q.start.y };
}
/* the chests' contents: each chest takes the next item from the loot list, starting at a place set by the floor
   (n × a + chest × b), from only the first `cap` items, so deeper floors reach the better things */
function climbLoot(chests, r, loot, n, a, b, cap, first) {
  r.chests.forEach((k, j) => {
    if (chests[k]) return;
    chests[k] = (j === 0 && first) || loot[(n * a + j * b) % Math.min(loot.length, cap)];
  });
}
/* the twenty-floor dungeons' encounter table: six groups of six from three kinds of monster */
const climbEnc = id => [
  [id(0), id(0), id(0), id(0), id(0), id(0)],
  [id(0), id(0), id(0), id(1), id(1), id(1)],
  [id(1), id(1), id(1), id(1), id(2), id(2)],
  [id(0), id(1), id(2), id(0), id(1), id(2)],
  [id(2), id(2), id(2), id(0), id(0), id(0)],
  [id(1), id(1), id(1), id(1), id(1), id(1)],
];
// #endregion
// #region the guide on the first floor, and the boss at the bottom
/* a guide on the first floor who sends you back down to the deepest checkpoint you've reached (every `step` floors,
   at most `cap`): o = { at, spr, max (the flag holding the deepest floor), step, cap, pre, gen, flash, early, says } */
function climbGuide(npcs, o) {
  npcs.push({
    x: o.at.x,
    y: o.at.y,
    spr: o.spr,
    talk: () => {
      const top = Math.min(o.cap, Math.floor((S.flags[o.max] || 1) / o.step) * o.step);
      if (top < o.step) return o.early;
      showDialog([o.says(S.flags[o.max], top)], () => {
        const g = o.gen(top);
        if (o.flash) flash(o.flash, 400);
        enterInterior(o.pre + top, { x: g.start.x * CT + 8, y: g.start.y * CT + 8 });
      });
      return null;
    },
  });
}
/* a boss standing at (x, y) until its flag is set: talking to it starts the fight */
function climbBoss(npcs, x, y, o) {
  npcs.push({
    x,
    y,
    mon: o.mon,
    ...(o.sc ? { sc: o.sc } : {}),
    when: () => !S.flags[o.flag],
    talk: () => {
      bossFight(o.lines, o.party);
      return null;
    },
  });
}
/* when a battle with `kind` in it is won for the first time: set the flag, add a line to the result card, save.
   Each climbing dungeon adds its boss here; showOver checks them all after every battle. */
const CLIMB_BOSSES = [];
function climbBossFalls(label, kind, flag, line) {
  CLIMB_BOSSES.push({ label, kind, flag, line });
}
function climbBossesOver(win) {
  for (const B of CLIMB_BOSSES)
    if (win && S.foes && S.foes.some(f => f.kind === B.kind) && !S.flags[B.flag]) {
      S.flags[B.flag] = true;
      const p = $('overP');
      if (p) p.textContent += ' ' + B.line;
      saveGame();
    }
}
// #endregion
// #region the way in from the world map
/* standing on the entrance tile on the world map (on foot, not camping or sailing) takes you to the first floor;
   `lock` (a field on S.world) stops it happening again until you step off. mapUpdate checks every entrance. */
const CLIMB_ENTRANCES = [];
function climbEntrance(label, tile, lock, first) {
  CLIMB_ENTRANCES.push({ label, tile, lock, first });
}
function climbEntrancesCheck() {
  for (const E of CLIMB_ENTRANCES) {
    const w = S.world;
    if (!w || S.scene !== 'map' || S.cut || S.paused || w.camping) return;
    const f = S.flags || {};
    if ((f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) return;
    if (WORLD.at(Math.floor(w.x / TS), Math.floor(w.y / TS)) === E.tile) {
      if (!w[E.lock]) {
        w[E.lock] = true;
        w.moving = false;
        enterInterior(E.first);
      }
    } else w[E.lock] = false;
  }
}
// #endregion
// #region the monsters: one copy of each kind per tier, stronger, recoloured and paying more
/* o: pre (id prefix), tiers (each with p, a name prefix; c, a tint colour; m, a strength multiplier), kinds, name(T, last
   word of the base name), bg ([upper floors, bottom tier]), tint (how much of T.c), cut (the meat it drops) */
function climbTierMons(o) {
  o.tiers.forEach((T, t) => {
    for (const b of o.kinds) {
      const m = MON[b],
        id = `${o.pre}${t}_${b}`;
      MON[id] = {
        ...m,
        name: o.name(T, m.name.split(' ').pop()),
        hp: Math.round(m.hp * T.m),
        exp: Math.round(m.exp * 1.4 * T.m),
        gil: Math.round(m.gil * 1.4 * T.m),
        bg: t === 3 ? o.bg[1] : o.bg[0],
        atk: m.atk.map(a => ({
          ...a,
          lo: Math.round(a.lo * (0.75 + 0.3 * T.m)),
          hi: Math.round(a.hi * (0.75 + 0.3 * T.m)),
        })),
        pal: Object.fromEntries(Object.entries(m.pal).map(([k, v]) => [k, tintHex(v, T.c, o.tint)])),
      };
      CUT_OF[id] = o.cut;
    }
  });
}
// #endregion
