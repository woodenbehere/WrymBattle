---
title: Dagger throwing
summary: Special daggers and a Throw command for Vesh, confusion that makes monsters hit each other, and a dagger board in every thieves' guild cellar: practice rounds and duels against four guild masters, with spin timing, sway and a swinging board.
shots: daggers
---
Version 3.177 did for Vesh what archery did for Ilse. In battle, Vesh can **throw** daggers, including special ones (elements, poison, confusion, pinning). And every thieves' guild cellar has a **dagger board**: practise for prizes, or duel the guild master, dagger for dagger, to work your way up to Dagger Master of all four guilds. The game feels like archery, with one twist: instead of drawing a bow, you wind up the throw and let go when the dagger's **spin** is right, or it hits hilt first.

@@ ^
**Daggers.** Plain throwing knives never run out ("Vesh always gathers them back"). The specials, bought or won:

| Dagger | Effect |
|---|---|
| Flame, Frost, Thunder, Tide | ×1.3, with that element |
| Venom | ×1, 80% chance to poison |
| Jester's | ×0.9, 60% chance to **confuse**: a confused monster may attack its own side |
| Shadow | ×1, pins the target's shadow, knocking its next turn back |

`daggersHave()` counts the daggers carried (`S.daggers`); `giveDaggers(id, n)` adds some and returns a description like "5 Flame Daggers" for prize messages.

@@ "Object.assign(GEAR, {"
**Two throwing blades** for Vesh, won from guild masters: **Ironfang** (thrown daggers hit 15% harder, `throwB: 1.15`) and **Whisperfang** (30% harder), each with flavour text.

@@ confuseFoe
**Confusing monsters.** `confuseFoe(f, ch)`: dragons and bosses are immune; an already confused monster stays so; otherwise a `ch` chance to confuse it, with a pop-up either way.

@@ foeConfusedAct
**`foeConfusedAct(d)`**: a confused monster's turn. 30% of the time it shakes it off. Otherwise it attacks: 70% of the time another monster (if there is one), otherwise itself. It wobbles, slashes in pink, and deals 10–16% of the target's maximum HP (at most 2,500).

@@ "const ma = monsterAct;"
`monsterAct` is wrapped (older hook style) so a confused monster takes its confused turn instead of attacking the party.

@@ throwDagger
**`throwDagger(h, id)`: Throw in battle.** Like the bow: one dagger is used up (falling back to plain knives if out), Vesh steps forward then back, and the dagger flies to the target in a low arc while **spinning end over end** (three full turns: `a: −p × π × 6`). Damage is Vesh's strength × 8.2 × the dagger's power × his weapon's throwing bonus, varied ±10%, doubled on a 14% critical. Sparks fly (in the element's colour, or white). Then poison, confusion or pinning, and a note when the last special dagger is gone.

@@ drawDaggerFx
**`drawDaggerFx(c)`** draws the spinning dagger at its position and angle: a white blade with a bright edge, a coloured mark, a gold crossguard, a dark grip and a coloured pommel.

@@ "'battleRender',"
The `battleRender` hook draws the dagger in flight, and three coloured dots circling above every confused monster's head.

@@ DG_ORDER
**The four guilds**, in the order you must beat their masters: the village, the town (Thornwick), Ironhold and Highmere. `DG_MASTER` sets each master's skill: their level (which speeds up your spin meter in a duel, so their duels are harder), their average score per throw (`mean`: 6.2 for Silk up to 8.7 for Whisper), and how far their board swings at each distance (`amp`).

`dgRec()` is your record: best practice score, rounds played, masters beaten, and duel wins per guild.

@@ "for (const t of DG_ORDER) {"
Each guild cellar's map gets the **dagger board** and the **dagger case** on its back wall; both are solid and usable.

@@ daggerBoardTiles
**`daggerBoardTiles`** (one of `drawExtraTile`'s extra tiles): the board and case tiles, a round log target and a wooden case with daggers standing in it, their pommels in the special colours.

@@ "layer('interact', 'id@10558'"
Using the board or the case in a guild cellar (`tg_` maps) opens the dagger menu, or the case directly.

@@ dgCanChallenge
**`dgCanChallenge(t)`**: you can only challenge a master if your thieves' guild rank is high enough for that guild, and you've beaten the master before them. Returns the master's refusal, or nothing if you may.

@@ dgOffer
**`dgOffer(town, crate)`**: the menu: practice, challenge the master (again), the dagger case, how it works, or leave. A challenge shows the master's taunt first. The rules: hold to wind up, and let go when the spin meter is in the gold; early, the dagger under-spins and sinks; late, it over-spins and lands high; too far off, the hilt hits and it drops. Aim by dragging; at longer range in a duel the board may swing. Practice: 50 points or more wins daggers. Challenge: one dagger each, nine rounds.

@@ DG_TAUNT
**The masters' lines**: a taunt before a duel, the prize for beating each one the first time (Silk: flame and venom daggers; Old Mags: jester and frost; Grubb Ironfingers: Ironfang with thunder and tide; Whisper: Whisperfang with shadow and jester), and what they say when you win or lose.

@@ "t0 = G.talk.bind(G);"
Each guild master's usual talk is wrapped: once you're eligible to challenge them (and haven't beaten them), they mention the dagger board.

@@ dgCaseOpen
**The dagger case**: a panel over the game where special daggers are sold in fives, like the fletcher's crate.

@@ "let DG = null;"
**The dagger game.** `DG` is the game in progress. `DG_DIST` sets each distance (3, 5 and 7 paces): the board's radius on screen, the hand's sway, and how fast the spin cycles (`rate`). The board's centre is at (128, 60), and a release counts as good when the spin is at least 84% (`DG_GOLD`).

@@ dgStart
**`dgStart(mode, town)`**: Vesh throws (or the first hero standing). The overlay, pointer, keys and loop come from the aiming games' shared shell ([[minigames/2045-the-aiming-games-shell.js]]), as in archery. In a duel, the master's level and board swing apply; in practice, only the longest distance swings a little. `S.dgOn` marks the game open. Press winds up (`dgWind`), drag aims, release throws (`dgRelease`); the loop steps 60 times a second and draws every frame.

@@ "const dgRate ="
**The spin.** `dgRate()` is how fast the spin meter cycles: faster at longer range, and 12% faster per master level. `dgSpin()`: as you hold, the phase `holdT × rate` goes round and round, and the meter's value is `(1 − cos(phase × 2π)) / 2`: it rises smoothly from 0 to 1 and falls back, again and again. `rising` says which half you're in.

`dgTX()` is the board's position across the screen: centred, or swinging with a sine wave whose size and speed depend on the distance and the master.

@@ dgSway
**`dgSway()`**: the hand's sway (`aimSway`, from the shell, with the daggers' own speeds), a little steadier while winding up.

@@ dgRelease
**`dgRelease()`: where it lands.** The aim plus sway and a tiny wobble. Then the spin: at or above the gold line, it flies true. Between half and the gold line, it lands off by up to 80 × the shortfall: low if you let go on the way up (under-spun), high on the way down (over-spun). Below half, it won't stick at all: the hilt hits. The flight spins more at longer range.

@@ dgGauss
**`dgGauss()`**: a random number from a **normal (bell-curve) distribution**, using the Box–Muller method: two uniform random numbers `u` and `v` give `√(−2 ln u) × cos(2πv)`. It's used to make the master's throws cluster around their average, like a real player's.

@@ dgMasterThrow
**`dgMasterThrow()`**: the master's throw. Their score is their average plus a bell-curve wobble (σ 1.3), a little worse at longer range, kept between 0 and 10, and 3% of the time a clanger (0). Then a landing point is worked out to match: at the right distance from the board's centre for that score, at a random angle. The master throws from the left.

@@ dgLand
**`dgLand()`: a dagger arrives.** Your score is worked out from the distance to the board's (possibly swinging) centre, like archery: 10 at the centre down to 1 at the edge; nothing if it didn't stick or missed the board. A dagger that didn't stick falls (`drops`, which tumble with gravity); one that stuck is remembered: on the board (relative to its centre, so it swings with the board) or in the wall.

The master's throw adds to their score with their comment, then the round goes on. Yours adds to your score with a message ("Clang! Hilt first.", "Bullseye! 10…", "Stuck in the wall. Miss!"), and in a duel it's the master's turn next.

@@ dgStep
**`dgStep()`: each frame.** Keys move the aim; winding up counts the hold time; falling daggers move and spin; a dagger in flight lands when its flight is done. After each pause, the master throws (in a duel), or the game moves on: every third throw, the next distance; after nine, the end.

@@ dgFinish
**`dgFinish()`.** **Practice**: counts the round and best; 50+ wins 2 special daggers, 70+ 4 more, 85+ 4 jester or shadow daggers. **Duel**: you win if your score beats the master's. A first win records the master as beaten and gives their prize; later wins give 3 random special daggers. Beating Whisper the first time makes Vesh "the Dagger Master of all four guilds". The fanfare plays (longer for a big win) and the game saves.

@@ dgDagger
**`dgDagger(c, x, y, ang, s, grip, blade)`**: one dagger drawn point-up, at a position, angle and size: a dark outline triangle and the blade (in its colour) with a bright edge, a gold crossguard with a highlight, a dark-edged grip in its colour with wrapping lines, and a gold pommel. Used for daggers in flight, stuck in the board, and in the hands.

@@ dgDraw
**`dgDraw()`: the cellar.** A dark stone wall of staggered blocks, lit by two candles.

**In parts (v3.262).** So that no function runs past 150 lines, `dgDraw` is split into named parts, each a function of its own just below it: `dgDrawRoom`; `dgDrawDagger` (dagger in flight, spinning end over end). Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "/* the board, a slab of log on two ropes"
**The board**: a slab of log hanging on two ropes, with its rings painted on, swinging at range in a duel. Then **daggers already thrown**: yours and the master's (different grips), sticking out of the board at angles, or out of the wall; and falling daggers tumbling down.

@@ "/* dagger in flight, spinning end over end */"
**A dagger in flight**, spinning end over end and shrinking with distance. The **sight**. **The dagger in hand**, held point-up at the right: it draws back and rocks with the spin as you wind up, so you can feel the timing. In a duel, the master's hand at the left. And the **spin meter**, gold at the top, with the score line (yours and, in a duel, the master's) and messages.

@@ dgEnd
**`dgEnd(quit)`** closes the game and refreshes the map. The shell's keys work exactly as in archery: aim with arrows or WASD, wind up with Space or Enter, release to throw, Escape to quit, and nothing reaches the game behind.
