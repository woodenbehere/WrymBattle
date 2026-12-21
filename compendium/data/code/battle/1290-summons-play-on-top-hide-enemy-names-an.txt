/* v3.73: summons play on top: hide enemy names and HP bars while a summon is on screen */
hook(
  'summonIntro',
  'v3.70: v3.73: summons play on top: hide enemy names and…',
  si2 =>
    function (col) {
      stage.classList.add('summoning');
      return si2(col);
    }
);
{
  const dh9 = doHero;
  doHero = async function () {
    try {
      return await dh9.apply(this, arguments);
    } finally {
      stage.classList.remove('summoning');
    }
  };
}
/* no summon is still on top (v3.70: v3.73) */
function endSummoning(k) {
  stage.classList.remove('summoning');
}
BATTLE_START_BEFORE.unshift(endSummoning);
