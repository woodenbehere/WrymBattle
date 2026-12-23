---
title: Hero's Diners
summary: Version 3.70's restaurant business. Monsters drop cuts of meat, fish come from the basket, and the homestead grows the rest; you lease a diner in a town, set its menu, hire a cook and a server, and each day it serves guests whose tastes depend on the town. Runners can restock the kitchen from the homestead, if monsters on the road don't ambush them.
shots: map_diner_village map_diner_town
---
@@ ^
### Food from battles

**`CUT_OF`**: which **cut** each monster drops, built by turning the cuts table ([[data/1210-cuts.js]]) around: each cut lists the monsters it comes from, and this makes a lookup from monster to cut. A few special monsters are added by hand (the Magma Worm drops peppers, the Lich truffles, the Eidolon sugar).

@@ monBase
**`monBase(k)`**: a monster's basic kind, with the prefixes and suffixes for its night, regional, tower and boss-wave versions stripped off (`n_sw_wolf_2` becomes `wolf`), using regular expressions.

@@ "const foodBag = () =>"
**`foodBag`**: the food you carry; **`larder`**: the homestead's larder.

@@ foodName
**`foodName(id)`** and **`foodCat(id)`**: a food's name and category, wherever it's defined: cuts start with `m_`, then fish, crops, goods. Categories are meat, fish, veg, dairy (and others from the cuts table).

@@ logFood
**`logFood`**: a running tally of everything ever gathered, for the food journal.

@@ "'rollDrops',"
**Every battle win** adds a cut from each monster: its cut, or (if that cut has a chance `ch` and the roll misses) its alternative, or **jerky** for anything with no cut. Night monsters give two half the time.

@@ "'landFish',"
Catching a fish and harvesting a crop are logged too.

@@ foodJournal
**`foodJournal()`**: the journal page: every food by category, with how many you've ever got and where they are now (your pack, home, the diners).

@@ carried
### Where food is

**`carried()`**: your food pack plus the fish basket, as one count per food. **`takeCarried(id, n)`** takes from the pack first, then from the basket, the **smallest fish first** (so your trophies stay), removing them from the end of the list backwards so the positions don't shift while removing.

@@ homeStock
**`homeStock()`**: the larder plus the farm's crates (for foods only). **`takeHome`** takes from the larder first, then the crates.

@@ TAG_NAME
### Recipes and tastes

The recipes themselves are in the data folder ([[data/1200-recipes.js]]). Each is a list of ingredients, a price and **tags** (comfort, hearty, light, sweet, sea, spicy). **`TAG_NAME`**: how the tags read.

@@ ingName
**`ingName`**: an ingredient for display; `any:meat` reads "any meat".

A category without a phrase of its own reads “any” and its name. `any:coffee` had none until v3.272: coffee dishes listed an ingredient called “undefined”, and the Inventory page failed when one was on a menu.

@@ fits
**`fits(spec, id)`**: whether a food fits an ingredient: the same food, or any food of the category for `any:` (wheat counts as grain; frog legs count for toad legs).

@@ DINER_TOWNS
**`DINER_TOWNS`**: the six towns with diners: where the door is, where the building is, what the town **likes** (Coralhaven seafood and spicy, Highmere sweet and light…), and which monsters haunt its **road** (for the runners).

@@ DINER_OPEN
**`DINER_OPEN`**: the lease costs 2,500 G. **`DINER_UPS`**: upgrades, each with a cost, the stars needed, and what it needs first: extra menu slots (4, then 5 dishes), **runners** (restocking from home, up to 60 a day, then 120), a **road sentry** (fewer raids), and the **sky skiff** (an airship: up to 200 a day and never raided).

@@ RUN_LIM
**`RUN_LIM`**: how many ingredients each kind of runner can carry in a day; **`RUN_ENOUGH`**: the runners stop topping up an ingredient once the kitchen has 30.

@@ dinersAll
**`dinersAll`** / **`dinerOf`**: the diners you lease. **`dStars`**: one star, plus one for every 25 reputation, up to 5. **`dSlots`**: dishes on the menu. **`known`**: the recipes you know (four to start).

@@ STAFF_NAMES
### Staff

Names and sprites for staff, and **`TRAITS`**: cooks can be steady, **generous** (reputation grows faster), **gourmet** (dishes sell for more) or thrifty (cheaper); servers steady, **speedy** (more customers), **showman** (bigger tips) or thrifty.

@@ makeCandidates
**`makeCandidates(D, t)`**: four people to hire this week, two cooks and two servers, with skill 1 to 3 (better diners attract better staff: the chance of high skill grows with the stars), a trait, and a wage by skill (40, 90 or 160 a day, a quarter less if thrifty).

@@ newDiner
**`newDiner(t)`**: a new diner: reputation 10, stew and omelet on the menu, no stock, no staff.

@@ dinerDay
### One day of business

**`dinerDay(t, D, day)`**:

**1. The runners** (if hired). If they were raided last time and you haven't cleared the road, they stay home. Otherwise they plan a load:

- First, **exactly what the kitchen used yesterday**, as far as home has it and up to their limit.
- Then extra (6, 12 or 20, plus two for every guest turned away yesterday), one at a time, each time choosing the ingredient the menu is **shortest of** (counting what's in the kitchen and what's already planned) and taking the food home has most of for it, until everything has 30.
- Then the road: a 25% chance of an **ambush** (8% with a sentry, none with the skiff or just after you cleared the road). Ambushed, the whole load is lost and the runners won't go out again until you clear the road. Otherwise it's delivered and recorded.

**2. Opening.** No cook or no menu: closed, and reputation drops.

**3. Guests.** How many: `(3 + 3 × server skill) × (0.6 + reputation / 100) × speedy × a random 0.8 to 1.2`. Each guest picks a dish by **weighted choice**: each dish has weight 1, or 2.5 if the town likes one of its tags. (A random number up to the total is drawn, and the weights subtracted in turn until it runs out, the "roulette wheel" method.) If the kitchen can't make that dish, 70% of guests pick something it can make.

- **Served**: the ingredients are used, and the sale is `(ingredient cost × 1.4 + half the price) × the cook's skill and traits × 1.2 if it's a local favourite`. The guest's **rating** (1 to 5) starts at 3, up for a local favourite, a better cook, having a server, a generous cook, a signature dish, plus luck. Reputation moves by `(rating − 2) × 0.4`, so a 2 is neutral and 5 a big gain. A quarter of guests leave a **review**.
- **Turned away**: what was short is noted (so the runners bring it), and reputation drops a little.

**4. The books**: wages paid from the till (which can go below zero), lifetime totals, and a log entry for the day (kept for 14 days) with what was served, missed, earned, used, short and delivered, and the news. The bookkeeping functions are in [[diners/1230-bookkeeping-for-each-diner.js]].

**In parts (v3.262).** So that no function runs past 150 lines, `dinerDay` is split into named parts, each a function of its own just below it: `dinerDaySupplies`; `dinerDayService`; `dinerDayTally`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.
