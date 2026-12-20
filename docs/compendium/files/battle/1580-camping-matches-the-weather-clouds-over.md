---
title: Camping in the weather
summary: Camp scenes follow the weather: clouds drifting over the stars, rain with splashes, a thunderstorm with lightning bolts, and in winter, snow and blizzards.
---
Version 3.108 connected the camp scenes ([[battle/1050-campfire-scenes-when-the-party-rests-5-5.js]]) to the weather (`wxType()`: clear, cloudy, rain or storm). It adds two layers: `campSky` behind the scene and `campWeather` in front of it.

All the movement uses the same trick: **fixed random starting places plus time, wrapped round**. A cloud's position is `(start + t × speed) % width`, so it drifts across and reappears on the other side forever, without storing anything between frames.

@@ campSky
**`campSky(c, t, w)`**: nothing for a clear night.

- **Rain or storm:** a heavy grey layer covers the top of the sky (a gradient that fades out lower down; darker for a storm).
- **Clouds:** 9 (cloudy) or 14 (heavy) drift across, each an ellipse with a lighter, smaller ellipse up and to the left for its lit top. Every cloud's size, height and speed come from `cRand`, so they're different from each other but the same every frame.
- **Treeline:** the clouds would cover the trees, so the backdrop's treeline is drawn again on top.

@@ campWeather
**`campWeather(c, t, w)`**: only for rain and storms.

**In winter, snow instead of rain:**

- 90 flakes, or 150 in a **blizzard**, each falling at its own speed, drifting sideways (strongly in a blizzard), wobbling, and wrapping round;
- a few flakes are 2 pixels;
- snow lies along the bottom of the screen, with a bumpy edge;
- a blizzard adds a pale **whiteout** that breathes in and out.

@@ "const storm = w === 'storm',"
**Rain:**

- **Streaks:** 80 streaks, or 130 in a storm, falling fast at a **slant** (steeper in a storm, from the wind). All are added to **one path** and stroked at once, which is much faster than stroking each line separately.
- **Splashes:** on the ground, each a tiny three-pixel crown that widens for a moment and disappears.

**Lightning in a storm.** Time is split into 2.6-second **cycles**. In each, the flash comes at a different moment (`cRand` of the cycle number). The flash isn't a simple fade: it's bright, then dim, then bright again, then fading (the `fl` steps), which is how real lightning flickers. During the first third of it, a **bolt** is drawn from the top of the screen down to the treeline: a jagged line, each step down 8–14 pixels, with a random sideways jump.

@@ "'campScene',"
**Using it.** If the party is outdoors (the world map, or an outdoor map such as a town) and the weather isn't clear, the camp scene is played with the two weather layers around it. The caption gains a line about the weather ("Rain drums on the tent." or, in winter, "Snow settles softly on the tent."). This wrapper repeats `campScene`'s body rather than adding to it, so a change to one must be made to both.
