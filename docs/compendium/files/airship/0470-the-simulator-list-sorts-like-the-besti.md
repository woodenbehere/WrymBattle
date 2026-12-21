---
title: The battle simulator
summary: Practise against any monster you've met, one, two or three at a time; sort the list like the bestiary; and how the party is snapshotted before the fight and put back exactly afterwards.
---
@@ ^
**`SIM_REG`**: a readable name for each backdrop, used as the monster's **region** when sorting.

@@ drawSim
**`drawSim()`**: the list.

- **How many:** tabs choose 1, 2 or 3 of the same monster.
- **Sorting:** the sort is remembered in the save. It can be by weakest, toughest, name, most defeated, experience, gold, region or weakness. The sort functions are kept in an object and picked by name. Ties fall back to the name, so the order is stable.
- **Groups:** sorting by region or weakness adds group headings with counts.
- **Each row:** the name, HP, the sort's extra figure, weaknesses, and a Fight button.

@@ "simOv.addEventListener('click', e => {"
One listener handles every button by its `data-` attribute (count tabs, sort buttons, Fight), a technique called **event delegation**.

@@ simPrim
**`simPrim(h)`**: a copy of a hero's **simple** values (numbers, true/false, text): HP, MP, statuses, gauges. Arrays and objects (skills, equipment) are left out, since a battle doesn't change them.

@@ simStart
**`simStart(kinds)`** takes a **snapshot** (`S.sim`) of every hero's simple values, the items, the bag, the gold and the kill counts, then starts the battle and tints the backdrop blue with a grid of light lines (a holographic arena).

@@ simRestore
**`simRestore()`** puts everything back. For the items, bag and kills, every key is deleted and the saved ones copied in (`put`), rather than replacing the objects, because other code holds references to these same objects.

@@ bestiarySeen
**Recording what you've seen** (`bestiarySeen`, one of the steps before every battle starts). Every real (not simulated) battle marks its monsters as seen, which is what fills the simulator.

@@ showSimOver
**The result card** in a simulation (`showSimOver`, which `showOver` uses instead of the usual card) says how long it took, that nothing was gained, and offers "Back to the ship".

@@ "'toCastle',"
**Returning** restores the party, with a line depending on how it ended, and whether it was a promotion trial ([[trialStart]] uses the same snapshot).
