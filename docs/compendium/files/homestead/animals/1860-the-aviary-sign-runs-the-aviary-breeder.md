---
title: The aviary sign
summary: Version 3.157: the sign in the aviary runs it, exactly like the rabbitry's: breeders kept, sending extras to the larder, buying a pair.
shots: map_aviary
---
@@ ^
**`harpSign()`**: the same loop of choices as the rabbitry sign ([[homestead/animals/1790-the-rabbitry-sign-is-where-you-run.js]]), with the aviary's numbers: up to 32 breeders kept, about a quarter of them sent to the larder as Harpy Wing each morning, a pair for 3,000 gold. Buying goes through `harpyBuy()`, which the homestead's books also watch. Each choice reopens the sign until you choose Done.

Both signs, the Homestead sheet and the ledger's Manage panel change breeders, sending and pairs through the same functions ([[homestead/animals/0605-buying-and-selling-animals.js]]).
