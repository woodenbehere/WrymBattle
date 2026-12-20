/* ================= v3.224: request a song from the inn's pianist ================= */
const PIANO_SONGS = [
  ['title', 'Drakes of Dusk and Dawn'],
  ['overworld', 'The Open Road'],
  ['night', 'Night on the Plains'],
  ['town', 'Market Day'],
  ['homestead', 'Home on the Homestead'],
  ['camp', 'Campfire Lullaby'],
  ['skyride', 'Sky Ride Boogie'],
  ['sneak', 'Light Fingers'],
  ['dungeon', 'Down in the Dark'],
  ['battle', 'Steel and Scales'],
  ['bt_gale', 'Gale Force'],
  ['bt_brass', 'Brass and Blades'],
  ['bt_chip', 'Pixel Skirmish'],
  ['bt_thunder', 'Thunderhead'],
  ['boss', 'The Dragon’s Wrath'],
];
const pianoEve = () => {
  const m = clockMin();
  return m >= 18 * 60 || m < 2 * 60;
};
function pianoRequest() {
  const cur = S.pianoReq && PIANO_SONGS.find(s => s[0] === S.pianoReq.k),
    tip = 20;
  return askChoice(
    `Pianist: “Got a request? ${fmtG(tip)} in the jar and I’ll play anything you’ve heard on the road.”${cur ? ` Now playing: ${cur[1]}.` : ''}`,
    [...PIANO_SONGS.map(s => s[1]), cur ? 'Let the pianist choose' : 'Never mind']
  ).then(c => {
    if (c < 0) return;
    if (c === PIANO_SONGS.length) {
      if (cur) {
        S.pianoReq = null;
        showDialog(['Pianist: “My pick, then. Something easy on the ears.”']);
      }
      return;
    }
    if (S.gil < tip) return showDialog(['Pianist: “The jar’s hungry, friend. Come back with a coin or two.”']);
    S.gil -= tip;
    const [k, n] = PIANO_SONGS[c];
    S.pianoReq = { k, inn: IM.id };
    try {
      SND.jingle(null, 0);
    } catch (e) {
      errNote(e, 124);
    }
    showDialog([
      `You drop ${fmtG(tip)} in the jar. The pianist cracks their knuckles.`,
      `Pianist: “${n}. Good choice.” ${pick(['The whole room starts tapping along.', 'A patron raises a mug in salute.', 'The bard grudgingly joins in on the lute.'])}`,
    ]);
    renderMenu();
  });
}
hook(
  'innNpcs',
  'v3.224: request a song from the inn s pianist',
  inN =>
    function (town) {
      const L = inN.apply(this, arguments);
      for (const n of L)
        if (n.spr === 'pianist') {
          const t0 = n.talk;
          n.talk = () => {
            pianoRequest();
            return null;
          };
        }
      return L;
    }
);
for (const id of Object.keys(MAPS))
  if (MAPS[id] && MAPS[id].inn && Array.isArray(MAPS[id].npcs))
    for (const n of MAPS[id].npcs)
      if (n.spr === 'pianist')
        n.talk = () => {
          pianoRequest();
          return null;
        };
hook(
  'sndPick',
  'v3.224: request a song from the inn s pianist',
  sp =>
    function () {
      const R = S && S.pianoReq;
      if (R) {
        if (!(S.scene === 'castle' && IM && IM.id === R.inn) || !pianoEve()) {
          if (S.scene !== 'trans') S.pianoReq = null;
        } else if (!S.flags.solo) return R.k;
      }
      return sp();
    }
);
