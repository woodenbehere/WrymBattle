---
title: Gear
summary: Every piece of starting-era equipment, who can wear it and what it gives; each hero's starting gear.
---
@@ ^
**`baseSlot(s)`**: the second accessory slot accepts the same items as the first, so `acc2` counts as `acc` when checking whether something fits (added in v3.95).

`ALLC` (all classes) and `MAGES` are lists used in the `who` field.

@@ "const GEAR = {"
**`GEAR`**: every piece of equipment by id. Each has:

- a name and its slot;
- who can wear it (`who`);
- what it adds: attack, strength, magic, defence, magic defence or speed;
- a price.

The lines follow the game's progress: Bronze, Iron, Silversteel and then named gear such as the Knight Sword and Royal Blade.

Some patterns are worth noticing:

- **Classes share weapons.** Staffs go to Ilse and Senna, rods to Morrow and Senna. Vesh can use a Silversteel Knife, and so can Garrick.
- **Robes are per class.** Each mage's best robe (White, Black and Sage Robe) belongs to them alone.
- **Accessories fit anyone**, and specialise: Power Ring (strength), Rune Bracer (magic), Speed Band, Angel Ring (both defences), and the Dragon Crest, a little of everything.

Later files add many more (`Object.assign(GEAR, …)`), and some can carry an element resisted (`res`) or immunity to status (`immune`).

@@ "const START_EQ = {"
**`START_EQ`**: what each hero wears at the start: Garrick a bronze sword and shield, Vesh a dagger, Ilse a staff, Morrow a rod and Senna a whip; leather caps all round; leather armour or cotton robes.
