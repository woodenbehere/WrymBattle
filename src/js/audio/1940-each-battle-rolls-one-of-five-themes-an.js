/* v3.167: each battle rolls one of five themes, and each win one of five fanfares (no immediate repeats) */
const BATTLE_SONGS = ['battle', 'bt_gale', 'bt_brass', 'bt_chip', 'bt_thunder'],
  VICTORY_SONGS = ['victory', 'vic_brass', 'vic_rip', 'vic_chip', 'vic_flute'];
const sndRoll = (L, last) => {
  const o = L.filter(x => x !== last);
  return o[Math.floor(Math.random() * o.length)];
};
hook(
  'startBattle',
  'v3.164: v3.167: each battle rolls one of five themes…',
  sb =>
    function (...a) {
      S.btSong = sndRoll(BATTLE_SONGS, S.btSong);
      return sb.apply(this, a);
    }
);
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

