---
title: Towns
summary: Every town, castle and room you can walk into: the shared interior engine, shops and the guild, Castle Valemont, Arcanum, Highmere and the Tower of Aether, Gloamhollow and its Depths, Coralhaven's chapel, inns and drinks, Vesh's night work and the thieves' guilds, the isometric rooms, and (in the subfolders) the painted street scenes, the townsfolk and the party in town.
shots: map_village street_quay inn_village map_castle
---
Towns were built in three layers over the game's history, and all three are still visible in the code:

1. **Tile maps seen from above.** Every town and room is a grid of characters (`#` wall, `u` floor, `d` door, `H` house…) with people, doors and links, run by the shared interior engine in [[towns/0320-towns-shared-interior-engine.js]] and first used for Castle Valemont in [[towns/0300-castle-valemont-interior.js]]. This layer still decides **where everything is**: doors, people, chests, and what happens when you walk into something.
2. **Isometric dioramas** (from version 3.187). Rooms are drawn as little 3D models with the front walls cut away: the inns ([[towns/2180-isometric-inns.js]], which also introduced the isometric toolkit), then guilds and diners ([[towns/2260-more-isometric-rooms.js]]), the castles ([[towns/2270-the-castles-go-isometric.js]]), the chapel ([[towns/2280-the-chapel-of-the-tide-in-isometric.js]]) and every shop ([[towns/2520-walk-into-every-shop.js]]), mostly through the farmhouse's tile-by-tile renderer in the homestead folder.
3. **Street scenes** (from version 3.217). Towns themselves became side-on painted streets: see [[towns/streets]].

**What happens in towns:**

- **Shopping**: spells and the magic shop ([[towns/0230-spells-sold-at-the-magic-shop.js]]), the shop data and screen ([[towns/0240-towns-and-shops.js]], [[towns/0250-shop-screen.js]]).
- **The Adventurers' Guild**: bounties and ranks ([[towns/0330-adventurers-guild-quests.js]]) and Ironhold's own board ([[towns/1160-ironhold-s-guild-hall-with-a-tougher-boa.js]]).
- **Inns and drinks**: [[towns/2150-walk-in-inns.js]].
- **Night**: the clock, lockpicking, robbing sleeping houses, guards and the four thieves' guilds ([[towns/0430-day-and-night-vesh-s-night-work-the-thie.js]]), with stones, guards and grace periods added later.
- **Story places**: Arcanum, Highmere, the Isle of Aether and its hundred-floor tower ([[towns/0400-castle-arcanum-highmere-the-isle-of-aeth.js]]); Gloamhollow and the twenty-floor Depths ([[towns/0740-gloamhollow-the-sorcerers-city-under.js]], [[towns/0750-descend-works-from-anywhere-near-the-ch.js]]); Coralhaven's chapel and gardens.

**The subfolders:** [[towns/streets]] (the painted streets), [[towns/people]] (portraits, personalities and chatter) and [[towns/party]] (the party spreading out in town).
