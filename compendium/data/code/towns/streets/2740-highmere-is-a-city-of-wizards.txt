/* ================= v3.226.1: Highmere is a city of wizards — everyone there wears the hat and robes, in the streets, the inn and every shop ================= */
const WIZ_COL = [
  ['#4a3a8a', '#2a1e5a'],
  ['#2a5a8a', '#1a3a6a'],
  ['#6a2a7a', '#3a1a4a'],
  ['#2a6a6a', '#163e44'],
  ['#7a2a3a', '#4a1a24'],
  ['#3a3a6a', '#6a4aa8'],
  ['#5a2a8a', '#ffd34a'],
  ['#1e4a7a', '#c8d8f0'],
];
const inHighmere = () => {
  const id = (IM && IM.id) || '';
  return id === 'highmere' || /highmere/.test(id) || (IM && (IM.town === 'highmere' || IM.parent === 'highmere'));
};
const wizHash = s => {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};
function wizOpts(gender, old, seed) {
  const [c, hc] = WIZ_COL[seed % WIZ_COL.length],
    o = { top: c, wizhat: hc };
  if (gender === 'man') {
    o.robe = 1;
    if (seed % 3 !== 1) o.staff = seed % 2 ? '#7a5a3a' : '#5a4a6a';
  }
  for (const k of ['beard', 'lute', 'bald', 'apron', 'coat'])
    if (old && old[k] != null && !(k === 'bald')) o[k] = old[k];
  if (old && old.lute) delete o.staff;
  if (gender === 'man' && old && old.coat) delete o.robe;
  return o;
}
function wizKey(k) {
  if (!k || k.startsWith('wz_')) return k;
  const nk = 'wz_' + k;
  if (NPCSPR[nk]) return nk;
  const src = NPCSPR[k];
  if (!src || !src.map) return k;
  const sp = tfSpecFor(src);
  if (!sp) return k;
  if (['wiz', 'king', 'queen', 'archking', 'inkwell'].includes(sp[0]) || (sp[1] && sp[1].wizhat)) return k;
  const gender = ['woman', 'nun', 'queen', 'maid'].includes(sp[0])
    ? 'woman'
    : sp[0] === 'kid'
      ? 'kid'
      : sp[0] === 'dwarf'
        ? 'dwarf'
        : 'man';
  if (gender === 'dwarf') return k;
  const wo = wizOpts(gender, sp[1], wizHash(k));
  NPCSPR[nk] = Object.assign({}, src, { pal: Object.assign({}, src.pal, gender === 'kid' ? { t: wo.top } : {}) });
  TF_SPEC[nk] = [gender, wo];
  return nk;
}
{
  const k0 = TF.kid;
  TF.kid = function (a, P, o) {
    k0(a, P, o);
    if (o && o.wizhat) {
      const cx = 18,
        y = 9,
        c = o.wizhat;
      a.ell(cx - 10, y + 2, cx + 10, y + 6, c);
      a.poly(
        [
          [cx - 6, y + 4],
          [cx + 6, y + 4],
          [cx + 3, y - 3],
          [cx + 7, y - 5],
        ],
        c
      );
      a.line(cx - 3, y + 1, cx + 3, y - 2, pShade(c, 0.3));
      a.rect(cx - 6, y + 3, 12, 1, '#ffd34a');
    }
  };
}
function wizify(L) {
  if (!L) return;
  for (const n of L)
    if (n && typeof n.spr === 'string' && !n.mon) {
      const k = wizKey(n.spr);
      if (k !== n.spr) n.spr = k;
    }
}
{
  let busy = false;
  const tick = () => {
    if (busy || !S || S.scene !== 'castle' || !IM || !inHighmere()) return;
    busy = true;
    try {
      wizify(NPCS);
      if (MAPS.highmere) {
        const L = MAPS.highmere.npcs;
        if (Array.isArray(L)) wizify(L);
      }
    } catch (e) {
      errNote(e, 135);
    }
    busy = false;
  };
  every(300, tick, 'wizards');
  hook(
    'enterInterior',
    'v3.226.1: Highmere is a city of wizards',
    ei =>
      function () {
        const r = ei.apply(this, arguments);
        tick();
        return r;
      }
  );
}
hook(
  'folkSpr',
  'v3.226.1: highmere is a city of wizards',
  fs =>
    function (id) {
      if (!inHighmere() || !id) return fs(id);
      if (id.startsWith('npc:')) return fs('npc:' + wizKey(id.slice(4)));
      const wid = 'wzf_' + id;
      if (FOLK_SPR[wid]) return FOLK_SPR[wid];
      const T = FOLK_TF[id];
      if (!T) return fs(id);
      const [base, pal, opts] = T,
        src = NPCSPR[base === 'kid' ? 'kid' : base === 'woman' ? 'woman' : 'man'];
      const wo = wizOpts(base === 'woman' ? 'woman' : base === 'kid' ? 'kid' : 'man', opts, wizHash(id)),
        spr = Object.assign({}, src, { pal: Object.assign({}, src.pal, pal, base === 'kid' ? { t: wo.top } : {}) }),
        key = 'folkwz_' + id;
      NPCSPR[key] = spr;
      TF_SPEC[key] = [base, wo];
      return (FOLK_SPR[wid] = spr);
    }
);
