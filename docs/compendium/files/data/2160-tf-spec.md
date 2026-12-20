---
title: TF_SPEC: which template each villager uses
summary: For each kind of townsperson, the body template and options (hats, beards, robes) the hand-drawn townsfolk are built from.
---
A data file: plain values only, moved out of the code that uses it so that code reads on its own. The **Connections** tab lists every file that uses it.

@@ ^
**`TF_SPEC`** maps each kind of villager to a template and options, for [[art/2170-hand-drawn-townsfolk.js]]: `farmer: ['man', { straw: 1 }]` is a man in a straw hat; `miner` a bald man in a helmet with a lamp; `ranger` a man in a hood in his own hair colour (`'@h'`). The templates are man, woman, kid, dwarf, king, queen, guard, smith, nun, wizard and Inkwell.
