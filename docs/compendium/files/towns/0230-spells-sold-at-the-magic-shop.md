---
title: Spells sold at the magic shop
summary: The power of each attack spell (POW), which elements the stronger spells carry, the tomes the shops sell (who learns them, the price and the level needed), and item prices.
---
@@ ^
**`POW`**: spell power, multiplied by the caster's magic to give damage: the basic spells 13, the stronger second tier 24, Holy 28, Undine 22, Glacia and Raijin 30. Later files add more.

@@ "Object.assign(SK_EL, {"
**`SK_EL`**: each attack spell's **element** (fire, ice, lightning, holy), used for weaknesses and resistances ([[hitDragon]]).

@@ "const TOMES = {"
**`TOMES`**: spells bought as **tomes**. For each: who can learn it (`who`), the price, and optionally the level needed (`lv`) or the thief rank (`rank`, for Vesh's tricks). A tome can teach a skill with a different id (`teach`). Buying one adds the skill to the hero ([[towns/0250-shop-screen.js]]).

**`ITEM_PRICE`**: what items cost (potions 50, ethers 500, elixirs 5,000…). Items sell for half.
