---
title: Walk into every shop
summary: Version 3.215 gave every shop in every town a room to walk into: an isometric shop with a counter, a keeper suited to the town, and furniture that fits what it sells (weapon racks and a forge, armour stands and shields, potion shelves, bookcases and a crystal ball, training dummies, runestones). All of it is generated from each town's list of shop doors.
shots: map_shop_village_weapon map_shop_ironhold_dwarfarmor map_shop_highmere_arcmagic map_shop_umbra_gitem map_shop_ironhold_dojo map_shop_ironhold_runehall
---
@@ ^
**`SHOP_KIND(k)`**: what sort of shop a shop id is, from its name: weapons (`weapon`, or Arcanum's gear), armour, items, the dojo, the rune hall, and otherwise magic. The kind decides the furniture.

@@ "const SHOP_TOWN_ST = {"
**`SHOP_TOWN_ST`**: each town's shop colours: wood for the farming villages, stone for Ironhold, pale stone for Highmere, sea colours for Coralhaven, dark violet for Gloamhollow…

@@ "const SHOP_KEEPER = {"
**`SHOP_KEEPER`**: who keeps each kind of shop in each town: a smith in Valemont, a dwarf smith in Ironhold, a magus in Highmere, sorcerers in Gloamhollow, and so on. A town without its own falls back to Valemont's keeper, then to a plain man.

@@ "const shopBox ="
### The furniture

New isometric tiles (using Greek letters, which no map uses for anything else), each painted in 3D with the toolkit from [[towns/2180-isometric-inns.js]]:

- **`Ω`, the counter**: a panelled front, a worn top with a darker lip. Pieces side by side read as one counter; the tile with counter on both sides (and not two to its left) gets the **till**, and the last tile on the right a little brass **bell**.

@@ "'Ψ': (a, K, X, Z) =>"
- **`Ψ`, a weapon rack**: swords, a spear and an axe on pegs.

@@ "'Φ': (a, K, X, Z) =>"
- **`Φ`, an armour stand**: a full suit (helm, breastplate, arms, legs) on a post.

@@ "'Γ': (a, K, X, Z) =>"
- **`Γ`, shields** hung on the wall above a low chest.

@@ "'Σ': (a, K, X, Z) =>"
- **`Σ`, tall shelves** of potions, jars and parcels, in many colours.

@@ "'Ξ': (a, K, X, Z) =>"
- **`Ξ`, barrels and a crate.**

@@ "'Λ': (a, K, X, Z) =>"
- **`Λ`, a forge and anvil**, with glowing coals.

@@ "'Θ': (a, K, X, Z) =>"
- **`Θ`, a bookcase.**

@@ "'Π': (a, K, X, Z) =>"
- **`Π`, a crystal ball** on a carved pedestal.

@@ "'Υ': (a, K, X, Z) =>"
- **`Υ`, a straw training dummy.**

@@ "'Δ': (a, K, X, Z) =>"
- **`Δ`, a glass display case** with treasures inside: a frame, objects on a cloth, then translucent glass panes over them.

@@ "'Ϟ': (a, K, X, Z) =>"
- **`Ϟ`, a runestone**, carved with glowing marks.

@@ "for (const ch of 'ΩΨΦΓΣΞΛΘΠΥΔϞ') C_BLOCK.add(ch);"
All of them are solid; walking into the counter does something.

@@ shopLayout
### The rooms

**`shopLayout(kind, g)`**: every shop is 12 × 9 with the counter across the middle (tiles 3 to 8 of row 3) and the keeper behind it. What lines the back wall and stands at the sides depends on the kind:

| Kind | Back wall | Sides | Floor |
|---|---|---|---|
| Weapons | racks and a forge | a display case, barrels, a rack, a forge | rug |
| Armour | armour stands and shields | stands, a case, barrels | rug |
| Items | potion shelves | barrels and shelves | — |
| Magic | bookcases | crystal ball, bookcases, a case | rune circle |
| Dojo | racks and shields | four training dummies | rug |
| Rune hall | bookcases and runestones | runestones, a crystal ball, a bookcase | rune circle |

@@ "const SHOP_MAPS = {};"
**Building them**: for every town, every door that opens a shop gets a map, `shop_<town>_<shop>`: the shop's name and greeting, the keeper (talking opens the shop), and its way out to the tile below the door. The door is given `toShop`, and the room is made isometric with `autoIso` ([[towns/2260-more-isometric-rooms.js]]) in the town's colours, with a window on each back wall and two lamps. Because it's driven by the doors, any town with shops gets rooms without further code.

@@ "layer('interact', 'shopKey@14331'"
**Going in and buying**: a shop door now leads inside (except for Vesh at night), with a door sound. Inside, walking into the counter opens the shop, as does talking to the keeper.

@@ "layer('tickClock', 'undefined@14336'"
**Holding time still** (version 3.215.1): while the touch command ring is open, or the amount slider, the clock layer returns without calling on, so nothing moves (the clock, the people, the weather) while you choose. The layer's odd name (`undefined@14336`) is a leftover of how layers were converted from the old single file; harmless.
