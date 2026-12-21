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

## Chess and poker

The two table games are complete rule engines with computer opponents: chess searches ahead with negamax and alpha-beta ([[minigames/chess|Chess]]); poker's friends estimate their chances by dealing out random finishes and decide by pot odds and personality ([[minigames/poker|Poker]]).
