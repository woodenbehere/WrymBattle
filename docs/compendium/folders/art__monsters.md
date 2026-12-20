---
title: The monsters' art
summary: The first monsters and their battle rules, then every monster redrawn by hand in five files.
shots: battle_goblin_slime_wolf battle_mandrake_bat_imp battle_ogre_salamander_bogfrog battle_frogking
---
`0160` is the oldest monster file and holds as much battle logic as art: elemental weaknesses, where enemies stand, making an enemy, how a monster attacks and dies.

The five files from `2440` on redraw **every monster by hand** with `hdPaint` (see [[hand-drawn-art|Hand-drawn art]]). `2440` sets up the system: each design is a function in `MON_ART`, found by matching the old pixel map, painted once per palette and cached. Each design reads its colours from the monster's palette, so recoloured cousins (wolves and frost wolves, the various frogs) share one drawing. The other files are design after design, roughly grouped by where they're met.
