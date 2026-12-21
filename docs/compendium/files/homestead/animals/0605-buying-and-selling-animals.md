---
title: Buying and selling animals
summary: The shared rules for buying and selling coop and barn animals and for running the rabbitry and the aviary, used by the Homestead sheet, the signs and the ledger.
---
You can buy and sell animals in four places: the Homestead sheet ([[homestead/animals/0610-you-choose-how-many-breeders-stay-in-th.js]], [[homestead/animals/0630-like-the-rabbitry-you-choose-how-many-h.js]]), the rabbitry and aviary signs ([[homestead/animals/1790-the-rabbitry-sign-is-where-you-run.js]], [[homestead/animals/1860-the-aviary-sign-runs-the-aviary-breeder.js]]) and the ledger's Manage panel ([[homestead/animals/1870-manage-the-animals-straight-from-the-ho.js]]). Each used to do it with its own code, and the copies had drifted apart: some recorded the money in the homestead's books, some didn't (one recorded it twice when two of them were combined). Since v3.260 all four call these functions, so the rules are the same wherever you do it. Each place still says it in its own words.

@@ ^
**Coop and barn animals.** `animalRoom(k)`: how many more of kind `k` fit (chickens in the coop, cows and sheep in the barn). **`buyAnimals(k, n)`** buys as many as fit, up to `n`, if you can pay for them all; records the cost in the books (`finRec`, [[homestead/1740-homestead-books.js]]); and refreshes the people on the map you're on, so a new hen appears in the coop at once. It returns how many were bought (0 if none). **`sellAnimals(k, n)`** sells up to `n` back to Bobby at **60%** of the price, records the sale, and returns how many and for how much.

@@ "const pairPen ="
**The rabbitry and the aviary** breed their own: you buy a **breeding pair**, choose how many breeders to keep, and decide whether the extras go to the larder each morning. `pairPen(kind)` (`'rab'` or `'harp'`) gathers what differs between the two: the record, the price of a pair, the capacity, the most breeders you can keep, and the building's map.

- **`buyPair(kind)`**: if there's room for two more and you can pay, buys a pair, records it, refreshes the people if you're in that building, and saves. True if bought.
- **`setBreeders(kind, n)`**: how many breeders stay, at least 2 and at most the building's limit; returns the new number.
- **`toggleSending(kind)`**: sends the extras to the larder each morning, or stops; returns the new setting.
