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
