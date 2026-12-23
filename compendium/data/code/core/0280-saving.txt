/* ---------- saving ---------- */
let SAVE_KEY = 'ember-wyrm-save-1';
let saveT = 0;
/* (v3.268) Beside each save the game keeps two older copies, in case the newest can't be read:
     -prev   the save as it was up to ten minutes ago
     -good   the last one that loaded without a problem
   and, when a save turned out to be unreadable, that save itself (-bad), so nothing is ever thrown away. */
const SAVE_COPIES = ['', '-prev', '-good'],
  SAVE_PREV_MS = 10 * 60e3;
let saveFrom = '', /* which copy loadGame reads */
  saveHold = false, /* no saving while a game is being loaded */
  saveFresh = false, /* the next save starts a different game in this slot: its old copies go */
  savedKey = '', /* the slot last written to */
  savePrevAt = 0, /* when -prev was made */
  saveNote = '', /* what to tell the player after a copy had to be used */
  saveAsked = false,
  saveFull = false;
function parseSave(raw) {
  try {
    const d = JSON.parse(raw || 'null');
    return d && d.v === 1 && Array.isArray(d.heroes) && d.heroes.length && d.heroes.every(h => h && h.key) ? d : null;
  } catch (e) {
    return null;
  }
}
/* what's in a slot: the newest copy that can be read */
function readSlot(key) {
  for (const c of SAVE_COPIES) {
    const d = parseSave(localStorage.getItem(key + c));
    if (d) return d;
  }
  return null;
}
/* empty a slot, copies and all */
function dropSlot(key) {
  for (const c of [...SAVE_COPIES, '-bad']) localStorage.removeItem(key + c);
}
/* ask the browser not to clear the game's storage when the device runs low on space */
function keepStorage() {
  if (saveAsked) return;
  saveAsked = true;
  try {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  } catch (e) {
    errNote(e, 'persist');
  }
}
function writeSave(text) {
  const key = SAVE_KEY,
    now = Date.now();
  try {
    const old = localStorage.getItem(key);
    if (savedKey !== key) {
      savedKey = key;
      savePrevAt = 0;
      if (old && !parseSave(old)) localStorage.setItem(key + '-bad', old);
    }
    if (saveFresh) {
      saveFresh = false;
      savePrevAt = now;
      localStorage.removeItem(key + '-prev');
      localStorage.removeItem(key + '-good');
    } else if (now - savePrevAt > SAVE_PREV_MS && parseSave(old)) {
      localStorage.setItem(key + '-prev', old);
      savePrevAt = now;
    }
  } catch (e) {
    errNote(e, 'save-copy');
  }
  try {
    localStorage.setItem(key, text);
  } catch (e) {
    /* storage is full: the copies make way for the save itself */
    localStorage.removeItem(key + '-prev');
    localStorage.removeItem(key + '-bad');
    try {
      localStorage.setItem(key, text);
    } catch (e2) {
      if (!saveFull) say('Your game can’t be saved: this device’s storage is full. Free some space, then save again.');
      saveFull = true;
      throw e2;
    }
  }
  saveFull = false;
  keepStorage();
}
/* load the slot being played, falling back to its copies. Returns false if none can be loaded: the game in memory may
   then be half built, so it's marked cleared, which stops it from ever being saved. */
function loadSave() {
  const key = SAVE_KEY,
    raws = SAVE_COPIES.map(c => localStorage.getItem(key + c)),
    tried = new Set();
  let ok = false,
    i = 0;
  saveNote = '';
  saveHold = true;
  try {
    for (; i < raws.length && !ok; i++) {
      if (tried.has(raws[i]) || !parseSave(raws[i])) continue;
      tried.add(raws[i]);
      saveFrom = SAVE_COPIES[i];
      try {
        ok = loadGame();
      } catch (e) {
        errNote(e, 'load-save');
      }
    }
  } finally {
    saveFrom = '';
    saveHold = false;
  }
  if (!ok) {
    if (S) S.cleared = true;
    return false;
  }
  i--;
  saveFresh = false;
  try {
    if (i) {
      if (raws[0]) localStorage.setItem(key + '-bad', raws[0]);
      localStorage.setItem(key, raws[i]);
      const at = parseSave(raws[i]).at;
      saveNote = `Your latest save couldn’t be read, so the game went back to the copy from ${at ? new Date(at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'earlier'}.`;
    } else localStorage.setItem(key + '-good', raws[0]);
  } catch (e) {
    errNote(e, 'save-copy');
  }
  return true;
}
function saveGame() {
  try {
    if (!S || saveHold || S.cleared || !S.wyrmDone || S.scene === 'battle' || S.scene === 'trans') return;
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
      castle: S.scene === 'castle' ? { id: S.imap || 'castle', x: S.cpos.x, y: S.cpos.y } : null,
      quests: S.quests,
      kills: S.kills,
      lastSave: S.lastSave || null,
      flags: S.flags,
      auto: S.auto,
      mode: S.mode,
    };
    writeSave(JSON.stringify(d));
  } catch (e) {
    errNote(e, 2);
  }
}
function loadGame() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY + saveFrom) || 'null');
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
    /* the load while the page starts can fail only because later files haven't run yet; Continue loads it again */
    if (saveHold) errNote(e, 'load');
    return false;
  }
}
