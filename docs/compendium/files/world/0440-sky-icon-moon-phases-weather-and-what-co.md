---
title: Weather, the moon, and the sky window
summary: The weather changes by a Markov chain (clear, cloudy, rain, storm); the moon has a 15-day cycle drawn pixel by pixel; the sky window in the corner shows both, with the sun or moon on its arc; clouds drift over the map with rain and lightning; and different monsters come out at night and in the wet.
shots: overworld night-farm
---
Version 3.1 gave the world a sky. Weather and the moon change what you see and which monsters you meet.

@@ ^
**Weather as a Markov chain.** Each kind of weather has a list of what can come next, with probabilities:

| Now | Next |
|---|---|
| Clear | 45% clear, 40% cloudy, 15% rain |
| Cloudy | 35% clear, 25% cloudy, 30% rain, 10% storm |
| Rain | 40% cloudy, 30% rain, 20% storm, 10% clear |
| Storm | 60% rain, 40% cloudy |

Where the weather goes next depends only on what it is now: that's a **Markov chain**. It gives believable weather: storms never come out of a clear sky, they build up through clouds and rain, and they always ease off through rain or cloud.

`wx()` is the weather record, saved in the game's flags (created on first use: clear, for 240 minutes).

@@ wxAdvance
**`wxAdvance(dm)`**: as game time passes (`dm` minutes), the weather's time left runs down. When it's out, the next weather is chosen by the **roulette-wheel** method: take a random number from 0 to 1 and subtract each option's probability in turn until it drops to 0. It lasts 2 to 6 game hours. If it changed and you're outdoors, you're told, with winter wording (snow and blizzards instead of rain and storms).

@@ "const moonIx = () =>"
**The moon** runs on a **15-day cycle**: `moonIx()` is the day's place in it, 0 being the new moon and 7 the full moon. `moonName` names the phase. `skyText()` is the line shown when you tap the sky window: time, weather, the moon at night, and the day.

@@ drawSkyHud
### The sky window

**`drawSkyHud()`**: the little window in the top-left corner showing the time of day and the weather. (It's the version 3.4 redesign; since v3.267 it lives here, in place of the plain box it replaced.)

- **The sky's colours** by time: night blues, a dawn blending from night to day between 5 and 7 AM, a dusk blending back between 6 and 8 PM (`tintHex` mixes two colours by a fraction), and day blue.
- **Stars** at night, each twinkling off now and then (`(floor(t × 1.3) + a) % 7` is zero for one step in seven, a different one for each star).
- **The sun or moon on an arc**: its progress `t` across the window (day: from 5 AM over 15 hours; night: from 8 PM over 9 hours), with its height from `sin(t × π)`, which rises and falls in a smooth arch.
- **The sun**: a glow, a disc and a highlight.
- **The moon, with its real phase**, drawn pixel by pixel: for each row of the disc, its half-width `hw` (from the circle, `√(r² − y²)`) and the **terminator** (the line between lit and dark) at `cos(phase × 2π) × hw`. Before full moon the right side of the line is lit, after it the left, so the moon waxes and wanes correctly through the 15 phases. A few darker pixels make craters. Under a **Blood Moon** it's red.
- **The weather** in front of them (`drawSkyWeather`), then a strip of ground and a frame.

@@ drawSkyWeather
**`drawSkyWeather(cx, cy)`**: nothing on a clear day; otherwise a **cloud** of three circles, pale when it's only cloudy and dark when it's wet. Under a wet cloud fall three blue drops, wobbling by a pixel eight times a second, or in winter three white flakes drifting down. In a storm a yellow **lightning bolt** shows for one beat in three. The sun and moon pass behind the cloud as they cross.

@@ "stage.addEventListener("
**Tapping the window** shows `skyText()`.

@@ "const WX_SPAN = { x: 640, y: 420 },"
**Clouds over the map.** Sixteen clouds are spread over a 640 × 420 area. Their positions are made from multiples of prime-ish numbers (`i × 173 % 640`) so they look scattered without random numbers.

@@ drawWeather
**`drawWeather(dt)`**, on the world map and outdoor maps:

- **Darkening**: the screen darkens a little in rain, more in a storm.
- **Cloud shadows**: each cloud drifts east (twice as fast in a storm). Its position on screen is worked out relative to the camera and **wrapped** within the 640 × 420 area. The double `% … + … %` makes negative numbers wrap correctly. That area is then **tiled** across the screen, so the same 16 clouds cover an endless sky. Each cloud is three overlapping ellipses, drawn as dark **shadows** on the ground (you're looking down on the world), and they move very slightly slower than the camera (`oy × 0.98`), giving a hint of height.
- **Rain**: 90 streaks (150 in a storm), placed at random every frame (fast enough to read as falling rain), all in one path drawn at once.
- **Lightning**: in a storm, about once every 8 seconds the screen flashes white, fading over 0.18 seconds.

@@ "// #region what comes out in the dark and the wet"
**Creatures of the night and the wet**: the Will-o'-Wisp (`nwisp`), the Bog Toad and the Thunderbird are added to the bestiary, with their sizes measured from their maps.

@@ "const ENC_NIGHT = {"
**Extra encounter groups** for night (wisps, wolf packs, swarms of bats), rain (toads and slimes), storms (thunderbirds) and cloudy days (bats).

@@ encPool
**`encPool(t)`**: the groups that can be met on land type `t` now. It starts with the land's normal groups (at night, without thornhares, which are asleep), then adds the special groups. Adding a list **twice** makes those groups twice as likely, since one is picked at random from the whole pool:

| Weather or time | Groups added |
|---|---|
| Night | night groups, twice |
| Rain | rain groups, twice |
| Storm | rain groups once, storm groups twice |
| Cloudy, by day | cloudy groups |
| Full moon | the night groups once more |

**`encRateMul()`**: fights also come 25% more often at night and 20% more often in a storm.
