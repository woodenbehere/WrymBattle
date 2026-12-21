/* ================= v3.226.2: Gloamhollow, the city underground, is all black mages — in the streets, the inn and every shop ================= */
const inUmbra = () => {
  const id = (IM && IM.id) || '';
  return id === 'umbra' || /umbra/.test(id) || (IM && (IM.town === 'umbra' || IM.parent === 'umbra'));
};
function bmKey(k) {
  if (!k || k.startsWith('bm_')) return k;
  const nk = 'bm_' + k;
  if (NPCSPR[nk]) return nk;
  const src = NPCSPR[k];
  if (!src || !src.map) return k;
  const sp = tfSpecFor(src);
  if (sp && ['wiz', 'inkwell'].includes(sp[0])) return k;
  const B = NPCSPR['bwiz' + ((wizHash(k) % 4) + 1)];
  if (!B) return k;
  NPCSPR[nk] = Object.assign({}, B, { pal: Object.assign({}, B.pal) });
  TF_SPEC[nk] = ['wiz', {}];
  return nk;
}
{
  const tick = () => {
    if (!S || S.scene !== 'castle' || !IM || !inUmbra()) return;
    try {
      for (const L of [NPCS, MAPS.umbra && Array.isArray(MAPS.umbra.npcs) ? MAPS.umbra.npcs : null])
        if (L)
          for (const n of L)
            if (n && typeof n.spr === 'string' && !n.mon) {
              const k = bmKey(n.spr);
              if (k !== n.spr) n.spr = k;
            }
    } catch (e) {
      errNote(e, 136);
    }
  };
  every(300, tick, 'black mages');
  hook(
    'enterInterior',
    'v3.226.2: Gloamhollow is all black mages',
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
  'v3.226.2: gloamhollow the city underground is all',
  fs =>
    function (id) {
      if (!inUmbra() || !id) return fs(id);
      if (id.startsWith('npc:')) return fs('npc:' + bmKey(id.slice(4)));
      const wid = 'bmf_' + id;
      if (FOLK_SPR[wid]) return FOLK_SPR[wid];
      const B = NPCSPR['bwiz' + ((wizHash(id) % 4) + 1)];
      if (!B) return fs(id);
      const spr = Object.assign({}, B, { pal: Object.assign({}, B.pal) }),
        key = 'folkbm_' + id;
      NPCSPR[key] = spr;
      TF_SPEC[key] = ['wiz', {}];
      return (FOLK_SPR[wid] = spr);
    }
);
