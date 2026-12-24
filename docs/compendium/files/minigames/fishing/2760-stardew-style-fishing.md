---
title: Stardew-style fishing
summary: Once a fish is hooked, keep it inside a green ring as it darts about until the catch meter fills: each fish moves in its own style, chests can float up mid-fight, perfect catches grow the fish, and a beaten fish is reeled in and lifted out.
shots: fishing-fight
---
Version 3.227 replaced the original tug-of-war fight ([[minigames/fishing/0420-fishing-at-sea.js]]) with a catch mini-game in the style of *Stardew Valley*. Version 3.229 moved it into the water itself: instead of a bar at the side, a **ring** follows the hooked fish around, and **you control how deep it sits**. Hold to raise the ring, let go to let it sink. Keep the fish inside the ring and the catch meter (an arc around the ring) fills; let it escape and the meter drains. Fill it, and the fish is yours.

The game is worked out on an imaginary vertical bar, 96 units tall (`MGH`), and then mapped onto the water.

@@ ^
`MGH` is the height of the original side bar, 96 units: still the scale everything is measured on.

@@ "const mgMotion ="
**`mgMotion(sp)`: how each fish moves.** Some species are named: pike and trout **dart** (sudden jumps to the top or bottom), catfish and carp are **sinkers** (they stay deep), crappie are **floaters** (they stay high), koi and bluegill move **smoothly** (small wanders), perch and bass are **mixed**. Anything else is decided by its body: eels dart, flat fish sink, strong fish dart, weak fish move smoothly, the rest are mixed.

@@ mgInit
**`mgInit(F, f)`: starting the fight.** The fish's **difficulty** (0.05 to 1) comes from its strength, its stamina, and how big it is for its species. The ring's size (`zh`) is 30% of the bar, plus 8% with Gill's Sturdy Line and 4% with his Master Reel. `F.mg` holds the fight: the ring's position and speed, the fish's position, target and speed, the catch meter (`prog`, starting at 30%), whether the catch is still perfect, the difficulty and motion style, and an 18% chance of a treasure chest floating up 1 to 3 seconds in.

@@ mgUpdate
**`mgUpdate(F, dt)`, every frame.**

**Once the fish is beaten** (`M.done`, v3.229.3), it's reeled straight in to the boat or dock, faster and faster, with a splash and the catch sound when it reaches the surface, then lifted out of the water over half a second, wriggling and dripping. Then the catch is finished (`M.fin`).

**In parts (v3.262).** So that no function runs past 150 lines, `mgUpdate` is split into named parts, each a function of its own just below it: `mgUpdateBar` (the green bar: hold to rise, let go to fall; it bounces off the bottom); `mgUpdateTreasure`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ mgUpdate / the green bar: hold to rise
**The ring's depth** moves like a weight on a spring you can push: holding (reeling) accelerates it upward at 330 a second², letting go lets it fall at 250. Its speed is capped, and it **bounces** off the bottom (keeping 35% of a hard landing) and stops at the top. That bit of momentum is what makes it feel like Stardew's bar.

@@ mgUpdate / the fish darts about in its own way
**The fish's depth.** Every so often (more often for harder fish), the fish picks a new target depth according to its style: darters to the top or bottom third, sinkers to the bottom half, floaters to the top half, smooth fish nearby, mixed fish anywhere. It then accelerates toward that target (harder fish and darters faster), with **damping** (`fv *= 0.2^dt`, or 0.12 for smooth fish) so it settles instead of oscillating for ever, and a speed cap that grows with difficulty.

@@ mgUpdate / the chase ring
**Across the water** (v3.229): the fish also roams sideways, picking new spots in its style, and keeps drifting slowly toward the boat as the meter fills, so it looks like it's being reeled in. The ring follows it sideways on its own, catching up quickly but not instantly (harder fish are harder to follow). If you've sent the ring after a chest, it heads there instead.

`WY` maps a depth on the bar to a height in the water; `R` is the ring's radius in the water. The ring **grows** a little (up to 5) while the fish is outside it, and shrinks back while it's inside: a little forgiveness when you've lost it.

**Inside or out**: the fish is inside if it's within the ring. Any time outside after the first third of a second spoils a **perfect** catch. The **catch meter** rises steadily while the fish is inside, and drains while it's outside: faster for harder fish, only 40% as fast when it's just outside the edge, and half as fast while you're chasing a chest.

@@ mgUpdate / a treasure chest sometimes floats up
**Treasure.** When its time comes, a chest bobs up at a random spot. Hold it inside the ring to fill its own meter (faster if you've deliberately sent the ring to it), and it's yours: at the pond, 60–200 gold and sometimes a potion; at sea, an ordinary sea chest ([[minigames/fishing/0420-fishing-at-sea.js]]).

@@ mgUpdate / the fish in the water: drawn toward the dock
**The fish in the water** is placed at its position, shaking when it's outside the ring (and splashing). The line's tension follows: low inside the ring, high outside.

**The end.** When the meter is full, the catch is set up to finish after the reel-in: a **perfect** catch (never outside the ring) makes the fish 8% bigger (but not past 112% of its species' maximum), and is marked; then it's landed as usual, and the catch card says "Perfect!" and shows any chest won in the fight. If the meter empties, the fish slips the hook and gets away (a chest you'd already grabbed stays yours).

@@ "'fishUpdate',"
**Plugging it in.** During a fight, the original fishing update still runs (for bubbles and other fish), but with the state temporarily renamed `mgfight` so its own fight code doesn't run; then the catch game updates. `finally` puts the state back even if something fails. Drawing works the same way: the scene is drawn without the old fight, and then the ring on top ([[minigames/fishing/2770-a-quick-tap-on-the-chest-swings-the-rin.js]] draws it).
