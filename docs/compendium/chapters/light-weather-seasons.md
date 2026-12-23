---
title: Light, weather and seasons
summary: How the world changes over time without anything being painted twice: the clock and the darkness of night, glowing lights added with "lighter" blending, weather chosen by a Markov chain with clouds, rain and lightning, the moon's phases drawn pixel by pixel, the Blood Moon, and seasons that recolour the finished pictures pixel by pixel, down to snow that drifts.
shots: overworld night-farm map_farm archery
---
## One clock drives everything

Everything in this chapter hangs off **one number**: `S.flags.clock`, the minutes since the game began. Its remainder after dividing by 1,440 is the time of day; dividing by 1,440 gives the day, and the day gives the season (every 45 days) and the moon (every 15). The clock advances in `tickClock` at four game minutes per real second, so a day takes six minutes ([[towns/0430-day-and-night-vesh-s-night-work-the-thie.js]]).

Because the time is a single number, anything can ask "how dark is it?" or "what season is it?" by working it out, rather than remembering it. Nothing has to be told when dusk falls: it simply sees that it has.

## Night: one number from 0 to 1

!shot night-farm | The farm at night: one dark-blue wash over the finished frame, with lamps and windows added back with 'lighter'

**`nightAmt()`** turns the time into how dark it is: 0 by day, 1 at night, and a smooth ramp over dusk (6 to 8 PM) and dawn (5 to 7 AM). Every effect that cares about night multiplies by it, so they all fade in together.

**`drawNight()`** draws a dark blue rectangle over the whole screen with an opacity set by `nightAmt()`: strongest outdoors, lighter in houses and castles. A single translucent layer over a finished frame is the cheapest possible night, and from a distance it's convincing. Under a Blood Moon the wash is red ([[world/0450-the-blood-moon.js]]).

```try
id: night-amount
title: How dark is it? nightAmt over a day
kind: rules
show: nightAmt
ideas: Make dusk last three hours: change `/ 120` to `/ 180` in both ramps | Make night start at 21:00 | Plot `nightAmt() * 0.55`, the strength of the darkness on the world map
---
const hours = [], dark = [];
for (let m = 0; m < 24 * 60; m += 15) {
  S = { flags: { clock: m } };
  hours.push(m % 60 ? '' : String(m / 60).padStart(2, '0') + ':00');
  dark.push(nightAmt());
}
chart({ labels: hours, series: [{ name: 'nightAmt()', values: dark }], x: 'Time of day', y: 'How dark (0 to 1)', min: 0, max: 1 });
```

## Light that adds

Darkness over everything would make lamps dark too. So lights are drawn **after** the night, using the canvas's **`lighter`** composite mode: the colours of what's drawn are **added** to what's already there, the way real light adds. A warm radial gradient (bright in the middle, fading to nothing) drawn with `lighter` brightens whatever is under it without covering it.

This one idea gives the game its evenings: guards' lanterns in the town, the trapdoor that twinkles at the thieves' guild, candles on the farmhouse table, the hearth, the fire under the sugar mill's kettles ([[homestead/sugar/2820-sugarcane-and-the-sugar-mill.js]]), fireflies in the coffee grove ([[homestead/coffee/2840-the-hidden-coffee-grove.js]]) and the glowing barrier round the hidden valley. The isometric rooms list their lights, and at night their windows turn dark blue with stars, while by day a faint shaft of sunlight falls from each window across the floor ([[homestead/2200-the-isometric-farmhouse.js]]).

Flickering is done by multiplying two sine waves of different speeds (`sin(t × 11) × sin(t × 7.3)`), which wobbles in a way that never quite repeats.

## Weather: a Markov chain

The weather ([[world/0440-sky-icon-moon-phases-weather-and-what-co.js]]) has four states: clear, cloudy, rain and storm. Each lists what can come next and how likely it is; a clear sky can turn cloudy or rainy, but never straight to a storm. Where it goes next depends **only on what it is now**, which makes it a **Markov chain**. That small rule gives believable weather: storms build up through cloud and rain, and ease off the same way. Each spell of weather lasts a few game hours.

What you see:

- The **sky window** in the corner: the sun, or the moon in its phase, travelling along an arc across a sky that changes colour through the day. The weather passes in front: a cloud, with rain, snow in winter, or a flash of lightning. The word after the clock says the same.
- **Cloud shadows** drifting across the world map: sixteen clouds spread over an area bigger than the screen, positioned by multiplying their number by large numbers and wrapping (`i × 173 % 640`), which scatters them without random numbers. They **wrap** round as they drift, so there's always weather overhead.
- **Rain** streaks and **lightning** flashes, and the whole screen a little darker in rain and more in a storm.
- Weather changes **what you meet**: some monsters only come out in rain, storms or cloud. And it changes **what people do**: Bobby works in the barn when it rains ([[homestead/bobby/2680-bobby-s-working-day.js]]), and rain waters the crops.

```try
id: weather-chain
title: The weather as a Markov chain
kind: rules
show: WX_NEXT, wxAdvance
cut: say, season, IM, OUTDOOR
ideas: Let a clear sky turn straight into a storm: add `['storm', 0.05]` to `clear` (and take 0.05 from another) | Make storms linger: give `storm` a `['storm', 0.5]` chance | Change the spell length `rnd(120, 360)` to `rnd(30, 60)`
---
seed(11);
S = { flags: { weather: { type: 'clear', left: 0 } }, scene: 'none' };
const hours = {}, strip = [];
for (let n = 0; n < 4000; n++) {
  const w = S.flags.weather;
  hours[w.type] = (hours[w.type] || 0) + w.left / 60;
  if (strip.length < 120) strip.push(w.type);
  wxAdvance(w.left); // jump to the end of this spell: the chain picks the next state
}
const total = Object.values(hours).reduce((a, b) => a + b, 0);
const kinds = ['clear', 'cloudy', 'rain', 'storm'];
chart({ type: 'bar', labels: kinds, series: [{ name: 'Share of the time', values: kinds.map(k => Math.round((hours[k] / total) * 1000) / 10) }], y: '%' });
const col = { clear: '#ffd34a', cloudy: '#9aa4b4', rain: '#3a6ac8', storm: '#5a2a8a' };
const c = picture(120, 6, { zoom: 5, caption: '120 spells in a row: storms come and go through cloud and rain' });
strip.forEach((t, i) => { c.fillStyle = col[t]; c.fillRect(i, 0, 1, 6); });
```

The sky window is `drawSkyHud` ([[world/0440-sky-icon-moon-phases-weather-and-what-co.js]]); a later file wraps it only to write the day and season above it.

```try
id: sky-weather
title: The weather in the sky window
kind: art
show: drawSkyWeather
inputs: Morning = 9 * 60 | Afternoon = 16 * 60 | Night = 22 * 60
ideas: Give the storm three clouds: call the cloud drawing again a few pixels to the left | Turn the rain pink | Make the lightning flash more often: change `% 3 === 0` to `% 2 === 0`
---
const sky = (type, day, t) => {
  S = { t, flags: { clock: input, day, weather: { type, left: 100 } } };
  ctx = picture(40, 20, { zoom: 4, caption: type === 'clear' ? 'clear' : day === 60 ? type + ' in winter' : type });
  ctx.translate(-2, 1 - SKY_Y); // the window sits SKY_Y pixels down the game screen
  drawSkyHud(); // draws the sky, then calls drawSkyWeather
};
for (const type of ['clear', 'cloudy', 'rain', 'storm']) sky(type, 140, 3); // a summer day
for (const type of ['rain', 'storm']) sky(type, 60, 3); // a winter one
```

```try
id: moon-phases
title: The sky window and the moon's fifteen phases
kind: art
show: drawSkyHud
hooked: drawSkyHud
inputs: Night = 23 * 60 | Dawn = 6 * 60 | Noon = 12 * 60 | Dusk = 19 * 60
ideas: Change the moon's radius `r = 4` to `r = 6` | Swap `x > c` and `x < -c` and the moon waxes from the other side | Remove the craters: replace `(x + y) % 5 === 0 ? '#d8d4b8' : '#f0ecd0'` with `'#f0ecd0'`
---
for (let day = 2; day <= 16; day++) {
  S = { t: 0, flags: { clock: input, day, weather: { type: 'clear', left: 100 } } };
  ctx = picture(44, 22, { zoom: 3, caption: 'day ' + day });
  ctx.translate(0, 2 - SKY_Y); // the window sits SKY_Y pixels down the game screen
  drawSkyHud();
}
```

## The moon, drawn pixel by pixel

!shot closeup_sky_window | The sky window by day, close up: the sun travels along an arc, and the sky's two colours blend through dawn and dusk

The moon has a 15-day cycle. Its phase is drawn with a little geometry: for each row of a small circle, the row's half-width comes from the circle (`√(r² − y²)`), and the **terminator** (the line between the lit and dark sides) is at `cos(phase × 2π)` of that half-width. As the phase goes round, the terminator sweeps across, giving crescent, half, gibbous and full; before full moon the right side is lit, after it the left. A few darker pixels make craters. The same drawing appears in the sky window ([[misc/0480-batch-of-fixes-and-small-features.js]]).

Every other full moon is a **Blood Moon**: the moon and the night turn red, only the dead walk, and the gates are shut.

A party that has earned the **Dawn Lantern** ([[story/3170-the-dawn-lantern.js]]) carries a circle of warm light over the darkness.

## Seasons: recolouring the finished picture

Painting every tile, tree and building four times would be enormous. Instead the game paints everything once in **summer** colours, and then **recolours the finished pictures** for the season ([[world/3000-the-land-changes-with-the-seasons.js]]):

1. It reads every pixel with `getImageData`.
2. It decides **what the pixel is from its colour alone**: clearly bluer than red or green is water; clearly green is vegetation; darker greens are tree canopy.
3. It shifts the pixel towards the season: leaves to one of five autumn colours, grouped into **clumps** by a coarse noise so each tree turns together; bare branches in late autumn (except a third of the trees, which are evergreens); pale, frozen shallows in winter; blossom in spring.
4. **Snow** falls in **drifts**: a smooth noise value for every pixel (value noise, blended with smoothstep, from a fixed seed), and a pixel is snowy when its noise is below the season's snow cover. As the cover rises day by day, snow appears in the low spots first and spreads until it joins up.

Every change is driven by numbers that **grow gradually** through the season (`seasonState()`), so the land never flips overnight: autumn colour creeps in over three weeks, snow builds through winter, and it melts quickly at first in spring.

On top, every frame, a light **tint** for the season and falling **snow**, **leaves** or **petals**, drifting slightly against your movement (a touch of parallax) ([[homestead/0550-seasons-and-the-homestead.js]]).

```try
id: snow-drifts
title: Snow that settles in drifts
kind: art
show: snNoise, snAt
inputs: First snow = 0.3 | Mid-winter = 0.5 | Deep winter = 0.7
ideas: Change the grid size `C = 14` to 6 for small patches, or 30 for big drifts | Remove the smoothstep (`fx * fx * (3 - 2 * fx)` → `fx`) and see the blocky seams | Change the grain from `0.1` to `0.4`
---
const W = 160, H = 100, N = snNoise(W, H);
const c = picture(W, H, { zoom: 3 });
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const v = snAt(N, x, y);
    c.fillStyle = v < input ? '#f4f6ff' : v < input + 0.04 ? '#cfe0c8' : (x + y) % 7 ? '#4a8a3a' : '#3f7a32';
    c.fillRect(x, y, 1, 1);
  }
print('A pixel is snowy when its noise is below the cover. As the cover grows, the low spots fill first and the patches join up.');
```

```try
id: season-repaint
title: Repainting a finished picture for the season
kind: art
show: seasonState
cut: drawSeason
inputs: Summer = 160 | Early fall = 12 | Late fall = 38 | Midwinter = 70 | Early spring = 93 | Spring blossom = 115
time: 6
ideas: Make autumn come twice as fast: change `d / 22` to `d / 11` | Bury everything in snow: `snow = 1` for Winter | Keep a third of the trees green all year in your own way
---
// a little summer landscape, painted once: grass, a wood, a pond and a sandy path
seed(4);
const W = 160, H = 90;
const src = new OffscreenCanvas(W, H), g = src.getContext('2d');
g.fillStyle = '#4a9a3a'; g.fillRect(0, 0, W, H);
for (let i = 0; i < 400; i++) { g.fillStyle = pick(['#3f8a32', '#56a844', '#4a9a3a']); g.fillRect(rnd(0, W) | 0, rnd(0, H) | 0, 2, 1); }
for (let i = 0; i < 22; i++) { const x = rnd(4, 70), y = rnd(6, 50); g.fillStyle = '#5b3b24'; g.fillRect(x, y + 5, 2, 5); g.fillStyle = pick(['#1d5a24', '#256a2a', '#2e7a30']); g.beginPath(); g.arc(x + 1, y + 3, 5, 0, 7); g.fill(); }
g.fillStyle = '#3068d8'; g.beginPath(); g.ellipse(118, 52, 28, 16, 0, 0, 7); g.fill();
g.fillStyle = '#e8d090'; g.fillRect(0, 76, W, 6);
const before = picture(W, H, { zoom: 3, caption: 'Painted once, in summer' });
before.drawImage(src, 0, 0);
S = { flags: { day: input } };
const st = seasonState(), dst = new OffscreenCanvas(W, H);
seasonPaint(src, dst, st);
const after = picture(W, H, { zoom: 3, caption: `${st.se}, day ${st.d} of 45` });
after.drawImage(dst, 0, 0);
table([['autumn colour', st.fall], ['bare trees', st.bare], ['snow cover', st.snow], ['ice', st.ice], ['blossom', st.bloom]].map(([k, v]) => [k, v.toFixed(2)]), ['seasonState()', 'how far along']);
```

## Why it's built this way

Each layer works on **what's already there**: night is a wash over a finished frame, lights add to it, weather draws over it, seasons recolour finished pictures. None of them needs to know how a tree or a house was drawn. That's what lets new places, from the coffee grove to the archery range, get night, weather and seasons for free.
