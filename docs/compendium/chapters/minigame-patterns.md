---
title: How the mini-games are built
summary: The pattern every mini-game follows (an overlay, its own state, its own loop, keys that don't leak), and the shared design of the three aiming games.
shots: archery daggers chess poker fishing-fight
---
The mini-games were written over many versions, but they follow the same pattern. Knowing it makes each one quick to read.

## One state object, null when closed

Each game keeps everything about the game in progress in one object, `null` when the game isn't open: `CHG` for chess, `PK` for poker, `AG` for archery, `DG` for daggers, `MM` for magic missile, `S.fishing` for fishing, `VB` for volleyball, `PRG` for the step-by-step games (the sugar mill, processing and roasting coffee) and `BA` for the coffee bar. Code everywhere checks it: "if a chess game is open, stop the clock".

Many also set a short flag on `S` while open (`S.pkOn`, `S.agOn`, `S.dgOn`, `S.flOn`, `S.chOn`), which the rest of the game reads to change the music or stand still.

## An overlay over the game

Most games don't draw on the main canvas. They add an HTML overlay with **their own canvas** (usually 256 × 144, or 768 × 432 for the 3× games) plus HTML for scores, messages and a close button, and keep it exactly over the game canvas with a `place()` function that copies the game canvas's on-screen rectangle (`getBoundingClientRect`). When the game ends, the overlay is removed and `repaintLost()` refreshes anything the phone may have thrown away meanwhile.

Poker is the exception that proves the rule: its table is pure HTML, because cards and buttons are easier as HTML.

## Its own loop

While open, each game runs its own loop: **step** (move things on) then **draw**, and cancels it on close. The action games (archery, daggers, Magic Missile, volleyball) run on `fixedLoop` ([[core/0080-helpers-timing-fx-particles.js]]), a **fixed time step**: their steps move things by fixed amounts (`G.t++`, `holdT += 1/60`), and the loop runs exactly sixty of them per second of real time, however fast the screen refreshes, then draws once per frame. Fixed steps keep the physics simple and identical on every phone, which a game you get better at by practice needs.

## Time stops

A game in progress shouldn't let night fall around it. Each one adds a layer to the world clock (`tickClock`) that returns early while it's open, and a hook on `sndPick` to choose its music (the campfire tune at poker, the homestead theme at the range).

## Keys that don't leak

Every game adds `keydown` and `keyup` listeners on the window in the **capture phase** (the `true` at the end of `addEventListener`), so they hear keys before anything else, and calls `stopImmediatePropagation()` while open. Otherwise pressing the arrow keys to aim would also walk your hero around behind the overlay. Escape always quits.

## Finishing

At the end: update a record in `S.flags` (best score, plays, wins), give prizes, play a fanfare with `SND.jingle('victory', ms)`, and save. The Games page in the journal ([[minigames/2780-a-games-page-in-the-journal.js]]) hooks each game's finishing function to log the result.

```try
id: poker-ranks
title: Ranking a poker hand
kind: logic
show: PK_CAT, pkEval5
inputs: Royal flush = 'A♠ K♠ Q♠ J♠ T♠' | Wheel straight = 'A♥ 2♣ 3♦ 4♠ 5♥' | Full house = 'K♠ K♥ K♦ 4♣ 4♠' | Two pair = 'Q♠ Q♥ 7♦ 7♣ 2♠' | High card = 'A♠ J♥ 8♦ 5♣ 3♠'
ideas: Type your own hand into one of the inputs | In `pkEval5`, delete the line for the wheel (`r[0] === 12 && r[1] === 3`) and see A-2-3-4-5 stop counting as a straight | Compare two hands: the bigger number wins
---
// a card is a number 0–51: suit × 13 + rank, with rank 0 = a two and 12 = an ace
const card = s => PK_SU.indexOf(s.slice(1)) * 13 + PK_R.indexOf(s[0]);
const hand = input.split(' ').map(card);
const v = pkEval5(hand);
print(`${input}  →  ${PK_CAT[pkCatOf(v)]}  (score ${v.toLocaleString()})`);
print(`The score is the category, then five tie-breaking ranks, as one number in base 15: ${v.toString(15)}`);
```

```try
id: poker-equity
title: How often does this hand win?
kind: rules
show: pkEquity
inputs: Pocket aces = 'A♠ A♥' | Seven-two = '7♣ 2♦' | Suited connectors = '9♥ T♥' | A pair of fives = '5♠ 5♦'
time: 8
ideas: Run more games for a steadier answer: change `300` to `1000` | Give the board three cards (the flop): `board = ['K♠', 'K♦', '2♥'].map(card)` | Change how many opponents are tried
---
seed(1);
const card = s => PK_SU.indexOf(s.slice(1)) * 13 + PK_R.indexOf(s[0]);
const hole = input.split(' ').map(card), board = [];
const opp = [1, 2, 3, 4, 5], eq = opp.map(n => Math.round(pkEquity(hole, board, n, 300) * 100));
chart({ type: 'bar', labels: opp.map(n => n + ' vs'), series: [{ name: 'chance to win (%)', values: eq }, { name: 'fair share (%)', values: opp.map(n => Math.round(100 / (n + 1))) }], x: 'opponents', y: '%' });
print('This is the number the friends at the table play by: they bet when their chance beats their fair share.');
```

```try
id: chess-eval
title: How Bobby judges a position
kind: logic
show: CH_V, chEval
inputs: The start = [] | After 1. e4 = [[52, 36]] | White a knight up = [[57, -1]] | Black's queen gone = [[3, -1]]
ideas: Make knights worth more than bishops: `n: 340` | Stop pawns from wanting to advance: delete `rr * rr * 2 +` | Ask Bobby for his best move at depth 2: `print(JSON.stringify(chBest(G, 2, 0)))`
---
const G = chInit();
for (const [from, to] of input) { if (to >= 0) G.B[to] = G.B[from]; G.B[from] = ''; } // moves: from square to square, -1 takes a piece off
const rows = [];
for (let r = 0; r < 8; r++) rows.push(G.B.slice(r * 8, r * 8 + 8).map(p => p || '·').join(' '));
print(rows.join('\n'));
print(`chEval: ${chEval(G)} (from White's side; positive means White is better)`);
```

```try
id: archery-sway
title: Why your aim wobbles
kind: rules
show: aimSway, ringScore, AR_DIST
inputs: 20 paces = 0 | 40 paces = 1 | 60 paces = 2
ideas: Steady the hand: lower `sway` for each distance | Change the wobble frequencies in `[1.7, 4.3, 2.3, 0.8, 5.1]` | Score more generously: `10 - Math.floor(d * 7)`
---
seed(2);
const D = AR_DIST[input], c = picture(120, 120, { zoom: 3, bg: '#2a3a2a' });
for (let ring = 10; ring >= 1; ring--) { c.fillStyle = ring % 2 ? '#f0ecd0' : '#c84a3a'; c.beginPath(); c.arc(60, 60, (D.r * ring) / 10 * 1.6, 0, 7); c.fill(); }
c.strokeStyle = '#1a1a2a'; c.beginPath();
for (let t = 0; t < 6; t += 0.02) { const s = aimSway(t, D.sway, [1.7, 4.3, 2.3, 0.8, 5.1]); t ? c.lineTo(60 + s.x * 1.6, 60 + s.y * 1.6) : c.moveTo(60 + s.x * 1.6, 60 + s.y * 1.6); }
c.stroke();
let total = 0;
for (let n = 0; n < 500; n++) { const s = aimSway(Math.random() * 60, D.sway, [1.7, 4.3, 2.3, 0.8, 5.1]); total += ringScore(Math.hypot(s.x, s.y) / D.r); }
print(`${D.n}: six seconds of the aim's path. Released at a random moment, an arrow scores ${(total / 500).toFixed(1)} on average.`);
```

Bobby's chess is three functions you can play against right here. `chEval` scores a position: the pieces' values in `CH_V` plus small bonuses (pawns further up the board, knights and bishops near the centre, a castled king). `chBobby` chooses his move for the difficulty you picked: on **Playing to win** he searches three half-moves deep (his, yours, his) with `chBest`, then follows any captures; below that he looks one move ahead, sometimes misses a capture or your best reply, and adds a little randomness, so he plays like a person. Change any of it and he plays your version from his next move on.

```try
id: chess-play
title: Play chess against Bobby, and change how he thinks
kind: logic
play: yes
show: CH_V, chEval, chBobby
inputs: Easy = 0 | Friendly = 1 | Playing to win = 2
time: 10
ideas: Tap one of your pieces (the green squares), then where it goes; Bobby answers with the code above | Make Bobby love his knights: `n: 600` in `CH_V`, and watch him refuse to trade them | Make him play the first legal move he finds: put `return chLegal(G)[0];` as the first line of `chBobby` | Make Easy Bobby blunder more: change `loose = level === 0 ? 0.3` to `0.8` | Teach him to push pawns: change `rr * rr * 2` to `rr * rr * 10` in `chEval`
---
// You are White. Each tap of a move adds it to state.moves; the game is replayed from the start with chMake,
// and if it's Black's turn, Bobby picks a move with chBobby (the code above), exactly as at the table in his room.
seed(7 + state.moves.length); // his "human" randomness, repeatable for this position
let G = chInit();
for (const m of state.moves) G = chMake(G, m);
let note = '';
state.back = 1;
if (G.turn === 'b' && chLegal(G).length) {
  const t = performance.now(), m = chBobby(G, input);
  state.moves.push(m);
  state.back = 2; // "Take back" undoes his move and yours
  G = chMake(G, m);
  note = `Bobby plays ${'abcdefgh'[m.f & 7]}${8 - (m.f >> 3)}–${'abcdefgh'[m.t & 7]}${8 - (m.t >> 3)} (thought for ${Math.round(performance.now() - t)} ms).`;
}
// the board, drawn the way chDraw draws it at the table, with the game's own pieces (chPiece)
const c = picture(136, 136, { zoom: 3, bg: '#8a5a2e' });
const last = state.moves[state.moves.length - 1];
const inCheck = chCheck(G) ? G.B.indexOf(G.turn === 'w' ? 'K' : 'k') : -1;
for (let s = 0; s < 64; s++) {
  const x = 4 + (s & 7) * 16, y = 4 + (s >> 3) * 16;
  c.fillStyle = ((s >> 3) + (s & 7)) % 2 ? '#a8784a' : '#e8d0a0'; c.fillRect(x, y, 16, 16);
  if (last && (s === last.f || s === last.t)) { c.fillStyle = 'rgba(240,200,60,.45)'; c.fillRect(x, y, 16, 16); }
  if (s === inCheck) { c.fillStyle = 'rgba(220,60,50,.6)'; c.fillRect(x, y, 16, 16); }
  if (G.B[s]) chPiece(c, G.B[s], x + 3, y + 2);
}
const mine = G.turn === 'w' ? chLegal(G) : [];
tapGrid({ x0: 4, y0: 4, cell: 16, cols: 8, rows: 8 }, mine.map(m => [m.f, m.t, m]));
const ms = chLegal(G);
if (!ms.length) print(chCheck(G) ? (G.turn === 'w' ? 'Checkmate. Bobby wins: "Good game. Again?"' : 'Checkmate! You beat Bobby.') : 'Stalemate: a draw.');
else if (chBare(G)) print('Only kings (and a minor piece) left: a draw.');
else print((note ? note + ' ' : '') + `Your move. chEval says ${chEval(G)} for White.` + (inCheck >= 0 ? ' You are in check!' : ''));
```

## The three aiming games

Archery ([[minigames/archery/2050-archery.js]]), dagger throwing ([[minigames/daggers/2060-dagger-throwing.js]]) and Magic Missile practice ([[minigames/magic-missile/3040-magic-missile-practice.js]]) are one design with three skins, and since v3.260 they share one shell for the overlay, the pointer, the keys, the loop, the sway and the scoring ([[minigames/2045-the-aiming-games-shell.js]]):

| | Archery | Daggers | Magic Missile |
|---|---|---|---|
| Hero | Ilse | Vesh | Morrow |
| Hold to… | draw the bow | wind up the throw | channel mana |
| The timing | release at full draw; holding too long tires you | release while the spin meter is in the gold | release in the gold window; too much overloads, far too much fizzles |
| Getting it wrong | the arrow drops short | it sinks or rises, or hits hilt first | it sags (weak) or flies wild (overloaded) |
| The extra challenge | wind | the board swings (in duels) | the ward drifts |
| Score | 3 arrows × 3 distances, 10 points each: 90 | the same, and duels against guild masters | the same |
| Prizes at 50 / 70 / 85 | special arrows | special daggers | tonics and an elixir |

All three share:

- **Aim by dragging** (at 60% of your finger's speed, for precision) or with the arrow keys.
- **Sway**: the sight wanders on two overlapping sine waves per axis, so it never quite repeats. You learn to release as it crosses the centre.
- **Scoring**: distance from the centre as a fraction of the target's radius; 10 at the centre down to 1 at the edge.
- **Three distances**, three shots each, with a smaller target each time.

## The catch ring

Fishing's fight ([[minigames/fishing/2760-stardew-style-fishing.js]]) uses a different idea: physics. The ring you control has momentum (hold to push it up against gravity), and the fish moves toward targets it picks in its own style, with damping so it settles. The "feel" of the game comes from those few numbers: acceleration, damping, and speed caps.

```try
id: fishing-difficulty
title: Fishing difficulty, side by side
kind: rules
show: FDIFF
ideas: Make Hard's ring even tighter: `ring: 0.6` | Add a Legendary level | Make treasure turn up every time on Hard: `tr: 1`
---
const keys = Object.keys(FDIFF);
table(keys.map(k => { const D = FDIFF[k]; return [D.name, '×' + D.d, '×' + D.ring, '×' + D.slip, Math.round(D.tr * 100) + '%', `${D.at[0]}–${D.at[1]} s`, '×' + D.loot]; }), ['Level', 'Fish strength', 'Ring size', 'Slip', 'Treasure chance', 'Treasure appears after', 'Loot']);
chart({ type: 'bar', labels: keys.map(k => FDIFF[k].name), series: [{ name: 'fish strength', values: keys.map(k => FDIFF[k].d) }, { name: 'ring size', values: keys.map(k => FDIFF[k].ring) }, { name: 'loot', values: keys.map(k => FDIFF[k].loot) }] });
```

```try
id: dagger-swing
title: The dagger's wind-up: a cosine swing
kind: rules
show: dgSpin
ideas: Make the swing a sawtooth: `v: ph` | Speed it up: multiply `DG.holdT` by 2 | Make the gold zone wider in the chart
---
DG = { holdT: 0, round: 0, lvl: 0 };
const ts = [], vs = [];
for (let t = 0; t <= 3; t += 0.05) { DG.holdT = t; ts.push(t.toFixed(1)); vs.push(dgSpin().v); }
chart({ labels: ts, series: [{ name: 'wind-up (0 to 1)', values: vs }], x: 'seconds held', y: 'power', min: 0, max: 1 });
print(`Round 1 swings at ${dgRate().toFixed(2)} cycles a second. The power rises and falls smoothly, so there is a moment at the top to let go.`);
```

## Chess and poker

!shot closeup_chess_pieces | Chess pieces, close up: each piece is a handful of shapes in two colours

!shot poker | Poker night: the table, the friends' chips and the cards are HTML laid over the farmhouse

The two table games are complete rule engines with computer opponents: chess searches ahead with negamax and alpha-beta ([[minigames/chess|Chess]]); poker's friends estimate their chances by dealing out random finishes and decide by pot odds and personality ([[minigames/poker|Poker]]).
