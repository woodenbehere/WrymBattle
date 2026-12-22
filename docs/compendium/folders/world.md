---
title: World
summary: The overworld: how it's generated from a seed, painted, walked, sailed and flown over; weather, the moon and the Blood Moon; the far isles and the Water Dragon; seasons; and the small features layered on top.
shots: overworld
---
Start with [[world/0190-world-map.js]]: it **generates** the whole overworld from one number with value noise and flood fills, paints it into a big texture, and moves the party over it. Everything else here builds on it:

- **The sky:** weather (a Markov chain), the moon's phases and the sky window in [[world/0440-sky-icon-moon-phases-weather-and-what-co.js]]; the Blood Moon in [[world/0450-the-blood-moon.js]].
- **More world:** the far isles, their towns and Maelstrom the Water Dragon in [[world/0640-the-southwest-and-northeast-isles-and-ma.js]]; Gravemaw and Ironhold's hall in [[world/0390-gravemaw-the-earth-dragon-and-ironhold-s.js]].
- **Seasons:** the land recoloured pixel by pixel in [[world/3000-the-land-changes-with-the-seasons.js]].
- **Smaller additions:** Morrow's Warp, walking behind walls, vessels on the minimap, the day line.
