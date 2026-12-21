---
title: Hand-drawn monsters, part 4 — great cats and night skies
summary: Six great cats from one shared pose, and the night and sky creatures.
---
More `MON_ART` designs in the style of [[art/monsters/2440-hand-drawn-monsters-part-1.js]].

@@ bigCat
**`bigCat(kind)`: six cats, one pose.** The panther, jaguar, tiger, lion, lynx and sabre-tooth all prowl at night in the same stalking pose, so one function draws them all and adds each breed's own markings. `bigCat(kind)` returns a design for that breed.

The pose is drawn back to front: tail, far legs, body, near legs, head. Then the breed-specific details are added on top: for example the sabre-tooth gets its long fangs and the tiger its stripes.

The last line registers all six as `n_panther`, `n_jaguar` and so on (`n_` marks night monsters).

@@ "MON_ART.n_wraith ="
**Night Wraith**: a tattered shroud around a void, with cold eyes.

@@ "MON_ART.n_gargoyle ="
**Night Gargoyle**: horned, winged and grinning, crouched on its haunches.

@@ "MON_ART.n_moth ="
**Moon Moth**: broad pale wings with eye-spots.

@@ "MON_ART.skhawk ="
**Bough Hawk**, of the Sky Tree: a swooping hawk, talons out.

@@ "MON_ART.skowl ="
**Hollow Owl**: round, ruffled, with lamp-gold eyes.

@@ "MON_ART.skroc ="
**Sky Roc**: a giant golden-crested bird of prey.

@@ bigCatArt
**`bigCatArt`**, in parts (v3.262). So that no function runs past 150 lines, `bigCatArt` is split into named parts, each a function of its own just below it: `bigCatArtTail`; `bigCatArtHead` (head); `bigCatArtMarkings`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.
