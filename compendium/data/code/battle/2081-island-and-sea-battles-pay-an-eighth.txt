/* v3.179.1: island and open-sea encounters pay one-eighth the EXP and gold (a reward rule, kept with the other encounter rules) */
// #region v3.179.1: island and open-sea encounters pay one-eighth the EXP and gold
const ISLE_SEA_RM = 1 / 8;
hook(
  'encounter',
  'v3.179: v3.179.1: island and open-sea encounters pay…',
  enc0 =>
    function (kind) {
      try {
        const ks = Array.isArray(kind) ? kind : [kind],
          sea = ks.length && ks.every(k => MON[k] && MON[k].bg === 'sea'),
          isle = S.world && isleOf(S.world.x, S.world.y);
        S._rmNext = sea || isle ? ISLE_SEA_RM : 1;
      } catch (e) {
        S._rmNext = 1;
      }
      return enc0.apply(this, arguments);
    }
);
/* island and open-sea encounters pay what was set for them (S._rmNext), once (v3.179: v3.179.1) */
function islandBattlePay() {
  S.battleRM = S._rmNext || 1;
  S._rmNext = 1;
}
BATTLE_START_BEFORE.unshift(islandBattlePay);
// #endregion
