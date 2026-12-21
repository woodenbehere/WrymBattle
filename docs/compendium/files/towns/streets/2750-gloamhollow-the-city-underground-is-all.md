---
title: Gloamhollow, all black mages
summary: Version 3.226.2 did the same for Gloamhollow: everyone in the city underground, in the streets, the inn and every shop, is a black mage.
shots: street_g_west street_g_east inn_umbra
---
@@ ^
**`inUmbra()`**: is the current map Gloamhollow or inside it?

@@ bmKey
**`bmKey(k)`**: the black-mage version of sprite `k`, stored as `bm_<k>`: one of the four sorcerer sprites from [[towns/0740-gloamhollow-the-sorcerers-city-under.js]] (`bwiz1`–`bwiz4`), chosen by `wizHash` of the name ([[towns/streets/2740-highmere-is-a-city-of-wizards.js]]), so each person keeps the same look. Wizards and Inkwell are left as they are.

@@ blackMagesTick
On entering a map (`enterInterior` calls `blackMagesTick`), and every 300 milliseconds while in Gloamhollow (`every(300, …)`, on the main loop's clock), everyone on the map is swapped to their black-mage sprite.

@@ "'folkSpr',"
Street folk become black mages too.
