---
title: The Golem's shelter on a wet night
summary: On a rainy or snowy night, the camp scene becomes a little story: Senna calls her Golem, it raises earthen pillars and a roof, the party moves in, Morrow tucks Senna in, and they sleep dry while the rain beats down.
---
Version 3.149 turned bad-weather camping into a seven-second story. It's a good example of **choreographing an animation from one clock**. Every event is a number between 0 and 1 worked out from the time `t`:

> clamp((t − start) / duration, 0, 1)

Each one sits at 0 before its moment, rises to 1 over its duration, and stays at 1. Lining these up gives a sequence of events without any state or timers.

@@ campGolem
**`campGolem(c, gx, gy, t, rise, lift)`**: a squat stone golem built from rectangles, in three shades of brown with a little moss:

- **`rise`** (0–1) pulls it up out of the ground. It's drawn lower by `(1 − rise) × 30` and **clipped** to the area above the ground line, so it seems to emerge from the earth, with dust swirling round its base while it rises.
- **`lift`** (0–1) raises its arms 12 pixels.
- It **breathes** (its body moves half a pixel with a slow sine) and its eyes glow, pulsing.
- Cracks across its body are single dark pixels.

@@ campShelterScene
**`campShelterScene(c, t, w, a)`**: the story. The shelter runs from `L0` to `R0` across, with its roof at `TOP` and the ground at `G`. The timeline:

| Time (s) | What happens |
|---|---|
| 0.3–1.3 | Senna **casts** (`cast`): sparks circle her, widening. |
| 1–2 | The Golem **rises** (`rise`). |
| 1.9–2.5 | **Pillars** rise (`pil`); the Golem lifts its arms. |
| 2.4–3.3 | The **roof** extends from right to left (`roof`). |
| 3.3–4.2 | The Golem lowers its arms; Senna **walks** in, bobbing as she steps. |
| 4.2–5.2 | Senna lies down; **Morrow sits up** to tuck her in, the blanket spreading over her (`tuck`); he lies back down. |
| 5.2+ | Everyone's **asleep**: "z"s rise. |

`scene()` draws the camp itself (fire, sleepers, Senna and Morrow) and can be called twice.

@@ "campGolem(c, 240, G + 2, t, rise, lift);"
**Dry under the roof.** The scene is drawn, then the Golem, then the **rain** over everything. Then the trick: the area under the finished part of the roof is made the clipping region, and the backdrop, the shelter's back wall (packed earth with stones, at repeatable random places) and the camp are **drawn again** there, on top of the rain. Under the roof it's dry; outside it's raining, and the boundary moves as the roof extends.

@@ "/* the earthen pillars and the slab roof the Golem raises */"
**The shelter.** Two pillars grow from the ground, each with a lit edge and a shadowed edge. The roof slab has the same shading and joints every 9 pixels. On top of the roof is grass, or snow in winter. Raindrops **burst** on the roof (tiny crowns), and once the roof is finished, water **drips off the eaves** at both ends.

@@ "'campScene',"
**When it plays.** Outdoors in rain or a storm, if Senna is in the party; otherwise the normal camp (with weather) plays. It lasts at least 7.2 seconds, with its own caption depending on the season and the weather ("…while the rain drums on the roof").
