---
title: The Journal's Homestead tab, and auto-arranging the farmhouse
summary: Version 3.12 added a Homestead page to the Journal (the season, a harvest schedule grouped by crop and day, land, animals, earnings, buildings and the farmhouse) and an Auto-arrange command that lays out all your furniture sensibly in one go.
shots: map_farmhouse
---
@@ ^
### The Homestead page

**`farmJournal()`** builds the page as HTML, section by section (`sec` makes a heading, `row` a line):

- **Season**: today's season and day, days left in it, and which crops can be planted next season.
- **Harvest schedule**: every planted plot is put in a **group** by where it is (field or greenhouse), which crop, and how many days until it's ready. Grouping uses a string key (`'f|turnip|3'`), so 40 turnips planted together show as one line. Groups are sorted by readiness. Each line says when it'll be ready (and on which day), how many still need **water today** (no well, not watered), a warning if it will **wither** before it's ready because the season will turn first (field crops only), and what it's worth.
- **Land**: cleared plots, tilled but empty ones, withered ones, greenhouse beds, and seeds in hand.
- **Animals**: chickens, cows and sheep with their daily produce, and roughly what they earn a day.
- **Earnings**: what's in the crates and its value, total earned from the homestead, and everything harvested, most first.
- **Buildings**: which are built.
- **Farmhouse**: furniture placed, in storage, on order and in boxes by the door.

@@ "const HOME_SLOTS = {"
### Auto-arrange

**`HOME_SLOTS`**: good places in the room for each **category** of furniture: along the walls, in the corners, a dining table spot, chairs around it, and rug spots where people walk. **`FURN_CAT`**: each piece's category (tall pieces like shelves and the piano go on walls; plants and lamps in corners). **`WALL_ORDER`**: which wall pieces get the best spots first.

@@ autoArrange
**`autoArrange()`**:

1. **Gather everything**: placed furniture and everything in storage.
2. **Sort** it: tables first, then chairs, wall pieces (in `WALL_ORDER`), corner pieces, and rugs last.
3. **Place** each piece in the first free slot of its category. A tile is free if it's open floor, not a fixed piece, not in front of the catalog, and not on the **aisle** from the door (two columns kept clear). Rugs track their own tiles, since furniture can stand on them.
4. **Spill**: anything without a slot goes in the free tile **nearest a wall** (tiles sorted by their distance to the closest wall).
5. Anything still left goes back into storage, and you're told how many.

This is a **greedy** algorithm: each piece takes the best spot available when its turn comes, which is why the order of step 2 matters (the table claims its spot before anything else can).

@@ "'homeMenuOpts',"
**Auto-arrange** appears in the farmhouse commands whenever you have any furniture, and asks before rearranging everything.
