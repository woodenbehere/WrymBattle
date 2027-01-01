/* v3.287: trophies for chess, on a shelf of their own. They pay in looks, never in gold or strength: new boards and pieces, a name from Bobby,
   and cups on the chess table at home */
// #region what there is to win
const CH_TIERS = { b: ['Bronze', '#d08a4a'], s: ['Silver', '#c8d0dc'], g: ['Gold', '#ffd34a'] };
const chStars = L => [
  L.reduce((a, l) => a + l.lines.filter((_, i) => chMarkOf(l, i) === 2).length, 0),
  L.reduce((a, l) => a + l.lines.length, 0),
];
const chBeat = lv => CHP.log.some(e => e.r === 'w' && e.lv === lv && !e.help);
const chTable = () => [...Object.keys(DCH_OPP), 'morrow'];
/* got: is it yours? n: how far along you are, [so far, in all]; gives: what it unlocks (CH_BOARDS, CH_SETS) */
const CH_TROPHIES = [
  {
    id: 'first',
    tier: 'b',
    room: 'school',
    t: 'First Lesson',
    s: 'Go through any lesson',
    got: () => Object.keys(CHP.school).length > 0,
  },
  {
    id: 'traps',
    tier: 's',
    room: 'school',
    t: 'Trap Dodger',
    s: 'Star all ten traps',
    n: () => chStars(CH_TRAPS),
    gives: 'board:frost',
  },
  {
    id: 'mates',
    tier: 's',
    room: 'school',
    t: 'Mating Net',
    s: 'Star all eleven checkmates',
    n: () => chStars(CH_MATES),
    gives: 'board:ember',
  },
  {
    id: 'scholar',
    tier: 'g',
    room: 'school',
    t: 'Opening Scholar',
    s: 'Star every line of all twelve openings',
    n: () => chStars([...CH_OPEN_W, ...CH_OPEN_B]),
    gives: 'board:marble',
  },
  {
    id: 'all',
    tier: 'g',
    room: 'school',
    t: 'Valedictorian',
    s: 'Star everything: the school, the tactics and the endgames',
    n: () => chStars([...chAllLessons(), ...CH_TACTICS, ...CH_ENDINGS]),
    gives: 'board:midnight',
  },
  { id: 'easy', tier: 'b', room: 'play', t: 'Beginner’s Luck', s: 'Beat Bobby in an easy game', got: () => chBeat(0) },
  {
    id: 'friendly',
    tier: 's',
    room: 'play',
    t: 'Fair and Square',
    s: 'Beat Bobby in a friendly game',
    got: () => chBeat(1),
    gives: 'board:barn',
  },
  {
    id: 'win',
    tier: 'g',
    room: 'play',
    t: 'Forty Winters',
    s: 'Beat Bobby when he plays to win',
    got: () => chBeat(2),
    gives: 'set:royal',
  },
  {
    id: 'quick',
    tier: 's',
    room: 'play',
    t: 'Quick Work',
    s: 'Checkmate in fewer than 20 moves',
    got: () => CHP.did.quick,
  },
  { id: 'under', tier: 'g', room: 'play', t: 'Underdog', s: 'Win after being a rook behind', got: () => CHP.did.under },
  {
    id: 'knight',
    tier: 's',
    room: 'play',
    t: 'Humble Knight',
    s: 'Make a pawn a knight, and win',
    got: () => CHP.did.knight,
  },
  {
    id: 'black',
    tier: 'b',
    room: 'play',
    t: 'The Other Side',
    s: 'Beat Bobby with Black',
    got: () => CHP.log.some(e => e.r === 'w' && e.b && !e.help),
  },
  {
    id: 'giant',
    tier: 'g',
    room: 'play',
    t: 'Giant Slayer',
    s: 'Beat Grandpa Amos',
    got: () => (CHP.opp.amos || {}).w > 0,
    gives: 'set:spirit',
  },
  {
    id: 'tour',
    tier: 'g',
    room: 'play',
    t: 'Table Tour',
    s: 'Beat the regular at every diner, and Morrow',
    n: () => [chTable().filter(t => (CHP.opp[t] || {}).w > 0).length, chTable().length],
    gives: 'set:silver',
  },
  {
    id: 'ten',
    tier: 'b',
    room: 'habit',
    t: 'Second Thoughts',
    s: 'Go over ten of your games',
    n: () => [CHP.did.over || 0, 10],
  },
  {
    id: 'sharp',
    tier: 's',
    room: 'habit',
    t: 'Sharp Eye',
    s: 'Play a game of 15 moves or more at 90% accuracy',
    got: () => CHP.did.sharp,
  },
  {
    id: 'fixed',
    tier: 's',
    room: 'habit',
    t: 'Lesson Learned',
    s: 'Put right ten of your own mistakes',
    n: () => [CHP.did.fixed || 0, 10],
  },
  {
    id: 'week',
    tier: 's',
    room: 'habit',
    t: 'Seven Suppers',
    s: 'Practice seven days in a row',
    n: () => [CHP.run.best, 7],
    gives: 'set:clay',
  },
  {
    id: 'month',
    tier: 'g',
    room: 'habit',
    t: 'A Month of Evenings',
    s: 'Practice thirty days in a row',
    n: () => [CHP.run.best, 30],
    gives: 'set:jade',
  },
];
const CH_TROPHY_ROOMS = { school: 'At the school', play: 'At the board', habit: 'Keeping at it' };
const chHas = id => !!CHP.tro[id];
// #endregion
// #region winning one
/* look through them all for new ones; called after anything that could earn one */
function chAward() {
  const won = CH_TROPHIES.filter(t => {
    if (chHas(t.id)) return false;
    if (t.got) return t.got();
    const [have, need] = t.n();
    return have >= need;
  });
  if (!won.length) return;
  for (const t of won) CHP.tro[t.id] = Date.now();
  chSave();
  chToast(won);
}
/* a card at the top of the screen, over whatever is open */
const chCard = document.createElement('div');
chCard.id = 'chCard';
chCard.hidden = true;
chCard.setAttribute('role', 'status');
document.body.appendChild(chCard);
let chCardT = 0;
function chToast(won) {
  const t = won[0],
    one = won.length === 1,
    gift = one && t.gives && chGift(t.gives);
  chCard.innerHTML =
    chCup(one ? t.tier : 'g') +
    `<p><b>${one ? t.t : `${won.length} trophies`}</b><small>${one ? `${CH_TIERS[t.tier][0]} trophy${gift ? `. New ${gift}` : ''}` : won.map(t => t.t).join(', ')}</small></p>`;
  chCard.hidden = false;
  SND.fx('confirm');
  clearTimeout(chCardT);
  chCardT = setTimeout(() => (chCard.hidden = true), 5200);
}
chCard.onclick = () => (chCard.hidden = true);
/* a cup, drawn as an inline picture; an empty outline if it isn't won yet */
const chCup = (tier, dim) => {
  const col = dim ? '#3a4690' : CH_TIERS[tier][1],
    lo = dim ? '#2c3678' : pShade(col, -0.3);
  return (
    '<svg class="chcup" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">' +
    `<path fill="${col}" d="M4 1h8v6h-1v1h-1v1H6V8H5V7H4zM1 2h2v1H2v2h1v1H2V5H1zM13 2h2v3h-1v1h-1V5h1V3h-1zM7 9h2v3H7zM5 12h6v1H5z"/>` +
    `<path fill="${lo}" d="M10 1h2v6h-1v1h-1zM4 13h8v2H4z"/></svg>`
  );
};
/* what a game adds: how it was won. Practice never gets here */
function chFeats(H, res) {
  if (res !== 'w' || H.watch || H.help) return;
  const mine = H.san.filter((_, k) => k % 2 === (H.you === 'w' ? 0 : 1)),
    did = CHP.did;
  if (/#$/.test(H.san[H.san.length - 1] || '') && mine.length < 20) did.quick = true;
  if (H.behind) did.under = true;
  if (mine.some(s => /=N/.test(s))) did.knight = true;
}
// #endregion
// #region boards and pieces
/* a board: its light and dark squares, the frame, and the edge around that */
const CH_BOARDS = {
  wood: { t: 'Pa’s board', light: '#e8d0a0', dark: '#a8784a', rim: '#8a5a2e', edge: '#5a3a1e' },
  barn: { t: 'Barn green', light: '#ece6c8', dark: '#6a8a52', rim: '#8a3a2a', edge: '#5a221a' },
  frost: { t: 'Frost', light: '#e4eef4', dark: '#7ca0bc', rim: '#4a6a88', edge: '#2c4258' },
  ember: { t: 'Ember', light: '#f0d0a8', dark: '#b8583a', rim: '#6a2a1c', edge: '#3a1610' },
  marble: { t: 'Marble', light: '#f2f0ec', dark: '#9a9aa6', rim: '#6a6a78', edge: '#42424e' },
  midnight: { t: 'Midnight and gold', light: '#d8c890', dark: '#4a4a86', rim: '#a8842c', edge: '#2a2450' },
};
/* a set of pieces: each side's color and its outline */
const CH_SETS = {
  box: { t: 'Boxwood', w: ['#f4eee0', '#3a2a20'], b: ['#3a2a26', '#e8d8b0'] },
  clay: { t: 'Farm clay', w: ['#f0c890', '#5a3018'], b: ['#8a3a24', '#f8e0c0'] },
  silver: { t: 'Diner silver', w: ['#e8eef4', '#38424e'], b: ['#4a5664', '#e8eef4'] },
  spirit: { t: 'Spirit', w: ['#d8f0ff', '#3a5a78'], b: ['#3a4a78', '#b8d8ff'] },
  royal: { t: 'Royal', w: ['#ffe08a', '#5a3a08'], b: ['#5a2a7a', '#f0d8ff'] },
  jade: { t: 'Jade', w: ['#d8f4dc', '#1c4a34'], b: ['#1e6a4c', '#d8f8e0'] },
};
/* 'board:frost' → “board: Frost” */
function chGift(g) {
  const [k, id] = g.split(':');
  return k === 'board' ? `board: ${CH_BOARDS[id].t}` : `pieces: ${CH_SETS[id].t}`;
}
const chBoardNow = () => CH_BOARDS[CHP.look.board] || CH_BOARDS.wood,
  chSetNow = () => CH_SETS[CHP.look.set] || CH_SETS.box;
/* which trophy gives it, if you haven't won that yet */
const chLocked = g => CH_TROPHIES.find(t => t.gives === g && !chHas(t.id));
// #endregion
// #region the shelf
const CH_NAMES = [
  [0, 'newcomer'],
  [2, 'pawn pusher'],
  [5, 'knight of the kitchen table'],
  [8, 'bishop of the back porch'],
  [11, 'rook of the homestead'],
  [14, 'queen’s own champion'],
];
/* what Bobby calls you, by how many you've won; all of them has a name of its own */
function chName4() {
  const n = CH_TROPHIES.filter(t => chHas(t.id)).length;
  return n === CH_TROPHIES.length ? 'king of the table' : CH_NAMES.filter(([k]) => n >= k).pop()[1];
}
function chShelfPage(back = chHub) {
  chStop();
  chTrophyTo = back;
  const n = CH_TROPHIES.filter(t => chHas(t.id)).length,
    card = t => {
      const own = chHas(t.id),
        [have, need] = own || !t.n ? [0, 0] : t.n();
      return (
        `<div class="chtro${own ? ' own' : ''}">${chCup(t.tier, !own)}<p><b>${t.t}</b><small>${t.s}</small>` +
        (t.gives ? `<small class="chgift">${own ? 'Unlocked' : 'Unlocks'} ${chGift(t.gives)}</small>` : '') +
        (need
          ? `<span class="chbar" role="progressbar" aria-valuemin="0" aria-valuemax="${need}" aria-valuenow="${have}"><i style="width:${Math.min(100, (have / need) * 100)}%"></i></span><small>${have} of ${need}</small>`
          : '') +
        '</p></div>'
      );
    },
    look = (k, all, now) =>
      `<div class="chlooks">${Object.entries(all)
        .map(([id, L]) => {
          const lock = chLocked(`${k}:${id}`);
          return `<button type="button" class="btn${now === id ? ' chgo' : ''}" data-ch="look" data-i="${k}:${id}" aria-pressed="${now === id}"${lock ? ' disabled' : ''}><canvas width="96" height="48" data-look="${k}:${id}"></canvas>${L.t}${lock ? `<small>${lock.t}</small>` : ''}</button>`;
        })
        .join('')}</div>`;
  chOpen(
    '<h3>The trophy shelf</h3>' +
      `<div class="chtop"><img alt="" src="${drawBobbyPortrait()}"><p>“${n === CH_TROPHIES.length ? 'Nothing left to win. I’ll have to build another shelf.' : n ? `Evening, ${chName4()}.` : 'Plenty of room on here yet.'}”<span class="chsub"> ${n} of ${CH_TROPHIES.length}</span></p></div>` +
      Object.entries(CH_TROPHY_ROOMS)
        .map(
          ([r, t]) =>
            `<h3>${t}</h3><div class="chtros">${CH_TROPHIES.filter(x => x.room === r)
              .map(card)
              .join('')}</div>`
        )
        .join('') +
      '<p class="chsub">A game with hints or moves taken back is good practice, but it doesn’t win one.</p>' +
      `<h3>Your board</h3>${look('board', CH_BOARDS, CHP.look.board)}<h3>Your pieces</h3>${look('set', CH_SETS, CHP.look.set)}` +
      '<div class="chrow"><button type="button" class="btn" data-ch="close">Back</button></div>',
    back
  );
  for (const c of chSheet.querySelectorAll('[data-look]')) chLookDraw(c);
}
let chTrophyTo = null;
/* a corner of the board with a king and a queen on it, in that look */
function chLookDraw(cvs) {
  const [k, id] = cvs.dataset.look.split(':'),
    c = cvs.getContext('2d'),
    was = CHP.look;
  CHP.look = { ...was, [k]: id };
  try {
    const b = chBoardNow();
    c.setTransform(3, 0, 0, 3, 0, 0);
    ['K', 'q'].forEach((p, i) => {
      c.fillStyle = i ? b.dark : b.light;
      c.fillRect(i * 16, 0, 16, 16);
      chPiece(c, p, i * 16 + 3, 2);
    });
  } finally {
    CHP.look = was;
  }
}
CH_ACT.look = b => {
  const [k, id] = b.dataset.i.split(':'),
    at = chSheet.firstChild.scrollTop;
  CHP.look[k] = id;
  chSave();
  chShelfPage(chTrophyTo);
  chSheet.firstChild.scrollTop = at;
};
CH_ACT.htro = () => chShelfPage(chHub);
// #endregion
// #region cups on the table at home
/* one cup for each kind you've won, along the far edge of the chess table in the farmhouse */
{
  const table = HOME_TILE['ɮ'];
  HOME_TILE['ɮ'] = (a, K, X, Z) => {
    const r = table(a, K, X, Z);
    if (!IM || IM.id !== 'farmhouse') return r;
    ['b', 'g', 's'].forEach((tier, i) => {
      if (!CH_TROPHIES.some(t => t.tier === tier && chHas(t.id))) return;
      const x = X + 0.25 + i * 0.25,
        z = Z + 0.13,
        col = CH_TIERS[tier][1],
        h = tier === 'g' ? 0.1 : 0;
      K.cyl(a, x, z, 0.06, 0.8, 0.86, '#4a2c18', '#6a4022');
      K.cyl(a, x, z, 0.02, 0.86, 1.0 + h, pShade(col, -0.25), col);
      K.cyl(a, x, z, 0.07, 1.0 + h, 1.18 + h, col, pShade(col, 0.4));
    });
    return r;
  };
}
// #endregion
