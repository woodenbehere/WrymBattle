---
title: Fishing's messages, buttons and catch card
summary: Everything fishing shows over or under the water: one message line, the buttons, the catch card and the summary of the trip.
shots: fishing fishing-fight
---
Fishing used to speak from five places at once: the game's message box, its banner, two buttons under the boat, a tiny hint over the seabed and a dark band across the screen for each catch. They covered each other, and on an upright phone a button ran off the edge. Version 3.276 replaced them with **one line, one set of buttons and one card**, all in this file. (Its name is from version 3.78, when it held just the two buttons.)

@@ fishTip
**`fishTip(m, secs)`**: a short message shown on the line for a moment in place of the usual hint ("Too slow! It swam off").

@@ "const fishLeft ="
**`fishLeft(F)`**: what's still down there, in words: "3 fish, 1 chest".

@@ fishHint
**`fishHint(F)`: what to do now, in one line**, from the state of the scene. Because the line is worked out from the state rather than sent as a message, it can never be out of date.

@@ "const fishSnap ="
**`fishSnap()` and `fishLoot(was)`: what did the chest give?** Several places add to a chest's contents (the chest itself, the difficulty setting's bonus). Rather than have each report it, `fishSnap` notes your gold, items and gear beforehand, and `fishLoot` lists whatever has gone up since: "1,000 G + Elixir". The trip's summary uses the same trick over the whole trip.

@@ fishReelIn
**`fishReelIn()`**: the Recast button: pull the lure straight back to the rod, to cast somewhere else. It only works while the line is out and nothing is hooked (`fishOut`). Any fish that were interested go back to swimming (briefly shy).

@@ "const fishHud ="
**The pieces.** `fishHud` holds the line and the buttons. It belongs to the page, not to the stage, because on an upright phone it sits *below* the stage, which would cut it off. `fishCard` does belong to the stage, over the water. The buttons react on `pointerdown` (faster than waiting for a click on a phone) and stop the press from also reaching the water underneath (which would cast).

@@ fishGo
**`fishGo()`: the big button** does what pressing the water does, whatever the moment. "Cast again" does two steps at once: it puts the card away and casts.

@@ fishGoLabel
**`fishGoLabel(F)`**: the big button's words: Cast, Hold to reel, Hook!, Hold to raise, Cast again, Back to the map.

@@ fishCardPic
**`fishCardPic(L)`**: the fish (or the chest) drawn large for the card, by the same `fishDraw` as in the water.

@@ drawFishCard
**`drawFishCard(F)`: the card.** For a catch: the picture, name and size, then "New kind!" or "Record!", "Perfect!", and any chest won in the fight. When the spot is fished out (`F.landing` is empty and the state is `done`) it's **the trip's summary**: a row for each kind, with how many and the biggest, and what the chests held. If a long list doesn't fit a small screen, the text shrinks a step at a time until it does.

@@ "let fishWas = '',"
**`syncFishHud()` keeps it all in step**, ten times a second and at every change of state. It decides between two layouts:

- **Upright** (a touch screen with at least 116 pixels free under the picture): the line and big buttons go under the picture, and nothing covers the water.
- **Sideways, or on a computer**: the line sits in the sky at the left, a small Leave button beside the pause button, and Recast under the boat while the line is out. You press on the water itself.

Everything it depends on is joined into one string (`now`); if that's the same as last time, it changes nothing on the page. The card is redrawn only when the catch changes.
