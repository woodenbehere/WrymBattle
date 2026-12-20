---
title: The drum track under the melody
summary: The songwriter's grid gains six drum lanes under the melody; tapping a step adds or removes a hit and turns the song's drums into your own pattern.
shots: songwriter
---
Version 3.225.2 shows the drums under the melody on the songwriter's grid ([[audio/2700-the-songwriter-s-piano.js]]), sixteen steps a bar, and lets you edit them.

@@ ^
**The lanes**: crash, hat, snare, tom, kick and timpani, drawn 14 pixels below the melody. A new drum choice, "Custom (your edits)", is added to the drums menu.

`pcDBars(sg)` gives the song's drums bar by bar: your own pattern (`dpat`) if you've edited them, otherwise the chosen preset's pattern for each bar from `SND.drumPat`.

@@ "'pcDef',"
When a song with custom drums is handed to the music engine, its pattern is registered as a drum pattern of its own (`pcd_` plus the song's id) with `SND.defDrums`.

@@ "'pcGrid',"
**Drawing the lanes.** The canvas is made taller to fit them (redrawing the melody if its size changed). Each lane is labelled, with alternating row shades; step lines are drawn every sixteenth (brighter on beats, brightest at each bar). Every hit is a small block in its drum's colour (gold crash, blue hat, white snare, orange tom, red kick, violet timpani), fainter for softer hits. While playing, the current sixteenth is highlighted.

@@ "$('pcCv').addEventListener('pctap'"
**Tapping a lane** works out the lane and the sixteenth step. The first edit copies the preset pattern into the song (`dpat`) so you edit from what you were hearing, and switches the song's drums to custom. The tap removes a hit at that step if there is one, otherwise adds one (toms get a default pitch). Then the song is re-synced, so you hear the change.

@@ "$('pcDrums').addEventListener('change'"
**Choosing from the drums menu**: picking "Custom" starts a pattern from the last preset used; picking a preset throws your edits away and remembers the preset.
