---
title: Weather, the moon, and the sky icon
summary: The weather changes by a Markov chain (clear, cloudy, rain, storm); the moon has a 15-day cycle drawn pixel by pixel; the sky icon in the corner shows both; clouds drift over the map with rain and lightning; and different monsters come out at night and in the wet.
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
**The moon** runs on a **15-day cycle**: `moonIx()` is the day's place in it, 0 being the new moon and 7 the full moon. `moonName` names the phase. `skyText()` is the line shown when you tap the icon: time, weather, the moon at night, and the day.

@@ drawSkyHud
**The sky icon** in the top-left corner, a small dark box:

- **By day, a sun**: a yellow disc with a pale centre and eight rays slowly turning (their angle includes `S.t × 0.4`).
- **By night, the moon, drawn pixel by pixel** in the correct phase. For each pixel in a circle of radius 6:
  - `hw` is half the circle's width on that row;
  - the **terminator** (the line between light and dark) sits at `cos(p × 2π) × hw` across the row, `p` being the fraction of the cycle;
  - while waxing (first half) the pixels **right** of it are lit, while waning those **left** of it.

  As `p` goes from 0 to 1, the terminator sweeps across, giving crescent, half, gibbous and full in turn. A few pixels in a pattern (`(x + y) % 5`) are darker, for craters. During a **Blood Moon** it's red.
- **The weather**:
  - clear: a blue sky (or stars at night);
  - otherwise: a cloud (pale for cloudy, dark otherwise);
  - rain: falling drops, or falling flakes in winter;
  - storm: a lightning bolt flickering on every third beat.

@@ "stage.addEventListener("
**Tapping the icon** shows `skyText()`.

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
