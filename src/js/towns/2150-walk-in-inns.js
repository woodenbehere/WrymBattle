/* ================= v3.184: walk-in inns — painted by hand at 3×, with a reception desk, a room with five beds, a bar with a piano, a stage, and drinks that buff the party ================= */
// #region townsfolk get the 3× treatment too, wherever the scene is drawn at 3×
/* townsfolk get the 3× treatment too, wherever the scene is drawn at 3× */
const HR_REG = {};
let hrNpcN = 0;
function hrBuildNpc(spr) {
  const G = hrGrid(spr),
    C = G.C,
    P = spr.pal,
    sk = P.s || P.f || '#eabf98';
  spr.map.forEach((r, j) => {
    for (let i = 0; i < r.length && i < 12; i++)
      if (r[i] === 'e') {
        for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) if (C[j * 3 + y]) C[j * 3 + y][i * 3 + x] = sk;
        C[j * 3][i * 3 + 1] = '#1b1012';
        C[j * 3 + 1][i * 3 + 1] = '#1b1012';
        C[j * 3][i * 3 + 2] = '#f4f2ee';
        C[j * 3 + 2][i * 3 + 1] = pShade(sk, -0.18);
      }
  });
  return G;
}
hook(
  'hrBuild',
  'v3.184: townsfolk get the 3× treatment too, wherever…',
  hb0 =>
    function (k) {
      if (k.startsWith('npc:')) return hrBuildNpc(HR_REG[k]);
      return hb0(k);
    }
);
hook(
  'hrSet',
  'v3.184: townsfolk get the 3× treatment too, wherever…',
  hs0 =>
    function (k) {
      if (!k.startsWith('npc:')) return hs0(k);
      const spr = HR_REG[k],
        sig = k + '|' + Object.values(spr.pal).join(',') + spr.map.join('');
      let e = HR.cache.get(k);
      if (e && e.sig === sig) return e;
      const G = hrBuildNpc(spr),
        mk = f => hrCanvas(G, f);
      e = {
        sig,
        W: G.W,
        H: G.H,
        n: mk(c => c),
        grey: mk((c, o) => (o ? '#141018' : hrToHex(greyOf(c)))),
        white: mk((c, o) => (o ? null : '#ffffff')),
        sick: mk(c => hrToHex(sickCol(c))),
        spk: [],
      };
      HR.cache.set(k, e);
      return e;
    }
);
hook(
  'drawSprite',
  'v3.184: townsfolk get the 3× treatment too, wherever…',
  dsI =>
    function (c, spr, x, y, o) {
      if (
        spr &&
        !spr.hrKey &&
        spr.map &&
        spr.pal &&
        S.scene === 'castle' &&
        hrScene() &&
        c === ctx &&
        spr.map.length <= 16 &&
        tfSpecFor(spr)
      ) {
        const k = 'npc:' + ++hrNpcN;
        HR_REG[k] = spr;
        spr.hrKey = k;
      }
      return dsI(c, spr, x, y, o);
    }
);
{
  const hsc = hrScene;
  hrScene = () => hsc() || !!(S && S.scene === 'castle' && IM && IM.inn);
}
hook(
  'czZoomable',
  'v3.184: townsfolk get the 3× treatment too, wherever…',
  czz =>
    function () {
      if (IM && IM.inn) return false;
      return czz();
    }
);

// #endregion
// #region drinks: one at a time, each lasting a number of battles
/* ---- drinks: one at a time, each lasting a number of battles ---- */
const DRINKS = {
  ale: { n: 'Hearth Ale', p: 60, b: 5, d: '+10% damage dealt.', col: '#e8a838', dmg: 1.1 },
  mead: {
    n: 'Honey Mead',
    p: 120,
    b: 6,
    d: 'Each battle starts with the party healed for 20% of their HP.',
    col: '#f0c858',
    hp: 0.2,
  },
  stout: { n: 'Ironbrew Stout', p: 200, b: 5, d: 'The party takes 15% less damage.', col: '#4a2e1e', guard: 0.85 },
  wine: { n: 'Elven Wine', p: 250, b: 6, d: 'Each battle starts with 25% of MP restored.', col: '#9a2a4a', mp: 0.25 },
  cider: { n: 'Quicksilver Cider', p: 300, b: 5, d: 'Turns come 20% faster.', col: '#c8e078', haste: 1.2 },
  whiskey: {
    n: 'Dragonfire Whiskey',
    p: 500,
    b: 4,
    d: '+25% damage dealt, but 10% more damage taken.',
    col: '#c84a1a',
    dmg: 1.25,
    guard: 1.1,
  },
  lager: { n: 'Golden Lager', p: 400, b: 8, d: '+30% gold from battles.', col: '#f4d050', gil: 1.3 },
  sherry: { n: 'Scholar’s Sherry', p: 400, b: 8, d: '+30% EXP from battles.', col: '#b8682a', exp: 1.3 },
  milk: {
    n: 'Glass of Milk',
    p: 10,
    b: 0,
    d: 'Sobers the party up: clears whatever they’re drinking.',
    col: '#f4f4f0',
  },
};
const drinkNow = () => {
  const d = S.flags && S.flags.drink;
  return d && d.left > 0 && DRINKS[d.id] ? d : null;
};
const bDrink = () => (S && S.scene === 'battle' && S.battleDrink ? DRINKS[S.battleDrink] : null);
hook(
  'startBattle',
  'v3.184: drinks: one at a time, each lasting a number of…',
  sbD =>
    function () {
      const d = drinkNow();
      S.battleDrink = d ? d.id : null;
      if (d) {
        d.left--;
      }
      const r = sbD.apply(this, arguments);
      if (d) {
        const D = DRINKS[d.id];
        for (const h of S.heroes) {
          if (h.ko || h.stone) continue;
          if (D.hp) h.hp = Math.min(h.maxhp, h.hp + Math.round(h.maxhp * D.hp));
          if (D.mp) h.mp = Math.min(h.maxmp, h.mp + Math.round(h.maxmp * D.mp));
        }
        setTimeout(() => {
          try {
            say(
              `${D.n}: ${d.left > 0 ? d.left + ' more battle' + (d.left > 1 ? 's' : '') : 'this is the last battle'} before it wears off.`
            );
          } catch (e) {
            errNote(e, 107);
          }
        }, 700);
        if (d.left <= 0) S.flags.drink = null;
      }
      return r;
    }
);
hook(
  'hitDragon',
  'v3.184: drinks: one at a time, each lasting a number of…',
  hiD =>
    function (v, elem, crit) {
      const D = bDrink();
      if (D && D.dmg && typeof v === 'number') v *= D.dmg;
      return hiD.call(this, v, elem, crit);
    }
);
hook(
  'hurt',
  'v3.184: drinks: one at a time, each lasting a number of…',
  huD =>
    function (h, n, type, elem) {
      const D = bDrink();
      if (D && D.guard && typeof n === 'number') n *= D.guard;
      return huD.call(this, h, n, type, elem);
    }
);
const drinkHaste = () => {
  const D = bDrink();
  return (D && D.haste) || 1;
};
const drinkRew = () => {
  const D = bDrink();
  return { e: (D && D.exp) || 1, g: (D && D.gil) || 1 };
};

// #endregion
// #region the inns: one per town, each with its own name and colours
/* ---- the inns: one per town, each with its own name and colours ---- */
// #endregion
// #region INN_STYLE: see ../data/2140-inn-style.js
/* INN_STYLE: see ../data/2140-inn-style.js */
const INN_TILES = {
  bar: '①',
  piano: '③',
  bed: '④',
  stand: '⑤',
  table: '⑥',
  desk: '⑦',
  plant: '⑧',
  fire: '⑨',
  bench: '⑩',
  wardrobe: '⑫',
};
for (const c of Object.values(INN_TILES)) {
  C_BLOCK.add(c);
  BUMP_EXTRA.add(c);
}
// #endregion
// #region the people of the inn
/* the people of the inn */
Object.assign(NPCSPR, {
  barkeep: { pal: VPAL({ h: '#3a2a1a', t: '#f4f0e6', p: '#3a2a1a' }), map: VMAP.man },
  clerk: { pal: VPAL({ h: '#8a4a24', d: '#3a5a8a' }), map: VMAP.woman },
  bard: { pal: VPAL({ h: '#c8a040', t: '#8a2a8a', p: '#2a2a3a' }), map: VMAP.man },
  pianist: { pal: VPAL({ h: '#e8e8f0', t: '#1a1a2a', p: '#1a1a2a' }), map: VMAP.man },
  dancer: { pal: VPAL({ h: '#1a1a1a', d: '#c8302a' }), map: VMAP.woman },
  patron1: { pal: VPAL({ h: '#6a4a2a', t: '#4a6a3a', p: '#3a3a4a' }), map: VMAP.man },
  patron2: { pal: VPAL({ h: '#d8b060', d: '#6a4a8a' }), map: VMAP.woman },
  patron3: { pal: VPAL({ h: '#2a2a2a', t: '#8a5a2a', p: '#2a2a3a', s: '#8a5a3a' }), map: VMAP.man },
  patron4: { pal: VPAL({ h: '#a83a2a', d: '#2a6a6a' }), map: VMAP.woman },
  drunk: { pal: VPAL({ h: '#8a8a8a', t: '#7a3a2a', p: '#3a3a3a', s: '#e8a888' }), map: VMAP.man },
});
const INN_GOSSIP = {
  village: 'They say the castle cook puts honey in the stew. The king pretends not to notice.',
  town: 'Old Bertram swears his prize ox can count to four.',
  ironhold: 'Dwarven ale is brewed under the mountain. It has never once seen sunlight, and it’s proud of that.',
  highmere: 'Up here the stars feel close enough to pocket. Don’t try. I did.',
  coralhaven: 'A pearl diver came in last week with a shell the size of a door. Nobody believes him.',
  stormhaven: 'Third lightning strike on the bell tower this month. The bell rings better for it.',
  umbra: 'The lanterns never go out here. Nobody remembers who lights them.',
};
function innNpcs(town) {
  const st = INN_STYLE[town] || INN_STYLE.village,
    eve = () => {
      const m = clockMin();
      return m >= 18 * 60 || m < 2 * 60;
    },
    g = (n, l) => () => [`${n}: ${pick(l)}`];
  return [
    {
      x: 5,
      y: 3,
      spr: 'barkeep',
      talk: () => {
        innBar(town);
        return null;
      },
    },
    {
      x: 18,
      y: 10,
      spr: 'clerk',
      talk: () => {
        innDesk(town);
        return null;
      },
    },
    {
      x: 3,
      y: 11,
      spr: 'bard',
      talk: g('Bard', [
        'This one’s about a dragon who only wanted a nap.',
        'Requests cost a drink. Sad songs cost two.',
        'I learned this tune from a sailor. He learned it from a mermaid. Allegedly.',
      ]),
    },
    {
      x: 10,
      y: 3,
      spr: 'pianist',
      when: eve,
      talk: g('Pianist', [
        'Evenings belong to the piano. Sit, listen, have a drink.',
        'I only know eleven songs. Nobody has noticed yet.',
      ]),
    },
    {
      x: 3,
      y: 5,
      spr: 'patron1',
      talk: g('Patron', [
        INN_GOSSIP[town] || INN_GOSSIP.village,
        'The Honey Mead here could raise the dead. Well, the tired.',
        'One more and I’ll fight a dragon myself.',
      ]),
    },
    {
      x: 7,
      y: 5,
      spr: 'patron2',
      talk: g('Patron', [
        'The barkeep’s Quicksilver Cider? I ran home in half the time.',
        'Don’t drink the Dragonfire Whiskey before a fight. Or do. It’s your face.',
      ]),
    },
    {
      x: 7,
      y: 10,
      spr: 'patron3',
      talk: g('Patron', [
        'Best seat in the house. You can see the stage and the door.',
        'I came in for one drink. That was Tuesday.',
      ]),
    },
    {
      x: 11,
      y: 9,
      spr: 'patron4',
      talk: g('Patron', [`Welcome to ${st.name}! The beds are soft and the stew is hot.`, INN_GOSSIP[town] || '']),
    },
    {
      x: 6,
      y: 12,
      spr: 'dancer',
      wander: [6, 10, 6, 13],
      talk: g('Dancer', ['Dance with me? No? Then clap at least!', 'The bard plays faster when someone’s dancing.']),
    },
    {
      x: 9,
      y: 15,
      spr: 'patron1',
      wander: [7, 14, 13, 15],
      talk: g('Traveller', [
        'Long road. Good inn. That’s all I ask.',
        'Rent a room at the desk. The beds upstairs, er, in back, are the best in town.',
      ]),
    },
    {
      x: 19,
      y: 5,
      spr: 'maid',
      wander: [16, 4, 23, 6],
      talk: g('Maid', ['Fresh sheets on every bed. Five beds, five sets.', 'Mind the wardrobe door, it sticks.']),
    },
    { x: 3, y: 16, spr: 'drunk', sleep: true, talk: () => ['Snoring patron: Zzz… one more round… zzz…'] },
  ];
}
function innEnter(k) {
  const town = IM.id,
    [dx, dy] = k.split(',').map(Number),
    back = { x: dx * CT + 8, y: (dy + 1) * CT + 8 };
  const M = MAPS['inn_' + town] || makeInn(town, back);
  M.parentPos = back;
  enterInterior(M.id);
}

// #endregion
// #region bumping into things
/* bumping into things */
{
  layer('interact', 'camp@11496', function (ia16, tx, ty) {
    if (!(IM && IM.inn) || npcAt(tx, ty)) return ia16(tx, ty);
    const t = CASTLE[ty] && CASTLE[ty][tx],
      town = IM.town,
      T = INN_TILES,
      eve = (() => {
        const m = clockMin();
        return m >= 18 * 60 || m < 2 * 60;
      })();
    if (t === T.bar) return innBar(town);
    if (t === T.desk) return innDesk(town);
    if (t === T.bed)
      return askChoice(`Turn in for the night? A room is ${INN_COST} G.`, ['Rest', 'Not yet']).then(c => {
        if (c === 0) innRest();
      });
    if (t === T.piano) {
      if (eve) return showDialog(['The pianist gives you a look that says “after my set.”']);
      try {
        SND.jingle('camp', 9000);
      } catch (e) {
        errNote(e, 108);
      }
      return showDialog([`${thief().name} sits down and plays a gentle little tune. A few patrons raise their mugs.`]);
    }
    const L = {
      [T.stand]: ['A brass lamp glows on the nightstand.'],
      [T.table]: [
        pick([
          'A candle, two mugs, and a game of cards someone abandoned mid-hand.',
          'The table is sticky with ale and good memories.',
          'Someone has carved their initials into the tabletop. Several someones.',
        ]),
      ],
      [T.plant]: ['A leafy plant in a clay pot. Someone waters it with leftover tea.'],
      [T.fire]: ['The fire crackles. The whole room smells of woodsmoke.'],
      [T.bench]: ['A long bench by the door, worn smooth by a hundred travellers.'],
      [T.wardrobe]: ['The wardrobe is empty except for a spare blanket and a mothball.'],
    }[t];
    if (L) return showDialog(L);
    return ia16(tx, ty);
  });
}
function innDesk(town) {
  const st = INN_STYLE[town] || INN_STYLE.village,
    d = drinkNow();
  askChoice(`Clerk: Welcome to ${st.name}! A room with five beds is ${INN_COST} G a night.`, [
    'Rent a room',
    'About the bar',
    'Nothing, thanks',
  ]).then(c => {
    if (c === 0) innRest();
    else if (c === 1)
      showDialog([
        'Clerk: The barkeep pours drinks that put a spring in your step: stronger swings, thicker skin, quicker feet.',
        'Clerk: One drink at a time, mind. It lasts a few battles, then it wears off.' +
          (d
            ? ` Your party’s still feeling the ${DRINKS[d.id].n} (${d.left} battle${d.left > 1 ? 's' : ''} left).`
            : ''),
      ]);
  });
}
// #endregion
// #region the bar menu
/* the bar menu */
let IB = null;
function innBar(town) {
  if (IB) return;
  const w = document.createElement('div');
  w.id = 'ibOv';
  w.className = 'mgpanel';
  document.body.appendChild(w);
  IB = { w, town };
  ibDraw();
  w.addEventListener('click', e => {
    const b = e.target.closest('[data-ib]');
    if (!b || b.disabled) return;
    const [k, id] = b.dataset.ib.split(':');
    if (k === 'x') {
      w.remove();
      IB = null;
      saveGame();
      renderMenu();
      return;
    }
    if (k === 'buy') {
      const D = DRINKS[id];
      if (S.gil < D.p) return;
      S.gil -= D.p;
      SND.fx('sell');
      if (id === 'milk') {
        S.flags.drink = null;
        IB.note = 'Barkeep: Milk. Bold choice. There, you’re sober as a judge.';
      } else {
        S.flags.drink = { id, left: D.b };
        IB.note = `Barkeep: ${pick(['Here you go. Don’t fight anything too big.', 'One ' + D.n + '. Drink it slow.', 'On the house? No. But it’s worth every coin.'])} (${D.d} Lasts ${D.b} battles.)`;
      }
    }
    ibDraw();
  });
}
function ibDraw() {
  const w = IB.w,
    st = INN_STYLE[IB.town] || INN_STYLE.village,
    d = drinkNow();
  w.innerHTML = `<div class="mgcard"><div class="mghead"><b>${esc(st.name)} · Bar</b><span>${fmtG(S.gil)}</span><button type="button" data-ib="x:" class="mgx">Back ↩</button></div>
   <p class="mgnote">${esc(IB.note || 'Barkeep: What’ll it be? One drink at a time. Each one lasts a few battles.')}</p>
   <p class="mgnote">${d ? `Drinking now: <b>${esc(DRINKS[d.id].n)}</b> · ${d.left} battle${d.left > 1 ? 's' : ''} left` : 'Nothing to drink yet.'}</p>
   <p class="lab">Drinks</p>${Object.entries(DRINKS)
     .map(
       ([id, D]) =>
         `<div class="srow"><div class="sinfo"><b><span class="ardot" style="background:${D.col}"></span>${esc(D.n)}</b><span>${esc(D.d)}${D.b ? ` Lasts ${D.b} battles.` : ''}</span></div><div class="sbuy"><span class="price">${fmtG(D.p)}</span><button type="button" class="btn sm" data-ib="buy:${id}"${S.gil < D.p ? ' disabled' : ''}>Order</button></div></div>`
     )
     .join('')}</div>`;
  const r = cv.getBoundingClientRect();
  Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
}
// #endregion
// #region resting and the inn's music
/* resting and the inn's music */
{
  const irI = innRest;
  innRest = async function () {
    const inn = IM && IM.inn,
      g0 = S.gil;
    const r = await irI.apply(this, arguments);
    if (inn && IM && IM.inn && S.gil < g0 && !S.flags.solo) {
      S.cpos = { x: 20 * CT + 8, y: 5 * CT + 8 };
      S.cam = null;
    }
    return r;
  };
}
hook(
  'sndPick',
  'v3.184: drawing: the painted room replaces the tiles…',
  spI =>
    function () {
      if (S && S.scene === 'castle' && IM && IM.inn) return 'sneak';
      return spI();
    }
);
// #endregion
