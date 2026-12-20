---
title: The shop screen
summary: Buying and selling: tomes, gear with a comparison against what each hero wears, items, selling for half, and a one-tap "Equip on…" for whoever it suits best.
---
@@ ^
**State.** Which shop (`shopId`), which tab (buy or sell), and the message line (`shopNote`).

**`gearLine(it)`**: a piece of gear's stats in words ("Attack +40 · Strength +6").

@@ diffFor
**`diffFor(it, h)`**: how it compares with what hero `h` wears in that slot, stat by stat, as green "+" and red "−" figures (or "same").

@@ openShop
**`openShop(id)`** opens the sheet on the Buy tab with the shopkeeper's greeting.

@@ drawShop
**`drawShop()`**:

- **Buy**, a row per item in stock:
  - **tomes** show the spell's description and MP cost, and who learns it; the button is disabled if they know it already, aren't high enough level, or you can't afford it;
  - **gear** shows its stats and a comparison **for each hero who can wear it**, and how many you own;
  - **items** show the description and how many you have.
- **Sell**: everything in the bag (unequipped gear) and every sellable item, at **half** price. Equipped gear can't be sold.

@@ "$('shopTabs').onclick"
Switching tab redraws the list.

@@ "$('shopList').onclick"
**Buying and selling.** Each case checks again before taking the money (the button might be stale).

- **A tome** teaches the skill and recalculates the hero, since some skills change a hero's class (learning certain tricks makes Vesh a Ninja), and says so. (A v3.254 fix: a missing space had joined `else` and `shopNote` into one word, so the message never showed.)
- **Gear** goes in the bag. The hero it improves **most** (by `gearScore`) is found, and an "Equip on Garrick" button is offered.
- **Items** are added.
- **Selling** removes one and pays half.

Then the menus redraw and the game saves.

@@ "$('shopMsg').onclick"
**"Equip on…"** equips the new gear on that hero.
