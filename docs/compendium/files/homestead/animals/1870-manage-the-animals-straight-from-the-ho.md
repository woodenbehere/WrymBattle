---
title: Managing animals from the ledger
summary: Version 3.158 put a Manage panel at the top of the ledger's Coop, Barn, Rabbitry and Aviary tabs: buy and sell animals, set breeders and sending, buy pairs, without walking to the farm.
shots: map_farm
---
@@ ^
**`lmNote`**: the last action's message. **`lmRefresh()`**: if you're standing on the farm or in one of its animal buildings, re-read its animals so the change shows at once.

@@ lmPanel
**`lmPanel(tab)`**: the panel, as a foldable `<details>` section:

- **Coop and Barn** (`ani(k)`): for each animal, how many you have of the capacity, the price and what Bobby pays (60%); buttons to buy 1 or up to 10 (as many as there's room for), and to sell 1 or 10. If the building isn't built, it says so.
- **Rabbitry and Aviary**: breeders kept with −10, −2, +2, +10; sending extras on or off; buy a pair.

@@ "dl2 =>"
Inserted at the top of the ledger's body when one of those tabs is drawn.

@@ "lOv.addEventListener("
**The buttons**, handled by one listener on the ledger in the **capture** phase, with `stopPropagation` so the ledger's own handler doesn't also act on them. Each `data-lm` value is split on `:` into an action, a kind and a number. After any change the animals on screen are refreshed, the game saved, and the ledger redrawn **at the same scroll position** (saved before and restored after, so the page doesn't jump to the top).

Buying and selling here doesn't pass through the Homestead sheet, so the homestead's books don't see it; see Optimizations & corrections.

@@ "ol =>"
Opening the ledger clears the last message.
