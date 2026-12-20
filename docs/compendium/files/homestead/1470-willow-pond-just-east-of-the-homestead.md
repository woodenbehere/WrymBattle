---
title: Willow Pond
summary: Version 3.121 added Willow Pond on the world map just east of the homestead, with a dock to fish from and nine freshwater fish, from bluegill to the rare golden koi. The pond restocks every day.
shots: map_farm
---
@@ ^
**Where it is**: `POND_AT` is the dock's tile on the world map, `POND_TILES` the water around it. Two new world tile types, **`T_POND`** (water you can't walk on) and **`T_PDOCK`** (the dock), both named "Willow Pond".

**Nine freshwater fish** are added to the fish list (`FISH`, [[minigames/fishing/0420-fishing-at-sea.js]]), each marked `fresh`. Each has a size range, a **weight** `w` (how common it is: bluegill 30, the golden koi 1.5), strength and stamina (how hard it fights), the depth it swims at, colours and markings (stripes, spots), length and price. They're also added to the fish lookup table (`FISHD`) by id.

@@ "gw4 =>"
**On the map** (`genWorld`, only for the real world seed): the pond and dock tiles are stamped in, and "Willow Pond" becomes a landmark.

@@ "const onPondDock = () =>"
**`onPondDock()`**: is the party standing on the dock, on foot (not aboard the airship or the boat)?

@@ pondSchool
**`pondSchool()`**: today's fish in the pond, made once a day and saved (`S.flags.pond`), so leaving and coming back doesn't restock it. Between 4 and 7 fish (more in rain or under a full moon, `fishBoost`), each species chosen by **weighted random choice**: pick a number between 0 and the total of all weights, then subtract each species' weight in turn until it goes below zero; common fish take up more of the range, so they come up more often. Sizes lean towards the small end: `Math.random()` raised to the power 1.6 is more often small than large. The school object is given what the fishing code expects of a school at sea (its position, that it's a pond, no treasure chest).

@@ "'nearSchool',"
On the dock, the nearest "school" for the Fish command is the pond's (or none, if it's fished out).

@@ "'mapUpdate',"
Stepping onto or off the dock redraws the menu, and on stepping on, says how many fish are rising (or that it's fished out until tomorrow).

@@ pondDock
**`pondDock()`** and **`pondSurface()`**: the fishing view's pond version: a wooden dock with posts instead of the boat, and reeds and lily pads bobbing on the water. They're called by the original fishing view, which the hand-drawn fishing ([[minigames/fishing/2130-hand-drawn-fishing.js]]) has since replaced with its own dock and hills, so these two are no longer used.
