/* ---- v3.182: random encounters at night are 20× harder: foes have 20× HP and hit 20× as hard ---- */
const NIGHT_ENC_MUL = 20;
hook(
  'encounter',
  'v3.180: v3.182: random encounters at night are 20×…',
  enc1 =>
    function () {
      try {
        S._nmNext = typeof isNight === 'function' && isNight() ? NIGHT_ENC_MUL : 1;
      } catch (e) {
        S._nmNext = 1;
      }
      return enc1.apply(this, arguments);
    }
);
hook(
  'startBattle',
  'v3.180: v3.182: random encounters at night are 20×…',
  sbN =>
    function () {
      const m = S._nmNext || 1;
      S._nmNext = 1;
      S.battleNM = m;
      const r = sbN.apply(this, arguments);
      if (m > 1)
        for (const f of S.foes || []) {
          if (f._nm) continue;
          f._nm = m;
          f.max = Math.round(f.max * m);
          f.hp = f.max;
        }
      return r;
    }
);
hook(
  'hurt',
  'v3.180: v3.182: random encounters at night are 20×…',
  huN =>
    function (h, n, type, elem) {
      if (S && S.scene === 'battle' && !S.allyHit && (S.battleNM || 1) > 1 && typeof n === 'number') n *= S.battleNM;
      return huN.call(this, h, n, type, elem);
    }
);
