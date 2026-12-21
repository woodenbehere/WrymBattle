---
title: Vesh's night at street level
summary: Version 3.218 brought Vesh's night work to the side-on streets: watchmen pacing with lanterns whose light is how far they can see, thrown stones that draw them away, and the hidden trapdoor into the thieves' guild. The guard list covers every street-level town.
shots: street_chapel
---
@@ ^
### The watch

**`ST_GUARDS`**: one watchman per street scene, in every street-level town (the scene names starting `v_`, `t_`, `i_`, `h_` and `s_` belong to Valemont, Thornwick, Ironhold, Highmere and Stormhaven; see [[towns/streets/2610-every-town-at-street-level.js]]). Each paces between `a` and `b` along the street at depth `y`.

**`ST_HATCH`**: where Coralhaven's guild trapdoor is, on Chapel Square. (Other towns give theirs in `STOWNS`.)

@@ stGuards
**`stGuards()`**: the watchmen's state, made fresh each night (when `nightNo` changes): each starts at a spread-out point along its beat (`(i × 0.37 + 0.2) % 1`, so they're not all at one end) and alternate ones face opposite ways.

@@ stGuardTick
**`stGuardTick(dt)`**: each watchman either **patrols** (walks towards the end he's facing and turns round there) or, if he heard a stone, **investigates** in three phases: `go` to the sound, `look` around for 2.6 seconds (turning back and forth, `sin(t × 2.2)`), and `back` to where he was. He walks at 13 pixels a second, 24 when investigating, 35% faster when the watch is on alert.

@@ streetSoloWalk
**Moving at night** (`streetSoloWalk`): the guards move, then the normal street movement runs, at **half speed** while sneaking (by passing half the time step), then the checks below.

@@ stSoloAfter
**`stSoloAfter`**:

- The menu's location shows the street's name, and the grace period after stepping outside ([[towns/0980-guards-keep-their-distance-when-vesh-ste.js]]) counts down.
- **Getting caught**: each watchman's **reach** is how far his lantern lets him see: 28 pixels, 15 if Vesh is sneaking, 30% more on alert, and only 55% **behind him** (he's facing away unless Vesh is on the side he faces, or very close). The **Nightveil** cloak cuts it by 30%. Distance is measured with depth stretched × 1.7 (depth is foreshortened on screen). Inside the reach, Vesh is caught.
- **The trapdoor**: standing on it (within 7 pixels) drops Vesh into the town's thieves' guild.

@@ "'throwStone',"
### Throwing a stone

At street level a stone flies 70 pixels the way Vesh faces (it needs at least 20 pixels of room). Half a second later, every watchman on this street within 150 pixels of where it lands goes to investigate.

@@ "'stNPCs',"
At night the ordinary townsfolk aren't on the street.

@@ "layer('castleRender', 'coralhaven@14493'"
### Drawing the night

After the street is drawn: an extra dark wash; **the trapdoor** (a dark trapezoid with planks and a latch), noticed only at night; and each **watchman**, scaled for perspective, with his **lantern** held out in front. The lantern's glow is drawn with `lighter` compositing, sized to match his actual reach, so you can **see** how close is too close, plus a pale pool of light on the ground ahead of him. A "?" shows over anyone investigating. The stone flies in an arc (`− sin(u × π) × 20`), and when the watch is on alert the whole screen has a faint red tint.
