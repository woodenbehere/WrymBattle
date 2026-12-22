---
title: How the homestead works
summary: The homestead from the top down: one saved farm object, one function for each morning that every feature hooks into, buildings added by wrapping the farm map, production chains from field to diner, hired hands who keep things running, and the minigames that teach each real process.
shots: map_farm map_farmhouse map_greenhouse coffee-bar
---
## One object, one morning

The whole homestead is one saved object, **`farm()`** ([[homestead/0550-seasons-and-the-homestead.js]]): the plots, the crates of produce, the seeds, the animals, the buildings bought, the last day it was brought up to date, and the news. Later features keep their own parts inside it (the mill, the roastery) or beside it in the flags (the grove).

The farm does its work **in the mornings**. **`farmDay(d)`** is one morning: crops grow if they were watered, wither if the season has passed them, crows strike without a scarecrow, hens lay, cows give milk. **`farmTick()`** runs `farmDay` once for **each** day since the last update. That means the farm doesn't need to be running while you're away: come back after a week of adventuring and a week of mornings happen at once, with news only for the last.

Almost every homestead feature adds to the morning by **hooking `farmDay`** ([[hooks-and-layers]]): the sugar mill finishes its batch and pays its hand, the roastery's beans finish resting, the diners' runners load up. The grove has its own `gvDay`, caught up the same way.

```try
id: plant-advice
title: What Bobby says to plant
kind: rules
show: bobPlantAdvice
inputs: Spring, day 1 = 91 | Spring, day 40 = 130 | Summer, day 10 = 145 | Fall, day 30 = 30
ideas: Add a crop to `CROPS` below and hear Bobby's view of it | Rank by total profit for the rest of the season instead of per day | Change the season length 45 in `left = 45 - …`
---
S = { flags: { day: input } };
// CROPS.radish = { n: 'Radish', s: 'Spring', days: 3, seed: 20, sell: 50 };
for (const line of bobPlantAdvice()) print(line);
```

```try
id: crop-season
title: One plot through a whole season
kind: rules
show: farmGrow
cut: wxRainy
inputs: Well and scarecrow = { well: true, scarecrow: true } | Only rain to water it = { scarecrow: true } | Well, but no scarecrow = { well: true }
ideas: Make rain more common: change `Math.random() < 0.3` below | Let crows strike half the time: change `0.25` in `farmGrow` | Try a slow crop, `'melon'`
---
seed(8);
const wxRainy = () => Math.random() < 0.3; // a stand-in for the weather: rains 3 days in 10
S = { flags: { day: 136 } };
const F = farm();
F.built = { ...input };
let harvests = 0, lost = 0, crop = 'tomato';
for (let d = 136; d <= 180; d++) {
  const p = F.plots['5,3'];
  if (!p || p.st === 'tilled' || p.st === 'dead') { if (p && p.st === 'tilled') lost++; F.plots['5,3'] = { st: 'planted', c: crop, g: 0 }; }
  farmGrow(d, true);
  if (F.plots['5,3'].st === 'ready') { harvests++; F.plots['5,3'] = null; }
}
const C = CROPS[crop];
table([['Harvests', harvests], ['Eaten by crows', lost], ['Profit', fmtG(harvests * C.sell - (harvests + lost) * C.seed)]], ['A summer of ' + C.n + 'es', '']);
```

## Buildings by wrapping the map

The farm's map is built by a function, `MAPS.farm.build()`. Each new building **wraps** that function: it calls the old one, then, if you've bought the building, writes its tiles into the grid and adds its door ([[homestead/sugar/2820-sugarcane-and-the-sugar-mill.js]] adds the mill this way). Nothing in the original farm knows a sugar mill exists. The same goes for Bobby's room, his porch, the volleyball court and the hay racks.

Inside, each building is an **isometric room** ([[homestead/2290-the-farm-buildings-go-isometric.js]]) whose pieces are painted in 3D from boxes and cylinders, with their pictures cached and repainted only when what they show changes (a short "signature" of the stock levels is compared each frame).

## Chains from field to table

!shot closeup_farmhouse_iso | Inside the farmhouse: each building on the homestead is an isometric room whose pieces are painted once and cached

The homestead's goods feed each other, so building up one part makes another worth more:

- **Field → crates → shipping bin or diners.** Crops and animal goods go into the crates; the bin sells them, or the diners cook them.
- **Cane → sugar mill → sugar and molasses → rum.** ([[homestead/sugar]])
- **Grove → green coffee → roastery → coffee → the coffee bar**, with milk from the barn and sugar from the mill. ([[homestead/coffee]])
- **Orchard, vines and hives → the brewery and winery.** ([[homestead/1710-orchard-vineyard-bees-brewing-crops-brew.js]])
- **Everything → the diners**, where the runners carry it from the larder ([[diners]]).

Each step **costs** something real: cut cane loses its sugar within a day, roasted beans must rest, crops wither when the season turns. Those rules come from how each thing is really done, and they're what make the chains feel like work rather than buttons.

```try
id: animals-pay
title: Which animals pay for themselves
kind: rules
show: ANIMALS, GOODS
ideas: Make wool sell for more | Let sheep give wool every day: `every: 1` | Add a goat
---
const rows = Object.entries(ANIMALS).map(([k, a]) => {
  const g = GOODS[a.prod], perDay = g.sell / a.every * (k === 'chicken' ? 3 : 1); // hens lay 3 eggs a day (farmGrow)
  return [a.n, a.cost, `${g.n} every ${a.every} day${a.every > 1 ? 's' : ''}`, Math.round(perDay), Math.ceil(a.cost / perDay)];
});
table(rows, ['Animal', 'Costs', 'Gives', 'G a day', 'Days to pay back']);
const days = Array.from({ length: 31 }, (_, d) => d);
chart({ labels: days, series: rows.map(r => ({ name: r[0], values: days.map(d => d * r[3] - r[1]) })), x: 'days since bought', y: 'profit so far (G)' });
```

```try
id: roast-colour
title: Coffee beans darken with the heat
kind: art
show: RO_COL, roBeanCol
ideas: Add a green-to-yellow stop at 320° | Make the darkest roast pure black | Mark first crack at about 385° on the strip
---
const c = picture(181, 30, { zoom: 3 });
for (let T = 300; T <= 480; T++) { c.fillStyle = roBeanCol(T); c.fillRect(T - 300, 0, 1, 16); }
for (const [T] of RO_COL) { c.fillStyle = '#ffffff'; c.fillRect(T - 300, 18, 1, 4); }
table(RO_COL.map(([T, col]) => [T + '°F', col]), ['Temperature', 'Bean colour']);
```

## Hired hands

Every production building can be run by hand, by starting a batch, or by a **hired hand** who does it each morning for a wage: the mill hand, the roaster, the pickers in the grove, the diners' cooks and servers. They're paid from your gold in the morning hook (the mill hand and the roaster only on days there's something to process), and if you can't pay, the work stops and the news says so. That turns the homestead from chores into a small business, and the books ([[homestead/1740-homestead-books.js]]) and the diners' statements keep track.

## Learning by doing

The first batch of sugar, coffee and roast must be made **by hand**, as a minigame. Each minigame walks through the real process step by step, each step with a card explaining what's really done and why (cut cane low and haul it fast; a soft ball in cold water means the strike; first crack pops like popcorn). After that first batch the building can run on its own. The step structure they share is described in [[minigame-patterns]] and [[homestead/sugar/2830-making-sugar-by-hand.js]].

## Bobby

**Bobby**, the old farmhand ([[homestead/bobby]]), keeps a timetable of chores, finds his way round the farm by a breadth-first search, carries the right tool for each job, goes in when it rains and at dusk, and sits on the porch to talk. His chat doubles as the homestead's **help**: what to plant this season (worked out from your actual fields and the days left), which animals pay, how poker and chess work. He's what makes the farm feel lived in.
