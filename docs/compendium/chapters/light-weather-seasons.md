---
title: Light, weather and seasons
summary: How the world changes over time without anything being painted twice: the clock and the darkness of night, glowing lights added with "lighter" blending, weather chosen by a Markov chain with clouds, rain and lightning, the moon's phases drawn pixel by pixel, the Blood Moon, and seasons that recolour the finished pictures pixel by pixel, down to snow that drifts.
shots: overworld night-farm map_farm archery
---
## One clock drives everything

Everything in this chapter hangs off **one number**: `S.flags.clock`, the minutes since the game began. Its remainder after dividing by 1,440 is the time of day; dividing by 1,440 gives the day, and the day gives the season (every 45 days) and the moon (every 15). The clock advances in `tickClock` at four game minutes per real second, so a day takes six minutes ([[towns/0430-day-and-night-vesh-s-night-work-the-thie.js]]).

Because the time is a single number, anything can ask "how dark is it?" or "what season is it?" by working it out, rather than remembering it. Nothing has to be told when dusk falls: it simply sees that it has.

## Night: one number from 0 to 1

**`nightAmt()`** turns the time into how dark it is: 0 by day, 1 at night, and a smooth ramp over dusk (6 to 8 PM) and dawn (5 to 7 AM). Every effect that cares about night multiplies by it, so they all fade in together.

**`drawNight()`** draws a dark blue rectangle over the whole screen with an opacity set by `nightAmt()`: strongest outdoors, lighter in houses and castles. A single translucent layer over a finished frame is the cheapest possible night, and from a distance it's convincing. Under a Blood Moon the wash is red ([[world/0450-the-blood-moon.js]]).

## Light that adds

Darkness over everything would make lamps dark too. So lights are drawn **after** the night, using the canvas's **`lighter`** composite mode: the colours of what's drawn are **added** to what's already there, the way real light adds. A warm radial gradient (bright in the middle, fading to nothing) drawn with `lighter` brightens whatever is under it without covering it.

This one idea gives the game its evenings: guards' lanterns in the town, the trapdoor that twinkles at the thieves' guild, candles on the farmhouse table, the hearth, the fire under the sugar mill's kettles ([[homestead/sugar/2820-sugarcane-and-the-sugar-mill.js]]), fireflies in the coffee grove ([[homestead/coffee/2840-the-hidden-coffee-grove.js]]) and the glowing barrier round the hidden valley. The isometric rooms list their lights, and at night their windows turn dark blue with stars, while by day a faint shaft of sunlight falls from each window across the floor ([[homestead/2200-the-isometric-farmhouse.js]]).

Flickering is done by multiplying two sine waves of different speeds (`sin(t × 11) × sin(t × 7.3)`), which wobbles in a way that never quite repeats.

## Weather: a Markov chain

The weather ([[world/0440-sky-icon-moon-phases-weather-and-what-co.js]]) has four states: clear, cloudy, rain and storm. Each lists what can come next and how likely it is; a clear sky can turn cloudy or rainy, but never straight to a storm. Where it goes next depends **only on what it is now**, which makes it a **Markov chain**. That small rule gives believable weather: storms build up through cloud and rain, and ease off the same way. Each spell of weather lasts a few game hours.

What you see:

- The **sky icon** in the corner: a sun, or the moon in its phase, with a cloud, rain, snowflakes or a flash of lightning.
- **Cloud shadows** drifting across the world map: sixteen clouds spread over an area bigger than the screen, positioned by multiplying their number by large numbers and wrapping (`i × 173 % 640`), which scatters them without random numbers. They **wrap** round as they drift, so there's always weather overhead.
- **Rain** streaks and **lightning** flashes, and the whole screen a little darker in rain and more in a storm.
- Weather changes **what you meet**: some monsters only come out in rain, storms or cloud. And it changes **what people do**: Bobby works in the barn when it rains ([[homestead/bobby/2680-bobby-s-working-day.js]]), and rain waters the crops.

## The moon, drawn pixel by pixel

The moon has a 15-day cycle. Its phase is drawn with a little geometry: for each row of a small circle, the row's half-width comes from the circle (`√(r² − y²)`), and the **terminator** (the line between the lit and dark sides) is at `cos(phase × 2π)` of that half-width. As the phase goes round, the terminator sweeps across, giving crescent, half, gibbous and full; before full moon the right side is lit, after it the left. A few darker pixels make craters. The same drawing appears in the sky window ([[misc/0480-batch-of-fixes-and-small-features.js]]).

Every other full moon is a **Blood Moon**: the moon and the night turn red, only the dead walk, and the gates are shut.

## Seasons: recolouring the finished picture

Painting every tile, tree and building four times would be enormous. Instead the game paints everything once in **summer** colours, and then **recolours the finished pictures** for the season ([[world/3000-the-land-changes-with-the-seasons.js]]):

1. It reads every pixel with `getImageData`.
2. It decides **what the pixel is from its colour alone**: clearly bluer than red or green is water; clearly green is vegetation; darker greens are tree canopy.
3. It shifts the pixel towards the season: leaves to one of five autumn colours, grouped into **clumps** by a coarse noise so each tree turns together; bare branches in late autumn (except a third of the trees, which are evergreens); pale, frozen shallows in winter; blossom in spring.
4. **Snow** falls in **drifts**: a smooth noise value for every pixel (value noise, blended with smoothstep, from a fixed seed), and a pixel is snowy when its noise is below the season's snow cover. As the cover rises day by day, snow appears in the low spots first and spreads until it joins up.

Every change is driven by numbers that **grow gradually** through the season (`seasonState()`), so the land never flips overnight: autumn colour creeps in over three weeks, snow builds through winter, and it melts quickly at first in spring.

On top, every frame, a light **tint** for the season and falling **snow**, **leaves** or **petals**, drifting slightly against your movement (a touch of parallax) ([[homestead/0550-seasons-and-the-homestead.js]]).

## Why it's built this way

Each layer works on **what's already there**: night is a wash over a finished frame, lights add to it, weather draws over it, seasons recolour finished pictures. None of them needs to know how a tree or a house was drawn. That's what lets new places, from the coffee grove to the archery range, get night, weather and seasons for free.
