---
title: Poker night at the homestead
summary: No-limit Texas hold 'em with Bobby and his friends every tenth day: the cast, hand ranking, equity by simulation, betting with real all-in rules, side pots, the friends' AI and the table on screen.
shots: poker map_farmhouse
---
Every tenth day from 6:30 PM, Bobby's friends Josh, Billy, Darin and Jason come round for no-limit Texas hold 'em at the farmhouse kitchen table. Buy in for 1,000 gold, get 1,000 chips, and cash out whatever you have left. Read the folder introduction, [[minigames/poker|Poker]], for how cards and hands are represented and how one hand flows; this page goes through the file a few lines at a time.

@@ ^
### Part 1 — the night and the players

The header: what v3.169 added. Poker night is every tenth day from 6:30 PM; you buy in for 1,000 gold, get 1,000 chips, and whatever chips you leave with are paid back as gold. The clock stops while you play (the last few lines of the file do that).

@@ "Object.assign(NPCSPR, {"
Sprites for the four friends. `Object.assign(NPCSPR, {…})` adds four entries to the game’s table of character sprites. Each uses the standard man shape (`VMAP.man`) with its own colours: `h` hair, `t` tunic, `p` trousers, `s` skin. `VPAL` fills in the rest of a villager palette.

@@ "// #region each friend plays differently: loose = how many hands they'll play, aggr =…"
**PK_CAST**: the five opponents, Bobby plus his friends. Each has a sprite, two lines for when you sit down (`hi`) and two for when they win a pot (`win`), and a playing **style** of three numbers between 0 and 1:

`loose`: how many hands they’ll play (and how willing they are to call). `aggr`: how often they raise when they like their hand. `bluff`: how often they bet with nothing.

So the personalities are just numbers: Josh is aggressive (0.82), Billy calls everything (loose 0.88, aggr 0.2), Darin waits for good hands (loose 0.22), Jason bluffs most (0.28), and Bobby is middle of the road.

@@ PK_SPOT
`PK_SPOT` is where each of them stands in the farmhouse on poker night (column, row). `pkDay()` is true on every tenth day (day number divisible by 10: `%` is the remainder). `pokerNight()` adds the time: the clock counts minutes, `% 1440` keeps the minutes since midnight, and 18 × 60 + 30 is 6:30 PM.

@@ bobbyAsleep
A hook on `bobbyAsleep`: on poker night Bobby is never asleep, whatever his usual bedtime. Otherwise it asks the previous version (`ba()`).

@@ "// #region the friends gather round the table, and Bobby sits in with them"
The farmhouse’s list of people is a getter (code that runs every time the list is read). This wraps it: on poker night, take the normal list, remove the usual Bobby, and add all five players at their spots. Talking to any of them calls `pkOffer` with one of their greeting lines; returning `null` tells the game the conversation is handled.

@@ "BUMP_EXTRA.add('θ');"
The kitchen table tile is `'θ'`. Adding it to `BUMP_EXTRA` makes it something you can use. The interact layer: in the farmhouse, on poker night, using the table (with nobody standing on it) brings up the buy-in offer; anything else goes on down the chain (`ia12`).

@@ "// #region the night they arrive, and Bobby's reminder during the day"
A check every second (a timer on the main loop's clock, `every(1000, …)`) for the moment poker night starts or ends. `was` remembers the last answer so it only acts on a change. When it changes and you’re in the farmhouse, the people list is refreshed (unless Bobby is mid-walk). When it starts while you’re on the farm or in the house, you hear the wagons arrive. The `first` check just records the state, so loading a save mid-evening doesn’t announce anything.

@@ pokerNightReminder
**`pokerNightReminder`** (a step of `farmNpcs`): during the day on poker day, while Bobby is out on the farm, talking to him reminds you about tonight’s game. It wraps his `talk` once (`_pk` marks that it’s done) and falls back to his normal talk on other days or once he’s indoors.

@@ pkOffer
`pkOffer(line)`: the buy-in. If you’re already playing, nothing. Otherwise show the greeting (if any) and Bobby’s offer with your gold. `askChoice` returns a promise; the `.then` runs when you pick. Choosing to buy in checks you can afford it, takes 1,000 gold, saves, and starts the game.

@@ "// #region cards and hand ranking"
### Part 2 — cards and hand ranking

`PK_R` is the rank letters in order (T is ten), `PK_SU` the four suit symbols, and `PK_CAT` the nine hand categories from weakest to strongest; a category’s position in this list is its number (0 = high card … 8 = straight flush).

@@ pkEval5
**pkEval5(cs)** scores exactly five cards. First the five ranks, highest first. Then a flush if every card has the same suit as the first one (`(c / 13) | 0` is the suit; `| 0` drops the fraction).

Next it counts how many of each rank there are, and makes `g`: the distinct ranks sorted by how many there are, then by rank. So a full house of kings over fours gives [K, 4]; two pair gives [high pair, low pair, kicker]. `u` is how many distinct ranks.

@@ "let st = -1;"
Straights. Only possible with five different ranks. If the highest minus the lowest is 4, it’s a straight to the highest card. The special case is the “wheel”, A-2-3-4-5: the ace (12) plays low, and the straight counts as five-high (rank 3 is a five).

@@ "let cat, tb;"
Choose the category, strongest first, and the ranks that break ties (`tb`): straight flush (8), four of a kind (7), full house (6), flush (5), straight (4), three of a kind (3), two pair (2), one pair (1), or high card (0). For the grouped hands the tie-break order is `g` (the group ranks first, then the kickers); for flushes and high card it’s all five ranks from the top; for straights only the top card matters.

@@ "let s = cat;"
Pack it all into one number. Start with the category and, for each of up to five tie-break ranks, multiply by 15 and add the rank plus 1 (0 means “no card here”). It works like writing a number in base 15: the category is the leading digit, so any flush beats any straight, and within a category the first tie-break rank matters most, then the next. Comparing two hands is then a plain `>`.

@@ pkBest
**pkBest(cs)**: the best five-card hand from five, six or seven cards. With seven (your two plus the five on the board) it tries every way of leaving two cards out, 21 in all, and keeps the highest score. With six it leaves one out (six ways); with five it just scores them.

The loop is written a little oddly: `n === 7 || true` is always true, so the two-card loop runs for every size but only does something when it leaves exactly five cards. It works, but it would read better as one `if (n === 7)`.

@@ pkCatOf
`pkCatOf(v)` gets the category back out of a score: divide by 15 to the fifth power (`**` is “to the power of”) and drop the fraction. Used for messages like “wins with a flush”.

@@ "// #region how often this hand wins against n random hands, by simulation"
**pkEquity(hole, board, n, sims)** estimates how often a hand wins: the chance, from 0 to 1, that your two cards (`hole`) beat `n` opponents, given the board so far. It does this by simulation, the Monte Carlo method: play out `sims` random finishes and count the wins.

The first lines build the deck of cards nobody can see yet: all 52 minus your two and the board.

@@ "let w = 0;"
For each simulation: copy that deck, and define `draw()`, which takes a random card out of the copy. It picks a random position, swaps the last card into it, and removes the last one: removing from the end of a list is quick, and the order doesn’t matter.

@@ "const B = board.slice();"
Deal the rest of the board (up to five cards), score your best hand, then give each opponent two random cards and score theirs, keeping the best opponent and how many tied it. A win counts 1; a tie for top counts the share of the pot you’d get (`1 / (tie + 2)`: you plus the tied opponents). The answer is wins divided by simulations. The friends run 110–140 of these per decision: enough to be roughly right, quick enough not to stall the game.

@@ "// #region the game"
### Part 3 — the game

**pkStart()** opens the table. You play as the party leader. It creates your poker record (nights played, total won or lost, best stack) the first time, and counts tonight.

Then it builds `PK`: six players (you first, then the five from `PK_CAST`), 1,000 chips each; a random dealer; blinds of 10 and 20; an empty board and deck; the current bet and the smallest raise allowed; `need` (who still has to act); whose turn; the state (`'idle'`, `'bet'`, `'done'` between hands, `'over'` at the end); the message; the AI’s timer; and your raise amount.

Finally every player gets their per-hand fields. `S.pkOn` tells the rest of the game you’re at the table. Then draw the table and deal the first hand.

@@ pkLive
Little helpers. `pkLive`: players still in the game (not busted). `pkIn`: still in this hand (not folded). `pkCanAct`: can still bet (in the hand and not all-in). 

**`pkCanRaise(p)`** (v3.255): may this player raise? `p.saw` is the bet level the player last acted at: `null` if they haven't acted this round, `0` if they checked with nothing bet. They may raise if they haven't acted yet, if they only checked, or if the bet has gone up by **at least a full raise** (`PK.minRaise`) since they last acted. So a full raise reopens the betting for everyone, a short all-in doesn't for players who already acted, and two short all-ins that add up to a full raise do. These are the standard tournament rules for all-ins.

`pkNext(i, f)`: go round the table from seat `i` and return the next seat whose player passes test `f`, wrapping round with `%`; −1 if nobody does.

@@ pkPot
`pkPot()`: the pot is everything everyone has put in this hand. `pkPut(p, amt)`: move chips from a player into the pot, never more than they have; whatever they put in counts toward this round (`bet`) and this hand (`put`). Running out of chips makes them all-in.

@@ pkDeal
**pkDeal()** starts a hand. Every ten hands the blinds go up, along a fixed ladder from 10/20 to 200/400, so the game can’t go on for ever. `((PK.hand - 1) / 10) | 0` is which step of the ladder we’re on, capped at the last one. `[PK.sb, PK.bb] = L[k]` sets both blinds at once.

@@ pkDeal / for (const p of PK.players)
Reset every player for the new hand (busted players count as folded, and nobody has acted yet: `saw: null`). Build a deck of 0–51 and shuffle it with the Fisher–Yates method: walk from the last card down, swapping each with a random card at or before it. Every order is equally likely. Then the dealer button moves to the next player still in the game.

@@ "const heads = pkLive().length === 2,"
Blinds. Normally the small blind is the player after the dealer and the big blind the one after that. Heads-up (only two left) the dealer posts the small blind, which is the real rule. Both are put in with `pkPut` (a short stack posts what it has).

@@ "for (let r = 0; r < 2; r++) for (const p of PK.players) if (!p.out) p.cards.push(PK.deck.pop());"
Deal two cards to everyone still in, one at a time round the table, like a real deal (taking from the end of the shuffled deck). The bet to match is the big blind, and the smallest raise is one big blind. Everyone who can act needs to; the turn is set to the big blind, so `pkStep` starts with the player after it. Show “Hand 7. Josh deals.” (unless the blinds message is waiting), redraw, and after half a second start the betting.

@@ pkStep
**pkStep()** moves the betting along. If only one player hasn’t folded, they win. If nobody still needs to act, the round is over: deal the next street. Otherwise find the next player who needs to act after the current one. If it’s you, stop and wait for your buttons. If it’s a friend, wait 0.65–1.35 seconds (so they seem to think), let the AI decide, and step again.

@@ pkAct
**pkAct(p, kind, to)** carries out an action. `toCall` is what this player must add to match the bet. A raise from a player who may not re-raise (`pkCanRaise`) is turned into a call, so neither your buttons nor the AI can break the rule. Every action records the bet level the player acted at (`p.saw`). A fold takes them out of the hand. A call with nothing to call is a check; otherwise they put in what they owe (or all they have). Either way they no longer need to act.

@@ "to = Math.min(to, p.chips + p.bet);"
A bet or raise to `to` (the total they’ll have in this round). It can’t be more than they have; if it doesn’t actually go above the current bet, it’s treated as a call. The raise size (`inc`) sets the new minimum raise if it’s at least the old one. The bet goes up, and *everyone else who can still act* has to act again: that’s how a raise reopens the betting.

Everyone else still able to bet owes chips now, so they're all put back in `PK.need`, even after a short all-in. Whether each of them may **re-raise** or only call or fold is `pkCanRaise`'s job (see above): after an all-in that's less than a full raise, players who already acted can only call or fold, which is the real no-limit rule (since v3.255). The player who bet or raised records the new bet as the level they last acted at (`p.saw = to`).

@@ pkAI
### Part 4 — how the friends decide

**pkAI(p)**. Gather what they know: their style, what they must call, the pot, how many opponents are still in, and one random number `r` for this decision. `eq` is their estimated chance of winning from `pkEquity` (110 simulations before the flop, 140 after), nudged up a little for loose players, who overrate their hands. `fair` is an average hand’s share: with three players, 1/3. `size(f)` picks a raise: a fraction of the pot, rounded to 5 chips, but never less than a minimum raise.

@@ pkAI / if (toCall <= 0) {
Nothing to call (they can check). If their hand is clearly better than average (half again better than `fair`, plus a bit), they bet with a chance that grows with aggression. Otherwise a pure bluff, now and then (`bluff`). Otherwise check.

@@ "const odds = toCall / (pot + toCall),"
Facing a bet. `odds` are the pot odds: the share of the final pot they’d be paying. A hand that wins more often than that is worth a call; loose players lower that bar and tight ones raise it (`need`). A very strong hand raises, if they're aggressive enough this time. Otherwise call if the hand is worth it, or, for loose players, if it's only a blind to call. Then a rare bluff-raise, only with chips to spare. Otherwise fold.

Both raises check `mayR` first (`pkCanRaise`): when a short all-in hasn't reopened the betting, the friends follow the same rule as you and only call or fold.

@@ pkStreet
### Part 5 — streets, showdown and leaving

**pkStreet()** ends a betting round. Clear the round's bets, and everyone's "last acted at" level (`saw`), since a new round starts fresh. After the river (five board cards) it’s the showdown. Otherwise burn one card (`PK.deck.pop()` throws away the top card, as a real dealer does), then deal three cards for the flop or one for the turn or river, and announce it.

If one or nobody can still bet (everyone else is all-in), turn all the cards face up and deal the rest of the board one street every 1.1 seconds. Otherwise everyone who can act needs to, starting from the player after the dealer.

@@ pkSeatFromButton
`pkSeatFromButton(p)` counts how many seats clockwise player `p` sits from the seat just after the dealer button (0 for the small blind's seat). Used to give odd chips to the right winner.

@@ pkShowdown
**pkShowdown()** turns up the hands and scores each player still in. Then it splits the pot, including **side pots**, which is the trickiest part of the game.

When someone is all-in for less, they can only win what everyone matched up to their amount. So the pot is sliced into layers by the different amounts players put in (`levels`, smallest first). For each layer: collect from every player the part of their stake that falls inside it (folded players’ chips count, but they can’t win), find who is eligible (still in, and put in at least that much), and give the layer to the best of them, split evenly if they tie. Any **odd chips** go to the first tied winner to the left of the dealer button, the usual rule: the winners are sorted by `pkSeatFromButton`, which counts seats clockwise from the seat after the button (v3.255). `won` ends up holding what each winner gets.

@@ pkFinish
**pkFinish(winners, won, score)** ends a hand. Stop the AI timer. If everyone else folded there was no showdown, so the one winner takes the whole pot. Pay out. Then it picks the player who came out furthest ahead (what they won minus what they put in) for the message, like “Josh wins 640 with a flush!”, sometimes with one of their winning lines. A win for you plays a different sound.

@@ pkFinish / for (const p of PK.players)
Anyone with no chips left is busted. Keep your best stack of the night. If you’re out, the night is over for you; if you’re the only one left, you’ve cleaned out the table, with a fanfare. Then redraw.

@@ pkLeave
**pkLeave()** cashes out. Your chips go back as gold (none if you busted). Leaving mid-hand forfeits what you’ve already put in the pot: those chips are no longer in your stack, so they simply aren’t paid back (the `if` just after sets `chips` to the value it already has and could be removed). Add the night’s result to your running total, remove the table, save, and tell you how you did.

@@ PK_SEAT
### Part 6 — the table on screen

`PK_SEAT`: where each of the six seats sits on screen, as percentages across and down the table, starting with you at the bottom middle and going round.

@@ pkCardHTML
`pkCardHTML` makes one card as a small piece of HTML: an empty slot, a face-down card, or the rank and suit (hearts and diamonds in red). `big` is for the board cards. The poker table is HTML, not drawn on the canvas, so text stays sharp and buttons work like any web page.

@@ pkSprite
`pkSprite(p)` draws a player’s game sprite onto a small canvas and turns it into an image (`toDataURL`) for their seat: your hero, or the friend’s villager sprite.

@@ pkBuildUI
**pkBuildUI()** builds the table once. One block of HTML: the green felt, a seat for each player (their action bubble, picture, name, chips, dealer button, cards), the middle (board, pot, message), the hand and blinds counter, the button bar, and Cash out. `place()` lays it exactly over the game canvas, and again whenever the window changes size.

@@ "w.querySelector('.pkx').onclick = () => {"
Cash out, with a safety catch: in the middle of a hand you’re still in, the first tap changes the button to “Tap again to fold and leave” for three seconds.

@@ "w.addEventListener('click', e => {"
One click handler for every button, using each button’s `data-pk` value. “Deal next hand” and “Cash out” work between hands. Everything else only works when it’s your turn and you need to act: fold, call/check, raise to the amount you’ve set, or all-in. “½ pot” and “Pot” just set the raise amount (to half or all of the pot after you call) and redraw. After an action, redraw and let the betting move on.

@@ "w.addEventListener('input', e => {"
Dragging the raise slider updates the amount and the raise button’s label as you go.

@@ pkRender
**pkRender()** redraws the table from `PK`. For each seat: dim it if folded or out, highlight whose turn it is, chips, cards (face up for you, or anyone showing down; face down for the rest, and for folded opponents), their last action, and the dealer button. Then the board, the pot, the message and the hand/blinds counter.

@@ "if (PK.state !== 'bet') {"
The button bar. Between hands: “Deal next hand” and “Cash out” (only Cash out when the night is over). When it isn’t your turn: who’s thinking. When it is: Fold (only if there’s something to call), Call or Check, and, if you can raise, the slider with ½ pot, Pot and a Bet/Raise button, plus All-in. Your chosen raise is kept inside what's allowed. You can only raise if you have more than the bet and `pkCanRaise(you)` says the betting is open to you; when a short all-in has closed it, the bar says "No re-raise: that all-in was short of a full raise." and offers only Fold and Call.

@@ "// #region time stands still at the table"
The clock stands still while you’re at the table: a step in front of the clock’s tick that does nothing while `S.pkOn` is set.
