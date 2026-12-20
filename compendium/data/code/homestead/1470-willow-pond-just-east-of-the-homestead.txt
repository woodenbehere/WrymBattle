/* v3.121: Willow Pond, just east of the homestead. Stand on the dock and choose Fish to catch freshwater fish; the pond restocks every day. */
const POND_AT = { x: 79, y: 29 },
  POND_TILES = [
    [78, 30],
    [79, 30],
    [80, 30],
    [81, 30],
    [77, 31],
    [78, 31],
    [79, 31],
    [80, 31],
    [81, 31],
    [78, 32],
    [79, 32],
    [80, 32],
  ];
const T_POND = 26,
  T_PDOCK = 27;
BLOCKED.add(T_POND);
Object.assign(TILE_NAME, { [T_POND]: 'Willow Pond', [T_PDOCK]: 'Willow Pond' });
FISH.push(
  {
    id: 'bluegill',
    name: 'Bluegill',
    min: 10,
    max: 22,
    w: 30,
    str: 0.4,
    sta: 2,
    depth: [50, 90],
    col: '#5a7aa8',
    belly: '#ffb04a',
    round: true,
    len: 7,
    price: 15,
    fresh: true,
  },
  {
    id: 'perch',
    name: 'Yellow Perch',
    min: 12,
    max: 30,
    w: 24,
    str: 0.6,
    sta: 3,
    depth: [56, 100],
    col: '#c8b040',
    belly: '#f0e8c0',
    stripe: '#3a4a1a',
    len: 9,
    price: 30,
    fresh: true,
  },
  {
    id: 'crappie',
    name: 'Crappie',
    min: 15,
    max: 30,
    w: 20,
    str: 0.6,
    sta: 3,
    depth: [50, 96],
    col: '#b8c0b0',
    belly: '#ffffff',
    spots: '#3a3a3a',
    len: 9,
    price: 35,
    fresh: true,
  },
  {
    id: 'trout',
    name: 'Rainbow Trout',
    min: 25,
    max: 60,
    w: 14,
    str: 1.1,
    sta: 5,
    depth: [50, 100],
    col: '#7a9a6a',
    belly: '#f0d8e0',
    stripe: '#e86a8a',
    spots: '#2a2a2a',
    len: 13,
    price: 90,
    fresh: true,
  },
  {
    id: 'bass',
    name: 'Largemouth Bass',
    min: 25,
    max: 60,
    w: 12,
    str: 1.3,
    sta: 5,
    depth: [60, 110],
    col: '#5a7a3a',
    belly: '#e8e8b0',
    stripe: '#2a3a1a',
    len: 13,
    price: 110,
    fresh: true,
  },
  {
    id: 'carp',
    name: 'Common Carp',
    min: 30,
    max: 80,
    w: 10,
    str: 1.5,
    sta: 7,
    depth: [90, 126],
    col: '#a8884a',
    belly: '#e8d8a0',
    len: 16,
    price: 70,
    fresh: true,
  },
  {
    id: 'catfish',
    name: 'Channel Catfish',
    min: 35,
    max: 90,
    w: 8,
    str: 1.8,
    sta: 8,
    depth: [110, 128],
    col: '#6a6a7a',
    belly: '#d8d8e0',
    spots: '#2a2a34',
    len: 17,
    price: 130,
    fresh: true,
  },
  {
    id: 'pike',
    name: 'Northern Pike',
    min: 50,
    max: 110,
    w: 4,
    str: 2.2,
    sta: 8,
    depth: [60, 110],
    col: '#4a6a3a',
    belly: '#e8e8c0',
    spots: '#d8e0a0',
    len: 22,
    price: 260,
    fresh: true,
  },
  {
    id: 'koi',
    name: 'Golden Koi',
    min: 40,
    max: 80,
    w: 1.5,
    str: 1.6,
    sta: 7,
    depth: [60, 110],
    col: '#ff9a2a',
    belly: '#ffffff',
    spots: '#ffffff',
    len: 15,
    price: 900,
    fresh: true,
  }
);
for (const f of FISH) if (f.fresh) FISHD[f.id] = f;
hook(
  'genWorld',
  'v3.116: v3.121: Willow Pond, just east of the…',
  gw4 =>
    function (seed, opt) {
      const G = gw4(seed, opt);
      if (seed !== WSEED) return G;
      for (const [x, y] of POND_TILES) G.tiles[y * WT + x] = T_POND;
      G.tiles[POND_AT.y * WT + POND_AT.x] = T_PDOCK;
      G.lands.push({ id: 'pond', name: 'Willow Pond', x: (POND_AT.x + 0.5) * TS, y: (POND_AT.y + 1.5) * TS });
      return G;
    }
);
const onPondDock = () => {
  const w = S.world,
    f = S.flags || {};
  return !!(
    w &&
    S.scene === 'map' &&
    !((f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) &&
    WORLD &&
    WORLD.at(Math.floor(w.x / TS), Math.floor(w.y / TS)) === T_PDOCK
  );
};
function pondSchool() {
  const day = S.flags.day || 1;
  let P = S.flags.pond;
  if (!P || P.day !== day) {
    const pool = FISH.filter(f => f.fresh),
      tot = pool.reduce((a, b) => a + b.w, 0),
      roll = () => {
        let r = Math.random() * tot;
        for (const p of pool) {
          r -= p.w;
          if (r <= 0) return p;
        }
        return pool[0];
      };
    const fish = [];
    for (let i = 0, n = 4 + Math.floor(Math.random() * 4) + fishBoost(); i < n; i++) {
      const sp = roll();
      fish.push({ id: sp.id, size: Math.round(sp.min + (sp.max - sp.min) * Math.pow(Math.random(), 1.6)) });
    }
    P = S.flags.pond = { day, fish };
  }
  return Object.assign(P, {
    x: (POND_AT.x + 0.5) * TS,
    y: (POND_AT.y + 1.5) * TS,
    pond: true,
    chest: false,
    ttl: 999,
    ph: 1,
  });
}
hook(
  'nearSchool',
  'v3.116: v3.121: Willow Pond, just east of the…',
  ns0 =>
    function () {
      if (onPondDock()) {
        const P = pondSchool();
        return P.fish.length ? P : null;
      }
      return ns0();
    }
);
hook(
  'mapUpdate',
  'v3.116: v3.121: Willow Pond, just east of the…',
  mu4 =>
    function (dt) {
      mu4(dt);
      const on = onPondDock();
      if (on !== !!S.onDock) {
        S.onDock = on;
        renderMenu();
        if (on) {
          const P = pondSchool();
          say(
            P.fish.length
              ? `Willow Pond. ${P.fish.length} fish are rising; choose Fish to cast from the dock.`
              : 'Willow Pond is fished out for today. It restocks tomorrow.'
          );
        }
      }
    }
);
// #region the fishing scene, pond edition: a wooden dock, reeds and lily pads
/* the fishing scene, pond edition: a wooden dock, reeds and lily pads */
function pondDock() {
  const c = ctx,
    f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    };
  for (const px of [204, 226, 248]) {
    f('#3a2410', px, FSURF - 4, 3, FBOT - FSURF + 4);
    f('#5a3a1e', px, FSURF - 4, 1, FBOT - FSURF + 4);
  }
  f('#5a3a1e', 198, FSURF - 6, 58, 4);
  f('#8a5a2a', 198, FSURF - 6, 58, 2);
  for (let x = 200; x < 256; x += 7) f('#6a4424', x, FSURF - 6, 1, 4);
  f('#48a838', 248, FSURF - 14, 8, 8);
  f('#3a8a2a', 250, FSURF - 16, 6, 2);
}
function pondSurface() {
  const c = ctx,
    f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    };
  for (const [x, s] of [
    [22, 0],
    [70, 1],
    [118, 0],
    [160, 1],
  ]) {
    const b = Math.round(Math.sin(S.t * 1.2 + x) * 0.6);
    f('#3a8a2a', x, FSURF - 1 + b, 9, 2);
    f('#5aaa3a', x + 1, FSURF - 1 + b, 6, 1);
    f('#2e5a46', x + 6, FSURF - 1 + b, 1, 1);
    if (s) f('#f0a0c0', x + 3, FSURF - 2 + b, 2, 1);
  }
  for (const x of [4, 10, 186]) {
    f('#4a7a2a', x, FSURF - 18, 1, 22);
    f('#4a7a2a', x + 2, FSURF - 14, 1, 18);
    f('#6a4224', x, FSURF - 22, 1, 4);
    f('#6a4224', x + 2, FSURF - 17, 1, 3);
  }
}
// #endregion
