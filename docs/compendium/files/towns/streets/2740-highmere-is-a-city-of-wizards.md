---
title: Highmere, a city of wizards
summary: Version 3.226.1 dressed everyone in Highmere, in the streets, the inn and every shop, in a wizard's pointed hat and robes, by making wizard versions of their sprites on the fly.
shots: street_h_main street_h_lane inn_highmere
---
@@ ^
**`WIZ_COL`**: eight pairs of robe and hat colours. **`inHighmere()`**: is the current map Highmere or inside it (its inn, shops, houses: anything whose id mentions it, or whose town or parent is Highmere)?

@@ "const wizHash = s =>"
**`wizHash(s)`**: turns a name into a number, the classic way: start at 7 and for each character multiply by 31 and add its code (`>>> 0` keeps it a positive 32-bit integer). The same name always gives the same number, so each townsperson always gets the **same** colours and staff.

@@ wizOpts
**`wizOpts(gender, old, seed)`**: the figure kit options for a wizard version: robe colour and **wizard hat** colour from `WIZ_COL`; men get a full robe and, two times in three, a **staff**. Some of the person's own features are kept (a beard, an apron, a coat, a lute; a lute-player gets no staff, and someone in a coat keeps the coat rather than a robe). Baldness isn't kept: the hat covers it.

@@ wizKey
**`wizKey(k)`**: the wizard version of sprite `k`, made once and stored as `wz_<k>`. People who are already wizards (or kings, queens, Inkwell) and **dwarves** are left alone. The new sprite copies the original and registers its kit options (`TF_SPEC`), so the 3× detailed figure is drawn as a wizard.

@@ "const k0 = TF.kid;"
**Children's hats**: the figure kit's `kid` drawing is extended to add a little pointed hat (a brim, a cone bent over at the tip, a highlight and a gold band) when asked for.

@@ wizify
**`wizify(L)`**: swaps everyone in a people list to their wizard sprite.

@@ wizardsTick
**When to do it**: on entering any map (`enterInterior` calls `wizardsTick`), and every 300 milliseconds while you're in Highmere (a timer on the main loop's clock, `every`), to catch anyone added later, such as people who come out at night. Outside Highmere the check returns at once. The `busy` flag guards against overlapping runs, though in JavaScript's single thread a synchronous function can't overlap itself.

@@ "'folkSpr',"
**Street folk** (`folkSpr`, [[towns/streets/2580-living-coralhaven.js]]): in Highmere, a townsperson kind is built as a wizard too, with colours from its name.
