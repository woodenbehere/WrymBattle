---
title: The coffee bar (barista minigame)
summary: Version 3.237 put an espresso machine on the counter of every Hero's Diner you lease, and a barista minigame behind it. Five customers a shift order drinks; you grind, brew, tamp, pull shots, steam milk and trace latte art with your finger. Drinks unlock as you serve more, the difficulty is set in the options, and coffee you roasted yourself earns bigger tips.
shots: coffee-bar map_diner_village
---
@@ ^
### The drinks

**`BA_DRINKS`**: each drink lists its **steps** in order, the grind it needs, its base price, how many drinks you must have served to **unlock** it, and for milk drinks the amount of **foam** it should have:

| Drink | Steps | Unlocks after |
|---|---|---|
| Cup of coffee | grind (coarse), pour, add-ins | 0 |
| Espresso | grind (fine), tamp, pull, serve | 5 |
| Café latte | grind, tamp, pull, steam (little foam), art | 10 |
| Cappuccino | the same, with much more foam | 20 |
| Mocha | grind, tamp, pull, chocolate, steam, whipped cream | 30 |

The latte and cappuccino have the same steps; the difference is the foam (0.3 against 0.65), as in real cafés.

@@ BA_DIFF
**`BA_DIFF`**: three difficulties. `band` widens or narrows **every** target in the game (1.6 times as wide on easy, 0.6 on hard), and `pat` is how many seconds a customer will wait (no limit on easy). **`baK`/`baD`**: the chosen one.

@@ baRec
**`baRec()`**: your saved record: drinks served, tips, shifts, best shift, how many of each drink, latte-art masterpieces. **`baUnlocked`**: the drinks you've served enough for.

@@ "for (const t of Object.keys(DINER_TOWNS)) {"
### The machine on the counter

Every diner's floor plan is wrapped so one counter tile (`δ`) becomes the espresso machine (`ჩ`).

@@ "HOME_TILE['ჩ'] ="
**Painting it**: the ordinary counter first, then a **two-group espresso machine** in red and chrome: the body, a chrome top, two group heads with portafilter handles and cups under them, a **pressure gauge** (a white dial with a needle), the steam wand, three cups warming on top, and a grinder beside it with beans in its glass hopper.

@@ "layer('interact', 'coffee-bar'"
Walking into it opens the menu.

@@ baMenu
**`baMenu(t)`**: only for a diner you lease ([[diners]]). Your record, the drinks on the menu and the next one to unlock, whether you're using your own beans, and **work a shift** or how it works.

@@ baBeans
**`baBeans(D)`**: the first roast the diner has in stock (dark, then medium, then light), or none.

@@ BA_SKIN
### Customers

Skin tones, hair and shirt colours to mix, and sixteen names (Old Tobin, of the coffee grove rumour, among them).

@@ baCustomer
**`baCustomer(i)`**: a random unlocked drink, except that the **first** customer of a shift always orders your **newest** drink, so you practise it. 12% of the time it's **Bobby**, who always has his coffee black. A random look (skin, hair, shirt, one of five hairstyles, maybe a hat). Coffee orders get 0 to 2 creams and 0 to 3 sugars; lattes a heart, leaf or tulip (hearts twice as likely); a cappuccino a heart; a mocha 2 or 3 pumps of chocolate.

@@ baBobImg
**`baBobImg()`**: Bobby's portrait, made once and kept.

@@ baOrderText
**`baOrderText(o)`**: the order as the customer says it: "Coffee, a splash of cream and 2 sugars.", "A latte, with a leaf on top!"

@@ baDrawCust
**`baDrawCust(c, o, x, y, mood, t)`**: a customer at the counter, bobbing gently: Bobby as his portrait, anyone else drawn from shapes: shoulders and shirt, neck and head, **hair** in one of five styles, a hat, and a **face by mood**: smiling eyes and mouth when happy, a flat mouth when neutral, slanted brows and a frown when cross.

**In parts (v3.262).** So that no function runs past 150 lines, `baDrawCust` is split into named parts, each a function of its own just below it: `baDrawCustBody`; `baDrawCustFace`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ baBg
**`baBg`**: tiled wall, shelves of cups and jars, and the counter.

@@ baText
**`baText`** and **`baTicket`**: the order written on a **ticket** pinned up at the top left with a red pin: the customer's name, then the order, wrapped by hand into lines of about 17 characters (canvas text doesn't wrap by itself).

@@ BA_ART
### Latte art shapes

**`BA_ART`**: each pattern as a list of points (in units of the cup's radius, centred on 0), in the order a barista pours it: the **heart** round its two lobes and then a line through the middle (the pull-through that makes the point); the **leaf** zig-zagging side to side and then a line up the middle (a **rosetta**); the **tulip** as three stacked shapes and the pull-through.

@@ baPath
**`baPath(name, cx, cy, r)`**: the pattern placed on the cup, with **eight points along each straight piece** (linear interpolation), so it can be shown as a dotted guide and compared against your finger's trace.

@@ BA_STEPS
### The steps

Each step has the same shape as the sugar and coffee steps (`teach`, `init`, `btns`, `act`, `update`, `draw`), plus `move` for tracing. Every target's width is multiplied by the difficulty's `band`.

**Grind**: choose **coarse** or **fine** (the burrs drawn closer or wider), then **hold** to grind a dose into the portafilter. Scored on the right grind (more than half the marks: wrong grind for espresso gushes through sour; for a pot it clogs bitter) and a dose near 0.9 on the gauge.

@@ "pour: {"
**Pour** (pour-over): **hold** to pour from the kettle. First pour a little and **wait** for the **bloom**, when the grounds puff and bubble as gas escapes (drawn as rising bubbles); then pour to the line. Scored on the level and on whether you waited.

@@ "addins: {"
**Add-ins**: tap cream and sugar the number of times the customer asked; each one off costs a quarter.

@@ "tamp: {"
**Tamp**: **hold** to press; let go when the pressure is in the green. Too light or too hard and you try again, up to three tries.

@@ "pull: {"
**Pull the shot**: **hold** to brew; the seconds tick by six times faster than real. Let go between about 25 and 30 seconds (27.5 is the middle) for a rich shot with thick **crema**; early is under-extracted and sour, late over-extracted and bitter. That's the real rule baristas use.

@@ "serve: {"
**Serve** (espresso): right away, before the crema fades.

@@ "steam: {"
**Steam the milk**: **hold** to steam; the temperature climbs. With the wand **near the surface** it also adds **foam** ("tss-tss"); switch it **deep** to stop adding foam and just heat. Scored on stopping between about 140 and 155°F (hotter scalds) and on reaching the drink's foam amount: a little for a latte, lots for a cappuccino. Two gauges show both.

@@ "art: {"
**Latte art**: the cup of crema (with darker speckles placed by the golden angle) and the pattern as a **dotted guide**. **Trace** it with your finger; your trace is drawn as a white line of milk. **Score** when you serve, from two measures:

- **Coverage** (60%): the share of the guide's points that have any point of your trace within a tolerance.
- **Precision** (40%): the average distance from each point of your trace to the nearest guide point; wandering lowers it.

Points are only added to the trace once the finger has moved more than 1.2 pixels, which keeps it short. Over 0.8 is "a beautiful heart" and counts as a masterpiece; under 0.55 is "abstract art".

@@ "choc: {"
**Chocolate** (mocha): pump the sauce the number of times asked.

@@ "whip: {"
**Whipped cream**: **hold** to swirl it on, a stack of shrinking ellipses, and stop at a nice tall peak.

@@ baArtFill
**`baArtFill`**: once traced, the finished art is drawn as a proper shape with **Bézier curves** (the heart as two curves meeting at the point, the leaf as layered fronds, the tulip as stacked cups), slightly **wobbled** by how rough your trace was (`wob` grows as the score falls; `sin(i × 12.9898)` gives a fixed pseudo-random wobble for each control point, so it doesn't shimmer).

@@ baStart
### A shift

**`baStart(t)`**: five customers, made up in advance. The overlay is the same as the other minigames' (it reuses their element and styles), with two differences: the canvas follows your finger while it's down (for tracing), and finger positions are passed to the step's `move`.

@@ baNextCust
**`baNextCust()`**: the next customer walks in; their order goes on the lesson card.

@@ baNextStep
**`baNextStep()`**: records the step's score and starts the next, or serves the drink.

@@ baBtns
**`baBtns()`**: rebuilds the buttons only when they change.

@@ baServe
**`baServe()`**: the drink's quality is the average of its steps. If the diner has your **own roasted coffee** it's used (one from stock), and milk and cane sugar too. The **tip**: the drink's price × (0.15 + 0.75 × quality) × how much **patience** was left (at least 0.4) × 1.25 for your own beans × the difficulty (0.85 on easy, 1.3 on hard). It goes straight into your gold. The customer's reaction depends on the quality (Bobby has his own), and if that drink took you past an unlock, the new drink is announced.

@@ baTick
**`baTick(dt)`**: the customer **walks in** (1.6 seconds), you **work** (their patience running down, if the difficulty has it; at zero they leave without their drink), and they **leave** (2.6 seconds) before the next. Messages and finished steps work as in the other minigames.

@@ baDraw
**`baDraw()`**: the bar, the customer sliding in or out, the counter, the ticket, a **patience bar** (green, then yellow, then red), and on leaving the drink on the counter and floating hearts if they were happy; then the current step.

@@ baOver
**`baOver()`**: the shift's record is updated and logged to the games journal.

@@ baDrawOver
**`baDrawOver`**: the summary panel: stars, drinks served, tips, how many were made with your own roast (or a nudge to grow your own), and five cups, filled for each customer served.

@@ baEnd
**`baEnd(quit)`**: tidies up; closing early keeps the tips you've made.

@@ "layer('tickClock', 'barista'"
The clock stops during a shift; the lesson card uses a serif font.

@@ coffeeBarOptions
### Options and the journal

**Coffee bar difficulty** is added to the gameplay options (`coffeeBarOptions`, which `drawOptions` calls), just after the fishing difficulty row if it's there, as a three-way switch with a description. One click listener on the options panel, in the capture phase, handles it.

@@ "'gLog',"
**`gLog('barista', …)`**: shifts are kept in the games log (the last 300).

@@ "'gamesJournal',"
**The games journal** gets a coffee bar section: shifts, drinks, tips, best shift, most-made drink, and masterpieces.
