/* ---------- v3.6: class advancement and new outfits ---------- */
const PROMO = {
  fighter: {
    cls: 'Paladin',
    skill: 'holyblade',
    trial: 'blackknight',
    who: 'King Aldous',
    need: 'level 20 and the Hill Ogre slain',
  },
  white: {
    cls: 'High Cleric',
    skill: 'benediction',
    trial: 'lich',
    who: 'Queen Elowen',
    need: 'Grand Mend and level 20',
  },
  black: { cls: 'Archmage', skill: 'ultima', trial: 'runeward', who: 'Queen Elowen', need: 'Sunburst and level 20' },
  summoner: {
    cls: 'Master Summoner',
    skill: 'alexander',
    trial: 'eidolon',
    who: 'Queen Elowen',
    need: 'Drakonis and level 20',
  },
};
function promoted(k) {
  return k === 'thief' ? !!(S && S.flags && S.flags.ninja) : !!(S && S.flags && S.flags.promo && S.flags.promo[k]);
}
function promoReady(k) {
  const h = S.heroes.find(x => x.key === k);
  if (!h || promoted(k)) return false;
  if (k === 'fighter') return h.lv >= 20 && !!S.flags.ogre;
  return h.lv >= 20 && h.skills.includes({ white: 'curaga', black: 'flare', summoner: 'bahamut' }[k]);
}
function promoBonus(h, t) {
  if (!promoted(h.key) || h.key === 'thief') return;
  const P = PROMO[h.key];
  h.cls = P.cls;
  if (h.key === 'fighter') {
    t.str += 10;
    t.spd += 1;
    t.def += 10;
    t.mdef += 8;
    for (const id of ['holyblade', 'layhands']) if (!h.skills.includes(id)) h.skills.push(id);
  } else if (h.key === 'white') {
    t.mag += 14;
    t.mdef += 10;
  } else if (h.key === 'black') {
    t.mag += 18;
  } else {
    t.mag += 16;
    t.mdef += 6;
  }
}
function promoMp(h) {
  return !promoted(h.key) || h.key === 'thief' ? 0 : h.key === 'fighter' ? 48 : 60;
}

// #region outfits
/* outfits */
Object.assign(SPR, {
  fighterP: {
    pal: {
      h: '#dfe4ec',
      H: '#8a94a0',
      g: '#e8c048',
      s: '#c48a5e',
      e: '#1b1012',
      a: '#c8d0da',
      A: '#8a94a0',
      b: '#3d6fb3',
      w: '#f4f6fa',
      c: '#b8323a',
      k: '#5a5e6a',
    },
    map: [
      '....gHHg....',
      '...hhhhhhH..',
      '..ghhhhhhhH.',
      '...seshhhH..',
      '...ssssH....',
      '....sss.....',
      'w.aaaaaaaAc.',
      'wsabbgbbacc.',
      'w.abgggbacc.',
      'g..bbgbbacc.',
      '...aAAAAa.c.',
      '...aa..aa...',
      '...aA..Aa...',
      '..kkk.kkk...',
    ],
  },
  thiefP: {
    pal: {
      h: '#2a2e4a',
      m: '#1a1c2e',
      s: '#e2a77c',
      e: '#1b1012',
      c: '#d83a3a',
      b: '#30344e',
      d: '#1e2034',
      w: '#c8ccd8',
      k: '#141420',
    },
    map: [
      '............',
      '...hhhhhh...',
      '..hhhhhhhh..',
      '..hssessh...',
      '..hmmmmmhh..',
      '...mmmmm.cc.',
      '..dccccbd.cc',
      '.sbbbbbbbs..',
      'w.bbddbbb...',
      '...bbbbbb...',
      '...dd..dd...',
      '...dd..dd...',
      '..kkk.kkk...',
    ],
  },
  whiteP: {
    pal: {
      h: '#ffffff',
      g: '#e8c048',
      r: '#3a6ac8',
      s: '#6e4428',
      e: '#1b1012',
      b: '#f4f0e8',
      o: '#86e0ff',
      w: '#c9a24a',
      k: '#7a5434',
    },
    map: [
      'o...hhhh....',
      'w..hhghhh...',
      'w.hhgrghhh..',
      'w.hsesshhh..',
      'w.hssssshh..',
      'w.hhsssshh..',
      'w.gbbbbbbg..',
      'wsbbbbbbbb..',
      'w.bbgbbgbbs.',
      'w.bbbbbbbb..',
      'w.bgbbbbgb..',
      '..gbbbbbbg..',
      '..gggggggg..',
      '..kk...kk...',
    ],
  },
  blackP: {
    pal: {
      t: '#121216',
      T: '#2c2c38',
      n: '#2f7a46',
      d: '#16161c',
      f: '#e8c49a',
      e: '#1b1012',
      g: '#f0f0f8',
      b: '#4a4a5a',
      B: '#30303e',
      w: '#3a2a4a',
      s: '#e8c49a',
      k: '#2a2a34',
    },
    sparkle: true,
    hatSpark: true,
    /* v3.94: the Archmage wears a tall black pointed hat that glitters with green sparks */
    map: [
      '......t.....',
      '.....tT.....',
      '.....ttT....',
      '....tttT....',
      '....ttttT...',
      '...nnnnnT...',
      '...tttttT...',
      '.tttttttttT.',
      '..gfefffg...',
      '..gggggggg..',
      '...gggggg...',
      'w.bbbbbbbb..',
      'w.bbbbbbbB..',
      'wsbbbbbbbbs.',
      'w.bbbbbbbB..',
      '..bbbbbbbB..',
      '..BBBBBBBB..',
      '..kk...kk...',
    ],
  },
  summonerP: {
    pal: {
      o: '#f0e0b0',
      g: '#e8c048',
      h: '#a678e0',
      s: '#f1cfa6',
      e: '#1b1012',
      b: '#4a1e6e',
      c: '#c84a8a',
      k: '#4a3020',
    },
    map: [
      '..o......o..',
      '..oo....oo..',
      '..ogggggo...',
      '..hhhhhhhh..',
      '..hseshhhhc.',
      '..hsssshhhcc',
      '...ssshhhhcc',
      '..gbbbbbbbcc',
      '.sbbbbbbbbsc',
      '..bgbbbbgb.c',
      '..bbggbbbb.c',
      '..bgbbbbgb..',
      '..bbbbbbbbb.',
      '..bbbbbbbbbb',
      '..kk...kk...',
    ],
  },
});
for (const k of ['fighterP', 'thiefP', 'whiteP', 'blackP', 'summonerP']) {
  SPR[k].grey = {};
  for (const c in SPR[k].pal) SPR[k].grey[c] = greyOf(SPR[k].pal[c]);
}
function heroSpr(h) {
  return promoted(h.key) && SPR[h.key + 'P'] ? SPR[h.key + 'P'] : SPR[h.key];
}

// #endregion
// #region new skills
/* new skills */
Object.assign(SK, {
  hundredfist: { name: 'Hundred Fists', mp: 0, t: 'enemy', d: 'Six lightning-fast blows' },
  holyblade: {
    name: 'Holy Blade',
    mp: 0,
    t: 'enemy',
    d: 'A sword stroke of holy light; full power from either row (Paladin)',
  },
  layhands: { name: 'Lay on Hands', mp: 16, t: 'ally', d: 'Restore half an ally’s HP and cure ailments (Paladin)' },
  benediction: { name: 'Benediction', mp: 90, t: 'party', d: 'Fully heal and cleanse the whole party (High Cleric)' },
  ultima: { name: 'Oblivion', mp: 120, t: 'enemy', all: true, d: 'Raw magic tears through every enemy (Archmage)' },
  alexander: {
    name: 'Bastion',
    mp: 120,
    t: 'enemy',
    all: true,
    d: 'Final Verdict: holy damage to all enemies (Master Summoner)',
  },
});
Object.assign(POW, { ultima: 44, alexander: 40 });
SK_EL.alexander = 'holy';
SK_EL.holyblade = 'holy';
FIELD_SK.benediction = 'all';
FIELD_SK.layhands = 'one';
hook(
  'castField',
  'v3.6: new skills',
  cf0 =>
    function (c, id, tg) {
      if (id === 'layhands') {
        c.mp -= mpCost(c, SK[id]);
        const t = tg && !tg.ko ? tg : c;
        const v = fieldHealHp(t, t.maxhp * 0.5);
        t.poison = t.stone = t.confuse = false;
        return `${c.name} lays hands on ${t.name}: ${v} HP restored.`;
      }
      if (id !== 'benediction') return cf0(c, id, tg);
      c.mp -= mpCost(c, SK[id]);
      for (const x of S.heroes) {
        if (x.ko) continue;
        x.hp = x.maxhp;
        x.poison = x.stone = x.confuse = false;
      }
      return 'A soft light falls on the party. Fully healed.';
    }
);
{
  const dh4 = doHero4;
  doHero4 = async function (h, id, tg) {
    const d = S.dragon;
    switch (id) {
      case 'holyblade': {
        await stepIn(h, 26);
        banner('Holy Blade');
        addFx(700, (c, p) => {
          c.fillStyle = `rgba(255,246,200,${0.85 * (1 - p)})`;
          c.fillRect(DX - 5, 0, 10, H);
          c.fillStyle = `rgba(255,255,255,${1 - p})`;
          c.fillRect(DX - 1, 0, 2, H);
        });
        slashFx(DX, DY, '#fff3c4');
        flash('#fff6d0', 220);
        const crit = Math.random() < 0.12;
        hitDragon(h.str * 8.2 * 2.3 * rnd(0.9, 1.1) * (crit ? 2 : 1), 'holy', crit);
        for (let k = 0; k < 12; k++)
          part(DX + rnd(-10, 10), DY + rnd(-14, 10), {
            vy: rnd(-40, -10),
            life: rnd(0.3, 0.7),
            c: pick(['#ffffff', '#fff3c4', '#ffd34a']),
          });
        await sleep(380);
        await stepOut(h);
        return;
      }
      case 'layhands': {
        const t = tg && !tg.ko ? tg : h;
        await castPose(h, '#fff3c4', 360);
        for (let k = 0; k < 12; k++)
          part(t.x + rnd(-8, 8), t.y - rnd(0, 18), {
            vy: rnd(-40, -15),
            life: rnd(0.4, 0.8),
            c: pick(['#ffffff', '#fff3c4', '#ffd34a']),
          });
        healFx(t);
        heal(t, t.maxhp * 0.5);
        cureStatus(t);
        say(`${h.name} lays hands on ${t.name}.`);
        await sleep(420);
        return;
      }
      case 'hundredfist': {
        await stepIn(h, 26);
        let k = 0;
        for (; k < 6 && !d.dead; k++) {
          punchFx(DX + rnd(-12, 12), DY + rnd(-12, 10));
          strike(h, 0.62, true);
          h.dx = -26 + rnd(-5, 5);
          if (k % 2) shake();
          await sleep(90);
        }
        say(`${h.name} unleashes ${k} blows!`);
        h.dx = -26;
        await sleep(150);
        await stepOut(h);
        return;
      }
      case 'benediction': {
        await castPose(h, '#fff3c4', 420);
        addFx(1100, (c, p) => {
          c.fillStyle = `rgba(255,246,200,${0.35 * Math.sin(p * Math.PI)})`;
          c.fillRect(0, 0, W, H);
        });
        for (const x of S.heroes) {
          if (x.ko || (x.stone && false)) continue;
          for (let k = 0; k < 10; k++)
            part(x.x + rnd(-8, 8), x.y - rnd(0, 18), {
              vy: rnd(-40, -15),
              life: rnd(0.4, 0.8),
              c: pick(['#ffffff', '#fff3c4', '#ffd34a']),
            });
          healFx(x);
          heal(x, x.maxhp);
          cureStatus(x);
        }
        say('Benediction! The party is restored.');
        await sleep(450);
        return;
      }
      case 'ultima': {
        await castPose(h, '#7affb0', 500);
        banner('Oblivion');
        await addFx(1300, (c, p) => {
          const cx = 70,
            cy = 86,
            r = p * 150;
          c.fillStyle = `rgba(0,20,10,${0.55 * Math.sin(p * Math.PI)})`;
          c.fillRect(0, 0, W, H);
          c.strokeStyle = `rgba(122,255,176,${1 - p})`;
          c.lineWidth = 3;
          c.beginPath();
          c.arc(cx, cy, r, 0, 7);
          c.stroke();
          c.strokeStyle = `rgba(255,255,255,${1 - p})`;
          c.lineWidth = 1;
          c.beginPath();
          c.arc(cx, cy, r * 0.7, 0, 7);
          c.stroke();
        });
        shake();
        hitAll(h.mag * POW.ultima, null);
        await sleep(400);
        return;
      }
      case 'alexander': {
        await castPose(h, '#fff3c4', 300);
        await summonIntro('#fff3c4');
        banner('Bastion · Final Verdict');
        for (let k = 0; k < 8; k++) {
          const x = rnd(20, 150);
          addFx(500, (c, p) => {
            c.fillStyle = `rgba(255,250,220,${0.9 * (1 - p)})`;
            c.fillRect(x - 3, 0, 6, H);
            c.fillStyle = `rgba(255,255,255,${1 - p})`;
            c.fillRect(x - 1, 0, 2, H);
          });
          await sleep(80);
        }
        shake();
        flash('#ffffff', 350);
        hitAll(h.mag * POW.alexander, 'holy');
        await sleep(400);
        return;
      }
    }
    return dh4(h, id, tg);
  };
}

// #endregion
// #region the trial bosses
/* the trial bosses */
Object.assign(MON, {
  ironmonk: {
    name: 'Iron Sparring Golem',
    hp: 26000,
    exp: 0,
    gil: 0,
    spd: 1.1,
    scale: 4,
    big: true,
    boss: true,
    bg: 'hills',
    weak: ['thunder'],
    steals: 0,
    steal: [],
    drop: [],
    atk: [
      { name: 'Iron Palm', lo: 520, hi: 640, w: 3, col: '#ffffff' },
      { name: 'Whirlwind Kick', lo: 300, hi: 360, w: 2, all: true, col: '#c8ccd8' },
      { name: 'Stunning Blow', lo: 380, hi: 440, w: 1, col: '#ffd34a', st: 'confuse', ch: 0.35 },
    ],
    pal: { a: '#8a8a9a', A: '#5a5a6a', e: '#ffd34a', r: '#d83a3a', k: '#2a2a34' },
    map: [
      '....aaaa......',
      '...aAaaAa.....',
      '...aeaaea.....',
      '...aaaaaa.....',
      '.rr.aaaa......',
      'aaaaAAAAaaaa..',
      'aA.aaaaaa.Aa..',
      'aa.aAAAAa.aa..',
      '...aaaaaa.....',
      '...kkkkkk.....',
      '...aa..aa.....',
      '...aA..Aa.....',
      '..aaa..aaa....',
    ],
  },
  blackknight: {
    name: 'The Black Knight',
    hp: 32000,
    exp: 0,
    gil: 0,
    spd: 1.05,
    scale: 4,
    big: true,
    boss: true,
    bg: 'plains',
    weak: ['holy', 'thunder'],
    steals: 0,
    steal: [],
    drop: [],
    atk: [
      { name: 'Dark Blade', lo: 600, hi: 720, w: 3, col: '#b48cff' },
      { name: 'Shadow Wave', lo: 320, hi: 390, w: 2, all: true, type: 'mag', col: '#6a3a9a' },
      { name: 'Oathbreaker', lo: 880, hi: 980, w: 1, col: '#d83a3a' },
      { name: 'Dread Gaze', lo: 120, hi: 160, w: 1, all: true, type: 'mag', col: '#e88ad0', st: 'confuse', ch: 0.25 },
    ],
    pal: { a: '#3a3a48', A: '#1e1e28', e: '#ff3a3a', r: '#8a1a2a', s: '#c8ccd8', c: '#5a1a6a' },
    map: [
      '....aAAa......',
      '...aAaaAa.....',
      '...aeaaea.....',
      '...aaAAaa.....',
      'c...aaaa....s.',
      'cc.aaaaaaa..s.',
      'caaarrrraaa.s.',
      'caA.arraa.Aas.',
      'cc..aaaaa...s.',
      'c...aAAAa..aaa',
      '....aa.aa.....',
      '....aA.Aa.....',
      '...aaa.aaa....',
    ],
  },
  lich: {
    name: 'Plague Lich',
    hp: 30000,
    exp: 0,
    gil: 0,
    spd: 1,
    scale: 4,
    big: true,
    boss: true,
    bg: 'plains',
    weak: ['fire', 'holy'],
    steals: 0,
    steal: [],
    drop: [],
    atk: [
      { name: 'Soul Rend', lo: 600, hi: 700, w: 2, col: '#b48cff' },
      { name: 'Plague Breath', lo: 260, hi: 320, w: 2, all: true, type: 'mag', col: '#7ad05a', st: 'poison', ch: 0.7 },
      { name: 'Stone Gaze', lo: 0, hi: 0, w: 1, all: true, type: 'mag', col: '#c8b080', st: 'stone', ch: 0.22 },
      { name: 'Madness', lo: 120, hi: 160, w: 1, all: true, type: 'mag', col: '#e88ad0', st: 'confuse', ch: 0.3 },
    ],
    pal: { b: '#e8e0c8', B: '#a8a090', r: '#4a2a6a', R: '#2a1a3a', e: '#7aff5a', g: '#ffd34a' },
    map: [
      '....gggg......',
      '...bbbbbb.....',
      '...beBBeb.....',
      '...bbBBbb.....',
      '....bbbb......',
      '..rrrrrrrr....',
      '.rRrrrrrrRr...',
      'b.rrRRRRrr.b..',
      '..rrrrrrrr....',
      '..rRrrrrRr....',
      '..rrrrrrrrr...',
      '.rrRrrrRrrrr..',
      'rrrrrrrrrrrrr.',
    ],
  },
  runeward: {
    name: 'Rune Warden',
    hp: 36000,
    exp: 0,
    gil: 0,
    spd: 1,
    scale: 4,
    big: true,
    boss: true,
    bg: 'hills',
    weak: ['fire', 'ice', 'thunder'],
    steals: 0,
    steal: [],
    drop: [],
    atk: [
      { name: 'Rune Blade', lo: 560, hi: 660, w: 3, col: '#86e0ff' },
      { name: 'Arcane Burst', lo: 380, hi: 450, w: 2, all: true, type: 'mag', col: '#b48cff' },
    ],
    pal: { a: '#4a4a6a', A: '#2a2a44', c: '#86e0ff', C: '#3a8ab8', e: '#ffffff' },
    map: [
      '....aaaa......',
      '...aAaaAa.....',
      '...aeccea.....',
      '...aaccaa.....',
      '....aaaa....c.',
      '.aaaaccaaaa.c.',
      'aA.acCCca.Aac.',
      'aa.aaccaa.aac.',
      '...aaccaa...c.',
      '...aAAAAa.....',
      '...aa..aa.....',
      '...aA..Aa.....',
      '..aaa..aaa....',
    ],
  },
  eidolon: {
    name: 'Spirit Warden',
    hp: 34000,
    exp: 0,
    gil: 0,
    spd: 1.1,
    scale: 4,
    big: true,
    boss: true,
    bg: 'hills',
    weak: ['holy'],
    steals: 0,
    steal: [],
    drop: [],
    atk: [
      { name: 'Spectral Claw', lo: 600, hi: 700, w: 3, col: '#b48cff' },
      { name: 'Starfall', lo: 420, hi: 500, w: 2, all: true, type: 'mag', col: '#fff3c4' },
    ],
    pal: { p: '#6a3a9a', P: '#3a1a5a', g: '#e8c048', e: '#86e0ff', w: '#e8e0ff' },
    map: [
      '..g......g....',
      '..gg....gg....',
      '...pppppp.....',
      '..ppeppepp....',
      '..pppPPppp....',
      'w.ppppppp.w...',
      'ww.PPPPPP.ww..',
      'wwppppppppww..',
      'w..ppPPpp..w..',
      '...pppppp.....',
      '...pp..pp.....',
      '...pP..Pp.....',
      '..ppp..ppp....',
    ],
  },
});
for (const k of ['ironmonk', 'blackknight', 'lich', 'runeward', 'eidolon']) {
  const q = MON[k];
  q.h = q.map.length;
  q.w = Math.max(...q.map.map(r => r.length));
}

function trialStart(who) {
  const P = PROMO[who];
  S.sim = {
    heroes: Object.fromEntries(S.heroes.map(h => [h.key, simPrim(h)])),
    items: { ...S.items },
    bag: { ...S.bag },
    gil: S.gil,
    kills: { ...S.kills },
    trial: who,
  };
  for (const h of S.heroes) {
    h.ko = false;
    h.hp = h.maxhp;
    h.mp = h.maxmp;
    h.poison = h.stone = h.confuse = false;
  }
  S.battleReturn = 'castle';
  flash('#ffd34a', 600);
  startBattle([P.trial]);
  const b2 = bg.getContext('2d');
  b2.fillStyle = 'rgba(120,90,20,.22)';
  b2.fillRect(0, 0, W, H);
  say(`The trial begins! ${S.heroes.find(h => h.key === who).name} must prove worthy of the ${P.cls}’s mantle.`);
}
hook(
  'showOver',
  'v3.6: the trial bosses',
  so2 =>
    function (win) {
      const tr = S.sim && S.sim.trial;
      if (tr && win) S.sim.won = true;
      const r = so2(win);
      if (tr) {
        $('overT').textContent = win ? 'Trial passed!' : 'Trial failed';
        $('overP').textContent = win
          ? 'The party is restored, and a new path opens.'
          : 'Everyone is helped back to their feet. Try again when you’re ready.';
        $('again').textContent = 'Continue';
      }
      return r;
    }
);
hook(
  'toCastle',
  'v3.6: the trial bosses',
  tc2 =>
    function (msg) {
      const tr = S.sim && S.sim.trial,
        won = S.sim && S.sim.won;
      const r = tc2(msg);
      if (tr) {
        if (won) promote(tr);
        else showDialog([`${PROMO[tr].who}: Not this time. Rest, think, and come back.`]);
      }
      return r;
    }
);
function promote(k) {
  const f = S.flags;
  f.promo = f.promo || {};
  f.promo[k] = true;
  const h = S.heroes.find(x => x.key === k),
    P = PROMO[k];
  if (!h.skills.includes(P.skill)) h.skills.push(P.skill);
  recalc(h);
  h.hp = h.maxhp;
  h.mp = h.maxmp;
  saveGame();
  renderMenu();
  const lines = {
    fighter: [
      'King Aldous: The Black Knight kneels, his oath broken and yours unbroken.',
      'King Aldous: Kneel, Garrick. By the light that watches over Valemont…',
      'King Aldous: Rise, Sir Garrick, Paladin of Valemont.',
      `${h.name} became a Paladin! Learned Holy Blade and Lay on Hands.`,
      '(Strength, defense and magic defense rise, he gains MP for Lay on Hands, and he dons the white and gold of Valemont’s holy knights.)',
    ],
    white: [
      'Ilse wakes at the inn. Morning light is streaming in, and the others are just stirring.',
      'There is no mark on her, but her hands still glow faintly, and when she breathes out, the room feels warmer.',
      `${h.name} became a High Cleric! Learned Benediction.`,
      '(Magic, magic defense and MP rise, and she wears the white and gold of the Seraph’s healers.)',
    ],
    black: [
      'King Nocturne falls to one knee. His great hat tumbles from his head.',
      'King Nocturne: Two hundred years… and my own spells, thrown back in my face. Well played.',
      'King Nocturne: Take my hat. It is the only thing I own that I have not burned. And take the title: Archmage.',
      `${h.name} became an Archmage! Learned Oblivion.`,
      'Received the Night King’s Hat and 40,000 gold!',
      '(Magic and MP rise.)',
    ],
    summoner: [
      'Queen Elowen: The Spirit Warden bows. The great spirits will answer you now.',
      'Queen Elowen: Rise, Master Summoner.',
      `${h.name} became a Master Summoner! Learned to call Bastion.`,
      '(Magic, magic defense and MP rise.)',
    ],
  }[k];
  showDialog(lines);
}

// #endregion
// #region Master Bryn's Trial of the Fist
/* Master Bryn's Trial of the Fist */
hook(
  'openShop',
  'v3.6: Master Bryn’s Trial of the Fist',
  os1 =>
    function (id) {
      if (id === 'dojo' && !shopsShut()) {
        const g = S.heroes.find(h => h.key === 'fighter');
        if (!promoted('fighter') && !S.flags.palHint) {
          const r = os1(id);
          shopNote =
            'Master Bryn: Good arts for any blade. If Garrick wants a knight’s calling, though, King Aldous is the one to see.';
          drawShop();
          return r;
        }
      }
      return os1(id);
    }
);

// #endregion
// #region Queen Elowen's Rite of Mastery
/* Queen Elowen's Rite of Mastery */
{
  const q = MAPS.arcanum && MAPS.arcanum.npcs.find(n => n.spr === 'archqueen');
  if (q) {
    const t0 = q.talk;
    q.talk = () => {
      const f = S.flags;
      if (!f.islandUp) return t0();
      const ready = ['white', 'black', 'summoner'].filter(promoReady);
      if (ready.length) {
        const names = ready.map(k => `${S.heroes.find(h => h.key === k).name} (${PROMO[k].cls})`);
        askChoice(`Queen Elowen: I sense mastery waiting to be claimed. Who will undertake the Rite?`, [
          ...names,
          'Not now',
        ]).then(c => {
          if (c < ready.length) trialStart(ready[c]);
        });
        return null;
      }
      const left = ['summoner'].filter(k => !promoted(k));
      if ((left.length || !promoted('black') || !promoted('white')) && !f.riteTold) {
        f.riteTold = true;
        saveGame();
        return [
          'Queen Elowen: Our magi keep an old rite, the Rite of Mastery.',
          ...left.map(
            k => `Queen Elowen: ${S.heroes.find(h => h.key === k).name} may attempt it with ${PROMO[k].need}.`
          ),
          'Queen Elowen: Come to me when they are ready.',
          ...(promoted('black')
            ? []
            : [
                'Queen Elowen: Morrow’s path is not mine to give. Black wizards answer only to King Nocturne, in a city beneath the Storm Isles.',
              ]),
          ...(promoted('white')
            ? []
            : [
                'Queen Elowen: And Ilse… healers are called by the Seraph of the Tide. Once she has mastered Grand Mend, have her spend a night in Coralhaven.',
              ]),
        ];
      }
      return t0();
    };
  }
}
// #endregion
