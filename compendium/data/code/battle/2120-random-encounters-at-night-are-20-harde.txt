/* ---- v3.182: random encounters at night are 20× harder: foes have 20× HP and hit 20× as hard ---- */
const NIGHT_ENC_MUL = 20;
/* what tonight's random battles are multiplied by: half as much while the Dawn Lantern is lit (v3.273) */
const nightMul = () => (isNight() ? NIGHT_ENC_MUL / (lanternLit() ? 2 : 1) : 1);
hook(
  'encounter',
  'v3.180: v3.182: random encounters at night are 20×…',
  enc1 =>
    function () {
      try {
        S._nmNext = nightMul();
      } catch (e) {
        S._nmNext = 1;
      }
      return enc1.apply(this, arguments);
    }
);
/* (v3.180, v3.182) a random encounter at night: the multiplier set for this battle (S._nmNext) is used once */
function nightBattleBefore() {
  S.battleNM = S._nmNext || 1;
  S._nmNext = 1;
}
BATTLE_START_BEFORE.unshift(nightBattleBefore);
/* ...and every foe's HP is multiplied by it */
function nightBattleAfter() {
  const m = S.battleNM;
  if (m > 1)
    for (const f of S.foes || []) {
      if (f._nm) continue;
      f._nm = m;
      f.max = Math.round(f.max * m);
      f.hp = f.max;
    }
}
BATTLE_START_AFTER.push(nightBattleAfter);
hook(
  'hurt',
  'v3.180: v3.182: random encounters at night are 20×…',
  huN =>
    function (h, n, type, elem) {
      if (S && S.scene === 'battle' && !S.allyHit && (S.battleNM || 1) > 1 && typeof n === 'number') n *= S.battleNM;
      return huN.call(this, h, n, type, elem);
    }
);
