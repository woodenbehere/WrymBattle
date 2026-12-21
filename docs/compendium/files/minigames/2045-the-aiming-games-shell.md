---
title: The aiming games' shell
summary: What archery, dagger throwing and Magic Missile share: the overlay, press-drag-release on the pointer, the keys, the fixed-rate loop, a hand's sway and the ten-ring score.
---
The three aiming games ([[minigames/archery/2050-archery.js]], [[minigames/daggers/2060-dagger-throwing.js]], [[minigames/magic-missile/3040-magic-missile-practice.js]]) work the same way: hold to build up (draw the bow, wind up the throw, channel the bolt), drag to aim while the hand sways, and let go at the right moment. Each was first written as a copy of the one before, and the copies had begun to differ in small ways. Since v3.260 they share this shell; each game supplies only its own state, its timing rule and its drawing. The pattern is described in [[minigame-patterns|Minigame patterns]].

@@ ^
**`AIM.G`** is the open game's state (only one at a time).

**`aimOpen(o)`** makes the overlay: a canvas (256 × 144, or `o.size`; Magic Missile asks for 768 × 432 and a colour-tracking context through `o.ctx`), a score line, a message box and a ✕ button labelled `o.leave`, laid over the page. It returns the state: the shared fields (the canvas and its context, the game state starting at `aim`, the message and how long it shows, the step count `t`, the flying shot, the held keys, the drag) with the game's own fields (`o.state`) added. `o` also says what the game does: `press()` (start building up), `held()` (is it building up now?), `release()`, `end(quit)`, `step()` and `draw()`.

**`aimRun(G)`** sets it going. `place()` fits the overlay over the game canvas (kept as `G.place` so the game can re-fit it). `pt(e)` turns a pointer's position into game pixels, allowing for the canvas being letterboxed in its box. **Press**: when the game is over it closes; while aiming it starts building up. **Drag**: the aim follows the finger at 60% of its movement, for fine control. **Let go**: if building up, release. The ✕ ends the game. The loop is `fixedLoop` ([[core/0080-helpers-timing-fx-particles.js]]), 60 steps a second on any screen, running while this game is the open one.

**`aimClose(G)`** stops the loop and removes the overlay.

**The keys**, one listener for all three games, in the capture phase so nothing behind the game sees them: arrow keys and WASD are kept as held keys for the game's step to move the aim; Escape leaves; Space or Enter closes a finished game or starts building up, and releasing them lets go. Every key is kept from reaching the game behind.

@@ aimSway
**`aimSway(t, a, f)`**: a hand never holds still. Two sine waves of different speeds on each axis add up to a loose loop that never quite repeats; `a` is its size and `f` the five speeds, so each game has its own feel (the archer's, the knife-thrower's, the mage's).

**`ringScore(d)`**: ten rings. `d` is the distance from the centre as a share of the target's radius: 10 at the very centre down to 1 at the edge, one point per tenth, and 0 outside.
