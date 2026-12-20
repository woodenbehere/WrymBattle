---
title: Class advancement
summary: Each hero can be promoted once (Paladin, High Cleric, Archmage, Master Summoner; Vesh becomes a Ninja elsewhere) by passing a trial against a boss; promotions bring stat bonuses, MP, new skills and new outfits.
---
Version 3.6 added **promotions**, a classic RPG milestone: at level 20, with a key ability learned, each hero can take a trial and advance to a stronger class, with new looks and a signature skill.

@@ ^
**`PROMO`**: for each hero:

| Hero | Becomes | Signature skill | Trial boss | Given by | Needs |
|---|---|---|---|---|---|
| Garrick | Paladin | Holy Blade | The Black Knight | King Aldous | level 20, Hill Ogre slain |
| Ilse | High Cleric | Benediction | The Lich | Queen Elowen | Grand Mend, level 20 |
| Morrow | Archmage | Oblivion | The Runeward | Queen Elowen | Sunburst, level 20 |
| Senna | Master Summoner | Bastion | The Spirit Warden | Queen Elowen | Drakonis, level 20 |

Ilse's and Morrow's paths were later moved to their own stories (the Seraph's questions in [[art/0790-sister-marisol-wears-a-black-and-white.js]], and defeating King Nocturne beneath the Storm Isles in [[towns/0750-descend-works-from-anywhere-near-the-ch.js]]), so only Garrick and Senna now take the trials listed here; the table still holds every class and skill.

@@ promoted
**`promoted(k)`**: has this hero advanced? (Vesh's advancement is the `ninja` flag.) **`promoReady(k)`**: are they eligible?

@@ promoBonus
**`promoBonus(h, t)`**, called by `recalc`, adds the promoted class's bonuses into the stat totals:

- **Paladin**: +10 strength, +1 speed, +10 defence and +8 magic defence; always knows Holy Blade and Lay on Hands.
- **High Cleric**: +14 magic, +10 magic defence.
- **Archmage**: +18 magic.
- **Master Summoner**: +16 magic, +6 magic defence.

`promoMp(h)` adds MP: 48 for the Paladin (who had none, now needed for Lay on Hands), 60 for the others.

@@ "// #region outfits"
**New outfits.** A promoted hero gets a new letter-map sprite (`fighterP` and so on): the Paladin in white and gold with a blue tabard, and so on for each. Each also gets a **grey** palette (worked out with `greyOf`), used when the hero is turned to stone.

@@ heroSpr
**`heroSpr(h)`**: the sprite to draw: the promoted one if promoted, otherwise the normal one. (The hand-drawn heroes follow the same rule.)

@@ "// #region new skills"
**New skills**:

- Hundred Fists (from the old monk path);
- Holy Blade and Lay on Hands (Paladin);
- Benediction (High Cleric);
- Oblivion (Archmage);
- Bastion (Master Summoner).

Their powers, elements and use outside battle are registered.

@@ "'castField',"
**Outside battle**, Lay on Hands heals half an ally's HP and cures ailments; Benediction fully heals and cleanses the party.

@@ "const dh4 = doHero4;"
**In battle** (wrapping `doHero4`, the fourth link in the action chain):

- **Holy Blade**: a **column of light** falls on the enemy (a pale bar with a white core, fading), a slash, and a holy strike at **2.3 ×** a normal attack, with a 12% critical chance.
- **Lay on Hands**: half the ally's HP and cures ailments.
- **Hundred Fists**: up to six blows at 0.62, ignoring rows, shaking the screen on every other blow.
- **Benediction**: light falls on every standing hero; full HP and cured.
- **Oblivion**: an expanding ring of raw green magic, then magic × 44 to every enemy, non-elemental.
- **Bastion**, Final Verdict: Alexander's entrance, eight **pillars of holy light** crash down one after another across the enemy side, a flash, then holy damage to all (magic × 40).

The check `(x.stone && false)` in Benediction is always false: left over from a change, and harmless.

@@ "// #region the trial bosses"
**The trial bosses** are added to `MON`, each a **boss** (no running), big, with no rewards (the reward is the promotion), and its own attacks, weaknesses and sprite:

- the Iron Sparring Golem (for the old monk trial), weak to lightning, with a palm strike, a spinning kick at everyone and a stunning blow that can confuse;
- the Black Knight;
- the Lich;
- the Runeward;
- the Eidolon.

@@ trialStart
**`trialStart(who)`**: a trial is a **simulation**. The party's state (each hero's HP, MP, status, items, bag, gold, kills) is copied into `S.sim`, so nothing used or lost in the trial counts. Everyone is fully restored, the trial boss is fought, the backdrop gets a golden tint, and you're told what's at stake.

@@ "'showOver',"
**The result card** for a trial says "Trial passed!" or "Trial failed", and that everyone is restored. (The simulation code puts the party back as it was.)

@@ "'toCastle',"
**Back in the throne room**: if the trial was won, `promote` is called; if not, the giver encourages you to come back.

@@ promote
**`promote(k)`**: records the promotion, adds the signature skill, recalculates (applying the bonuses), fully restores the hero, saves, and shows a little ceremony: King Aldous knighting Sir Garrick, Ilse waking at the inn with her hands still glowing, King Nocturne giving Morrow his hat, Queen Elowen raising Senna.

@@ "// #region Master Bryn's Trial of the Fist"
**Master Bryn** at the Training Hall, the first time you visit before Garrick is promoted, points him to King Aldous instead.

@@ "// #region Queen Elowen's Rite of Mastery"
**Queen Elowen** (once the island has risen) offers the Rite to whichever mages are ready, as a choice. Otherwise, once, she explains the rite and what each still needs, and where Morrow and Ilse must go for theirs.
