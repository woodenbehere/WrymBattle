---
title: The ending
summary: Version 3.97's ending: the last chapter of Orren Vael's chronicle, played after Zephyrion, the Sky Dragon, falls. The storm clears, Sir Kael rides in to claim the victory and is exposed, the king asks the real five to kneel, each hero gets an epilogue, and the five return to Bobby's farm every year. Then you're back in the world to keep exploring.
---
@@ iSpr
### Drawing kit

**`iSpr(spr, x, y, o)`**: the opening's hero drawing ([[story/1190-the-opening-the-chronicle-of-orren-vael.js]]), taking a sprite instead of a hero key, so promoted heroes and other characters can be drawn. It repeats `iHero` almost line for line; see Optimizations & corrections.

@@ eHeroSpr
**`eHeroSpr(k)`**: a hero's promoted sprite if they've been promoted.

@@ eEase
**`eEase(q)`**: **smoothstep**, `q² × (3 − 2q)`. It turns a straight 0-to-1 progress into one that starts slowly, speeds up and eases in at the end, which looks natural for movements and fades. It's one of the most used curves in animation.

@@ eRider
**`eRider(x, y, t, o)`**: a horse and rider in silhouette shapes, trotting (legs stepping, a bob); **Sir Kael** gets a gold plume and, when asked, the **Dawn banner** on a lance.

@@ eTown
**`eTown(t, dim)`**: Valemont's square: sky, a row of houses with roofs and windows, **bunting** strung between them (triangles along a sagging line, fluttering), and cobbles.

@@ eCrowd
**`eCrowd(t, cheer, still)`**: a row of townsfolk heads and shoulders at the front, bouncing when they cheer.

@@ ESCN
### The scenes

- **The storm breaks** (`estorm`): over three seconds the sky changes from storm to clear blue and a sun rises (`eEase`), the clouds thinning.
- **The wall of water** (`ewall`): the island under a blue sky, the great wave that surrounded it sinking back into the sea.
- **The parade** (`eparade`): the knights ride through the cheering square.
- **The claim** (`eclaim`): confetti falling in four colours as Kael declares victory.
- **The horn** (`ehorn`): the crowd goes still; Kael on his horse with his banner, and the sellsword walking in from the right to drop the Sky Dragon's horn, **crackling** with lightning.
- **The king** (`eking`): the throne room, pillars, and King Aldous asking how many eyes the dragon had (Kael says two; Zephyrion had three).
- **The flight** (`eflee`): Kael rides away, faster and faster (his position falls back as `t²`), facing the other way, and his **banner** is left lying in the mud.
- **Kneeling** (`ekneel`): candlelit hall, the five kneeling.
- **Each hero** (`ehero`): a background in the hero's colours, sparkles **spiralling** out around them (at golden-angle steps, `n × 2.4`, turning slowly, each drifting outward and fading), and the hero at four times size, breathing gently. Their lines: Garrick founds a company that never turns away the poor; Vesh is pardoned and caught in the treasury by noon (he still has Kael's medal); Ilse rebuilds her village; Morrow teaches at the academies that turned him away (the line changes if he's promoted, because of the hat); Senna's voices in the wind are mostly laughing now.
- **Bobby's farm** (`ehob`): a sunset over the homestead, the five gathered for supper. If you opened diners, the line mentions how many.
- **Closing the book** (`eclose`): Orren's book from the opening, its cover **swinging shut** over the pages (a widening rectangle drawn with smoothstep), then the closed book, titled THE FIVE, a true chronicle, by the same flickering candle.
- **The end** (`eend`): "The End", and then your journey's numbers fading in one after another.

@@ "for (const k of ORDER) ESCN['ehero_' + k] ="
A scene for each hero (`ehero_fighter` and so on), and the ending's scenes are merged into the opening's table so the same player runs both.

@@ endStats
**`endStats()`**: days on the road, party level, gold, diners opened, monsters defeated, the first five that apply.

@@ endingScript
**`endingScript()`**: the lines, made fresh each time because two depend on your game (Morrow's promotion and your diners). The last line holds (`hold`) until you tap.

@@ playEnding
**`playEnding(done)`**: runs the opening's player with these lines and a new heading.

@@ "'showOver',"
**After Zephyrion**: when the battle you won was against the Sky Dragon, the end screen's old "Thank you for playing" is removed, and continuing plays the ending first, marks it seen, then returns you to the world with a reminder that it's still yours to explore.

@@ "'drawOptions',"
**Options › About** gets "Watch the ending", once you've beaten the Sky Dragon.
