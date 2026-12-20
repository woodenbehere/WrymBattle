---
title: Camping in a dungeon
summary: Resting at a save circle in a dungeon plays a camp scene that matches the place and floor: ice caves, the summit, five mine levels, the Sky Tower's sections, the Gloam and ordinary caves.
---
Camping on the world map shows the starry night ([[battle/1050-campfire-scenes-when-the-party-rests-5-5.js]]); camping deep underground shouldn't. Version 3.58 gave each dungeon its own scene. They share building blocks: a cave or a room of arches, the campfire, and the party sitting round it.

@@ dcTheme
**`dcTheme()`**: which scene, from the current map's id (`IM.id`):

| Map | Scene |
|---|---|
| Frostpeak (`mt…`); its top floor `mt3` | `ice`; `summit` |
| Deepdelve levels `dd1`–`dd5` | `mine`, `crystal`, `skyroad`, `fungal`, `magma` |
| Sky Tower floors `tw1`–`tw100` | one scene per 20 floors: `cloud`, `storm`, `thunder`, `star`, `void` |
| The Gloam (`bw…`, `umbra`) | `gloam` |
| Anywhere else | `cave` |

Regular expressions (`/^mt/`, `/^tw\d+/`) test how the id starts.

@@ "const DC_TEXT = {"
**A line for each**, shown as the scene plays ("Lava churns past the save circle. Nobody needs a blanket tonight.").

@@ dcParty
**`dcParty(c, t, o)`**: the five heroes round the fire, Senna at the back. Options: `sway` (rocking gently, for the fungal cave's dreamy mood) and `breath` (little clouds of breath rising from each hero in the cold).

@@ dcCave
**`dcCave(c, t, top, bot, rock)`**: a cave: a gradient for the darkness, 14 **stalactites** (downward triangles at repeatable random places and lengths, using `cRand`), a rock floor and dark flecks on it.

@@ dcArches
**`dcArches(c, t, inside, sky)`**: a room in the Sky Tower with **three open arches**. For each arch, a rectangle is set as the **clipping region** (`clip()`: from now on, drawing only shows inside it) and `sky` is called to paint whatever lies outside, so each arch is a window onto the scene. Then the walls are painted around the openings, with shadows at the sides, and the arches' rounded tops (`quadraticCurveTo`), then a tiled stone floor (lines every 16 and 10 pixels). The `sky` function is passed in, so each Sky Tower section can show a different view through the same room.

@@ "ice(c, t) {"
**The scenes:**

- **Ice caves**: pale blue rock, icicles, frost sparkling, breath in the air.
- **The summit**: wind. The fire's timing wobbles (`t + sin(5t) × 0.3`) so the flames gutter, and 60 flakes of snow blow sideways.

@@ "mine(c, t) {"
- **The mine**: brown rock, old **timber supports** and a **lantern** swinging on its hook, its glow a radial gradient that moves with it.
- **Crystal caves**: nine glowing **crystals**, each with its own radial glow pulsing in time with the fire.
- **The sky road**: carvings of the Sky Folk glinting on the walls.
- **The fungal cave**: **giant glowing mushrooms** (a stalk and a half-ellipse cap, drawn from π to 0 so only the top half shows, with spots), each with a soft glow, and spores drifting down like snow; the party sways.
- **The magma cave**: dark red, a river of lava with **bubbles** swelling and popping (circles that grow then vanish), and sparks rising.

@@ "cloud(c, t) {"
- **The Sky Tower**, through the arches:
  - **clouds** drifting past;
  - a **storm**, with rain streaking across;
  - lightning **crawling** along iron rods;
  - **stars** wheeling past, with a glow in each arch;
  - and at the top, the **void**: nothing at all, a few faint motes, the fire feeling very small.

@@ "gloam(c, t) {"
- **The Gloam**: a dark violet cave with **violet flames** (small ellipses) drifting through the dark.
- **Any other cave**: plain grey rock, the fire and the party.

@@ dungeonCampScene
**`dungeonCampScene(ms)`**: like `campScene`: picks the theme, keeps its line in `S._dcText` for the camp code to show, and plays the scene for 5.6 seconds, fading in and out.
