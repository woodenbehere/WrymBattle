/* v3.288: somebody stronger to play. Bobby's grandpa taught the whole family, and now and then he still sits down at his old board. He thinks with
   Stockfish, held back to a player of about his number. Beat him and he comes back stronger; lose, and he eases off a little */
// #region who he is
const CH_AMOS = { lo: 1320, hi: 2800, up: 100, down: 50 }; /* the engine can't play weaker than lo on purpose */
const chAmosNow = () => CHP.amos || 1400;
let chAmosPic = '';
/* Bobby's portrait, gone pale: the family likeness */
function chAmosFace(img) {
  if (chAmosPic) return (img.src = chAmosPic);
  const from = new Image();
  from.onload = () => {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d');
    x.drawImage(from, 0, 0);
    const d = x.getImageData(0, 0, 32, 32);
    for (let i = 0; i < d.data.length; i += 4) {
      const g = d.data[i] * 0.35 + d.data[i + 1] * 0.5 + d.data[i + 2] * 0.15,
        hair = g < 44 ? 150 : 0; /* what was black is white now */
      d.data[i] = Math.min(255, 24 + g * 0.72 + hair);
      d.data[i + 1] = Math.min(255, 44 + g * 0.86 + hair);
      d.data[i + 2] = Math.min(255, 72 + g + hair);
    }
    x.putImageData(d, 0, 0);
    img.src = chAmosPic = c.toDataURL();
  };
  from.src = drawBobbyPortrait();
}
const chAmos = () => ({
  t: 'amos',
  n: 'Grandpa Amos',
  free: true /* he doesn't play for money, and his game is kept like Bobby's */,
  face: chAmosFace,
  score: `Grandpa Amos, about ${chAmosNow()}`,
  mind: chAmosMove,
  after(res) {
    const A = CH_AMOS,
      was = chAmosNow();
    CHP.amos = Math.max(A.lo, Math.min(A.hi, was + (res === 'w' ? A.up : res === 'l' ? -A.down : 0)));
    return CHP.amos > was ? ` Next time he’ll play at about ${CHP.amos}.` : '';
  },
  lines: {
    start: [
      'Amos: So you’re the one who’s been sitting in my chair.',
      'Amos: I carved these pieces. I know where every one of them wants to go.',
      'Amos: The lamp’s low. Good. I never liked it bright.',
    ],
    take: ['Amos: I won’t be needing that where I am.', 'Amos: Well played. My boy never saw that one.'],
    grab: ['Amos: Cold hands, sorry.', 'Amos: That’s mine, and it always was.', 'Amos: You left the gate open.'],
    check: ['Amos: Check. Feel that draft?', 'Amos: Check, young ’un.'],
    incheck: ['Amos: Ha! Been a long while since anybody did that.', 'Amos: Oh, that’s a good one.'],
    think: ['The lamp flickers…', 'A floorboard creaks…', 'The old chair rocks by itself…'],
  },
});
// #endregion
// #region his moves
let chAmosE = null; /* an engine of his own, so a look in the library never takes it out of his hands */
function chAmosStop() {
  const E = chAmosE;
  chAmosE = null;
  if (E) chEngineOff(E);
}
async function chAmosMove(H) {
  for (let go = 0; go < 2; go++)
    try {
      if (!chAmosE) {
        const E = (chAmosE = chEngineNew());
        await E.ready;
        await chTell(
          ['setoption name UCI_LimitStrength value true', `setoption name UCI_Elo value ${chAmosNow()}`, 'isready'],
          /^readyok/,
          E
        );
      }
      const L = await chTell([`position fen ${chFenOf(H.G)}`, 'go movetime 500'], /^bestmove/, chAmosE);
      return chUci(H.G, L[L.length - 1].split(' ')[1]);
    } catch (e) {
      chAmosStop();
      if (go && CHG === H) {
        H.state = 'x';
        H.msg =
          'The chair across from you stays empty. The first time, Amos needs the internet to find his way here. (✕ leaves the board where it is.)';
      }
    }
  return null;
}
hook(
  'chEnd',
  'v3.288: Amos goes when the game does',
  ce =>
    function () {
      if (CHG && CHG.opp && CHG.opp.t === 'amos') chAmosStop();
      return ce.apply(this, arguments);
    }
);
// #endregion
