/* v3.167: each battle rolls one of five themes, and each win one of five fanfares (no immediate repeats) */
const BATTLE_SONGS = ['battle', 'bt_gale', 'bt_brass', 'bt_chip', 'bt_thunder'],
  VICTORY_SONGS = ['victory', 'vic_brass', 'vic_rip', 'vic_chip', 'vic_flute'];
const sndRoll = (L, last) => {
  const o = L.filter(x => x !== last);
  return o[Math.floor(Math.random() * o.length)];
};
/* each battle rolls one of the five battle themes (v3.164: v3.167) */
function rollBattleSong(...a) {
  S.btSong = sndRoll(BATTLE_SONGS, S.btSong);
}
BATTLE_START_BEFORE.unshift(rollBattleSong);
{
  let lastV = '';
  const j0 = SND.jingle;
  SND.jingle = function (name, ms) {
    if (name === 'victory') {
      name = lastV = sndRoll(VICTORY_SONGS, lastV);
      ms = Math.max(ms || 0, 5600);
    }
    return j0.call(this, name, ms);
  };
}
