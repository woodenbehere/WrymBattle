---
title: Re-levelling old saves
summary: When the experience curve changed, existing saves were re-levelled from their total experience, once per save.
---
Changing a game's experience curve after people have saves is tricky: a hero's **level** was earned on the old curve. Version 3.161.1 keeps each hero's **total experience** and works out what level it's worth on the new curve.

@@ ^
**`OLD_EXP_AT(L)`**: the old curve's total experience for level L, a simple quadratic: 40·n² + 260·n, where n is levels above 10.

@@ expRelevel
**`expRelevel()`**: runs once per save per curve: the save remembers which multiplier it was levelled for (`S.flags.expMulV`), so changing `EXP_MUL` triggers it again.

1. **A special case:** version 3.161 briefly set heroes' experience to exactly the start of their level on the new curve. A hero whose experience sits exactly there is treated as being at the start of that level on the **old** curve instead.
2. **The new level:** count up from 10 while the next level's requirement is met.
3. **Stats:** if it changed, set the level and recalculate, keeping a hero who was at full HP or MP at full.
4. After a moment, tell the player what changed ("The EXP curve changed. Garrick Lv 24 → 19, …"), and save.

@@ "'loadGame',"
It runs after **loading** a save. A **new game** is marked as already on the current curve.
