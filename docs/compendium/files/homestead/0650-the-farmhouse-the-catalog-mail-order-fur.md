---
title: The farmhouse and the mail-order catalog
summary: Version 3.11 opened the farmhouse: four rooms with fixed furniture, and furniture of your own ordered from the Valemont Home Goods Catalog, delivered in boxes by the mail cart the next morning, carried inside, and placed and moved tile by tile.
shots: map_farmhouse
---
@@ ^
**`FURN`**: the catalog: an oak table, a rocking chair, a bookshelf, a potted fern, a sunflower pot, a brass lamp, a dresser, a grandfather clock, a fish tank, an armour stand, a piano, a dragon trophy, and three rugs. Each has a price, a description and something to say when you walk into it (a fixed line or a function that picks one, like the bookshelf's titles). **Rugs** (`walk`) lie flat: you can walk on them and put furniture on top.

@@ "const RUGCOL = {"
**`RUGCOL`**: each rug's two colours. Then a small sprite for every piece of furniture (as "monster" sprites, `f_…`), the delivery **box** and the **mailbox**, with their sizes measured.

@@ home
**`home()`**: the farmhouse's state: furniture in storage (`inv`), placed furniture (`placed`, each an id and a tile), orders in the post, boxes waiting outside, and the order form (`cart`). **`boxCount()`**: how many boxes are waiting.

@@ "layer('tickClock', 'farm@4755'"
**The mail cart**: each clock tick, any order whose day has come arrives as a **box** by the farmhouse, with a message. The same layer also tracks which way the hero is **facing** on walk-in maps (`S.hdir`, the main direction of the last movement), which decorating needs to know which tile you're facing.

@@ farmMailboxKey
**On the farm** (`farmMailbox`, with `farmMailboxKey` watching the box count; both are steps of `farmNpcs`): the **mailbox** by the farmhouse door (it has things to say), and up to three **boxes** stacked beside the house if anything has arrived. Talking to a box offers to carry everything inside, into storage. The farm's cached people are rebuilt whenever the number of boxes changes.

@@ "MAPS.farmhouse = {"
### The farmhouse

24 × 16 tiles in four rooms: **bedroom** (a big bed), **kitchen** (icebox, counters, stove, sink and an island), **living room** (two couches and a low table) and **dining room** (a table for six), divided by walls with doorways. Each fixed piece has its own tile letter, Greek letters chosen so they can't clash with any other map's tiles (`α` the icebox, `δ` a counter, `κ` the bed…), all solid.

@@ "const HOME_CLEAR = new Set(["
**`HOME_CLEAR`**: tiles that must stay clear (doorways, the paths between them), so furniture can never block the way. **`HOME_FIXED`**: the hearth in the bedroom and the catalog lying in the living room.

@@ homeNpcs
**`homeNpcs()`**: the farmhouse's "people" are its furniture: the fixed pieces and every placed one (except rugs), each a sprite on its tile that says its line when you walk into it. Rebuilt only when the placed furniture changes.

@@ woodRoomTiles
**Drawing** (`woodRoomTiles`, one of `drawExtraTile`'s extra tiles): in wooden rooms, walls are timber with beams every 4 tiles along the top; **rugs** are drawn on the floor, with a border and a centre motif. On the farmhouse floor the rug is drawn over the plain floor, which `below(t)` asks the older tile drawers for.

@@ "layer('interact', 'farm@4789'"
The farmhouse door leads inside.

@@ "const faceTile = () =>"
### Decorating

**`faceTile()`**: the tile in front of the hero. **`canPlace(id, x, y)`**: can this go there? It must be open floor, not a kept-clear tile, not where you're standing (unless it's a rug you'll stand on), not a fixed piece, and not already holding something of the same kind (a rug and a piece of furniture can share a tile).

@@ homeMenuOpts
**`homeMenuOpts()`**: the farmhouse commands: **Place furniture** (if you have any in storage), **Pick up** whatever's in front of you (or the rug under you), and **Read the catalog**. They're added to the walk-in menu (`renderCastleMenu`), which is redrawn whenever you step onto a new tile or face a new one.

@@ homeCmd
**`homeCmd(a)`**: placing asks what to put down in front of you and checks there's room; picking up puts it back in storage. Either way the furniture list and the map texture are refreshed and the game saved.

@@ "const cOv = document.createElement('div');"
### The catalog

**The Valemont Home Goods Catalog** is an HTML sheet (with `role="dialog"` and `aria-modal`, so screen readers announce it as a dialog). **`drawCatalog()`**: every item with its price, description and how many you have, + and − buttons for the **order form**, the total, and, when read at home (`catMail`), **Mail the order**. Mailing pays now; the order arrives the next morning.

@@ "cOv.addEventListener('click', e => {"
The + and − buttons are handled by one listener on the whole sheet (event delegation), using their `data-cplus` and `data-cminus` attributes.

@@ openCatalog
**`openCatalog(mail)`**: opens it, with mailing allowed or not.

The farmhouse was later enlarged ([[homestead/1700-the-bigger-farmhouse-bedroom-kitchen-liv.js]]), made isometric ([[homestead/2200-the-isometric-farmhouse.js]]) and given a full decorating system ([[homestead/2890-decorating.js]]).
