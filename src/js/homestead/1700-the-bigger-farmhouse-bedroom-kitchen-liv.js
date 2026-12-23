/* ---------- v3.66: the bigger farmhouse (bedroom, kitchen, living room, dining room) and family meals ---------- */
/* (v3.66) the farmhouse's bedroom, kitchen and living-room furniture, on the floor — one of the extra tiles (EXTRA_TILES); PASS if the tile isn't one of these */
function houseFurnitureTiles(t, tx, ty, f, ch, below) {
  if (!isWoodRoom() || !'αβγδεζηθικξο'.includes(t)) return PASS;
  if (!(typeof dinerFloorTile === 'function' && IM && IM.dinerTown && dinerFloorTile(tx, ty, f))) below('u');
  const L = ch(tx - 1, ty) === t,
    R = ch(tx + 1, ty) === t,
    U = ch(tx, ty - 1) === t,
    D = ch(tx, ty + 1) === t;
  const counter = () => {
    f('#3a2a1a', 0, 15, 16, 1);
    f('#8a5a2a', 0, 6, 16, 9);
    f('#d8b880', 0, 1, 16, 5);
    f('#e8cc98', 0, 1, 16, 1);
    f('#7a4a24', 2, 8, 5, 6);
    f('#7a4a24', 9, 8, 5, 6);
    f('#ffd34a', 6, 10, 1, 1);
    f('#ffd34a', 9, 10, 1, 1);
  };
  switch (t) {
    case 'α':
      /* icebox, kept cold by a frost rune */ houseIcebox(f);
      break;
    case 'δ':
      houseCounterJars(tx, f, counter);
      break;
    case 'β':
      /* iron stove with a pot on */ houseStove(f);
      break;
    case 'γ':
      counter();
      f('#5a6a7a', 3, 2, 10, 3);
      f('#a8c8d8', 4, 2, 8, 2);
      f('#ffffff', 5, 2, 2, 1);
      f('#c8c8d8', 7, 0, 2, 1);
      f('#c8c8d8', 8, 1, 1, 1);
      break;
    case 'ε':
      /* kitchen island */ houseKitchenIsland(f, L, R);
      break;
    case 'ζ':
    case 'ξ': {
      houseCouch(t, f, L, R);
      break;
    }
    case 'η':
      /* low table with a card game left out */ houseCardTable(f, L, R);
      break;
    case 'θ':
      /* dining table with a cloth, a runner and place settings */ houseDiningTable(f, L, R, U, D);
      break;
    case 'ι':
      houseChairBack(f);
      break;
    case 'ο':
      houseChairFront(f);
      break;
    case 'κ' /* the big bed, room for the whole party in a pinch */:
      houseBigBed(f, L, R, U);
      break;
  }
  return true;
}
/* part of houseFurnitureTiles */
function houseIcebox(f) {
  f('#3a2a1a', 2, 15, 12, 1);
  f('#a8b0c0', 2, 0, 12, 15);
  f('#e8ecf4', 3, 1, 10, 13);
  f('#a8b0c0', 3, 6, 10, 1);
  f('#6a7080', 11, 2, 1, 3);
  f('#6a7080', 11, 8, 1, 4);
  f('#ffffff', 4, 2, 2, 1);
  f('#86e0ff', 6, 3, 2, 1);
  f('#86e0ff', 7, 2, 1, 3);
}
/* part of houseFurnitureTiles */
function houseCounterJars(tx, f, counter) {
  counter();
  if ((tx * 7) % 3 === 0) {
    f('#a8302a', 3, 2, 3, 3);
    f('#e8d8b0', 3, 1, 3, 1);
  } else {
    f('#e8e0c8', 8, 2, 5, 2);
    f('#c8b890', 9, 2, 3, 1);
  }
}
/* part of houseFurnitureTiles */
function houseStove(f) {
  f('#3a2a1a', 1, 15, 14, 1);
  f('#2a2a30', 1, 1, 14, 14);
  f('#3a3a44', 1, 1, 14, 5);
  f('#1a1a1e', 3, 2, 4, 3);
  f('#1a1a1e', 9, 2, 4, 3);
  f('#ff8a2a', 10, 3, 2, 1);
  f('#6a6a7a', 2, 0, 6, 4);
  f('#8a8a9a', 2, 0, 6, 1);
  f('#4a4a54', 3, 7, 10, 6);
  f('#a8a8b8', 4, 7, 8, 1);
  f('#c8401a', 5, 9, 6, 3);
  f('#ff8a2a', 6, 10, 4, 1);
}
/* part of houseFurnitureTiles */
function houseKitchenIsland(f, L, R) {
  f('#3a2a1a', 0, 15, 16, 1);
  f('#c8945a', 0, 3, 16, 6);
  f('#e0b07a', 0, 3, 16, 1);
  f('#b07a44', 0, 6, 16, 1);
  f('#7a4a24', 0, 9, 16, 6);
  f('#6a3a1a', 2, 10, 12, 4);
  if (!L) f('#5a3a1e', 0, 3, 1, 12);
  if (!R) f('#5a3a1e', 15, 3, 1, 12);
  if (!L) {
    f('#c8b890', 3, 5, 8, 3);
    f('#e8402a', 4, 4, 2, 2);
    f('#ffd34a', 6, 4, 2, 2);
    f('#5ab04a', 8, 4, 2, 2);
  } else if (R) {
    f('#e0c08a', 3, 4, 9, 4);
    f('#d8d8e0', 12, 5, 3, 1);
    f('#f08a2a', 5, 5, 3, 1);
    f('#5ab04a', 9, 5, 2, 1);
  } else {
    f('#a8642a', 4, 4, 8, 3);
    f('#e8b06a', 5, 4, 6, 1);
    f('#ffffff', 7, 5, 1, 1);
  }
}
/* part of houseFurnitureTiles */
function houseCouch(t, f, L, R) {
  const up = t === 'ξ'; /* couches face each other across the low table */
  if (up) {
    f('#b03a3a', 0, 3, 16, 6);
    f('#c84a4a', 0, 3, 16, 1);
    f('#6a1a1a', 0, 9, 16, 6);
    f('#8a2a2a', 0, 10, 16, 3);
  } else {
    f('#6a1a1a', 0, 1, 16, 6);
    f('#8a2a2a', 0, 2, 16, 3);
    f('#b03a3a', 0, 7, 16, 6);
    f('#c84a4a', 0, 7, 16, 1);
    f('#6a1a1a', 0, 13, 16, 1);
  }
  f('#2a1a10', 1, 15, 14, 1);
  if (!L) {
    f('#6a1a1a', 0, up ? 2 : 3, 3, 12);
    f('#8a2a2a', 1, up ? 3 : 4, 1, 10);
  }
  if (!R) {
    f('#6a1a1a', 13, up ? 2 : 3, 3, 12);
    f('#8a2a2a', 14, up ? 3 : 4, 1, 10);
  }
  if (R && L === false) {
  }
  if (R) f('#8a2a2a', 15, up ? 3 : 7, 1, 6);
  if (!L) f('#e8c048', 4, up ? 4 : 8, 4, 3);
}
/* part of houseFurnitureTiles */
function houseCardTable(f, L, R) {
  f('#3a2a1a', 1, 13, 14, 1);
  f('#7a4a24', 0, 5, 16, 7);
  f('#a8703a', 0, 5, 16, 1);
  if (!L) {
    f('#5a3a1e', 0, 5, 1, 9);
  }
  if (!R) f('#5a3a1e', 15, 5, 1, 9);
  if (L && R) {
    f('#f0f0f0', 5, 7, 3, 2);
    f('#f0f0f0', 9, 6, 3, 2);
    f('#e8402a', 6, 7, 1, 1);
  } else if (!L) {
    f('#fff3c4', 6, 6, 2, 3);
    f('#ffd34a', 6, 5, 2, 1);
  } else {
    f('#2a6ab8', 5, 7, 6, 3);
    f('#e8d8b0', 5, 7, 6, 1);
  }
}
/* part of houseFurnitureTiles */
function houseDiningTable(f, L, R, U, D) {
  f('#8a5a2a', 0, 0, 16, 16);
  if (!D) {
    f('#5a3a1e', 0, 12, 16, 4);
    f('#3a2a1a', 0, 15, 16, 1);
  }
  {
    const x0 = L ? 0 : 2,
      x1 = R ? 16 : 14,
      y0 = U ? 0 : 2,
      y1 = D ? 16 : 11;
    f('#f0ecd8', x0, y0, x1 - x0, y1 - y0);
    if (!U) f('#ffffff', x0, y0, x1 - x0, 1);
  }
  if (D) f('#a8302a', L ? 0 : 2, 13, (R ? 16 : 14) - (L ? 0 : 2), 3);
  else f('#a8302a', L ? 0 : 2, 0, (R ? 16 : 14) - (L ? 0 : 2), 2);
  if (D) {
    f('#d8d8e0', 5, 4, 6, 4);
    f('#ffffff', 6, 5, 4, 2);
    f('#c8c8d8', 3, 5, 1, 3);
    f('#c8c8d8', 12, 5, 1, 3);
  } else {
    f('#d8d8e0', 5, 4, 6, 4);
    f('#ffffff', 6, 5, 4, 2);
    f('#c8c8d8', 3, 4, 1, 3);
    f('#c8c8d8', 12, 4, 1, 3);
  }
  if (L && R && D) {
    f('#fff3c4', 7, 10, 2, 3);
    f('#ffd34a', 7, 9, 2, 1);
  }
}
/* part of houseFurnitureTiles */
function houseChairBack(f) {
  f('#2a1a10', 3, 15, 10, 1);
  f('#5a3a1e', 3, 1, 10, 3);
  f('#7a4a24', 4, 2, 8, 1);
  f('#5a3a1e', 3, 4, 2, 5);
  f('#5a3a1e', 11, 4, 2, 5);
  f('#8a5a2a', 3, 8, 10, 4);
  f('#a8703a', 3, 8, 10, 1);
  f('#3a2410', 3, 12, 2, 3);
  f('#3a2410', 11, 12, 2, 3);
}
/* part of houseFurnitureTiles */
function houseChairFront(f) {
  f('#2a1a10', 3, 15, 10, 1);
  f('#8a5a2a', 3, 2, 10, 4);
  f('#a8703a', 3, 2, 10, 1);
  f('#3a2410', 3, 6, 2, 3);
  f('#3a2410', 11, 6, 2, 3);
  f('#5a3a1e', 3, 9, 10, 4);
  f('#7a4a24', 4, 10, 8, 1);
  f('#5a3a1e', 3, 6, 2, 3);
  f('#5a3a1e', 11, 6, 2, 3);
}
/* part of houseFurnitureTiles */
function houseBigBed(f, L, R, U) {
  if (!U) {
    f('#5a3a1e', 0, 0, 16, 5);
    f('#8a5a2a', 0, 1, 16, 2);
    f('#ffffff', 2, 6, 12, 5);
    f('#e0e0e8', 2, 10, 12, 1);
    f('#3a6ab8', 0, 12, 16, 4);
    f('#5a8ad8', 0, 12, 16, 1);
  } else {
    f('#3a6ab8', 0, 0, 16, 12);
    f('#5a8ad8', 0, 3, 16, 1);
    f('#5a8ad8', 0, 8, 16, 1);
    f('#2a4a8a', 0, 11, 16, 1);
    f('#5a3a1e', 0, 12, 16, 4);
    f('#8a5a2a', 0, 13, 16, 1);
  }
  if (!L) f('#5a3a1e', 0, 0, 1, 16);
  if (!R) f('#5a3a1e', 15, 0, 1, 16);
}
// #region move any furniture that ended up inside the new walls back into storage
/* move any furniture that ended up inside the new walls back into storage */
/* (v3.66) furniture that ended up inside the farmhouse's new walls goes back into storage */
function furnitureRehome(id) {
  if (id === 'farmhouse' && S.flags.home) {
    const h = S.flags.home;
    let n = 0;
    h.placed = h.placed.filter(p => {
      const ok =
        CASTLE[p.y] &&
        CASTLE[p.y][p.x] === 'u' &&
        !HOME_CLEAR.has(p.x + ',' + p.y) &&
        !HOME_FIXED.some(q => q.x === p.x && q.y === p.y);
      if (!ok) {
        h.inv[p.id] = (h.inv[p.id] || 0) + 1;
        n++;
      }
      return ok;
    });
    if (n) {
      NPCS = MAPS.farmhouse.npcs;
      drawCastleTex();
      say(`The house was rebuilt. ${n} piece${n > 1 ? 's' : ''} of furniture went back into storage.`);
      saveGame();
    }
  }
}
{
  USE_HERE.farmhouse = 'βγδε'; /* the stove, sink, counters and kitchen island (the rest are in BUMP_EXTRA) */
  layer('interact', 'farmhouse@8492', function (ia4, tx, ty) {
    if (IM && IM.id === 'farmhouse' && !npcAt(tx, ty)) {
      const t = CASTLE[ty] && CASTLE[ty][tx];
      if (t === 'κ') {
        farmSleep();
        return;
      }
      if (t === 'α') {
        const F = farm(),
          n = Object.values(F.crates).reduce((a, b) => a + (b || 0), 0);
        return showDialog([
          'The icebox hums. A frost rune keeps everything cold.',
          n
            ? `${n} farm good${n > 1 ? 's' : ''} from your crates are ready to cook with.`
            : 'Nearly empty. Harvest crops or collect eggs and milk to stock it.',
        ]);
      }
      if (t === 'δ')
        return showDialog([
          pick([
            'Clean counters. Ilse insists.',
            'A jar of honey and a crock of salt.',
            'Bobby’s recipe cards, stained with gravy.',
          ]),
        ]);
      if (t === 'β' || t === 'θ' || t === 'ι' || t === 'ο') {
        familyMeal();
        return;
      }
      if (t === 'γ') return showDialog(['The pump handle squeaks. Cold, clear well water pours out.']);
      if (t === 'ε') return showDialog(['The kitchen island. A fruit bowl, a cutting board and Bobby’s good knife.']);
      if (t === 'ζ' || t === 'ξ')
        return showDialog([
          pick([
            'You sink into the couch. It’s very hard to get up again.',
            'Garrick is asleep on this couch within a minute of sitting down.',
            'Vesh finds three coins between the cushions.',
          ]),
        ]);
      if (t === 'η')
        return showDialog(['A low table. Someone left a card game half finished. Vesh was clearly winning.']);
    }
    return ia4(tx, ty);
  });
}
// #endregion
// #region Well Fed: +10% Attack, Magic, Defense, Magic def. and Max HP for a week of…
/* Well Fed: +10% Attack, Magic, Defense, Magic def. and Max HP for a week of game days */
function wellFed() {
  const m = S && S.flags && S.flags.meal,
    d = (S && S.flags && S.flags.day) || 1;
  return m && m.until > d ? m.until - d : 0;
}
hook(
  'recalc',
  'v3.66: Well Fed: +10% Attack, Magic, Defense, Magic…',
  rc8 =>
    function (h) {
      const r = rc8(h);
      h.mods = {};
      if (wellFed()) {
        for (const k of ['str', 'mag', 'def', 'mdef', 'maxhp']) {
          const b = h[k];
          h[k] = Math.round(b * 1.1);
          h.mods[k] = (h.mods[k] || 0) + h[k] - b;
        }
      }
      if (h.hp > h.maxhp) h.hp = h.maxhp;
      return r;
    }
);
{
  layer('tickClock', 'any@8505', function (tc8, dt) {
    tc8(dt);
    const m = S.flags.meal;
    if (m && !wellFed()) {
      delete S.flags.meal;
      for (const h of S.heroes) recalc(h);
      say('The glow of the family meal has worn off. No longer Well Fed.');
      saveGame();
    }
  });
}
const MEAL_COST = 500;
async function familyMeal() {
  if (S.resting) return;
  const F = farm(),
    n = Object.values(F.crates).reduce((a, b) => a + (b || 0), 0),
    left = wellFed();
  const head = `Cook a family meal? The whole party and Bobby sit down together, and everyone is Well Fed for a week: +10% Attack, Magic, Defense, Magic def. and Max HP.${left ? ` (Still Well Fed for ${left} more day${left > 1 ? 's' : ''}. A new meal restarts the week.)` : ''}`;
  const useFarm = n >= 6;
  const c = await askChoice(
    head + (useFarm ? '' : `\n\nThe icebox is short of farm goods (6 needed, ${n} on hand).`),
    useFarm ? ['Cook with 6 farm goods', 'Not now'] : [`Buy groceries (${MEAL_COST} G)`, 'Not now']
  );
  if (c !== 0) return;
  const used = [];
  if (useFarm) {
    let need = 6;
    while (need > 0) {
      const ks = Object.keys(F.crates)
        .filter(k => F.crates[k] > 0)
        .sort((a, b) => F.crates[b] - F.crates[a]);
      if (!ks.length) break;
      for (const k of ks) {
        if (!need) break;
        F.crates[k]--;
        used.push(k);
        need--;
      }
    }
  } else {
    if (S.gil < MEAL_COST) {
      say(`Groceries cost ${MEAL_COST} G. You have ${fmtG(S.gil)}.`);
      return;
    }
    S.gil -= MEAL_COST;
    used.push('potato', 'carrot', 'egg', 'milk', 'wheat', 'tomato');
  }
  S.resting = true;
  renderMenu();
  stage.classList.add('cutfx');
  await mealScene(used);
  stage.classList.remove('cutfx');
  S.flags.meal = { until: (S.flags.day || 1) + 7 };
  for (const h of S.heroes) {
    recalc(h);
    h.ko = false;
    h.hp = h.maxhp;
    h.mp = h.maxmp;
    h.poison = h.stone = h.confuse = false;
  }
  S.resting = false;
  say('Well Fed for 7 days! +10% Attack, Magic, Defense, Magic def. and Max HP. HP and MP restored.');
  renderMenu();
  saveGame();
}
hook(
  'homeCmd',
  'v3.66: Well Fed: +10% Attack, Magic, Defense, Magic…',
  hc2 =>
    function (a) {
      if (a === 'hm:meal') return familyMeal();
      return hc2(a);
    }
);
hook(
  'homeMenuOpts',
  'v3.66: Well Fed: +10% Attack, Magic, Defense, Magic…',
  hm2 =>
    function () {
      const left = wellFed();
      return (
        opt('hm:meal', 'Cook a family meal', left ? left + 'd' : '', 'Everyone eats together: Well Fed for a week') +
        hm2()
      );
    }
);
// #endregion
