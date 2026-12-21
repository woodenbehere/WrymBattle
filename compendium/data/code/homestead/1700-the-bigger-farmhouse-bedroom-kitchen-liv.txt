/* ---------- v3.66: the bigger farmhouse (bedroom, kitchen, living room, dining room) and family meals ---------- */
hook(
  'drawExtraTile',
  'v3.66: the bigger farmhouse bedroom kitchen liv',
  de3 =>
    function (t, tx, ty, f, ch) {
      if (!isWoodRoom() || !'αβγδεζηθικξο'.includes(t)) return de3(t, tx, ty, f, ch);
      if (!(typeof dinerFloorTile === 'function' && IM && IM.dinerTown && dinerFloorTile(tx, ty, f)))
        de3('u', tx, ty, f, ch);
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
          /* icebox, kept cold by a frost rune */ f('#3a2a1a', 2, 15, 12, 1);
          f('#a8b0c0', 2, 0, 12, 15);
          f('#e8ecf4', 3, 1, 10, 13);
          f('#a8b0c0', 3, 6, 10, 1);
          f('#6a7080', 11, 2, 1, 3);
          f('#6a7080', 11, 8, 1, 4);
          f('#ffffff', 4, 2, 2, 1);
          f('#86e0ff', 6, 3, 2, 1);
          f('#86e0ff', 7, 2, 1, 3);
          break;
        case 'δ':
          counter();
          if ((tx * 7) % 3 === 0) {
            f('#a8302a', 3, 2, 3, 3);
            f('#e8d8b0', 3, 1, 3, 1);
          } else {
            f('#e8e0c8', 8, 2, 5, 2);
            f('#c8b890', 9, 2, 3, 1);
          }
          break;
        case 'β':
          /* iron stove with a pot on */ f('#3a2a1a', 1, 15, 14, 1);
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
          /* kitchen island */ f('#3a2a1a', 0, 15, 16, 1);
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
          break;
        case 'ζ':
        case 'ξ': {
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
          break;
        }
        case 'η':
          /* low table with a card game left out */ f('#3a2a1a', 1, 13, 14, 1);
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
          break;
        case 'θ':
          /* dining table with a cloth, a runner and place settings */ f('#8a5a2a', 0, 0, 16, 16);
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
          break;
        case 'ι':
          f('#2a1a10', 3, 15, 10, 1);
          f('#5a3a1e', 3, 1, 10, 3);
          f('#7a4a24', 4, 2, 8, 1);
          f('#5a3a1e', 3, 4, 2, 5);
          f('#5a3a1e', 11, 4, 2, 5);
          f('#8a5a2a', 3, 8, 10, 4);
          f('#a8703a', 3, 8, 10, 1);
          f('#3a2410', 3, 12, 2, 3);
          f('#3a2410', 11, 12, 2, 3);
          break;
        case 'ο':
          f('#2a1a10', 3, 15, 10, 1);
          f('#8a5a2a', 3, 2, 10, 4);
          f('#a8703a', 3, 2, 10, 1);
          f('#3a2410', 3, 6, 2, 3);
          f('#3a2410', 11, 6, 2, 3);
          f('#5a3a1e', 3, 9, 10, 4);
          f('#7a4a24', 4, 10, 8, 1);
          f('#5a3a1e', 3, 6, 2, 3);
          f('#5a3a1e', 11, 6, 2, 3);
          break;
        case 'κ' /* the big bed, room for the whole party in a pinch */:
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
          break;
      }
      return true;
    }
);
// #region move any furniture that ended up inside the new walls back into storage
/* move any furniture that ended up inside the new walls back into storage */
hook(
  'enterInterior',
  'v3.66: move any furniture that ended up inside the new…',
  ei4 =>
    function (id, pos) {
      const r = ei4.apply(this, arguments);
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
      return r;
    }
);
{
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
// #region the meal cut scene: cooking, serving, a toast, then eating (about 10 s)
/* the meal cut scene: cooking, serving, a toast, then eating (about 10 s) */
const MEAL_SEATS = ['fighter', 'thief', 'white', 'hob', 'black', 'summoner'];
function mealScene(used) {
  const T0 = S.t,
    cols = used.map(k => (CROPS[k] ? CROPS[k].c : k === 'egg' ? '#fff3c4' : k === 'milk' ? '#f4f4f8' : '#e8d8b0'));
  let ph = -1;
  const caps = [
    'Ilse stirs the stew while Bobby chops vegetables.',
    'Bobby carries out the platters. Vesh tries to steal a roll.',
    'Everyone raises a mug. “To the homestead, and to Dusk and Dawn!”',
    'Second helpings all round. Garrick takes thirds.',
  ];
  const hob = t => {
    drawSprite(t.c, NPCSPR.bobby, t.x, t.y, { flip: !!t.flip });
  };
  return addFx(10400, (c, p) => {
    const a = p < 0.04 ? p / 0.04 : p > 0.96 ? (1 - p) / 0.04 : 1,
      t = S.t - T0,
      q = Math.min(3, Math.floor(p * 4)),
      pp = p * 4 - q;
    if (q !== ph) {
      ph = q;
      say(caps[q]);
    }
    c.save();
    zOver();
    c.globalAlpha = a;
    /* the room: plank wall, window, floor */
    c.fillStyle = '#6a4a2a';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#5a3a1e';
    for (let y = 6; y < 92; y += 9) c.fillRect(0, y, W, 1);
    c.fillStyle = '#8a5a2a';
    c.fillRect(0, 92, W, H - 92);
    c.fillStyle = '#7a4a24';
    for (let y = 96; y < H; y += 8) c.fillRect(0, y, W, 1);
    const day = !isNight();
    c.fillStyle = '#3a2418';
    c.fillRect(186, 14, 40, 30);
    c.fillStyle = day ? '#86b4f2' : '#1a2050';
    c.fillRect(188, 16, 36, 26);
    c.fillStyle = day ? '#bfe0f8' : '#fff3c4';
    c.fillRect(day ? 190 : 214, day ? 18 : 20, day ? 8 : 3, day ? 6 : 3);
    c.fillStyle = '#3a2418';
    c.fillRect(205, 16, 2, 26);
    c.fillRect(188, 28, 36, 2);
    if (q === 0) {
      /* kitchen: icebox, counters, stove, sink; Ilse at the stove, Bobby chopping at the island */
      c.fillStyle = '#a8b0c0';
      c.fillRect(20, 38, 24, 56);
      c.fillStyle = '#e8ecf4';
      c.fillRect(22, 40, 20, 52);
      c.fillStyle = '#a8b0c0';
      c.fillRect(22, 58, 20, 1);
      c.fillStyle = '#6a7080';
      c.fillRect(38, 46, 2, 6);
      c.fillRect(38, 64, 2, 10);
      c.fillStyle = '#86e0ff';
      c.fillRect(28, 48, 4, 1);
      c.fillRect(29, 46, 1, 5);
      c.fillStyle = '#d8b880';
      c.fillRect(44, 70, 140, 4);
      c.fillStyle = '#8a5a2a';
      c.fillRect(44, 74, 140, 20);
      c.fillStyle = '#7a4a24';
      for (let x = 48; x < 180; x += 16) c.fillRect(x, 77, 12, 14);
      c.fillStyle = '#2a2a30';
      c.fillRect(96, 62, 30, 32);
      c.fillStyle = '#3a3a44';
      c.fillRect(96, 62, 30, 8);
      c.fillStyle = '#c8401a';
      c.fillRect(102, 78, 18, 8);
      c.fillStyle = '#ff8a2a';
      c.fillRect(104, 81, 14, 2);
      c.fillStyle = '#6a6a7a';
      c.fillRect(100, 54, 14, 9);
      c.fillStyle = '#8a8a9a';
      c.fillRect(99, 54, 16, 2);
      c.fillStyle = '#c8843a';
      c.fillRect(101, 55, 12, 1);
      for (let k = 0; k < 5; k++) {
        const s = (t * 0.7 + k / 5) % 1;
        c.fillStyle = `rgba(240,240,250,${0.6 * (1 - s)})`;
        c.fillRect(Math.round(104 + k * 2 + Math.sin(t * 2 + k) * 4), Math.round(52 - s * 30), 2, 2);
      }
      c.fillStyle = '#5a6a7a';
      c.fillRect(140, 68, 22, 4);
      c.fillStyle = '#c8c8d8';
      c.fillRect(150, 62, 2, 6);
      c.fillRect(150, 62, 5, 2);
      campSpr(c, 'white', 118, 96, { flip: true });
      c.strokeStyle = '#c8a870';
      c.lineWidth = 1;
      const sx = Math.round(108 + Math.sin(t * 6) * 3);
      c.beginPath();
      c.moveTo(sx + 0.5, 54);
      c.lineTo(sx + 2.5, 68);
      c.stroke();
      campSpr(c, 'thief', 58, 96, {});
      hob({ c, x: 170, y: 112, flip: true });
      c.fillStyle = '#c8945a';
      c.fillRect(132, 109, 74, 8);
      c.fillStyle = '#e0b07a';
      c.fillRect(132, 109, 74, 1);
      c.fillStyle = '#7a4a24';
      c.fillRect(132, 117, 74, 18);
      c.fillStyle = '#6a3a1a';
      c.fillRect(136, 120, 66, 12);
      c.fillStyle = '#e0c08a';
      c.fillRect(150, 107, 18, 4);
      const kn = Math.abs(Math.sin(t * 9)) * 5;
      c.fillStyle = '#d8d8e0';
      c.fillRect(162, Math.round(101 + kn), 2, 6);
      for (let k = 0; k < 4; k++) {
        c.fillStyle = cols[k % cols.length];
        c.fillRect(152 + k * 3, 107, 2, 2);
      }
      c.fillStyle = '#c8b890';
      c.fillRect(184, 106, 14, 4);
      c.fillStyle = '#e8402a';
      c.fillRect(186, 104, 3, 3);
      c.fillStyle = '#ffd34a';
      c.fillRect(190, 104, 3, 3);
      c.fillStyle = '#5ab04a';
      c.fillRect(194, 105, 3, 2);
    } else {
      /* dining room: lantern, long table, everyone seated in a row */
      const lg = c.createRadialGradient(128, 30, 2, 128, 30, 90);
      lg.addColorStop(0, 'rgba(255,200,110,.35)');
      lg.addColorStop(1, 'rgba(255,160,60,0)');
      c.fillStyle = lg;
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#3a2418';
      c.fillRect(127, 0, 2, 22);
      c.fillStyle = '#ffd34a';
      c.fillRect(124, 22, 8, 8);
      c.fillStyle = '#fff3c4';
      c.fillRect(126, 24, 4, 4);
      c.fillStyle = '#5a3a1e';
      c.fillRect(24, 10, 30, 40);
      c.fillStyle = '#8a8a9a';
      c.fillRect(26, 12, 26, 36);
      c.fillStyle = '#1a1418';
      c.fillRect(30, 26, 18, 20);
      for (let k = 0; k < 4; k++) {
        const fl = Math.sin(t * 12 + k) * 2;
        c.fillStyle = k % 2 ? '#ff8a2a' : '#ffd34a';
        c.fillRect(32 + k * 4, Math.round(38 - fl), 3, 8 + Math.round(fl));
      }
      const seats = MEAL_SEATS.filter(k => k === 'hob' || campHero(k)),
        n = seats.length,
        xs = seats.map((k, i) => Math.round(52 + i * (152 / Math.max(1, n - 1))));
      seats.forEach((k, i) => {
        if (k === 'hob' && q === 1 && pp < 0.75) return;
        let y = 99;
        if (q === 3) y += Math.round(Math.sin(t * 5 + i * 1.7));
        const fl = xs[i] > 128;
        c.fillStyle = '#5a3a1e';
        c.fillRect(xs[i] - 6, 78, 12, 3);
        c.fillRect(xs[i] - 6, 78, 2, 18);
        c.fillRect(xs[i] + 4, 78, 2, 18);
        if (k === 'hob') hob({ c, x: xs[i], y, flip: fl });
        else campSpr(c, k, xs[i], y, { flip: fl });
      });
      if (q === 1 && pp < 0.75) {
        const hi = seats.indexOf('hob'),
          hx = Math.round(-10 + (xs[Math.max(0, hi)] + 10) * (pp / 0.75));
        hob({ c, x: hx, y: 110 });
        c.fillStyle = '#d8d8e0';
        c.fillRect(hx + 3, 90, 14, 3);
        c.fillStyle = '#a8642a';
        c.fillRect(hx + 5, 87, 10, 3);
      }
      /* table */ c.fillStyle = '#f0ecd8';
      c.fillRect(30, 96, 196, 6);
      c.fillStyle = '#a8302a';
      c.fillRect(30, 98, 196, 2);
      c.fillStyle = '#d8d0b8';
      c.fillRect(30, 102, 196, 10);
      c.fillStyle = '#5a3a1e';
      c.fillRect(36, 112, 4, 20);
      c.fillRect(216, 112, 4, 20);
      c.fillStyle = '#fff3c4';
      c.fillRect(127, 90, 2, 6);
      c.fillStyle = '#ffd34a';
      c.fillRect(127, 88 + Math.round(Math.sin(t * 15)), 2, 2);
      seats.forEach((k, i) => {
        const x = xs[i],
          served = q > 1 || (q === 1 && pp > (i + 1) / (n + 1));
        if (!served) return;
        c.fillStyle = '#ffffff';
        c.fillRect(x - 5, 95, 10, 3);
        const eaten = q === 3 ? Math.min(1, pp * 1.3) : 0,
          w = Math.round(6 * (1 - eaten));
        if (w > 0) {
          c.fillStyle = '#8a4a24';
          c.fillRect(x - 3, 94, w, 2);
          c.fillStyle = cols[i % cols.length];
          c.fillRect(x - 3 + w - 2, 93, 2, 2);
        }
        /* mugs: on the table, then raised and clinked */
        let my = 93;
        if (q === 2) my = Math.round(93 - Math.min(1, pp * 2.2) * 22);
        const mx = x + (x > 128 ? -8 : 6);
        c.fillStyle = '#c8902a';
        c.fillRect(mx, my, 3, 4);
        c.fillStyle = '#fff3c4';
        c.fillRect(mx, my - 1, 3, 1);
        if (q === 2 && pp > 0.45 && pp < 0.8) {
          c.fillStyle = `rgba(255,240,180,${1 - (pp - 0.45) / 0.35})`;
          for (let s = 0; s < 4; s++)
            c.fillRect(
              mx + 1 + Math.round(Math.cos(s * 1.6 + i) * 4),
              my - 2 + Math.round(Math.sin(s * 1.6 + i) * 4),
              1,
              1
            );
        }
      });
      if (q === 3)
        for (let k = 0; k < 4; k++) {
          const s = (t * 0.6 + k / 4) % 1;
          c.fillStyle = `rgba(240,240,250,${0.5 * (1 - s)})`;
          c.fillRect(Math.round(xs[k % xs.length] + Math.sin(t + k) * 3), Math.round(90 - s * 20), 1, 2);
        }
      if (q === 2 && pp > 0.4) {
        c.font = 'bold 10px monospace';
        c.textAlign = 'center';
        c.fillStyle = '#000';
        c.fillText('Cheers!', 129, 57);
        c.fillStyle = '#ffd34a';
        c.fillText('Cheers!', 128, 56);
      }
    }
    c.globalAlpha = 1;
    c.restore();
  });
}
let last = performance.now();
(function frame(now) {
  try {
    frameMeasure();
  } catch (e) {
    errNote(e, 'frame-measure');
  }
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  S.t += dt;
  if (S && S.wyrmDone && S.flags && !document.hidden && !S.paused) {
    const st = S.flags.st || (S.flags.st = {});
    st.play = (st.play || 0) + dt;
  }
  update(dt);
  render(dt);
  updateHud();
  frameJobs(now);
  requestAnimationFrame(frame);
})(last);
// #endregion
