---
title: The Horse Stable
summary: Version 3.200's stable: buy it on the homestead for 80,000 gold, choose a horse's coat and name it, then ride around the farm and across the whole world map, faster than walking and safe from random battles. Brush your horse daily to build your bond, which makes it faster. When you dismount on the farm it walks itself back to the trough.
shots: map_stable map_farm overworld
---
@@ ^
**`STABLE_COST`** (80,000 gold), and the stable joins the Build list.

@@ "const HORSE_COATS = {"
**`HORSE_COATS`**: six coats (chestnut, bay, black, white, grey, palomino), each with body, shadow, highlight, mane, muzzle, hoof and sock colours. **`HORSE_MAP`**: a 22 × 16 pixel horse facing left, and **`HORSE_MAP2`**, the second trot frame: the same top 11 rows (`slice(0, 11)`) with different legs.

@@ horseSpr
**`horseSpr(coat, fr)`**: the sprite for a coat and frame, made once and kept in `NPCSPR`. A **dappled** coat changes some body pixels to the dapple colour where `(i × 3 + j × 5) % 7 === 0`, a fixed scattered pattern. Each sprite also has a grey palette for being turned to stone.

@@ "const horse = () =>"
**`horse()`**: your horse (coat, name, bond, whether you're riding). **`horseRiding()`**: riding right now, on the world map or the homestead (anywhere else you're on foot). **`horseMul()`**: speed bonus from your **bond**: 2% per point, up to +20%. Riding is 1.7 times walking speed, multiplied by this ([[world/0190-world-map.js]] for the map, [[towns/0300-castle-valemont-interior.js]] on the farm). No random battles happen while you ride.

@@ drawRider
**`drawRider(c, x, y, moving, flip, lead)`**: horse and rider where the hero would stand: a shadow, the horse (alternating frames while moving, bobbing a pixel), a red saddle blanket with a gold edge, the leading hero sitting on it, and the reins.

@@ "'drawWalker',"
On the world map the rider is drawn instead of the walking party (not while camping, sailing or aboard the airship), using the detailed version from [[homestead/animals/2390-the-horse-hand-drawn-at-the-heroes-detai.js]].

@@ "/* the stable on the homestead: stone below"
**The stable on the homestead**: stone below, dark timber above, a slate roof, an arched door with a lantern and a horseshoe over it; before it's built, a staked-out lot with a sign; and a water trough by the paddock.

@@ "let HORSE_WALK = null;"
### The horse on the farm

**`HORSE_PEN`**: the paddock by the trough where it grazes.

**`horsePath(sx, sy, tx, ty)`**: the shortest walk across the farm, by **breadth-first search** over open tiles (not fences, house walls, doors or exits). Each tile is stored as one number (`y × 100 + x`) so it can be a key in a `Map` of where each tile was reached from; the path is read back from the goal.

@@ horseWalkStep
**Walking back** (`horseWalkStep`, one of the steps of `wanderNPCs`): each time the horse has finished sliding into a tile, it takes the next step of its path, unless **you're standing there**, in which case it waits for you to move. When the path runs out, it grazes in its paddock again.

@@ "const HORSE_NPC = {"
**`HORSE_NPC`**: the horse as a person on the farm; talking to it opens its menu. Its sprite is a **getter** (`Object.defineProperty`), worked out each time it's drawn: the coat, which way it's walking (front, back or side, from its sliding offset) and the trot frame.

@@ horseByStable
**`horseByStable`** (a step of `farmNpcs`): it's on the farm when it's not being ridden and not waiting out on the world map. If it was left outside its paddock (say, by an old save), it's put back.

@@ horseRefresh
**`horseMount(on)`**: getting on or off. Getting off **on the farm**, the horse appears where you are and walks itself back to the trough. Getting off **on the world map**, it waits right there (`H.map`), drawn by [[homestead/animals/2400-calling-the-horse-it-gallops-up-from-wh.js]]; walk back to it to ride again.

@@ horseMenu
**`horseMenu(inStall)`**: ride, brush, rename, or not now. **Brushing** once a day raises the bond by one, up to 10 ("best friends"). Riding from the stall leads the horse outside and you mount up.

@@ "'sysChips',"
**Ride** and **Dismount** appear among the system commands on the world map and the homestead.

@@ "layer('interact', 'farm@12749'"
**The lot sign** offers to build the stable; the trough has a line; walking in at the stable door dismounts you.

@@ stableOffer
**`stableOffer()`**: build it, if you can afford it. **`stableBuilt()`**: rebuilds the farm's map with the stable, then once the message is dismissed (checking every 0.3 seconds whether a dialogue is still open) opens the horse picker. `S._hpAsk` stops it asking twice.

@@ "'update',"
If the stable was bought from the Homestead sheet's Build tab instead, a check each frame notices you have a stable but no horse (and no dialogue or sheet is open) and starts the same welcome.

@@ "const horsePickOv = document.createElement('div');"
### Choosing your horse

**The picker**: a sheet with a button per coat, each showing the horse drawn on a small canvas scaled up three times with `image-rendering: pixelated` (so the pixels stay square), and a name box. **`hpDraw()`** draws the coats; **`horsePicker(rename)`** opens it.

@@ "$('hpOk').onclick = () => {"
**Done**: the name is trimmed, stripped of `<` and `>` (so it can't break the page's HTML), and cut to 10 letters; with no name, each coat has a default (Ember, Duke, Midnight, Snowfall, Pebble, Sunny). Enter in the name box presses Done, and key presses there don't reach the game (`stopPropagation`).

@@ "MAPS.stable = {"
### Inside the stable

14 × 10 tiles: three stalls along the back with partitions (`Ⱦ`) and straw (`ȿ`), troughs, the tack wall with saddles and bridles, a window, a lantern, a grooming kit, hay bales, oat sacks. Your horse stands in the first stall. Its sprite is `'horse_' + (horseSpr(H.coat, 0), H.coat)`: the **comma operator** runs `horseSpr` first (making sure the sprite exists) and then gives the coat, so the result is the sprite's name.

@@ "layer('interact', 'stable@12787'"
The grooming kit, hay, oats and trough each have a line.

@@ "Object.assign(WALL_ISO, {"
**In isometric view**: the tack wall, the window, the lantern and the notice on the walls; straw and a drainage channel on the floor; and 3D stalls, partitions, troughs, the grooming kit, hay and oats ([[homestead/2200-the-isometric-farmhouse.js]] draws them).
