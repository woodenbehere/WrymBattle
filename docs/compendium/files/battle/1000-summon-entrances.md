---
title: Summon entrances
summary: Each of Senna's summons gets a portrait painted from shapes and its own entrance (rising, dropping, fluttering, galloping, swooping, forming from frost, a flash of lightning), shown in full the first time in a battle and as a quick flash after; tap to skip.
---
Before version 3.38 a summon was only its effect. Now each one **appears**: the screen darkens, a coloured glow rises, and the summon makes an entrance in its own style. The first time in a battle it's shown in full (about 1.5 seconds); after that it's a quick 0.45-second flash, so repeated summons don't slow the fight.

@@ sumSprite
**`sumSprite(id)`: painting a summon.** Each summon's portrait is painted once onto its own 110 × 104 canvas and kept in `SUMMON_ART` (a cache). Four tiny drawing helpers keep the painting code short:

- `R(x, y, w, h, c)`, a rectangle;
- `E(x, y, rx, ry, c)`, an ellipse;
- `P(points, c)`, a filled polygon;
- `L(x1, y1, x2, y2, w, c)`, a thick round-ended line.

**In parts (v3.262).** So that no function runs past 150 lines, `sumSprite` is split into named parts, each a function of its own just below it: `sumSpriteUndine`; `sumSpriteSylph`; `sumSpriteGolem`; `sumSpriteGlacia`; `sumSpriteRaijin`; `sumSpriteIfrit`; `sumSpriteTitan`; `sumSpriteOdin`; `sumSpritePhoenix`; `sumSpriteBahamut`; `sumSpriteBahamutWings`; `sumSpriteAlexander`; `sumSpriteLeviathan`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "undine() {"
Each summon is a function in `art`, painting from back to front.

- **Undine** is a water spirit: a deep-blue polygon body, a lighter inner shape, a flowing skirt that widens to the ground, a row of foam (pale ellipses) along the bottom, a pale face with two dark eyes, arms as thick lines with droplet hands, and dark-blue hair framing the face.

@@ "sylph() {"
- **Sylph**: four translucent green wings (ellipses with transparency), a slender green body.

@@ "golem() {"
- **Golem**: built entirely from rectangles and a few ellipses, like stacked stone blocks: two legs with wide feet, a big body with lighter and darker panels, arms hanging at its sides ending in round fists, **moss** on the shoulders (green ellipses), a square head with two glowing orange eyes, and five orange **cracks** in the stone glowing from within.

@@ "glacia() {"
- **Glacia**, the ice maiden: six diamond-shaped ice crystals float around her (four-pointed polygons), then her pale figure.

@@ "raijin() {"
- **Raijin**: the thunder god inside a ring of **eight drums**, placed around an ellipse using sine and cosine (each drum three nested circles: rim, skin, centre), standing on storm clouds (overlapping dark ellipses).

@@ "ifrit() {"
- **Pyralis** (`ifrit`): a fire spirit whose head and shoulders are one jagged polygon of flame points.

@@ "titan() {"
- **Gaian** (`titan`): a giant of earth.

@@ "odin() {"
- **Odin**: a dark rider on a dark horse with a red eye.

@@ "phoenix() {"
- **Phoenix**: a firebird whose spread crimson wings are two jagged polygons, each a mirror of the other around the centre line.

@@ "bahamut() {"
- **Drakonis** (`bahamut`): a dragon king, its two huge purple wings drawn as jagged polygons fanning out to both edges.

@@ "alexander() {"
- **Alexander**: a holy **fortress** on legs: two towers, a central keep, crenellations along the tops (rows of small squares), a dark arched gate, golden windows, and a cross of light on top, all wrapped in a faint golden glow.

@@ "leviathan() {"
- **Leviathan** (Senna's Limit): a great sea serpent. Its body is a chain of circles along a winding path. Each point is placed along a line from bottom left to top right, with a sine and cosine added to make it curve, and each circle is slightly smaller than the last, so the body tapers to the tail.

@@ "const im = g.getImageData(0, 0, 110, 104),"
**Crisp edges.** The Canvas API smooths the edges of shapes (**anti-aliasing**), leaving half-transparent pixels that look blurry in pixel art. After painting, every pixel's **alpha** (transparency, every fourth byte of the image data) is snapped:

- below 90 becomes fully transparent;
- 90–200 becomes fully solid;
- above 200 is left alone.

Sylph and Alexander keep their in-between values because their glow and wings are meant to be see-through.

@@ "const SUMMON_FX = {"
**Each summon's entrance**: a mode, a glow colour, and whether it appears on the party's side (1: Sylph, Golem and Phoenix, who help the party) or the enemies' (0).

@@ summonShow
**`summonShow(id)`** returns a **Promise** that resolves when the entrance is over (or skipped), so the action can `await` it.

**The envelope.** `env` fades everything in and out. For a quick show it's `sin(p·π)` (up and down). For the full show it fades in over the first 15%, holds, and fades out over the last 15%.

**Each frame:**

1. The screen darkens to 50% (times `env`).
2. A **radial gradient** glow in the summon's colour spreads from behind it.

**The movement.** The summon's position is worked out from its mode, using `ease = 1 − (1 − e)³`, an **ease-out** curve that starts fast and settles gently. Over the first 35% of the time, `e` goes from 0 to 1.

| Mode | Movement |
|---|---|
| `rise` | Comes up from below the ground, **clipped** at the ground line so it seems to emerge from it. |
| `drop` | Falls from above (eased with `ease²`, so it accelerates), then wobbles for a moment on landing. |
| `flutter` | Drifts in from the right and above, fluttering side to side. |
| `gallop` | Charges in from the far left, bouncing. |
| `swoop` | Dives in from top right. |
| `form` | Stays put and **fades in** (frost gathering), with snowflakes falling. |
| `flash` | A white flash of lightning at the start. |

Once in place, it **bobs** gently.

**Particles.** Rising sparks for `rise`, snow for `form`, and sparks as it fades out.

@@ "const dh2 = doHero;"
**Connecting it.** `doHero` notes which summon is about to be used (`sumNext`): a summon skill, or Leviathan for Senna's limit. `summonIntro`, which every summon calls first, then runs its old flash and the new entrance.

@@ resetSummonsSeen
**`resetSummonsSeen`** (a step before every battle starts): each battle forgets which summons have been seen (`S.sumSeen`), so the first one each battle is shown in full; the heroes' step-forward offsets are reset. Switching interfaces resets them too.

@@ "addEventListener("
**Tap to skip**: any tap during an entrance ends it straight away (`sumSkip`), and the tap goes no further.
