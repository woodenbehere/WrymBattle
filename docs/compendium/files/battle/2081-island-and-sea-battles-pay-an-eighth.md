---
title: Island and sea battles pay an eighth
summary: Battles on the far isles or with sea monsters give one-eighth the EXP and gold.
---
A reward rule, kept with the other encounter rules (like [[battle/2120-random-encounters-at-night-are-20-harde.js]]). It was first written at the end of the hand-drawn battle sprites file, because it shipped in the same release.

@@ ISLE_SEA_RM
**A stray piece of battle rules.** This section has nothing to do with drawing; it was added in the same release and ended up in this file. Battles on the island or on the open sea pay **one eighth** of the usual experience and gold:

- The `encounter` hook looks at the monsters about to appear: if all of them are sea monsters, or the party is on the island, it notes the multiplier `1/8` in `S._rmNext`.
- The `startBattle` hook copies it to `S.battleRM` for this battle and resets the note, so the next battle starts from 1. The victory screen in [[core/0830-flow.js]] multiplies the rewards by it.

Errors fall back to the normal multiplier. (This is listed under Optimizations & corrections as code to move.)
