---
title: Garrick's knightly arts, reworked
summary: Version 3.61 turned Garrick's monk-style arts into a knight's: Shield Bash staggers the enemy, Smite and Consecration are holy, and Martyr's Grace is a beam of light.
---
Garrick's arts began as a monk's (punches and palm strikes, [[battle/0380-status-effects-new-magic-monk-arts-and-t.js]]). When his path became the Paladin's, version 3.61 rewrote four of them as a knight's, by **wrapping** `doHero2`: the new function handles these four and passes everything else to the old one (`dh2`).

@@ holyStrike
**`holyStrike(h, mult)`**: like a normal strike (strength × 8.2 × multiplier, ±12%, 10% critical), but **holy**, so undead and dark creatures weak to holy take double. Unlike `strike`, it ignores rows.

@@ "if (id === 'pummel') {"
**Shield Bash.** Garrick steps in; a grey shield with a gold cross (three rectangles) slams forward over 220 ms; a hit for 1.35 × a strike, a shake, and the enemy is **staggered**: 45 points knocked off its turn gauge, so its next action comes later.

@@ "if (id === 'wavefist') {"
**Smite.** A **pillar of light** falls on the enemy: a vertical gradient from transparent at the top to bright at the enemy, whose width grows to 10 pixels and shrinks back (`1 − |p − 0.5| × 2` peaks halfway), with a white core and rising sparks. Then a holy strike at 1.6, at full power from the back row.

@@ "if (id === 'earthslash') {"
**Consecration.** Under every enemy, a ring of gold spreads outwards along the ground (an ellipse, flattened to look like it lies on the ground, fading as it grows) with a column of light rising; then each enemy takes a holy strike at 1.05.

@@ "if (id === 'phoenixpalm') {"
**Martyr's Grace.** Garrick still pays 15% of his HP, but now a **beam of light arcs** from him to the fallen ally (a curve whose control point is 30 pixels above the higher of the two, so it bows upward), fading, then sparkles and the ally rises at 30%.
