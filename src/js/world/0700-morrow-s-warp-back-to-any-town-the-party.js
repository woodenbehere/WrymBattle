/* ---------- v3.59: Morrow's Warp: back to any town the party has visited ---------- */
SK.warp = { name: 'Warp', mp: 30, t: 'field', d: 'Outside battle: warp the party to any town you have visited' };
TOMES.warp = { who: 'black', price: 2500 };
SHOPS.magic.stock.push('warp');
FIELD_SK.warp = 'warp';
const WARP_TOWNS = ['village', 'town', 'highmere', 'coralhaven', 'stormhaven', 'farm'];
hook(
  'enterInterior',
  'v3.59: morrow s warp back to any town the party',
  eiW =>
    function (id, ...a) {
      const r = eiW.call(this, id, ...a);
      try {
        if (WARP_TOWNS.includes(id)) {
          const v = S.flags.warps || (S.flags.warps = { village: 1 });
          v[id] = 1;
        }
      } catch (e) {
        errNote(e, 43);
      }
      return r;
    }
);
function warpDest() {
  const v = S.flags.warps || (S.flags.warps = { village: 1 });
  const here = S.scene === 'castle' && IM ? IM.id : null;
  return WARP_TOWNS.filter(id => v[id] && id !== here)
    .map(id => ({
      id,
      land: WORLD.lands.find(l => l.id === id),
      name: id === 'farm' ? 'Homestead' : (TOWNS[id] && TOWNS[id].name) || (MAPS[id] && MAPS[id].name) || id,
    }))
    .filter(d => d.land);
}
function warpWhy() {
  const f = S.flags;
  if (f.solo) return 'Not tonight';
  if (S.scene !== 'map') return 'Warp only works out on the world map';
  const aboard = (f.ship && f.ship.boarded) || (f.boat && f.boat.boarded);
  if (aboard) return 'Land first';
  const outdoorTown = S.scene === 'castle' && IM && WARP_TOWNS.includes(IM.id);
  if (!(S.scene === 'map' || outdoorTown)) return 'Towns and the world map only';
  if (!warpDest().length) return 'No other towns visited';
  return '';
}
async function castWarp(h, dest) {
  const why = warpWhy();
  if (why) {
    say(why);
    return;
  }
  if (h.ko || h.stone) {
    say(`${h.name} can’t cast right now.`);
    return;
  }
  if (h.mp < mpCost(h, SK.warp)) {
    say('Not enough MP.');
    return;
  }
  const L = warpDest(),
    i = dest
      ? L.findIndex(x => x.id === dest)
      : await askChoice(`${h.name} draws a circle of light. Warp where?`, L.map(d => d.name).concat(['Cancel']));
  if (i < 0) return;
  if (i == null || i >= L.length) return;
  const d = L[i];
  h.mp -= mpCost(h, SK.warp);
  S.cut = true;
  for (const k in keys) keys[k] = false;
  steer = null;
  say(`${h.name} casts Warp!`);
  await addFx(1000, (c, p) => {
    const Z = S.zoom || 1,
      onMap = S.scene === 'map',
      x = onMap ? W / 2 : S.pScreen ? S.pScreen.x : W / 2,
      y = onMap ? (Z > 1 ? (PY - 8 + ((Z - 1) * H) / 2) / Z : PY - 8) : S.pScreen ? S.pScreen.y : H / 2;
    /* v3.90: on the world map the circle centers on the hero */ c.fillStyle = `rgba(134,200,255,${p * 0.85})`;
    c.fillRect(0, 0, W, H);
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * 6.283 - p * 10,
        r = 36 * (1 - p) + 4;
      c.fillStyle = k % 2 ? '#86e0ff' : '#ffffff';
      c.fillRect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r * 0.6) - 1, 2, 2);
    }
  });
  S.cut = false;
  S.world.x = Math.floor(d.land.x / TS) * TS + TS / 2;
  S.world.y = Math.floor(d.land.y / TS) * TS + TS / 2;
  S.world.moving = false;
  enterInterior(d.id);
  if (d.id === 'farm') {
    try {
      enterInterior('farmhouse');
    } catch (e) {
      errNote(e, 44);
    }
  }
  flash('#bfe8ff', 500);
  say(
    d.id === 'farm'
      ? 'The light fades. The party stands in the farmhouse.'
      : `The light fades. The party stands in ${d.name}.`
  );
  saveGame();
}
