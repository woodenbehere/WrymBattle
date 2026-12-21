---
title: How the homestead works
summary: The homestead from the top down: one saved farm object, one function for each morning that every feature hooks into, buildings added by wrapping the farm map, production chains from field to diner, hired hands who keep things running, and the minigames that teach each real process.
shots: map_farm map_farmhouse map_greenhouse coffee-bar
---
## One object, one morning

The whole homestead is one saved object, **`farm()`** ([[homestead/0550-seasons-and-the-homestead.js]]): the plots, the crates of produce, the seeds, the animals, the buildings bought, the last day it was brought up to date, and the news. Later features keep their own parts inside it (the mill, the roastery) or beside it in the flags (the grove).

The farm does its work **in the mornings**. **`farmDay(d)`** is one morning: crops grow if they were watered, wither if the season has passed them, crows strike without a scarecrow, hens lay, cows give milk. **`farmTick()`** runs `farmDay` once for **each** day since the last update. That means the farm doesn't need to be running while you're away: come back after a week of adventuring and a week of mornings happen at once, with news only for the last.

Almost every homestead feature adds to the morning by **hooking `farmDay`** ([[hooks-and-layers]]): the sugar mill finishes its batch and pays its hand, the roastery's beans finish resting, the diners' runners load up. The grove has its own `gvDay`, caught up the same way.

## Buildings by wrapping the map

The farm's map is built by a function, `MAPS.farm.build()`. Each new building **wraps** that function: it calls the old one, then, if you've bought the building, writes its tiles into the grid and adds its door ([[homestead/sugar/2820-sugarcane-and-the-sugar-mill.js]] adds the mill this way). Nothing in the original farm knows a sugar mill exists. The same goes for Bobby's room, his porch, the volleyball court and the hay racks.

Inside, each building is an **isometric room** ([[homestead/2290-the-farm-buildings-go-isometric.js]]) whose pieces are painted in 3D from boxes and cylinders, with their pictures cached and repainted only when what they show changes (a short "signature" of the stock levels is compared each frame).

## Chains from field to table

The homestead's goods feed each other, so building up one part makes another worth more:

- **Field → crates → shipping bin or diners.** Crops and animal goods go into the crates; the bin sells them, or the diners cook them.
- **Cane → sugar mill → sugar and molasses → rum.** ([[homestead/sugar]])
- **Grove → green coffee → roastery → coffee → the coffee bar**, with milk from the barn and sugar from the mill. ([[homestead/coffee]])
- **Orchard, vines and hives → the brewery and winery.** ([[homestead/1710-orchard-vineyard-bees-brewing-crops-brew.js]])
- **Everything → the diners**, where the runners carry it from the larder ([[diners]]).

Each step **costs** something real: cut cane loses its sugar within a day, roasted beans must rest, crops wither when the season turns. Those rules come from how each thing is really done, and they're what make the chains feel like work rather than buttons.

## Hired hands

Every production building can be run by hand, by starting a batch, or by a **hired hand** who does it each morning for a wage: the mill hand, the roaster, the pickers in the grove, the diners' cooks and servers. They're paid from your gold in the morning hook (the mill hand and the roaster only on days there's something to process), and if you can't pay, the work stops and the news says so. That turns the homestead from chores into a small business, and the books ([[homestead/1740-homestead-books.js]]) and the diners' statements keep track.

## Learning by doing

The first batch of sugar, coffee and roast must be made **by hand**, as a minigame. Each minigame walks through the real process step by step, each step with a card explaining what's really done and why (cut cane low and haul it fast; a soft ball in cold water means the strike; first crack pops like popcorn). After that first batch the building can run on its own. The step structure they share is described in [[minigame-patterns]] and [[homestead/sugar/2830-making-sugar-by-hand.js]].

## Bobby

**Bobby**, the old farmhand ([[homestead/bobby]]), keeps a timetable of chores, finds his way round the farm by a breadth-first search, carries the right tool for each job, goes in when it rains and at dusk, and sits on the porch to talk. His chat doubles as the homestead's **help**: what to plant this season (worked out from your actual fields and the days left), which animals pay, how poker and chess work. He's what makes the farm feel lived in.
