---
title: The clock stops for chess
summary: While a chess game is open, the world clock doesn't move.
---
A chess game can take a while, and without this, night would fall and Bobby would go to bed mid-game.

@@ ^
A layer in front of the world clock ([[hooks-and-layers|Hooks and layers]]): while a chess game is open (`CHG`, the game in progress, isn't `null`), it returns without calling the rest of the clock, so no time passes. `typeof CHG !== 'undefined'` guards against the layer running before the chess file has defined `CHG` (it hasn't, in practice, since this file comes later, but it costs nothing).

Until v3.254.2 this file also held poker night's music and keyboard handling; those moved to [[minigames/poker/1975-poker-music-and-keys.js]].
