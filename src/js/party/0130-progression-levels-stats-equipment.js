/* ---------- progression: levels, stats, equipment ---------- */
const SLOTS = ['weapon', 'shield', 'head', 'body', 'acc', 'acc2'];
const SLOT_NAME = {
  weapon: 'Weapon',
  shield: 'Shield',
  head: 'Head',
  body: 'Body',
  acc: 'Accessory',
  acc2: 'Accessory 2',
};
// #region v3.95: two accessory slots; acc2 takes the same gear as acc
/* v3.95: two accessory slots; acc2 takes the same gear as acc */
const baseSlot = s => (s === 'acc2' ? 'acc' : s);
const ALLC = ['fighter', 'thief', 'white', 'black', 'summoner'],
  MAGES = ['white', 'black', 'summoner'];
const GEAR = {
  bronzesword: { name: 'Bronze Sword', slot: 'weapon', who: ['fighter'], atk: 6, price: 100 },
  ironsword: { name: 'Iron Sword', slot: 'weapon', who: ['fighter'], atk: 14, price: 450 },
  mythrilsword: { name: 'Silversteel Sword', slot: 'weapon', who: ['fighter'], atk: 24, price: 1500 },
  knightsword: { name: 'Knight Sword', slot: 'weapon', who: ['fighter'], atk: 36, str: 3, price: 4200 },
  dagger: { name: 'Dagger', slot: 'weapon', who: ['thief'], atk: 4, price: 80 },
  mythrilknife: { name: 'Silversteel Knife', slot: 'weapon', who: ['thief', 'fighter'], atk: 11, price: 400 },
  maingauche: { name: 'Main Gauche', slot: 'weapon', who: ['thief'], atk: 18, def: 4, price: 1100 },
  assassin: { name: 'Assassin Dagger', slot: 'weapon', who: ['thief'], atk: 27, spd: 2, price: 3200 },
  staff: { name: 'Staff', slot: 'weapon', who: ['white', 'summoner'], atk: 2, mag: 2, price: 60 },
  mythrilstaff: { name: 'Silversteel Staff', slot: 'weapon', who: ['white', 'summoner'], atk: 5, mag: 6, price: 700 },
  healstaff: { name: 'Healing Staff', slot: 'weapon', who: ['white'], atk: 7, mag: 12, price: 2400 },
  rod: { name: 'Rod', slot: 'weapon', who: ['black', 'summoner'], mag: 3, price: 60 },
  mythrilrod: { name: 'Silversteel Rod', slot: 'weapon', who: ['black', 'summoner'], atk: 2, mag: 8, price: 800 },
  flamerod: { name: 'Flame Rod', slot: 'weapon', who: ['black'], atk: 3, mag: 14, price: 2600 },
  whip: { name: 'Whip', slot: 'weapon', who: ['summoner'], atk: 3, mag: 1, price: 70 },
  chainwhip: { name: 'Chain Whip', slot: 'weapon', who: ['summoner'], atk: 10, mag: 3, price: 600 },
  dragonwhip: { name: 'Dragon Whip', slot: 'weapon', who: ['summoner'], atk: 18, mag: 8, price: 2500 },
  bronzeshield: { name: 'Bronze Shield', slot: 'shield', who: ['fighter'], def: 4, price: 90 },
  buckler: { name: 'Buckler', slot: 'shield', who: ['fighter', 'thief'], def: 5, price: 250 },
  ironshield: { name: 'Iron Shield', slot: 'shield', who: ['fighter'], def: 8, price: 350 },
  mythrilshield: {
    name: 'Silversteel Shield',
    slot: 'shield',
    who: ['fighter', 'thief'],
    def: 13,
    mdef: 4,
    price: 1300,
  },
  leathercap: { name: 'Leather Cap', slot: 'head', who: ALLC, def: 2, price: 50 },
  ironhelm: { name: 'Iron Helm', slot: 'head', who: ['fighter'], def: 6, price: 400 },
  bandana: { name: 'Bandana', slot: 'head', who: ['thief', 'fighter'], def: 4, spd: 1, price: 450 },
  feathercap: {
    name: 'Feather Cap',
    slot: 'head',
    who: ['thief', 'white', 'black', 'summoner'],
    def: 3,
    mdef: 5,
    price: 450,
  },
  mythrilhelm: { name: 'Silversteel Helm', slot: 'head', who: ['fighter'], def: 10, mdef: 3, price: 1200 },
  wizardhat: { name: 'Wizard Hat', slot: 'head', who: MAGES, def: 5, mdef: 9, mag: 3, price: 1500 },
  leatherarmor: { name: 'Leather Armor', slot: 'body', who: ['fighter', 'thief'], def: 6, price: 120 },
  cottonrobe: { name: 'Cotton Robe', slot: 'body', who: MAGES, def: 3, mdef: 4, price: 100 },
  ironarmor: { name: 'Iron Armor', slot: 'body', who: ['fighter'], def: 14, price: 700 },
  chainvest: { name: 'Chain Vest', slot: 'body', who: ['thief', 'fighter'], def: 11, spd: 1, price: 650 },
  silkrobe: { name: 'Silk Robe', slot: 'body', who: MAGES, def: 7, mdef: 9, price: 650 },
  mythrilmail: { name: 'Silversteel Mail', slot: 'body', who: ['fighter'], def: 24, mdef: 5, price: 2600 },
  whiterobe: { name: 'White Robe', slot: 'body', who: ['white'], def: 10, mdef: 15, mag: 4, price: 2000 },
  blackrobe: { name: 'Black Robe', slot: 'body', who: ['black'], def: 10, mdef: 15, mag: 6, price: 2000 },
  sagerobe: { name: 'Sage Robe', slot: 'body', who: ['summoner'], def: 10, mdef: 15, mag: 5, price: 2000 },
  ironarmlet: { name: 'Iron Armlet', slot: 'acc', who: ALLC, def: 5, price: 300 },
  powerring: { name: 'Power Ring', slot: 'acc', who: ALLC, str: 6, price: 1000 },
  runebracer: { name: 'Rune Bracer', slot: 'acc', who: ALLC, mag: 6, price: 1000 },
  speedband: { name: 'Speed Band', slot: 'acc', who: ALLC, spd: 3, price: 1400 },
  angelring: { name: 'Angel Ring', slot: 'acc', who: ALLC, def: 6, mdef: 8, price: 1600 },
  royalblade: { name: 'Royal Blade', slot: 'weapon', who: ['fighter'], atk: 44, str: 5, price: 9000 },
  sagestaff: { name: 'Sage Staff', slot: 'weapon', who: ['white', 'summoner'], atk: 8, mag: 16, price: 8000 },
  dragoncrest: { name: 'Dragon Crest', slot: 'acc', who: ALLC, str: 4, mag: 4, def: 6, mdef: 6, spd: 2, price: 12000 },
};
const START_EQ = {
  fighter: { weapon: 'bronzesword', shield: 'bronzeshield', head: 'leathercap', body: 'leatherarmor', acc: null },
  thief: { weapon: 'dagger', shield: null, head: 'leathercap', body: 'leatherarmor', acc: null },
  white: { weapon: 'staff', shield: null, head: 'leathercap', body: 'cottonrobe', acc: null },
  black: { weapon: 'rod', shield: null, head: 'leathercap', body: 'cottonrobe', acc: null },
  summoner: { weapon: 'whip', shield: null, head: 'leathercap', body: 'cottonrobe', acc: null },
};
// base stats at Lv10 without gear, and growth per level
const GROW = {
  fighter: { str0: 58, mag0: 8, hp: 0.075, mp: 0, str: 1.8, mag: 0.2, spd: 0.15 },
  thief: { str0: 36, mag0: 10, hp: 0.07, mp: 0, str: 1.15, mag: 0.3, spd: 0.3 },
  white: { str0: 16, mag0: 54, hp: 0.065, mp: 0.07, str: 0.4, mag: 1.5, spd: 0.15 },
  black: { str0: 16, mag0: 69, hp: 0.06, mp: 0.075, str: 0.3, mag: 1.9, spd: 0.15 },
  summoner: { str0: 17, mag0: 63, hp: 0.065, mp: 0.07, str: 0.5, mag: 1.7, spd: 0.12 },
};
const MAX_LV = 60;
// #endregion
// #region v3.161: a steeper curve. EXP to the next level grows geometrically between…
/* v3.161: a steeper curve. EXP to the next level grows geometrically between anchor points, sized so each area's
   battles take a handful of fights per level early and 15–25 near the cap. Lv 60 needs about 1.5 million EXP. */
const EXP_NEXT_PTS = [
  [11, 400],
  [15, 1300],
  [20, 3000],
  [28, 6500],
  [38, 22000],
  [48, 60000],
  [59, 110000],
];
const EXP_TOTAL = (() => {
  const tn = L => {
    L = Math.max(11, L);
    for (let i = 0; i < EXP_NEXT_PTS.length - 1; i++) {
      const [a, x] = EXP_NEXT_PTS[i],
        [b, y] = EXP_NEXT_PTS[i + 1];
      if (L <= b) return Math.round((x * (y / x) ** ((L - a) / (b - a))) / 10) * 10;
    }
    return 110000;
  };
  const T = [];
  for (let L = 0; L <= MAX_LV; L++) T[L] = L <= 10 ? 0 : T[L - 1] + tn(L - 1);
  return T;
})();
const EXP_MUL = 4; /* v3.162: curve ×2; v3.163: ×4 */
const expAt = L => EXP_MUL * EXP_TOTAL[Math.max(0, Math.min(MAX_LV, L))];
const STAT_NAME = { atk: 'Atk', str: 'Str', mag: 'Mag', def: 'Def', mdef: 'M.Def', spd: 'Spd' };
function recalc(h) {
  const L = h.lv - 10,
    c = CL[h.key],
    g = GROW[h.key];
  const t = { atk: 0, def: 0, mdef: 0, str: 0, mag: 0, spd: 0 };
  for (const s of SLOTS) {
    const it = GEAR[h.eq[s]];
    if (it) for (const k in t) t[k] += it[k] || 0;
  }
  h.res = SLOTS.map(s => GEAR[h.eq[s]] && GEAR[h.eq[s]].res).filter(Boolean);
  h.immune = SLOTS.some(s => GEAR[h.eq[s]] && GEAR[h.eq[s]].immune);
  if (h.key === 'fighter') h.cls = 'Fighter';
  if (h.key === 'thief') {
    const nj = !!(S && S.flags && S.flags.ninja);
    if (nj) {
      t.str += 10;
      t.spd += 4;
    }
    h.cls = nj ? 'Ninja' : 'Thief';
    h.spLabel = nj ? 'Ninjutsu' : 'Tricks';
  }
  promoBonus(h, t);
  h.maxhp = Math.round(c.hp * (1 + g.hp * L));
  h.maxmp = Math.round(c.mp * (1 + g.mp * L)) + promoMp(h);
  h.bstr = Math.round(g.str0 + g.str * L) + t.str;
  h.atk = t.atk;
  h.str = h.bstr + t.atk;
  h.mag = Math.round(g.mag0 + g.mag * L) + t.mag;
  h.spd = c.spd + Math.floor(g.spd * L) + t.spd;
  h.def = t.def;
  h.mdef = t.mdef;
  h.hp = Math.min(h.hp, h.maxhp);
  h.mp = Math.min(h.mp, h.maxmp);
}
function initHero(h) {
  h.lv = 10;
  h.exp = 0;
  h.eq = { ...START_EQ[h.key] };
  h.skills = [...CL[h.key].skills];
  recalc(h);
  h.hp = h.maxhp;
  h.mp = h.maxmp;
}
function gainExp(h, n, ups) {
  if (h.ko) return;
  h.exp += n;
  while (h.lv < MAX_LV && h.exp >= expAt(h.lv + 1)) {
    const om = h.maxhp,
      omp = h.maxmp;
    h.lv++;
    recalc(h);
    h.hp += h.maxhp - om;
    h.mp += h.maxmp - omp;
  }
  if (ups && h.lv > ups.from[h.key]) ups.list.push(`${h.name} reached Lv ${h.lv}!`);
}
function awardBattle(exp, gil) {
  const ups = { from: Object.fromEntries(S.heroes.map(h => [h.key, h.lv])), list: [] };
  const living = alive();
  for (const h of living) gainExp(h, exp, ups);
  S.gil += gil;
  return ups.list;
}
const fmtG = n => Number(n).toLocaleString() + ' G';
// #endregion
