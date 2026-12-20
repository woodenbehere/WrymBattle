---
title: Hand-drawn monsters, part 5 — royals, frogs and bosses
summary: Designs built on other designs, one frog shape for four kinds of frog, and the late-game bosses.
shots: battle_frogking battle_dartfrog_bullfrog_toad
---
The last set of `MON_ART` designs (see [[art/monsters/2440-hand-drawn-monsters-part-1.js]] for how they work). Several here reuse other designs.

@@ monShift
**`monShift(f, dx, dy)`**: wraps design `f` so it's drawn moved by `dx, dy`. It works by moving the painter's canvas (`g.translate`) for the duration of the drawing, then putting it back (`save`/`restore`). That lets a "royal" version draw the ordinary design a little lower and add a crown above it.

@@ "MON_ART.harpyqueen ="
**Harpy Queen**: the Frost Harpy, shifted down 2 units, with a gold crown (a seven-point polygon) set with three red jewels and a darker line along its base.

@@ "MON_ART.jackalope ="
**Jackalope**: a hare with antlers.

@@ "MON_ART.moonrabbit ="
**Moon Rabbit**: silver fur with a crescent on its brow.

@@ "MON_ART.hareking ="
**Hare King**: crowned and caped.

@@ frogArt
**`frogArt(W2, H2, o)`: every frog from one shape.** Returns a design for a frog `W2` units wide and `H2` tall. The options swap which palette letters are used (so the dart frog's bright colours come from different letters) and add features like a bullfrog's throat. The squat shape: two splayed back feet with three toes each, the dark body ellipse and the main body inside it, a pale belly, then spots, eyes and a mouth line.

Three frogs are made from it at different sizes (bog frog, dart frog and bullfrog); the **Frog King** has its own design, a crowned frog, ruler of Croakmire Fen.

@@ "MON_ART.ironmonk ="
**Iron Sparring Golem**: a riveted practice automaton with a red sash.

@@ "MON_ART.blackknight ="
**The Black Knight**: black plate armour, a crimson heart, a long blade and a violet glow.

@@ "MON_ART.lich ="
**Plague Lich**: a crowned skeleton in rotting robes.

@@ "MON_ART.runeward ="
**Rune Warden**: a dark stone guardian with glowing runes.

@@ "MON_ART.eidolon ="
**Spirit Warden**: a crowned violet spirit with ghostly wings.

@@ "MON_ART.bwking ="
**King Nocturne**: the vampire king, wide-brimmed hat and cloak.

@@ "MON_ART.seraph ="
**Seraph**: a radiant six-winged guardian with a halo, met in the Seraph trials (see [[art/0790-sister-marisol-wears-a-black-and-white.js]]).
