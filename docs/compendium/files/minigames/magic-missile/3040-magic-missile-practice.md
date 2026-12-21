---
title: Magic Missile practice
summary: Morrow's answer to the archery range and the dagger board: channel mana, let go in the gold, and hit a floating ward that drifts at range. In the magic shop's hall or on the homestead yard, drawn at 3× and finished like the summons.
---
Version 3.251 gave Morrow, the sorcerer, a practice game of his own, the third in the family with archery and daggers. Morrow practises in the magic shop (where he goes when the party spreads out in town; see [[towns/party/3070-the-party-spreads-out.js]]) and on the homestead. The rules match the other two, with a magical twist: instead of drawing a bow or winding a throw, you **channel** mana, and there's a **gold window** with danger on both sides: too little and the missile sags, too much and it flies wild, and hold too long and the spell **fizzles** entirely.

@@ ^
`MM` is the game in progress. `MM_DIST` sets the three distances: the ward's radius on screen, how far and fast it **drifts** side to side (it holds still close up), and how fast mana channels. The ward hangs at (118, 56). The gold window is between 80% (`MM_G0`) and 95% (`MM_G1`) channelled.

`mmRec()` is the record: best score and rounds played.

@@ mmOffer
**`mmOffer(where)`**: a practice ward over a carved pedestal. Cast a round, read how it works, or leave. The rules: hold to channel and let go in the gold; early is weak and sags low; too long overloads, so the bolt wobbles off course, and holding on fizzles the spell; aim by dragging, and lead the drifting ward, because the missile takes a moment to get there. Prizes: Mana Tonics at 50, a Greater Tonic at 70, an Elixir at 85.

@@ mmStart
**`mmStart(where)`**: won't start if this or the archery game is already open. Morrow casts if he's standing (otherwise the first hero standing). It uses the aiming games' shared shell ([[minigames/2045-the-aiming-games-shell.js]]) like the other two, but asks for a canvas of **768 × 432 from the start** and wrapped with `hdmgCtx`, so the whole game is drawn at 3× and finished like the summons (the finisher is in [[homestead/coffee/2980-the-coffee-and-sugar-minigames-finished.js]]).

`MM` holds the state: the place (the shop's hall or the farm yard), the distance, shots, score, hits (scorch marks on the ward), sparks, the missile's trail, the aim, how much mana is channelled (`ch`), the hold time, and the game state. On the farm, `S.agOn` is set so the rest of the game knows a mini-game is open. Pointer controls work like the other two: press to channel, drag to aim (at 60% speed), let go to cast.

@@ "const mmTX ="
**The ward's motion.** `mmTX()` drifts it side to side with a sine wave (none at close range); `mmTY()` bobs it gently up and down. `mmSway()` is the caster's sway, like the others, steadier while channelling and growing with distance.

@@ mmChannel
`mmChannel()` starts channelling.

**`mmRelease()`: casting.** The landing point is the aim plus sway and a tiny wobble. Then the channel:

- below the gold window, the missile is **weak**: it sags low, by up to 70 × the shortfall, and flies slower;
- above it, the spell is **overloaded**: the missile flies **wild**, landing in a random direction off the aim, further the more you overloaded;
- in the gold, it flies **true**.

The flight starts at Morrow's hand at the lower right. Each flight gets a random `seed` so its spiral is different every time.

@@ mmLand
**`mmLand()`**: scored like the others against the ward's centre where it is now (it may have drifted): 10 at the centre down to 1 at the edge. A hit close enough leaves a **scorch mark**, remembered relative to the ward so it drifts with it. 18 violet sparks burst out and the ward flashes. The message explains a weak or wild shot ("a weak cast sags low", "Overloaded! The bolt flew wild.").

@@ mmFizzle
**`mmFizzle()`**: holding the channel past 140% wastes the missile (it still counts as a shot): violet smoke rises from your hand and a message says the mana spilled.

@@ mmStep
**`mmStep()`: each frame.** Keys move the aim. While channelling, the mana rises with hold time at this distance's rate, and fizzles past 1.4. Sparks move with gravity (smoke floats up). A missile in flight moves along its path and leaves a trail of glowing points that fade over 0.3 s; when it arrives, it lands. After a pause: every third shot, the next distance ("The ward starts to drift. Lead it."), and after nine, the end.

@@ mmFlyPos
**`mmFlyPos(F)`: the missile's path.** Progress `p` goes from 0 to 1; weak casts ease in (start slow, speed up). The path is a straight line from the hand to the target, lifted into an arc (`sin(p × π)`, lower for weak casts). Then two touches of magic:

- a small **spiral** around the path (`cos` and `sin` of `p × 18`, offset by the seed), shrinking as it nears the target, so the bolt corkscrews;
- for wild casts, a growing **wobble** (`sin(p × 22)`), so it visibly loses control.

`s` shrinks the missile as it flies away from you.

@@ mmFinish
**`mmFinish()`**: counts the round and best, gives the prizes (Mana Tonics, a Greater Tonic, an Elixir), and, if Morrow cast, adds one of his dry remarks ("Interesting. I want to see the error bars."). Fanfare and save.

The prizes go into `S.items`, where potions and tonics are kept and which the item menu lists. (Before v3.256 they went into the gear bag by mistake; a hook at the end of the file moves any such prizes across when a save loads.)

@@ mmEnd
**`mmEnd(quit)`** closes the game. The shell's keys match the other games: aim with arrows or WASD, channel with Space or Enter, release to cast, Escape to quit.

@@ mmHex
**The art**, drawn at 3× and then finished. `mmHex` and `mmMix` mix two colours (used for day and night on the farm).

@@ mmHall
**`mmHall(c, G)`: the magic shop's hall.** A back wall of dressed violet-grey stone with three arches; a tall arched window in the middle showing the night sky, stars and a moon; bookcases in the side alcoves; banners with a star; candles in sconces with glows; and a floor of flagstones running back, with a carved circle under the ward.

**In parts (v3.262).** So that no function runs past 150 lines, `mmHall` is split into named parts, each a function of its own just below it: `mmHallBackWallDressed`; `mmHallCandlesSconcesGlow` (candles in sconces, with glow). Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ mmYard
**`mmYard(c, G)`: the homestead yard**, following the clock (`dark`): sky, a split-rail fence behind, and a worn patch with a carved stone ring under the ward.

@@ mmWard
**`mmWard(c, G)`: the ward.** The pedestal stays on the floor; close up, a stone column holds the ward, and at range (where the ward drifts) it floats on a column of violet light instead. The ward itself: a violet radial glow behind it, a shadow, a dark disc with a lighter rim, twelve dots turning slowly around its edge (every third one gold), and target rings from pale outside to gold in the centre. Then the **scorch marks** where missiles struck, still glowing faintly.

@@ mmHand
**`mmHand(c, G)`**: the caster's sleeve and hand at the lower right, with a charge of mana gathering in the palm as you channel.

@@ mmMissile
**`mmMissile(c, G)`**: the trail, a line of violet circles that shrink and fade over 0.3 s, then the missile: a radial gradient from a white core through violet to nothing (pink for a wild cast, smaller for a weak one), sized by distance, with two gold sparks circling it.

@@ mmDraw
**`mmDraw()`**: draws the hall or the yard, the ward, the sparks and smoke, the missile, the **sight** (a ring with four orbiting dots, turning gold while the channel is in the gold window), and the hand. Then the **mana meter** on the left: red at the top (overload), the gold window below it, and the level rising in violet, gold or pink. Finally the frame is finished with `hdmgFinish`, and the score line and message are updated when they change.

@@ "'loadGame',"
**Moving old prizes.** Before v3.256 prizes went into the gear bag `S.bag`, where nothing could use them. When a save loads, any ethers, greater ethers or elixirs found there (and not real gear, `GEAR[id]`) are moved into `S.items`. On a save that has already been fixed it finds nothing and does nothing.
