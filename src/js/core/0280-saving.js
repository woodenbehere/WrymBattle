/* ---------- saving ---------- */
let SAVE_KEY = 'ember-wyrm-save-1';
let saveT = 0;
function saveGame() {
  try {
    if (!S || S.cleared || !S.wyrmDone || S.scene === 'battle' || S.scene === 'trans') return;
    const d = {
      v: 1,
      at: Date.now(),
      heroes: S.heroes.map(h => ({
        key: h.key,
        lv: h.lv,
        exp: h.exp,
        hp: h.hp,
        mp: h.mp,
        ko: h.ko,
        row: h.row,
        limit: Math.round(h.limit),
        skills: h.skills,
        eq: h.eq,
        poison: !!h.poison,
        stone: !!h.stone,
      })),
      items: S.items,
      bag: S.bag,
      gil: S.gil,
      world: { x: S.world.x, y: S.world.y, enc: S.world.enc },
      town: S.scene === 'town' ? S.town : null,
      castle: S.scene === 'castle' ? { id: S.imap || 'castle', x: S.cpos.x, y: S.cpos.y } : null,
      quests: S.quests,
      kills: S.kills,
      lastSave: S.lastSave || null,
      flags: S.flags,
      auto: S.auto,
      mode: S.mode,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(d));
  } catch (e) {
    errNote(e, 2);
  }
}
function loadGame() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!d || d.v !== 1) return false;
    newGame(true);
    if (d.flags && (d.flags.islandUp || d.flags.port)) {
      S.flags = Object.assign({ chests: {} }, d.flags);
      buildWorld();
    }
    S.wyrmDone = true;
    S.gil = d.gil | 0;
    Object.assign(S.items, d.items || {});
    S.bag = d.bag || {};
    if (d.auto) S.auto = d.auto;
    if (d.mode) setMode(d.mode);
    for (const sv of d.heroes) {
      const h = S.heroes.find(x => x.key === sv.key);
      if (!h) continue;
      Object.assign(h, {
        lv: sv.lv,
        exp: sv.exp,
        row: sv.row || h.row,
        limit: sv.limit || 0,
        skills: sv.skills,
        eq: Object.assign({ acc: null, shield: null }, sv.eq),
        ko: !!sv.ko,
        poison: !!sv.poison,
        stone: !!sv.stone,
      });
      recalc(h);
      h.hp = Math.min(sv.hp, h.maxhp);
      h.mp = Math.min(sv.mp, h.maxmp);
      h.x = homeX(h);
    }
    if (d.world && d.flags && ((d.flags.ship && d.flags.ship.boarded) || (d.flags.boat && d.flags.boat.boarded))) {
      S.world.x = d.world.x;
      S.world.y = d.world.y;
    } else if (d.world) {
      let ok = null;
      for (let r = 0; r <= 6 * TS && !ok; r += TS)
        for (let a = 0; a < 8 && !ok; a++) {
          const x = d.world.x + Math.round(Math.cos((a * Math.PI) / 4)) * r,
            y = d.world.y + Math.round(Math.sin((a * Math.PI) / 4)) * r;
          if (walkable(x, y)) ok = { x, y };
        }
      if (ok) {
        S.world.x = ok.x;
        S.world.y = ok.y;
      }
    }
    S.world.enc = d.world ? d.world.enc !== false : true;
    S.lastSave = d.lastSave || null;
    S.quests = d.quests || {};
    S.kills = d.kills || {};
    S.flags = Object.assign({ chests: {} }, d.flags || {});
    if (S.flags.port && S.flags.boat && !S.flags.boat.boarded && S.flags.dockV !== 3) {
      placeBoat();
    }
    if (S.flags.port) S.flags.dockV = 3;
    for (const h of S.heroes) recalc(h);
    buildParty();
    toMap('Welcome back. Your journey continues.');
    if (d.town && MAPS[d.town]) enterInterior(d.town);
    else if (d.castle) enterInterior(d.castle.id || 'castle', d.castle);
    return true;
  } catch (e) {
    return false;
  }
}
