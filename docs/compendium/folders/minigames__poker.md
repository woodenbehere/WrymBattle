---
title: Poker
summary: Poker night every tenth day: cards as numbers, hand scores, the PK object, one hand from start to finish, and what the rules include.
shots: poker
---
Every tenth day from 6:30 PM, Bobby's friends Josh, Billy, Darin and Jason come round for no-limit Texas hold 'em. Almost all the code is one file, [[minigames/poker/1960-poker-night-at-the-homestead.js]], explained line by line; [[minigames/poker/1975-poker-music-and-keys.js]] adds the music and keys. Bobby remembering your nights is in [[homestead/bobby/1980-the-front-porch-and-sitting-a-spell-with.js]], and the journal's game log in [[minigames/2780-a-games-page-in-the-journal.js]].

After that come three small pieces that build on it: the music and keys file, Bobby remembering your poker nights, and the Games page in the journal.

## Ideas to hold on to

- **A card is a number from 0 to 51.** Its rank is `c % 13` (0 is a two, 8 is a ten, 12 is an ace) and its suit is `c / 13` rounded down (0 spades, 1 hearts, 2 diamonds, 3 clubs). A deck is just the numbers 0–51 in a shuffled list.

| suit \ rank | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | J | Q | K | A |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ♠ = 0 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| ♥ = 1 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 |
| ♦ = 2 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 |
| ♣ = 3 | 39 | 40 | 41 | 42 | 43 | 44 | 45 | 46 | 47 | 48 | 49 | 50 | 51 |

- **A hand’s strength is one number.** `pkEval5` turns any five cards into a single score, so “which hand wins?” is just “which number is bigger?”. The category (pair, flush…) is the most significant part; the ranks that break ties come after it.

- **Everything about the night lives in one object, `PK`.** The players, the deck, the board, the blinds, the current bet, whose turn it is and who still has to act. `PK` is `null` when you’re not at the table.

- **Each player tracks two kinds of money in the pot:** `bet` is what they’ve put in during the current betting round, and `put` is everything they’ve put in this hand. Rounds compare `bet`; side pots are built from `put`.

- **`PK.need` is the set of players who still have to act** in this betting round. Calling or checking removes you from it; a bet or raise refills it with everyone else who can still act. When it’s empty, the round is over.

- **The friends don’t read your cards.** They estimate how often their own hand would win by dealing out random finishes a hundred-odd times (`pkEquity`), then decide using their personality.

## One hand, start to finish

| Step | What runs |
|---|---|
| 1. You buy in | `pkOffer` takes 1,000 gold → `pkStart` builds `PK`, seats six players with 1,000 chips → `pkBuildUI` |
| 2. A hand is dealt | `pkDeal`: raise blinds every 10 hands, shuffle, move the button, post blinds, two cards each |
| 3. Betting | `pkStep` finds the next player in `PK.need` → your buttons, or `pkAI` after a pause → `pkAct` |
| 4. Next street | when `PK.need` is empty, `pkStreet` burns a card and deals the flop (3), turn (1) or river (1) |
| 5. Showdown | after the river, `pkShowdown` scores hands with `pkBest` and splits the main and side pots |
| 6. Hand ends | `pkFinish` pays out, busts empty stacks; everyone folded → the last player takes the pot |
| 7. You cash out | `pkLeave` turns chips back into gold, closes the table and saves |

## Worth knowing

- **The rules are real no-limit hold ’em:** blinds (including the heads-up rule), burn cards, a minimum raise of the last raise, all-ins that only reopen the betting when they're a full raise, running out the board when everyone is all-in, proper side pots, and odd chips to the first winner left of the button.

- **Simplifications:** the blinds climb every ten hands so the night ends, and leaving mid-hand forfeits what you put in. (Short all-ins have followed the real rule since v3.255: they don't reopen the betting for players who already acted.)

- **The friends play by odds plus personality,** not by reading you: a quick simulation of how often their hand wins, compared with the pot odds, then bent by how loose, aggressive and bluffy each of them is. That’s why Billy calls you down with anything and Darin folds most hands.

- **Two lines that could be tidied:** the `n === 7 || true` loop in `pkBest` (lines 220–229), and the `if` in `pkLeave` that sets `chips` to the value it already has (lines 535–537). Neither changes how the game plays.

- **To see everything that changes a poker function,** open CODEMAP.md and expand `pkFinish` or `pkLeave`, or type `hooks('pkLeave')` in the browser console.
