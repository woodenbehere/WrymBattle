/* ---------- auto battle AI ---------- */
const STRATS = {
  aggressive: {
    name: 'All-Out Attack',
    d: 'Hit hard and spend MP freely. Limits fire the moment they fill. Heals only in emergencies.',
    heal: 0.35,
    group: 0.35,
    save: 0,
  },
  balanced: {
    name: 'Balanced',
    d: 'Attack steadily, keep the party above half HP, and brace when Inferno is coming.',
    heal: 0.5,
    group: 0.5,
    save: 0.15,
  },
  defensive: {
    name: 'Protect Allies',
    d: 'Heal early, keep Bulwark on everyone, Guard the weak and Defend through Inferno.',
    heal: 0.7,
    group: 0.65,
    save: 0.1,
  },
  conserve: {
    name: 'Save MP',
    d: 'Weapons, steals and items first. Spells only when they really matter.',
    heal: 0.4,
    group: 0.4,
    save: 0.6,
  },
};
const HABITS = {
  fighter: {
    rage: 'Always Rage Strike',
    fight: 'Always Fight',
    pummel: 'Always Shield Bash',
    earthslash: 'Always Consecration',
    wavefist: 'Always Smite',
  },
  thief: {
    steal: 'Always Steal',
    mug: 'Always Plunder',
    backstab: 'Always Backstab',
    shuriken: 'Always Shuriken',
    twinstrike: 'Always Twin Strike',
    assassinate: 'Always Assassinate',
  },
  white: { cure: 'Always Mend', cura: 'Always Greater Mend', cureall: 'Always Mend All', holy: 'Always Radiance' },
  black: { fire: 'Always Fire', frost: 'Always Ice', thunder: 'Always Lightning' },
  summoner: {
    undine: 'Always Undine',
    glacia: 'Always Glacia',
    raijin: 'Always Raijin',
    ifrit: 'Always Pyralis',
    titan: 'Always Gaian',
    bahamut: 'Always Drakonis',
    sylph: 'Always Sylph',
  },
};
function habitAct(h, hb) {
  const low = alive().sort((a, b) => a.hp / a.maxhp - b.hp / b.maxhp)[0];
  switch (hb) {
    case 'fight':
      return { kind: 'fight' };
    case 'rage':
      return { kind: 'skill', id: 'rage' };
    case 'steal':
      return { kind: 'skill', id: liveFoes().some(f => f.steals > 0) ? 'steal' : 'mug' };
    case 'mug':
      return { kind: 'skill', id: 'mug' };
    case 'cure':
    case 'cura':
      return h.skills.includes(hb) && h.mp >= mpCost(h, SK[hb]) && low ? { kind: 'skill', id: hb, tg: low } : null;
    case 'fire':
    case 'frost':
    case 'thunder':
      if (h.key === 'black') {
        for (const id of {
          fire: ['firaga', 'fira', 'flame'],
          frost: ['blizzaga', 'blizzara', 'frost'],
          thunder: ['thundaga', 'thundara', 'thunder'],
        }[hb])
          if (h.skills.includes(id) && h.mp >= mpCost(h, SK[id])) return { kind: 'skill', id };
        return null;
      }
    default:
      return SK[hb] && h.skills.includes(hb) && h.mp >= mpCost(h, SK[hb]) ? { kind: 'skill', id: hb } : null;
  }
}
function aiFoe(c) {
  const L = liveFoes();
  if (!L.length) return null;
  if (c.id === 'steal' || c.id === 'mug') {
    const s = L.filter(f => f.steals > 0);
    if (s.length) return s[0];
  }
  if (c.kind === 'skill' && SK_EL[c.id])
    return L.slice().sort((a, b) => elemMult(SK_EL[c.id], b) - elemMult(SK_EL[c.id], a) || a.hp - b.hp)[0];
  return L.slice().sort((a, b) => a.hp - b.hp)[0];
}
const isAuto = h => !!(S.auto.on && S.auto.who[h.key]);
function aiChoose(h) {
  const k = S.auto.strat,
    st = STRATS[k],
    d = S.foes[0],
    I = S.items,
    al = alive(),
    ko = S.heroes.filter(x => x.ko);
  const pct = x => x.hp / x.maxhp;
  const can = id => h.skills.includes(id) && h.mp >= mpCost(h, SK[id]);
  const spare = id => can(id) && h.mp - mpCost(h, SK[id]) >= h.maxmp * st.save;
  const low = al.slice().sort((a, b) => pct(a) - pct(b))[0];
  const crit = low && pct(low) < 0.3;
  const hurt = al.filter(x => pct(x) < st.group);
  const white = S.heroes.find(x => x.key === 'white');
  const wOk = !white.ko && !white.stone && !white.confuse,
    whiteHeals = wOk && white.mp >= 10,
    whiteRevives = wOk && white.mp >= 32,
    whiteCures = wOk && white.skills.includes('heal') && white.mp >= mpCost(white, SK.heal);
  const hb = S.auto.habit && S.auto.habit[h.key];
  // fury
  if (h.limit >= 100 && (hb || h.key !== 'white' || ko.length || hurt.length >= 2 || crit)) return { kind: 'limit' };
  // habit
  if (hb) {
    const c = habitAct(h, hb);
    if (c) return c;
  }
  // raise the fallen
  if (ko.length) {
    if (h.key === 'summoner' && ko.length >= 2 && can('phoenix')) return { kind: 'skill', id: 'phoenix' };
    if (can('arise') && !(k === 'conserve' && I.feather)) return { kind: 'skill', id: 'arise', tg: ko[0] };
    if (can('revive') && !(k === 'conserve' && I.feather)) return { kind: 'skill', id: 'revive', tg: ko[0] };
    if (h.key === 'fighter' && h.skills.includes('phoenixpalm') && !whiteRevives && pct(h) > 0.4)
      return { kind: 'skill', id: 'phoenixpalm', tg: ko[0] };
    if (I.feather && (h.key === 'white' || !whiteRevives)) return { kind: 'item', id: 'feather', tg: ko[0] };
  }
  // status ailments: stone first, then confusion, then poison
  {
    const sick = S.heroes
      .filter(x => !x.ko && (x.stone || x.confuse || (x.poison && k !== 'aggressive')))
      .sort((a, b) => (b.stone ? 4 : b.confuse ? 2 : 1) - (a.stone ? 4 : a.confuse ? 2 : 1));
    const t = sick[0];
    if (t) {
      if (h.key === 'white' && can('heal')) return { kind: 'skill', id: 'heal', tg: t };
      if (!whiteCures) {
        if (h.key === 'fighter' && h.skills.includes('purify') && (t.stone || t.confuse))
          return { kind: 'skill', id: 'purify', tg: t };
        if (t.stone && I.goldneedle) return { kind: 'item', id: 'goldneedle', tg: t };
        if ((t.stone || t.confuse) && I.remedy) return { kind: 'item', id: 'remedy', tg: t };
        if (t.poison && !t.stone && !t.confuse && pct(t) < 0.6 && I.antidote && h.key !== 'fighter')
          return { kind: 'item', id: 'antidote', tg: t };
      }
    }
  }
  // group healing
  if (hurt.length >= (k === 'aggressive' ? 3 : 2)) {
    if (h.key === 'white' && hurt.length >= 3 && (spare('curaga') || (crit && can('curaga'))))
      return { kind: 'skill', id: 'curaga' };
    if (h.key === 'white' && (spare('cureall') || (crit && can('cureall')))) return { kind: 'skill', id: 'cureall' };
    if (h.key === 'summoner' && !whiteHeals && (spare('sylph') || (crit && can('sylph'))))
      return { kind: 'skill', id: 'sylph' };
  }
  // single healing
  if (low && pct(low) < st.heal) {
    if (
      h.key === 'white' &&
      h.skills.includes('cura') &&
      low.maxhp - low.hp > h.mag * 18 &&
      (spare('cura') || (crit && can('cura')))
    )
      return { kind: 'skill', id: 'cura', tg: low };
    if (h.key === 'white' && (spare('cure') || (crit && can('cure')))) return { kind: 'skill', id: 'cure', tg: low };
    if (crit && (!whiteHeals || h.key === 'white' || k === 'conserve')) {
      if (I.hipotion && low.maxhp - low.hp > 900) return { kind: 'item', id: 'hipotion', tg: low };
      if (I.potion) return { kind: 'item', id: 'potion', tg: low };
      if (I.hipotion) return { kind: 'item', id: 'hipotion', tg: low };
      if (I.elixir && pct(low) < 0.2) return { kind: 'item', id: 'elixir', tg: low };
    }
  }
  // brace for Inferno, keep Bulwark up
  const bare = al.filter(x => x.protect <= 0).sort((a, b) => a.maxhp - b.maxhp);
  const brace = d.charging && k !== 'aggressive';
  if (bare.length && (brace || k === 'defensive')) {
    if (h.key === 'summoner' && bare.length >= 3 && (spare('golem') || (brace && can('golem'))))
      return { kind: 'skill', id: 'golem' };
    if (h.key === 'white' && (spare('protect') || (brace && can('protect'))))
      return { kind: 'skill', id: 'protect', tg: bare[0] };
  }
  if (
    brace &&
    h.protect <= 0 &&
    ((k === 'defensive' && h.key !== 'fighter' && h.maxhp < 1000) || (k === 'balanced' && pct(h) < 0.6))
  )
    return { kind: 'defend' };
  if (h.key === 'fighter' && k === 'defensive' && !h.guard && al.some(x => x !== h && pct(x) < 0.5))
    return { kind: 'skill', id: 'guard' };
  // MP top-up
  if (h.maxmp && h.mp < h.maxmp * 0.2 && I.ether && k !== 'aggressive') return { kind: 'item', id: 'ether', tg: h };
  // rows
  if (k === 'aggressive' && (h.key === 'fighter' || h.key === 'thief') && h.row === 'back') return { kind: 'row' };
  if (k === 'defensive' && h.key === 'thief' && h.row === 'front' && pct(h) < 0.4) return { kind: 'row' };
  // attack, using the dragon's weaknesses for this phase
  const p2 = d.phase === 2,
    use = id => (k === 'aggressive' ? can(id) : spare(id));
  {
    const res = (Object.prototype.hasOwnProperty.call(AI_PICK, h.key) ? AI_PICK[h.key] : AI_PICK._default)?.({
      I,
      can,
      h,
      k,
      ko,
      pct,
      use,
    });
    if (res) return res.v;
  }
  return { kind: 'fight' };
}
const AI_PICK = {
  fighter($k) {
    const { h, k, ko, pct } = $k;
    const kn = id => h.skills.includes(id),
      nf = liveFoes().length;
    if (kn('layhands') && h.mp >= 16) {
      const w = S.heroes.filter(x => !x.ko).sort((a, b) => pct(a) - pct(b))[0];
      if (w && (pct(w) < 0.35 || ((w.stone || w.confuse) && k !== 'aggressive')))
        return { v: { kind: 'skill', id: 'layhands', tg: w } };
    }
    if (kn('chakra') && (pct(h) < 0.45 || (h.poison && pct(h) < 0.7))) return { v: { kind: 'skill', id: 'chakra' } };
    if (kn('holyblade') && (k !== 'conserve' || liveFoes().some(f => elemMult('holy', f) > 1)))
      return { v: { kind: 'skill', id: 'holyblade' } };
    if (kn('earthslash') && nf >= 2 && k !== 'conserve') return { v: { kind: 'skill', id: 'earthslash' } };
    if (kn('wavefist') && h.row === 'back') return { v: { kind: 'skill', id: 'wavefist' } };
    if (kn('pummel') && k !== 'conserve') return { v: { kind: 'skill', id: 'pummel' } };
    return {
      v:
        (k === 'aggressive' && pct(h) > 0.4) || (k === 'balanced' && pct(h) > 0.75)
          ? { kind: 'skill', id: 'rage' }
          : { kind: 'fight' },
    };
  },
  thief($k) {
    const { h, k } = $k;
    if (liveFoes().some(f => f.steals > 0)) return { v: { kind: 'skill', id: k === 'aggressive' ? 'mug' : 'steal' } };
    const kn = id => h.skills.includes(id);
    {
      const nin = ['katon', 'suiton', 'raiton']
        .filter(kn)
        .map(id => ({ id, v: liveFoes().reduce((a, f) => a + Math.max(0, elemMult(SK_EL[id], f)), 0) }))
        .sort((a, b) => b.v - a.v)[0];
      if (nin && nin.v >= 1.5) return { v: { kind: 'skill', id: nin.id } };
    }
    if (kn('shuriken') && liveFoes().length >= 3) return { v: { kind: 'skill', id: 'shuriken' } };
    if (kn('backstab')) return { v: { kind: 'skill', id: 'backstab' } };
    const big = liveFoes()
      .slice()
      .sort((a, b) => b.hp - a.hp)[0];
    if (kn('venomedge') && big && !big.poison && big.kind !== 'wyrm' && big.hp > big.max * 0.5 && k !== 'aggressive')
      return { v: { kind: 'skill', id: 'venomedge', foe: big } };
    if (kn('assassinate')) return { v: { kind: 'skill', id: 'assassinate' } };
    if (kn('twinstrike')) return { v: { kind: 'skill', id: 'twinstrike' } };
    return { v: { kind: 'fight' } };
  },
  black($k) {
    const { I, can, h, k, use } = $k;
    {
      const off = h.skills
        .filter(id => POW[id] && SK[id].t === 'enemy')
        .map(id => {
          const v =
            POW[id] *
            (SK[id].all
              ? liveFoes().reduce((a, f) => a + Math.max(0, elemMult(SK_EL[id], f)), 0)
              : bestMult(SK_EL[id]));
          return { id, v, s: k === 'conserve' ? v / SK[id].mp : v };
        })
        .filter(o => o.v > 0);
      // finish off a weakened enemy with the cheapest spell that will do it
      const weak = liveFoes()
        .slice()
        .sort((a, b) => a.hp - b.hp)[0];
      if (weak) {
        const kill = off
          .filter(
            o =>
              !SK[o.id].all &&
              elemMult(SK_EL[o.id], weak) > 0 &&
              h.mag * POW[o.id] * elemMult(SK_EL[o.id], weak) * 0.9 >= weak.hp
          )
          .sort((a, b) => SK[a.id].mp - SK[b.id].mp)[0];
        if (kill && can(kill.id)) return { v: { kind: 'skill', id: kill.id, foe: weak } };
      }
      off.sort((a, b) => b.s - a.s);
      for (const o of off) if (use(o.id)) return { v: { kind: 'skill', id: o.id } };
    }
    if (h.mp < 10 && I.ether && k !== 'aggressive') return { v: { kind: 'item', id: 'ether', tg: h } };
    return { v: { kind: 'fight' } };
  },
  summoner($k) {
    const { h, k, use } = $k;
    const off = ['undine', 'glacia', 'raijin', 'ifrit', 'titan', 'odin', 'bahamut']
      .filter(id => h.skills.includes(id))
      .map(id => {
        const tot = liveFoes().reduce((a, f) => a + elemMult(SK_EL[id], f), 0);
        return { id, m: bestMult(SK_EL[id]), v: POW[id] * tot };
      })
      .filter(o => o.v > 0 && (k !== 'conserve' || o.m >= 2))
      .sort((a, b) => b.v - a.v);
    for (const o of off) if (use(o.id)) return { v: { kind: 'skill', id: o.id } };
    return { v: { kind: 'fight' } };
  },
  white($k) {
    const { h, k, use } = $k;
    if (h.skills.includes('holy')) {
      const hm = bestMult('holy');
      if ((k === 'aggressive' || hm > 1 || (k === 'balanced' && h.mp > h.maxmp * 0.6)) && use('holy'))
        return { v: { kind: 'skill', id: 'holy' } };
    }
    return { v: { kind: 'fight' } };
  },
};
