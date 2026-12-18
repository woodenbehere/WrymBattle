/* v3.161.1: saves made on the old curve are re-leveled from their total EXP on the new one (once per save).
   v3.161 briefly lifted EXP to the start of the hero's level; a hero whose EXP sits exactly there is read as
   having been lifted, and is treated as being at the start of that level on the old curve. */
const OLD_EXP_AT = L => (L <= 10 ? 0 : Math.round(40 * (L - 10) ** 2 + 260 * (L - 10)));
function expRelevel() {
  if (!S || !S.flags || S.flags.expMulV === EXP_MUL) return;
  const v2 = !S.flags.expV2;
  S.flags.expV2 = true;
  S.flags.expMulV = EXP_MUL;
  const out = [];
  for (const h of S.heroes) {
    if (typeof h.exp !== 'number') continue;
    let e = h.exp;
    if (v2 && h.lv > 10 && e === EXP_TOTAL[h.lv]) e = OLD_EXP_AT(h.lv);
    let L = 10;
    while (L < MAX_LV && expAt(L + 1) <= e) L++;
    const was = h.lv;
    h.exp = e;
    if (L !== was) {
      h.lv = L;
      const fh = h.hp >= h.maxhp,
        fm = h.mp >= h.maxmp;
      recalc(h);
      if (fh) h.hp = h.maxhp;
      if (fm) h.mp = h.maxmp;
    }
    out.push(`${h.name} Lv ${was} → ${L}`);
  }
  if (out.length)
    setTimeout(() => {
      try {
        say('The EXP curve changed. ' + out.join(', ') + '.');
      } catch (e) {
        errNote(e, 89);
      }
    }, 1200);
  try {
    saveGame();
  } catch (e) {
    errNote(e, 90);
  }
}
hook(
  'loadGame',
  'v3.160: v3.161.1: saves made on the old curve are…',
  lg9 =>
    function (...a) {
      const r = lg9.apply(this, a);
      if (r)
        try {
          expRelevel();
        } catch (e) {
          errNote(e, 91);
        }
      return r;
    }
);
hook(
  'newGame',
  'v3.160: v3.161.1: saves made on the old curve are…',
  ng9 =>
    function (...a) {
      const r = ng9.apply(this, a);
      if (S && S.flags) {
        S.flags.expV2 = true;
        S.flags.expMulV = EXP_MUL;
      }
      return r;
    }
);
