# WrymBattle

**Drakes of Dusk and Dawn** (formerly Ember Wyrm): a 16-bit style charge-time battle game in the spirit of the classic 16-bit console RPGs, built as an installable Progressive Web App.

Play: https://woodenbehere.github.io/WrymBattle/

## The fight

Five heroes take on a dragon in two phases:

| Hero | Class | Special | Fury |
|---|---|---|---|
| Garrick | Fighter | Rage Strike, Guard | Meteor Cleave |
| Vesh | Thief | Steal, Plunder | Shadow Flurry |
| Ilse | Cleric | Mend, Mend All, Bulwark, Revive | Seraph's Grace |
| Morrow | Sorcerer | Flame, Frost, Thunder | Nova |
| Senna | Summoner | Undine, Sylph, Golem | Thalassa |

- **turn**: each hero's gauge fills by speed; when it is full, their command menu opens. Wait mode pauses gauges while you choose; Active mode does not.
- **Rows**: the back row halves physical damage dealt and taken. Magic ignores rows.
- **Fury**: the pink gauge fills as a hero takes damage (and when an ally falls).
- **World map**: beat the Ember Dragon and a top-down world map in classic 16-bit style opens, with animated water and surf, forests, mountains and deserts. Walk with the arrow keys or WASD, or press and hold on the map. Visit Ember Peak, Thornwick and Castle Valemont.
- **Random encounters**: Thornhares and Bog Slimes in the grasslands, Grave Wolves in the forest, Sand Rays in the desert, Stone Imps in the hills. Each has its own weaknesses, steals and drops. **Run** escapes most fights, and encounters can be turned off from the map menu.
- **Camp**: rest anywhere on the map to restore all HP and MP and revive fallen heroes. Party HP, MP and items carry over between battles.
- **Walkable towns**: Valemont Village and Thornwick are explorable on foot, with wandering townsfolk to talk to. Walk into a shop door to shop: weapons, armor, items, magic, and the inn.
- **Adventurers’ Guild**: in Valemont Village. Guildmaster Orla and the quest board offer bounties (Goblin Trouble, Wolf Pack, Ogre Bounty and more) that track your kills and pay gold, EXP and gear. Guild rank rises from Copper to Gold and unlocks bigger bounties. Check progress anywhere from the Quests menu.
- **Equipment**: five slots per hero (Weapon, Shield, Head, Body, Accessory) with class restrictions, stat comparisons in the shop, and an Optimize button on the Party screen.
- **Progression**: monsters give EXP and Gold. Heroes start at Lv 10 and grow with class-specific stats up to Lv 60. The magic shop teaches new spells (Greater Mend, Radiance, Blaze, Hailstorm, Thunderbolt, and the Glacia and Raijin summons).
- **Saving**: progress saves automatically in your browser once the Ember Dragon falls. Start over from the ? panel.
- **Group battles**: fights against up to four enemies, each with its own turn gauge and health bar. Pick a target from the menu (a cursor marks it on screen); summons hit every enemy.
- **Bestiary**: Thornhare, Goblin, Bog Slime, Grave Wolf, Mandrake, Dusk Bat, Sand Ray, Dune Scorpion, Stone Imp, Ash Salamander, the Hill Ogre, and the Vault Sentinel with its Ward Orbs.
- **Frostfang Peak**: a cave in the great mountain range leads into a three-floor dungeon (Frostfang Trail, Icy Ledges, Frozen Summit) with its own monsters: Frost Harpy, Crag Lizard, Snow Wisp, Rime Golem, Mountain Yeti and the Yeti Chieftain. At the top waits Frostfang, the Rime Dragon: an ice dragon weak to fire that absorbs ice and unleashes a telegraphed Blizzard.
- **The hidden valley**: deep in the island's great mountain range, ringed by peaks so only the airship can land, lie **Castle Arcanum**, home of the magi, and the village of **Highmere**. New spells (Grand Mend, Rebirth, Sunburst, Skyfall, and the summons Valgard and Emberwing), new items (Grand Potion, Greater Tonic, Grand Elixir) and crystal-tier gear.
- **The Isle of Aether**: speak with King Corvin and the magi gather in the Circle of Magi to raise a lost island in the northwest. A wall of storm clouds, rain and lightning surrounds it: fly the airship into the storm and it is hurled back. Only a ship of the sea can cross, so King Aldous's shipwrights build the **Eastern Port**: a pier running out over the water just east of Castle Valemont, with a sailing ship tied at the end. Walk out along the pier to board. On the main island the ship can only tie up at that pier; on the isle it can land on any beach.
- **Tower of Aether**: a hundred generated floors in five tiers (Cloud, Storm, Thunder, Star and Void) with tougher monsters as you climb, Colossus guardians on floors 25, 50 and 75, rare gear every twentieth floor, waystones every tenth floor (tap one three times until it blazes purple to return to the first floor), and **Zephyrion, the Sky Dragon** at the top.
- **Day and night**: a day passes in about six minutes, with dusk, a deep blue night and dawn on the world map and in towns. The time shows in the menu. Inns, tents and beds wake the party at 6:00.
- **Sky and weather**: the top-left icon shows the sun by day and the moon by night, with a 15-day cycle of moon phases; a weather icon sits beside it (tap for the time, weather, moon phase and day). Weather drifts between clear, cloudy, rain and storms: cloud shadows sweep across the ground, rain falls, storms flash with lightning, and battles out in the field show the rain and the dark.
- **Monsters by time and weather**: rain brings Rain Toads and slimes; storms bring Thunderbirds; cloudy days bring out bats. Encounters are a little more frequent at night and in storms.
- **Night monsters**: after dark every area's monsters give way to night forms, about twice as tough (double HP and damage, two and a half times the EXP and gil): Night Goblins, Moonfang Wolves, Vampire Bats, Gloom Imps, Night Ogres, Ghost Wisps and so on, up to the far isles' Night Basilisks and Elder Nightmares. Thornhares sleep. New classes roam only at night: **Night Wraiths**, **Night Gargoyles**, **Moon Moths** and the **big cats**: Shadow Panther (forest), Night Tiger (grass and forest), Dusk Lion (grass, sand and desert), Moon Lynx (hills and shore), Sabertooth (hills) and Cinder Jaguar (the ash fields). On the far isles they're Tide cats (Coralhaven's isle) and Storm cats (the Storm Isles). Night monsters have **MP** (a blue bar under their HP) and cast basic spells: Flame, Frost, Thunder, Torrent, Drain, Poison, Confuse and Cure on a hurt ally. When their MP runs out, they only fight; Mana Siphon drains it. Blood Moon nights on the main isle still belong to the dead.
- **Blood Moon**: every other full moon (day 9, then every 30 days, about every 3 hours of play) rises red. Zombies, Ghouls and Zombie Knights (weak to fire and holy) swarm the open land at two and a half times the usual rate. Valemont’s portcullis drops and Thornwick bars its gates until dawn (you can still leave), with the dead shambling outside. The magi of Castle Arcanum stand on the peaks around their valley casting Radiance, and their golden barrier, visible on the world map, keeps the valley free of the dead. The sky icon counts down the last week.
- **The Blood Moon Hunt**: in the week before a Blood Moon, King Aldous, King Durgan or King Corvin offers the hunt. Report to any king after dawn: 5 dead earns 3,000 G and 2 Elixirs, 15 earns 8,000 G and 2 Grand Elixirs, 30 earns 20,000 G and the Sunlit Charm, 50 earns 40,000 G and Dawnbringer (a 100-attack sword for the fighter). Repeat hunts pay extra gold in place of gear you already have.
- **Vesh's night work**: sleep at an inn after dark and Vesh can slip out alone. He can't leave town, and must be back by dawn. Houses are locked (a lockpicking minigame: tap when the pick is in the gold) and their owners asleep: walking near them wakes them, so learn to **Sneak**. Guards with lanterns patrol the streets; get too close and Vesh drops his loot and runs. Stolen goods sell to the fence. Whenever Vesh steps out onto the street (from the inn, a house or the guild), any guard close by moves off to the far end of their beat, and the guards can't spot him for a couple of seconds while he gets his bearings.
- **Thieves' guilds**: a hidden trapdoor in Valemont Village, Thornwick, Ironhold and Highmere appears only at night. Each guild master (Silk, Old Mags, Grubb Ironfingers and Whisper) gives a quest; ranks go Footpad, Cutpurse, Shadow, Ninja. The trainer Rook teaches Backstab, Pickpocket, Shuriken and Shadowbind, and the last quest makes Vesh a **Ninja** with Katon, Suiton and Raiton and the Kotetsu blade.
- **Fishing**: while sailing, schools of fish ripple on the water. Sail up to one and choose **Fish** to switch to an underwater side view with Vesh at the rail. Tap the water to cast, hold **Reel** (or hold the screen) to work the lure, keep still while a fish nibbles, then tap **HOOK!** when it bites. Landing it is a tug of war: reel while it rests, ease off while it thrashes, or the line snaps. Twelve kinds of fish, from Silver Sardines to the legendary Aether Sea Serpent near the isle; bigger fish fight harder. Snag chests on the seabed for gold, items, and magic armor found nowhere else (Tidecaller Robe, Pearl Crown, Siren’s Pendant).
- **Old Gill and the Fish Book**: Old Gill at the Adventurers’ Guild buys your catch and rewards new kinds with a Sturdy Line, a Master Reel, Grand Elixirs and the Kingfisher Ring. The Fish Book (in the menu once you have a ship) logs every kind with its count, largest size and the date it was caught.
- **Status ailments**: monsters can poison (HP drains over time), petrify (the hero is out of the fight until cured; if the whole party turns to stone, the battle is lost) and confuse (the hero attacks at random, sometimes an ally). Antidotes, Stonebalm and Remedies cure them, as do the Heal spell and the monk's Purification. Confusion wears off when a battle ends; poison (which also drains HP as you walk) and stone last until cured, or until you rest at an inn or camp. The Warding Sash accessory blocks them all.
- **Magic and items outside battle**: open **Party** on the map or in towns and dungeons to cast healing magic (Mend, Greater Mend, Grand Mend, Mend All, Heal, Revive, Rebirth, Sylph, Emberwing), cast Exit inside any dungeon, castle or town, and use potions, ethers, feathers, elixirs and status cures.
- **New magic**: Heal and Exit (warps the party out of any dungeon, castle or town to the world map; tap Exit twice to confirm) at Valemont's magic shop. Ironhold's Rune Hall adds Blight, Firestorm, Glacier, Stormcall, and the summons Pyralis, Gaian and Drakonis.
- **Knightly arts and thief tricks**: Ironhold's Training Hall teaches the Fighter Inner Focus, Shield Bash (heavy hit that knocks the enemy's turn back), Smite (holy light on one enemy, full power from the back row), Consecration (holy damage to every enemy), Purification and Martyr's Grace (revive an ally at the cost of 15% of his own HP) and the Thief Smoke Bomb, Twin Strike, Venom Edge and Assassinate. Auto battle and habits use all of them.
- **Deepdelve Mine**: sealed by royal order until you finish King Aldous's Hill Ogre quest and defeat Frostfang. Then a mine shaft on the northernmost cape drops five levels (Deepdelve Mine, Crystal Galleries, the Old Sky Road, Fungal Hollow, the Magma Depths) to **Ironhold**, the dwarf city. New monsters: Deep Crawler, Burrow Mole, Crystal Spider, Gloom Shade and Magma Slug. At the bottom of the fifth level coils **Gravemaw, the Earth Dragon**, which has walled the dwarves in: a full dragon fight with Rockfall, a petrifying glare and a telegraphed Landslide. It is weak to water and ice and absorbs earth (Gaian). Rescue Hilde the crystal-cutter, and read the Sky Folk's tablets along the Old Sky Road.
- **Ironhold**: freed once Gravemaw falls. The **Royal Hall** holds the throne room of King Durgan and Queen Sigrun, the royal bedchamber and a treasury. In gratitude, the King and Queen reveal the secret of the airship. Also in the city: the dwarven forge and armory (Dwarven Axe, Shadow Edge, Runic Staff, Magma Rod, Dragonbone Whip, Adamant gear), an item shop, an inn, murals, and Elder Thrain's tale of the lost airship. Lifts connect the city to the mine entrance.
- **The airship Aurora**: after the royal audience, Forgemaster Brannoc blasts the old Sky Road open with powder ground from Gravemaw's Earthheart. The Aurora rises to the surface beside the mine. Walk aboard to fly anywhere on the world map, over sea and mountains, with no random battles; choose **Land** to set down on open ground.
- **Resting**: inns, guest beds, tents and the Aurora's bunks offer sleep until morning or until nightfall. Nobody can sleep under a Blood Moon.
- **Town hours**: shops close at dusk (19:00) and reopen at dawn (6:00); the townsfolk of Valemont, Thornwick, Ironhold and Highmere head home, leaving only the guards. The thieves' trainer and the Aurora's stores keep night hours.
- **Night work**: while Vesh is out alone at night, the minimap is hidden. He has to learn the streets by eye.
- **The thieves' sign**: the first time Vesh finds a guild, the doorman shows him a three-gesture sign. Every visit after, he must make it in order at the door, or he's thrown back out through the trapdoor.
- **Sky window**: the top-left window shows the sun rising and setting across the sky, and at night the moon crossing it in its current phase (red under a Blood Moon). Tap it for the time, weather and moon.
- **Sea battles**: sailing the ship brings random encounters (Encounters toggle applies; none near land or the whirlpool), fought on the ship's deck over open water. By day: Sea Serpents, Giant Crabs, Storm Harpies and Reefkin Chiefs; by night, under a dark sky: Krakens, Ghost Pirates, Abyssal Anglers and Sirens. Difficulty rises with distance from the Eastern Port pier: within 10 leagues they're at 40% strength, out to 24 leagues at 70%, and beyond that at full strength (up to 28,000 HP and 1,350-damage hits), with EXP and gold scaling to match. Most absorb water and fear thunder.
- **Fishing weather**: the fishing scene shows night, stars and the moon, clouds, rain and storms. Schools are bigger and more frequent, and fish chase the lure more eagerly, in the rain and in the nights around the full moon.
- **The far isles**: two new islands, reached by ship (which can land on any of their beaches) or by airship.
  - **Coralhaven** on the Coral Reach (southwest) and **Stormhaven** on the Storm Isles (northeast). Coralhaven sits on its island's east shore beside its own pier, the **Coralhaven Docks**: steer the ship into the pier to tie up, and a boardwalk leads to the town gate. Each town has weapon, armor, item and magic shops with new endgame gear (Coral Blade, Coral Kris, Tide Staff, Coral Mail, Nautilus Helm; Storm Edge, Storm Rod, Gale Whip, Thunder Shield, Storm Crown, Gale Cape), an inn, a guild hall with the quest board, two houses, and a hidden thieves' guild. Their masters, Madame Brine and The Gale, give a Ninja the Shadowfang and the Night Veil.
  - Their monsters are the deadliest in the realm: Basilisks, Krakenlings and Abyss Walkers on the Coral Reach; Wyverns, Ironclads and Nightmares on the Storm Isles.
- **Maelstrom, the Water Dragon**: sleeps in a great whirlpool in the far southeast sea. Sail close and the current drags the ship into its eye. It absorbs water, fears thunder, and heals itself with the tide. Until Maelstrom falls, a wall of seawater seals the Tower of Aether. Saves that had already entered the tower are not locked out. Victory brings the Maelstrom Ring, 3 Grand Elixirs, 15,000 EXP and 30,000 G.
- **Seasons**: every three moons (45 days) the season turns, starting in Fall: Fall, Winter, Spring, Summer, then a new year. Fall has drifting leaves and an amber cast, Winter whitens the land and brings snow and blizzards instead of rain, Spring has blossom petals, Summer a warm glow. The sky window, Journal and Homestead all show the season.
- **The Homestead**: a farmhouse a few leagues north of Castle Valemont. Old Hob greets you and sells seed.
  - **Fields**: 24 plots to start (48 and 72 with land clearing). Stand on a plot to **Till**, **Plant**, **Water**, **Harvest** or **Clear** it, or use Till all, Plant all tilled, Water all and Harvest all.
  - **Growing**: crops grow one day for each day they're watered (rain counts). Each has a season, and planted crops wither when the season turns. Crows eat a crop now and then unless you build a scarecrow.
  - **Crops**: Spring turnip, potato and strawberry; Summer tomato, corn and melon; Fall carrot, wheat and pumpkin; Winter snowroot and frostberry.
  - **Animals**: a Chicken Coop houses up to 6 chickens (eggs daily); a Barn houses up to 4 cows (milk daily) or sheep (wool every other day). Their goods appear in your crates each morning. Old Hob buys animals back for 60% of their price from the Animals tab.
  - **Buildings**: Coop, Barn, Well (sits just below the field and waters every planted plot each morning, and anything you plant, automatically), Scarecrow, two rounds of land clearing, a **Greenhouse** and a **Greenhouse Well**.
  - **The greenhouse** is a real indoor growing room: walk through its door to a glass hall of 288 beds (four times the fully cleared field). Till, plant, water and harvest there exactly as outside. Any seed grows in any season and nothing withers, and Old Hob sells every seed once it stands (out-of-season seeds can only be planted inside). Rain doesn't reach the beds, so water them by hand or buy the **Greenhouse Well** (5,000 G), a pump well inside that waters every bed each morning. The outdoor field always follows the seasons.
  - **The farmhouse**: walk in through the front door. Inside are a bed (a free rest), a hearth, and a side table with the latest **Valemont Home Goods Catalog**.
  - **Mail order**: browse the catalog inside or at the red **mailbox** outside, mark what you want (+ and −), then mail the order from the mailbox. It arrives the next morning as **boxes stacked by the farmhouse**; walk into them to carry everything inside.
  - **Decorating**: face an open spot on the floor and choose **Place furniture**; face a piece (or stand on a rug) and choose **Pick up** to move it. Pieces include an oak table, rocking chair, bookshelf, potted fern, sunflower, brass lamp, dresser, grandfather clock (tells the time), fish tank, armor stand, piano, a carved dragon trophy, and three rugs you can walk on.
  - **Auto-arrange**: inside the farmhouse, Auto-arrange lays out every piece (placed or in storage): trophy, piano, shelves, dresser, clock, tank and armor along the walls, tables with their chairs in a dining corner, plants and lamps in the corners, rugs under the tables and in the open, and a clear aisle from the door to the hearth.
  - **Journal: Homestead tab**: the season and days left in it, a **harvest schedule** grouping every planted crop by kind and place (field or greenhouse) with the day it will be ready, plots needing water today, and a warning for field crops that will wither before they ripen; field and greenhouse space, seeds in storage, animals and their daily income, goods waiting in the crates, total homestead earnings, crops harvested, buildings, and farmhouse furniture.
  - **Selling**: drop goods in the shipping bin, or use the Sell tab of the Homestead menu. The farmhouse bed is a free rest.
- **Mine lift**: every level of Deepdelve Mine, and Ironhold, has a lift cage near its entrance. Walk into it to ride to any level you've already reached (Ironhold once Gravemaw is slain).
- **Ironhold homes**: an Upper Ward of four houses flanks the airship bay, and another home sits on the south lane, all open to Vesh's night work.
- **Class advancement**: each hero has a second class with a new look, stronger stats and a signature skill.
  - **Paladin** (Garrick): reach level 20 and slay the Hill Ogre, then speak to King Aldous to take the **Oath of Light** against the Black Knight. +10 strength, +1 speed, +10 defense, +8 magic defense, 48 MP, white-and-gold plate, **Holy Blade** (a holy sword stroke at full power from either row) and **Lay on Hands** (16 MP: restore half an ally's HP and cure ailments, in battle or on the field).
  - **Ninja** (Vesh): via the thieves' guilds as before; now he wears a ninja outfit.
  - **Master Summoner** (Senna, Drakonis, level 20): once the isle is raised, Queen Elowen of Castle Arcanum holds the **Rite of Mastery** against the Spirit Warden. More magic and +60 MP, new robes, and **Bastion** (holy judgment on every enemy).
  - **High Cleric** (Ilse): Coralhaven, on the southwest isle, now has a church, the **Chapel of the Tide**, with a steeple, a rose window and stained glass. Inside, a gold tabernacle stands against the back wall directly behind the altar, with a red sanctuary lamp burning beside it. A confessional stands at the back, with a line of townsfolk waiting in the back pew by day, and the **holy water font** just inside the door, on the left, fully restores the party's HP and MP and cures every ailment. Outside, a rose garden with a small statue of Mary sits to the right of the church door. Once Ilse knows Grand Mend and is level 20, stay a night at the Coralhaven inn: she wakes alone in the chapel, where the **Seraph of the Tide** explains a High Cleric's duties (mend what is broken, shelter the weak, speak the truth) and puts her through five questions of conscience: mercy, need, honesty, humility and grief. Answer every one as a true healer would and she becomes a High Cleric (more magic, magic defense and +60 MP, new robes, and **Benediction**: fully heal and cleanse the party, also usable from the Party screen). Miss one and she wakes at the inn; she can try again any night. By day, Sister Marisol tends the chapel.
  - **Archmage** (Morrow): won in **Gloamhollow**, below. Gives more magic and +60 MP, a new robe and **Oblivion** (raw magic on every enemy).
- **Gloamhollow**: a chasm on the Storm Isles, a short walk from Stormhaven. Only the airship can go down: fly directly over it and choose **Descend**. The Aurora lands in an underground city where everyone is a sorcerer and every house is an A-frame shaped like a wizard's hat. There is no thieves' guild. Talk to the Aurora to take off again.
  - **Shops**: wood weapons (Witchwood Rod, Ebony Staff, Gnarled Wand), cloth armor (Nightweave Robe, Pointed Hat, Shadow Sash), an item shop heavy on Mana Tonics, and the Hall of Whispers, where any magic user can learn **Mana Siphon** (drain MP from an enemy; level 30) and **Wall** (each ally reflects the next three spells back at the caster; level 35). Auto battle casts Wall when enemies use magic and Mana Siphon when MP runs low. Shops never close.
  - **The Depths**: the Gatekeeper lets only magic users through, and only with no metal armor (crowns, helms, mail and shields). Garrick and Vesh wait in town and rejoin when you come back up. Twenty floors, each harder than the last; rune circles on floors 5, 10, 15 and 20 return you to town, and the Gatekeeper can send you back to the deepest one you've reached.
  - **Thrift Ring**: three rings lie in chests on floors 6, 12 and 18. While one is equipped, every spell costs 1 MP.
  - **King Nocturne**: the King of Gloamhollow waits on floor 20. He has 240,000 HP and casts Doomfire, Abyssal Sunburst and Night Oblivion; almost everything he throws is a spell, so Wall turns his power back on him. He is weak to holy. Beat him and Morrow becomes a Archmage, and you win the Night King's Hat and 40,000 gold.
  - Trials are like the Aurora's simulator: no EXP or gold, and the party is restored whether you win or lose, so you can retry as often as you like.
- **Party menu**: laid out like a classic 16-bit RPG menu: each hero's portrait, name, class, LV, HP and MP down the left; Item, Skills, Equip, Status, Journal, Quests, Save and Close down the right, with boxes for time played, steps and gold. Tap a hero, then a command.
  - **Item**: Use / Arrange (by type, A–Z or most held) / Gear tabs, a description box with the count, and a two-column list. Tap an item to read it, tap again (or Use) to pick who it's for. A **Tent** is used from here to camp: on the world map (not while aboard a ship) or at a dungeon save circle.
  - **Skills**: description box with the MP cost, the hero's portrait and LV/HP/MP, and the skill list (bright skills work outside battle). Tap to read, tap again or Cast to use.
  - **Equip**: Equip / Optimum / Remove / Empty; the slots with the hero beside them; tap a slot, then a piece to see every stat change (green up, red down), and tap it again to equip.
  - **Status**: portrait, LV/HP/MP, EXP and EXP to the next level, condition, battle commands, all stats in two columns, and equipment.
  - ◀ ▶ switch heroes on every screen, and Back returns to the party menu.
  - **Journal**: the page fills the left side and its sections (Stats, Homestead, Bestiary, Items, Fish Book, Notes) are picked from the list on the right.
- **Journal** (from the menu): **Stats** (time played, days passed, steps on foot, leagues sailed and flown, battles won, lost and fled, monsters slain, gold on hand, earned and spent, chests opened, fish caught, Blood Moon Hunt best, thieves' rank and sign, party levels), a **Bestiary** of everything slain (with HP and weaknesses) and seen, **Items** collected and used or sold plus gear collected, the **Fish Book**, and **Notes** you can type that are kept with the save. Counting starts with this version, so older saves begin their tallies from zero.
- **Save slots**: three save files. Save to any slot (overwriting another game takes a second tap), load any slot, or start a new game in an empty one. Each slot shows level, day, time played, gold and when it was saved. The game keeps autosaving to the slot you're playing, and existing saves become slot 1.
- **Minimap**: in dungeons (the mountain trail, Deepdelve Mine and the Tower of Aether) the minimap starts dark and fills in as you explore, and each floor remembers what you've seen. Tap × on the minimap to close it and see more of the screen; a round **M** button brings it back.
- **Full view**: on the world map, choose Full view to hide the menus and zoom the map out, so you see far more of the world (twice as far by default; tap **View** to switch between 2×, 3× and 1.5×) while walking, sailing or flying. Tap ✕ Menu or press Esc to bring them back. Battles always play at normal size: full view steps aside when a fight starts and returns when you're back on the map.
- **Aboard the Aurora**: while flying, choose **Explore the ship** to walk her decks. The **top deck** has the helm, masts, cargo and crew; a hatch leads **below deck** to the crew quarters (rest in a bunk to restore all HP and MP and cure ailments), Quartermaster Hilde's stores (potions through Grand Potions, ethers, remedies, feathers and tents), and the **training room**. There, the **Battle Simulator** crystal conjures any creature the party has fought, one to three at a time. Simulations give no EXP, gold, items or bounty kills, and the party can't truly fall: when the bout ends, won, lost or fled, everyone is restored to exactly how they started, items included. Walk into the wheel or choose **Take the helm** to fly on.
- **Save circles**: glowing safe spots in the dungeon that save your progress, allow Tent camping, and are where you wake if the party falls.
- **Mountain side quests**: return Brom the miner's lucky pickaxe, rescue the climber Kessa from behind the Yeti Chieftain, and gather three Frost Lilies for Hermit Oswin's Frost Ward (halves ice damage).
- **Castle grounds**: a stone wall surrounds Castle Valemont and Valemont Village. A clear road runs from the south gate straight to the castle, with the village on both sides.
- **Mini-map**: a map of the world (or the castle, when inside) sits in the top-right corner. Tap it to enlarge.
- **Castle Valemont**: walk inside to meet King Aldous and Queen Mirelle in the throne room, rest in the guest rooms, loot the armory, and earn the Royal Key by slaying the Hill Ogre. The vault is locked, guarded by Captain Brann, and protected by an ancient sentinel.
- **Auto battle**: the Auto button hands any heroes you choose to the AI, using one of four strategies (All-Out Attack, Balanced, Protect Allies, Save MP). Each hero can also get a habit, such as Thief: Always Plunder, that overrides the strategy whenever it can.
- **Phase 2**: the Ember Dragon becomes the Molten Dragon. Its elemental weaknesses change and it gains row-targeting attacks.

## Install

Open the play link on a phone or in Chrome/Edge, then use **Add to Home Screen** (iOS Safari: Share → Add to Home Screen). After the first load, it works offline. To force the newest version, tap the version number in the footer twice.

## Files

- `index.html`: the whole game (canvas renderer, battle logic, UI)
- `manifest.webmanifest`: PWA metadata
- `sw.js`: service worker for offline play. When you change files, bump `VERSION` here and `APP_VERSION` (plus the footer button text) in `index.html`.
- `icons/`: app icons

To run locally, serve the folder over HTTP (for example `python3 -m http.server`) and open `http://localhost:8000`. Service workers don't run from `file://`.

## Rows

Open the main menu and double-tap a hero to move them between the front row and the back row. Back-row heroes' portraits shift to the right and say "Back row". Back-row heroes take and deal half physical damage. During a battle, use the Row command instead.

## Touch view

The game starts in a full-screen touch view made for phones (turn the phone sideways for the biggest picture). The menus and party list are hidden. Switch to the classic layout under Options → Display, or with **Classic view** in the action ring; your choice is remembered.

- **Walking:** hold anywhere on the left half of the screen and drag. A faint thumb stick appears under your thumb.
- **Actions:** tap the right half for a ring of actions: Party, Journal and whatever applies where you are (Leave, Camp, Fish, Land and so on), plus Full screen, Help and **Classic view** to switch back. Menus open as usual and closing them returns to the touch view.
- **Battles:** when a hero's turn comes, they step out to the front and center of the party and a full ring of commands opens around them; they walk back into line once they act. To simply attack, skip the ring and tap an enemy: that hero uses Fight on it. Magic, Skill and Item lists open as a second ring around the hero (an inner and outer loop when long, with More › to page; spells you can't afford are dimmed, and items you have none of are left out). To choose who an attack, spell or item is for, tap that enemy or hero. With a single-target attack spell (Flame, Frost, Thunder, Blight and the like), triple-tap empty space instead to spread it across every enemy; the damage is split evenly between them. Tap another glowing hero to switch who acts; Wait/Active and Auto are in the top-right corner.
- **Zoom:** on the world map, a magnifying glass sits under the mini map. Tap it to cycle the view through 1×, 1.5×, 2× and 3× zoomed out; your choice is remembered and towns, dungeons and battles stay at normal size.
- **Battle corner:** in the top-right of every battle, the **Auto** button sits on top: tap it to switch between auto (it shows how many heroes are on auto) and **Manual**, or press and hold it to open the auto-battle settings. Below it, a **Wait** button: tap it to switch to **Active** (gauges keep filling while you choose) and back.
- **Bars:** trailing off the lower right of each hero, HP (green, turning yellow and red), MP (blue), Fury (pink, pulsing when ready) and the turn gauge (gold).

## Options

Open the menu (Party) and choose **Options**:

- **Battle:** Manual or Auto control, the auto strategy (All-out Attack, Balanced, Protect Allies, Save MP), which heroes fight on auto and each one's habit, and Wait or Active mode. These are remembered between visits.
- **Gameplay:** random encounters on or off, and show or hide the mini map.
- **Display:** Classic or Touch interface, and full screen where the browser supports it.
- **Text size** (under Display): Small, Medium, Large or Extra large, set all at once or separately for battle and command menus, battle info (spell names, targeting prompts, Victory and Defeat cards), speech, pop-up messages, and menu screens. Remembered on this device.
- **About:** the version (tap it twice to update), How to play, Parden Web Apps, and email and donate links.

## Title screen

The game opens on a title screen: two dragons face each other above the name on a black background, with **Start** and **Continue** below, Parden Web Apps 2026 at the bottom, and the version under that (tap it twice to update).

- **Start** begins a new game in the first empty save slot. If all three slots are full, tap it twice; the slot you were playing is replaced once you beat the wyrm.
- **Continue** loads your most recently saved game and shows its slot, level and location. It is greyed out until you have a save.

## Clearing a save

In **Save & Load**, each saved slot has a **Clear** button. To make sure it never happens by accident, it takes three taps: the first warns you, the second asks once more, and the third deletes the slot. Waiting four seconds or tapping anything else cancels. Clearing the slot you are playing returns you to the title screen.

## Summon entrances

When Senna summons, the screen darkens and the summon itself appears before its attack: Undine rises from a whirlpool, Sylph flutters in, Golem drops from the sky, Glacia forms out of snow, Raijin arrives in a lightning flash, Pyralis bursts from flame, Gaian breaks out of the ground, Valgard gallops in, Emberwing and Drakonis swoop down, Bastion rises over the horizon, and Thalassa (Senna's Fury) breaches from the waves. Attack summons appear over the enemies; Sylph, Golem and Emberwing appear on the party's side. The full entrance (about 1.5 seconds) plays the first time each summon is called in a battle, then a quick flash after that. Tap to skip.

## Inkwell

Inkwell, a little scribe in a navy robe with an ink-pot hat, round spectacles and a quill, stands near the entrance of every town during the day (he heads home at dusk with the townsfolk, 7 PM, and is back at 6 AM): Valemont Village, the port town, Ironhold, Highmere, Coralhaven, Stormhaven and Gloamhollow. Talk to him to rename any hero (up to 8 letters, numbers, spaces, hyphens or apostrophes). Tap a hero's original name to restore it. New names are kept in that save slot and are used everywhere: battle, menus, the party list, and all story dialogue, messages and help text. Two heroes can't share a name, and a hero can't take another hero's original name.

## Sylph

Senna's Sylph casts four spells on the whole party: **Mend** (heals HP), **Haste** (turn gauges fill 50% faster for 30 seconds), **Spellguard** (magic damage taken is cut by 40% for 30 seconds) and **Renew** (restores 4% of max HP every 2 seconds for 30 seconds). They show as HASTE, SHELL and REGEN tags in the party list and end if a hero is knocked out.

Ilse can also learn **Spellguard** (16 MP, one ally; from Lv 12, 1,500 G) and **Renew** (22 MP, one ally; from Lv 18, 2,600 G). Spellguard is sold at Ironhold's Rune Hall, Highmere's Spellhouse, Coralhaven's Reef Library and Stormhaven's Thunder Spire; Renew at the last three.

## Enemy bars

Each enemy's name and HP bar sit right under it in battle. The big dragon bosses keep their bar in the top-left corner.


## Camping
Pitching a Tent (on the world map or at a dungeon save circle) plays a 5½-second campfire scene, one of five picked at random:
- **Supper**: the party gathers around the campfire while Garrick turns a boar on a spit over a cooking fire with Vesh waiting nearby, and Morrow launches magical fireworks.
- **Stargazing**: the party lies back to watch falling stars while Senna traces a constellation.
- **Song**: Vesh strums a lute by the fire, with notes drifting up and fireflies around.
- **Night watch**: the others sleep in bedrolls while Garrick walks the camp with a lantern and an owl watches.
- **Sparring**: Garrick and Vesh spar by the firelight; Ilse cheers, Morrow reads a glowing tome and Senna's wisps circle her.

In touch view, the world map's action ring has a **Camp** button showing how many Tents you carry (it's hidden while aboard a ship or airship). In dungeons it appears while you stand on a save circle.

## Change log
Options › About › **Change log** lists every version, newest first, with the date and time and a short description. The list is built from the git history: before each release run `python3 tools/changelog.py vX.Y.Z "what changed"` to rebuild it with the new entry.

## Original names (v3.48)
To make the game its own, every spell, summon, item, class and the currency now has an original name (save files keep working; only the names shown changed). Mend / Greater Mend / Grand Mend; Blaze and Firestorm; Hailstorm and Glacier; Thunderbolt and Stormcall; Radiance, Sunburst, Skyfall, Oblivion, Blight, Rebirth, Renew, Bulwark, Spellguard, Mana Siphon; the summons Pyralis, Gaian, Drakonis, Valgard, Emberwing, Bastion and Thalassa; Greater and Grand Potions, Mana Tonics, Grand Elixirs, Life Feathers, Stonebalm, the Warding Sash, Thrift Rings and Silversteel gear; the Cleric and High Cleric, the Sorcerer and Archmage; the Fury gauge; and gold. `tools/rename.py` holds the full list.

## Save backup
Saves live in the phone's browser storage, so uninstalling the app or clearing its data erases them. **Options › Gameplay › Save backup** writes every save slot and setting to a small file (`ember-wyrm-backup-YYYY-MM-DD.json`): **Share…** sends it straight to Google Drive, Gmail or Messages (where the phone supports it), **Download** puts it in Downloads. **Restore from backup** loads a file and replaces the saves on the device after you confirm. On a fresh install the title screen shows **Restore a saved-game backup** under Start and Continue. If you haven't backed up in two weeks, the game reminds you once every few days when you continue.


## The name (v3.50)
The game is now **Drakes of Dusk and Dawn**, and the five wyrms are dragons: the Ember Dragon (Molten Dragon), Frostfang the Rime Dragon, Gravemaw the Earth Dragon, Maelstrom the Water Dragon and Zephyrion the Sky Dragon. Save files, the web address and the repo name are unchanged.

## The opening (v3.51)
Starting a new game plays the chronicle of **Orren Vael**, archivist of Castle Arcanum: eleven parchment-toned scenes with typed narration. The Dawn Ballad says Sir Kael and the Knights of the Dawn slew the five dragons and ended the Long Dusk; Orren sets down what really happened (the Sky Folk fleet, the dragons waking, the five forgotten heroes) and the last scene fades into color at the foot of Ember Peak before the Ember Dragon fight. Tap to advance (it also advances on its own), or Skip. Watch it again from Options › About › The opening.

## Auto battle: spread spells (v3.54)
The auto-battle settings have **Cast attack spells on all enemies**: Never, 3 or more enemies, or 2 or more enemies. When it applies, a hero on auto casts single-target attack spells (Flame, Blaze, Thunder and the like) on every enemy at once with the damage split between them, the same as triple-tapping empty space by hand. Healing and support spells are unaffected. The choice is saved with your other auto settings.

## Quest tracker (v3.55)
On the world map, a **Quests** panel sits under the sun/moon icon. Tap the **−/+** to collapse or expand it (the game remembers). It lists the main-story goal (from the Ember Dragon to Zephyrion) and every active guild bounty with its count, like "Goblin Trouble 3/5", or a green **Turn in** once it's done. Tap a bounty to open the Quests list. It hides in battles, menus, towns and while camping.

## Spell groups (v3.56, touch view)
In battle, Ilse's and Morrow's magic opens in two steps. Tapping White Magic shows a ring of **Healing** (Mend, Mend All, Revive, Renew, Rebirth…), **Attack** (Radiance, Mana Siphon) and **Status** (Bulwark, Spellguard, Heal, Wall); Morrow's Black Magic shows **Fire**, **Ice**, **Lightning** and **Arcane** (Blight, Sunburst, Skyfall, Oblivion, Mana Siphon, Wall). Each group shows how many spells it holds; tap one for its spells, or ‹ Back to return to the groups. Groups with no spells yet don't appear, and if a hero knows spells from only one group the step is skipped.

## Throw a stone (v3.57)
On Vesh's solo nights, **Throw stone** (in the night menu and the touch action ring) tosses a stone a few tiles the way he last moved. Every guard within about nine tiles of where it lands walks over to check the sound (a yellow **?** floats over their heads), looks around for a few seconds, then walks back to their beat. Use it to pull guards away from a door before slipping in. A stone that lands near a house can stir light sleepers, and Vesh needs a couple of seconds to find another.

The Equip screen's hero card no longer overlaps the gear names: when long names or large menu text leave no room beside the list, the card moves below it.

## Dungeon camps (v3.58)
A Tent pitched on a dungeon's save circle plays a camp scene built for that place: an ice cave with icicles and frosty breath on Frostfang Trail and the Icy Ledges; a windblown summit at the top; timber supports, a swaying lantern and an ore cart in Deepdelve; glowing crystal clusters in the Crystal Galleries; glowing Sky Folk carvings and a carved airship on the Old Sky Road; giant glowing mushrooms and drifting spores in the Fungal Hollow; a lava river and rising embers in the Magma Depths; the Tower of Aether's open arches showing its tier (clouds, storm, thunder, stars, the void); and violet flames among pointed roofs in Gloamhollow's Depths. A line about the place appears with the "Rested and ready" message afterward.

## Warp (v3.59)
Morrow can buy **Warp** (2,500 G, 30 MP) at the Valemont magic shop. Cast it from Party › Magic on the world map or inside a town: pick any town the party has visited (Valemont Village, Thornwick, Highmere, Coralhaven, Stormhaven or the Homestead) and the party arrives there in a swirl of blue light. Walking out of the town puts you beside it on the world map. It can't be cast aboard a ship or the airship, in dungeons (that's Ilse's Exit), or on Vesh's solo nights. Your ship stays where you left it, so warp back to it when you need it. Valemont Village counts as visited from the start; other towns are added the first time you enter them after this update.

## Mine battles (v3.60)
Battles inside Deepdelve now look like the level you're fighting on: timber supports, a hanging lantern, rails and broken ore carts on the first level; walls of glowing cyan and violet crystals (and a cart full of them) in the Crystal Galleries; glowing Sky Folk carvings over the rails on the Old Sky Road; giant glowing mushrooms and a cart of spores in the Fungal Hollow; and a lava river, glowing cracks and a scorched cart in the Magma Depths. Crystals, lanterns and mushrooms softly pulse with light, and crystal tips glint. Gravemaw keeps his own arena.

## Ironhold's guild hall (v3.62)
A guild hall now stands in Ironhold's southeast corner (gold-brown roof, crossed-swords sign). Guildmaster Torva posts a deep-tunnel board of nine tougher, better-paying bounties: Tunnel Crawlers, Undermined (Burrow Moles), Crystal Thieves (Crystal Spiders, Bronze), Shades on the Sky Road (Bronze), Yeti Hunt (Bronze, Frost Ward), Molten Menace (Magma Slugs, Silver, Magus Ring), Rogue Golems (Silver, Giant's Belt), Night Prowlers (Shadow Panthers at night, Silver) and The Dusk Lions (Gold: 9,000 G, two Grand Elixirs and the Hero's Ring). Ironhold bounties are accepted only at Ironhold's board and surface ones only in Valemont; finished bounties can be claimed at either hall, and all of them count toward guild rank. Master Bryn now stands beside the Training Hall door.

## Choosing what the tracker shows (v3.63)
In Quests › Active, every bounty in progress (and the main story goal at the top) has a **Track** button. Tracked ones (✓ Tracked, in blue) appear in the map and dungeon tracker; untrack any you don't want cluttering the screen. New bounties are tracked automatically, and the choices are saved with your game.

## Equip item descriptions (v3.64.0)
On the Equip screen, a description box sits between the top command bar and the slot list. It shows the selected piece (or the piece already in the chosen slot): its name, slot, a short line on what it does, its stat bonuses, any special effect (blocks ailments, halves an element, 1-MP spells) and who can wear it. Text comes from `gearDesc(id)`; notable items have hand-written lines in `GEAR_FLAVOR`.

## Info text away from the hero (v3.65.0)
In towns, castles and dungeons, info text (`say`) and NPC dialog boxes move to the top of the screen when the hero is in the lower half, and back to the bottom when the hero is in the upper half (with a little dead zone so they don't flicker). `msgSide()` runs each castle frame and toggles `.msgTop` on the stage. On the world map the hero sits just below center, so both always show at the top there. If an area-name banner is showing, the info text drops just below it.

## Bigger farmhouse and family meals (v3.66.0)
The farmhouse is now 24×16 with four rooms: a **Bedroom** (big bed that rests the party, fireplace), a **Kitchen** (icebox, counters, iron stove, sink, kitchen island), a **Living Room** (two couches facing a low table, the catalog stand) and a **Dining Room** (table for six). Doorways and the front door approach are kept clear of placed furniture (`HOME_CLEAR`); anything from the old layout that lands in a wall goes back to storage.

**Family meal**: use the stove, the dining table or chairs, or *Cook a family meal* in the house menu. It costs 6 farm goods from the crates (or 500 G of groceries when short). A ~10 s cut scene plays (cooking → serving → toast → eating) with the whole party and Old Hob, then everyone is **Well Fed** for 7 game days: +10% Attack, Magic, Defense, Magic def. and Max HP, plus HP/MP restored. A new meal restarts the week. The status screen shows the days left. Code: `familyMeal()`, `mealScene()`, `wellFed()`, and a `recalc` wrapper.

## Isle of Aether rising cut scene (v3.67.0)
When the Circle of Magi raises the isle, `isleCine()` plays a ~13.5 s letterboxed scene in five beats: the sea churns (whirlpool rings, a swelling dome, the golden spire tip), the white tower bursts up with water sheeting off it, the island heaves out of the ocean with waterfalls pouring off its cliffs, storm clouds spin in over the peak with rain and lightning, and a see-through wall of water rises to ring the island. The screen shakes while things rise, and captions run along the bottom (`.stage.cutfx`). This replaces the old world-map splash.

## Stop fishing button (v3.68.0)
The fishing scene now has an on-screen **✕ Stop fishing** button in the top-left corner (`#fishX`). Touch view hides the command list, so before this there was no way out of fishing on a phone. Esc still works on a keyboard.

## Raijin bolts stay on the enemy side (v3.69.0)
Raijin's Storm Drum still throws its barrage of lightning, but the bolts now only land between the left edge and just short of the front hero (`min(hero.x) - 18`), so none strike the party.

## Hero's Diners (v3.70.0)
A cottage in each town (Valemont, Thornwick, Highmere, Coralhaven, Stormhaven and Ironhold) is now an empty eatery with a plate-and-cutlery sign. Lease it for 2,500 G from the landlord inside to open a **Hero's Diner**.

- **Ingredients**:
  - **Monster cuts** drop in battle (`CUTS`): Hare Haunch, Wolf Flank, Harpy Wing, Lizard Tail, Scorpion Tail, Toad Legs, Ray Fin, Slime Jelly, Mole Cutlet, Spider Leg, Yeti Shank, Crab Claw, Kraken Tentacle, Serpent Fillet, Panther Loin (all the big cats) and the rare Drake Tail. Night forms drop more.
  - **Fish** in the basket count as carried food.
  - **Crops, eggs and milk** sit in the farm crates. Pack them at the **Larder** (the farmhouse icebox, or *Larder* in the house menu), which also stores food for runners.
- **Each diner keeps its own stock.** Carry food in on the Stock tab ("Stock everything the menu uses" does it in one tap).
- **Menu**: 22 recipes (`RECIPES`). Four are known at the start; learn the rest with gold, and some need more stars. You get 3 slots at first, up to 5. Each town favors certain kinds of food (`DINER_TOWNS[t].taste`): those dishes sell more often and for 20% more.
- **Staff**: hire a cook (required; skill raises prices) and a server (brings in more customers). Each has a trait (Generous, Gourmet, Speedy, Showman or Thrifty) and a daily wage paid from the till. New applicants come each week.
- **Each morning** (`dinerDay`): customers come based on reputation and the server, order by local taste, and switch to another dish if theirs is out of stock. Sales fill the till and wages come out of it. Reputation (0–100) gives 1–5 stars, which unlock recipes and upgrades. The Overview tab keeps a 7-day ledger.
- **Upgrades**: extra menu slots; runners (6 or 12 ingredients a day carried from the larder for the menu); a road sentry post (raid chance drops from 25% to 8%); and the sky skiff (20 a day, can't be raided).
- **Raids**: when runners are ambushed, the shipment is lost and they won't go out again. Talk to the runner at the diner (or tap *Clear the road*) to fight the area's monsters. Winning keeps the road safe for 7 days.

## Status screen fit (v3.71.0)
The hero card and the command list on the Status screen now sit in a wrapping row (`.ffs-strow`). When big text or a narrow screen leaves too little room, the command list drops below the card and lays out in columns instead of squeezing the card. Numbers like EXP no longer run over the box border.

## Check the latest version (v3.72.0)
Options › About has a **Latest version** row under the installed version. **Check** fetches the live `index.html` with `cache: 'no-store'` and a cache-busting query, so the service worker can't answer from its cache. It reads the footer version and the embedded changelog, then shows the installed and latest versions side by side, with a list of the updates you don't have yet. Nothing is installed until you tap the version twice.

## Summons on top (v3.73.0)
While a summon plays, the enemy name tags, HP bars and boss bar fade out (`.stage.summoning`), so the summoned creature isn't covered. They fade back in as soon as the summon's action ends.

## Warp ring and quest tracker shortcut (v3.74.0)
- **Warp in the touch ring**: once Morrow knows Warp, the world-map and town command ring has a **Warp** chip. Tapping it opens a second ring of visited towns, with a hint showing the MP cost and Morrow's MP, plus **‹ Back** to the command ring. Picking a town casts Warp straight away (`castWarp(h, dest)`).
- **Quest tracker**: tapping the *Quests* header, or any quest in the list, opens the Quests menu. The **−/+** box still collapses and expands the tracker.

## Every monster drops food, and a Food page in the Journal (v3.75.0)
- Every defeated monster now always drops one food ingredient, or two for night forms half the time. The cuts table gained non-meat foods:
  - **Vegetables**: Mandrake Root, Grave Mushroom (undead), Reef Kelp (sea folk), Shadow Truffle (shades, wraiths, gargoyles).
  - **Spices**: Rock Salt (golems, orbs, ironclads), Fire Pepper (imps, slugs).
  - **Sweets**: Wisp Honey (wisps, moths), Mana Sugar (grimoires).
  - **Bread**: Trail Bread (goblins, acolytes, ghost pirates).
  - **Dairy**: Ogre Cheese, Wild Egg, Fresh Cream.
  - **Meats**: Bat Wing, Grub Steak, Nightmare Rump, Mutton, Angler Fillet, Wyvern Wing.
  - Bosses have their own drops (tower guardians and the Black Wyrm King give Drake Tail). Anything without a match drops Monster Jerky.
- Six new recipes use them: Monster Jerky Plate (known from the start), Ogre Cheese Toastie, Salt-Crusted Fish, Wisp Honey Cake, Fire Pepper Steak and Shadow Truffle Risotto. Recipes can now ask for any bread, any egg or dairy, any spice or any sweet, and wheat counts as bread.
- **Journal › Food** lists every ingredient by group, with how many you've gathered all-time (`S.flags.foodLog`: battle drops, fish caught, crops harvested) and where it is now: your pack, home (larder and crates) or stocked in your diners.

## Standing behind counters (v3.76.0)
In the diners and the farmhouse, furniture just below the hero (counters, stoves, sink, icebox, kitchen island, tables, couches, the bed) is redrawn over the hero's sprite after the frame is drawn. Standing behind the counter now shows the hero half-hidden behind it instead of on top of it.

## Repaint after returning to the app (v3.77.0)
Phone browsers can quietly discard large off-screen canvases while the app is in the background, so the pre-drawn world map (`tex`, `tex2`), the minimap (`worldMini`) and the room texture (`ctex`) can come back blank. Then the island, or all the land, disappears until a reload. On `visibilitychange`, `pageshow` and `focus`, `repaintLost()` checks one pixel of each cached canvas and rebuilds any that came back empty.

## Fishing buttons under the boat (v3.78.0)
**✕ Stop fishing** now sits just under the boat, with a new **⤒ Reel in** button below it (`#fishBtns`, positioned against the canvas every 150 ms and on resize). Reel in (`fishReelIn()`) pulls the line straight back to the rod tip so you can cast again. Any fish nibbling swim off. It's greyed out while the line is already in, or while a fish or treasure is hooked.

## Diner reports (v3.79.0)
Each diner has a **Reports** tab:
- **Last 7 days**: customers served, turned away, average rating and profit.
- **Daily profit**: a bar for each of the last 14 days, green for profit and red for loss.
- **Income statement**, last 7 days and all time: sales, food cost, gross profit, wages, net profit and margin.
- **Cash flow**, all time: sales into the till, wages paid, gold you collected or paid in, the till balance, lease and upgrade spending, and net cash to you.
- **Balance sheet**, today: till cash, food in the kitchen at ingredient value, lease and upgrades at cost, wages owed, your stake (gold, food and lease put in, minus gold taken out) and retained profit. The two sides always balance.
- **Dishes**: sold, average rating, sales, profit per plate and customers turned away for each dish, plus the best seller, the customers' favorite and the dish that sells out most.
- **What customers say**: the last 8 reviews, 1–5 stars.
- **All your diners**: stars, rating, 7-day profit and till for each location.

Pricing changed with this: each plate now sells for 1.4× the value of the ingredients actually used, plus half the recipe's base price, then the cook, server and local-taste bonuses. Before, rare fish or milk could sell for less than they cost. Each served plate gets a 1–5 rating (local taste, cook skill, whether there's a server, signature dish, plus some luck), and reputation now grows from those ratings. Data: `D.life`, `D.dishes`, `D.cash`, `D.inv`, `D.reviews`, and 14 days of `D.log`.

## Journal › Diners (v3.80.0)
The Journal has a **Diners** page: totals across all diners (customers served and profit over the last 7 days, gold waiting in the tills), then one line per town with stars, 7-day sales, rating, profit and till, plus warnings (no cook, empty menu, road blocked, wages owed). **Reports** opens that diner's Overview and Reports read-only (`openDiner(t,'report',true)`). Collecting, stocking, menu and staff changes still need a visit. Closing returns to the Journal.

## Most used ingredients chart (v3.81.0)
Diner Reports now has a **Most used ingredients (last 7 days)** bar chart under Daily profit: the top 10 ingredients by amount used, colored by food group, each with the count and its value in gold. A key and a "kitchen has … left" line for the top three follow. Each day's log entry now records `used` (ingredient → amount), filled in by `cookFrom(st, R, use)`.

## Tidy spell lists with More pages (v3.82.0)
Battle skill, magic, summon and item lists in the touch view (`layList`) now form one neat curved column beside the hero instead of two crowded loops. When there are more entries than fit the screen height (up to 7 rows), the last slot becomes **More › 2/3** and opens the next page. On later pages the center **‹ Back** steps back a page, and on the first page it returns to the command ring. Command rings (`layRing`) page the same way when they hold more than 8 choices.

## Six spots per battle ring (v3.83.0)
In battle, every touch ring holds at most **six** choices. If there are more, the sixth spot becomes **More › 2/3**, which opens the next ring under the same rule. In spell, summon and item lists, the **‹ Back** button by the hero goes back one page (and to the command ring from the first page). In command rings, Back takes one of the six spots on later pages. Outside battle, rings hold up to 8.

## Command ring behind the heroes (v3.84.0)
While a touch command ring is open in battle, the heroes are drawn a second time onto a see-through canvas (`#actorCv`, which ignores taps) placed exactly over the game canvas and above the ring. The hero HP/MP bars move above the ring too. The ring now sits behind the party, and buttons still respond everywhere, even under a sprite.

## Battle commands beside the hero (v3.85.0)
The main battle command ring (Fight, Arts/Magic/Summon, Item, Defend, Row, Run) now uses the same curved column as the spell and item lists, on the enemy side of the active hero. Nothing sits over the party anymore, and it follows the same six-spot / More rule.

## Battle commands on the right (v3.86.0)
All battle command columns (main commands, spells, summons, skills and items) now sit to the **right** of the active hero. Each button is pulled in so it never runs off the screen. Buttons draw on top again: the v3.84 hero overlay is switched off, and the HP bars go back under the ring.

## ✕ on every menu (v3.87.0)
Every menu sheet (Journal, diner screens, Larder, main menu and its Status/Equip/Item screens, Options, Party, shops, the guild, Help, fishing book, saves and so on) has a small **✕** in its top-right corner. It closes every open menu, including ones that would normally reopen the main menu or the Journal, and drops you straight back to the hero in town, dungeon or on the world map. `closeAllSheets()` presses each sheet's own Close button so its usual cleanup still runs, and falls back to `closeSheet`. The title screen, intro, choice prompts and the naming screen don't get the ✕.

## Villagers walk home at dusk (v3.88.0)
When dusk falls (7 pm) while you're in Valemont, Thornwick, Highmere or Ironhold, villagers in view no longer blink out. Each one stops wandering and walks the shortest route (`exitPath`, a breadth-first search over walkable tiles) to the nearest spot outside the screen, stepping around buildings and each other, and disappears once out of sight. Villagers already off-screen simply go home. At dawn everyone is back at their usual spot. Entering a town at night still shows it empty.

## Coralhaven moved up a tile (v3.89.0)
On the world map, Coralhaven now stands one tile north of where it was, so the town no longer overlaps the boardwalk to its pier. The tile it left is grass, so you can walk from the boardwalk straight up into town.

## Inkwell strolls and walks home (v3.91.0)
Inkwell now wanders a small area around his spot in each town, like the villagers. At dusk he walks off the screen instead of vanishing, and he's back at dawn. The dusk walk also got smarter for everyone: routes step around guards, other townsfolk and the hero. In small towns where nowhere is off-screen, people head for the town gate or a house door and go inside.

## Company reports for all diners (v3.93.0)
Journal › Diners has an **All diners combined → Company reports** row. It opens `dinerAllReport()`, which adds up every location:
- Last-7-days totals: served, turned away, rating and profit.
- Combined daily profit for each of the last 14 days.
- Consolidated income statement (last 7 days and all time).
- Consolidated cash flow.
- Consolidated balance sheet: assets equal wages owed plus your stake plus retained profit.
- A **By location** table with 7-day and all-time profit, amount invested and return on investment for each diner, plus a total.
- The top 10 dishes across all diners.
- The most used ingredients across all diners.

## Archmage hat (v3.94.0)
Once Morrow becomes an Archmage, his sprite (`SPR.blackP`) swaps the hood for a tall black pointed hat with a green band, worn over his white hair and beard. Green sparks wink on and off at random spots on the hat (`hatSpark`), while the light-blue sparks keep twinkling on his robe.

## Two accessory slots; fishing rod above the weather (v3.95.0)
- Every hero now has **Accessory** and **Accessory 2** slots (`SLOTS` gains `acc2`, and `baseSlot()` maps it to accessory gear). Both count toward stats, status immunity, elemental resistance and the 1-MP effect. Equip, Optimum, Remove, Empty, the Party screen and Status all handle the second slot.
- Fishing: the rod and the part of the line above the water are drawn again after the clouds and rain, so storms no longer hide them.

## Exit stays on the touch ring (v3.96.0)
The first tap on Exit in a dungeon keeps the touch ring open and relabels the button "Tap again to cast Exit"; the second tap casts it.

## The ending: Sir Kael gets his comeuppance (v3.97.0)
Defeating Zephyrion now plays the last chapter of Orren Vael's chronicle, using the same cutscene player as the opening (`playEnding`, script built by `endingScript()`, scenes in `ESCN` merged into `ISCN`). The sixteen scenes:
- The storm breaks over the Isle of Aether, the wall of water sinks, and a ship sails in.
- Sir Kael and the Knights of the Dawn parade into Valemont and claim they slew the last dragon.
- Garrick drops Zephyrion's still-crackling horn at Kael's feet. King Aldous asks how many eyes the dragon had; Kael says two (it had three).
- Kael flees the square under a hail of tomatoes, leaving his banner in the mud. The king strikes the Dawn Ballad from the songbook and the real five kneel.
- An epilogue for each hero (Morrow's line changes if he's an Archmage), then a yearly supper at Old Hob's farm that mentions how many Hero's Diners you opened.
- Orren closes the book, and a final "The End" card shows days on the road, party level, gold, diners and monsters defeated.
Afterwards you return to the world to keep exploring (`S.flags.ending`). Once Zephyrion is beaten, Options › About gets "The ending · Watch" to replay it. The old "Thank you for playing Ember Dragon!" line is gone.

## Game controller support (v3.98.0)
A PS5 DualSense, or any standard Bluetooth or USB gamepad, now controls the whole game through the Gamepad API (`gpTick` polls it every frame).
- **Walking:** left stick (analog direction) or D-pad.
- **Menus:** D-pad or stick moves a gold focus ring between controls on whatever is on top: menu sheets, battle commands, the touch ring, the title screen, the battle result card. It uses spatial navigation (`gpMove`), wraps at edges and repeats when held. Sliders and dropdowns change with left/right.
- **Buttons:**
  - **✕** confirms and advances dialogs and cutscenes.
  - **○** goes back. It uses the screen's own Back, Escape handling or corner ✕.
  - **△** or **Options** opens the command menu: the ring beside the hero in touch view, or the command panel in classic view.
  - **Create** opens Options. During a cutscene, **Options** skips it.
  - **L1/R1** switch tabs in a sheet, or switch between ready heroes in battle.
  - **□** toggles Auto battle, or reels in when fishing.
  - **R3** toggles the big map.
  - **L2/R2** or the right stick scroll long lists.
  - Fishing: hold ✕ to reel; ○ stops fishing.
- **Rumble:** on hits (wraps `shake`), menu moves and fish bites, where the browser supports it (Chrome and Edge).
- **Options › Gameplay:** shows the connected controller and the button layout, with Rumble on/off and a choice of ✕ or ○ as the confirm button.

## Controller button mapping; Warp to the Tower of Aether (v3.99.0)
- **Options › Controller** is a new tab. It shows the connected controller and the Rumble switch, and lets you remap every controller action.
  - **Remapping:** select an action's button chip; it shows "Press a button…" until you press the new button, or for 6 seconds.
  - **Swaps:** a button taken from another action trades places with it (`gpAssign`), so Select, Back and Command menu are never left unbound.
  - **Clear and Reset:** optional actions can be cleared, and "Reset to default" restores the original layout.
  - **D-pad and left stick** always walk and navigate menus, so they can't be reassigned.
- **Shortcuts:** new actions that are unbound by default (Party, Journal, Warp, Camp, Wait/Active, Encounters on/off, Full screen) can each be put on any button (`GP_ACTS`, `gpQuick`).
- **Button labels** match the controller: PlayStation symbols, Xbox A/B/X/Y or Nintendo letters.
- **Saving:** bindings are saved per device in `localStorage` (`ew-gp-map`). The old "Confirm button ✕/○" setting is replaced by mapping; an earlier swap is carried over.
- **Warp:** the Tower of Aether becomes a destination once the party has entered it (`S.flags.towerMax`). It is hidden while the tower is sealed and when you're already inside. Warping there puts the party on floor 1.

## Aiming at enemies with the controller (v3.100.0)
In battle, choosing Fight, a single-target spell or an item with a controller switches it into aiming mode, in both classic and touch view.
- **D-pad / left stick:** move the white pointer between enemies (top to bottom). For heals and items it moves between heroes.
- **✕:** confirms the target. **○:** goes back.
- **Hint line:** shows who is targeted and which buttons do what.
- **Spreadable spells:** single-target attack spells that can be spread get an extra "All enemies" stop after the last enemy. It puts pointers on every enemy and casts across all of them, with the damage split; it's the controller version of the triple-tap.
- **Heal and item targets** start on the most injured valid hero.
- **Code:** `gpAimList`, `gpAim`, `gpAimOk`, `gpAimSync`; the hero pointer is drawn by a `battleRender` wrapper.

## Lockpicking with the controller (v3.101.0)
While Vesh is picking a lock at night, the controller gets its own lock mode (`gpLayer` → `lock`), which comes before the touch ring, the command panel and the battle card.
- **Buttons:** the confirm button (✕ by default) always sets the pin through `gpPick`, and ○ stops picking. Any open command ring or panel closes when picking starts.
- **Lag allowance:** a press counts if the pick was inside the gold zone at any point in the last ~70 ms (`gpLockTick` keeps the recent positions). This covers Bluetooth input lag without making the zone bigger.
- **Rumble:** a click for each pin, a long buzz when the lock opens, and a hard thud on a miss.
- **Hint:** the lock box reads "press ✕ in the gold" (or your mapped button) when a controller is in use.

## Hold ✕ to fight (v3.102.0)
In battle, holding the confirm button (✕ by default) makes every hero choose **Fight** as soon as their turn comes (`gpAutoFight`). It kicks in after about a third of a second, so normal taps still work.
- **Target:** the enemy you last picked with the pointer, or the top enemy if that one has fallen.
- **Skipped turns:** a hero whose Fight command is unavailable is skipped, and the hold never picks skills or items.
- **Feedback:** a light rumble for each queued attack, and a one-time "Holding ✕: everyone fights." message.
- **Releasing** the button brings back the normal command menu on the next turn.

## New quest cottages in Thornwick and Highmere (v3.103.0)
The Hero's Diners took over the houses that held two of the thieves' guild quest items, which made those quests impossible.
- **Thornwick:** a new farmer's cottage at the end of the east fields, south of the road (door 19,15), now holds the **Mayor's Ledger** (`h_town_19_15`). Old Mags' directions now point there.
- **Highmere:** a new magus's cottage just west of the square (door 9,15), between the diner and the main road, now holds the **Moonlit Scroll** (`h_highmere_9_15`). Whisper's directions already fit.
- **How it works:** `addCottage` wraps each town's `build` and adds the house and its door. Any villager standing on the new spot is moved out of the way. The cottages lock at night and are picked like any other house.

## Poisoned heroes look sick (v3.104.0)
In battle, a poisoned hero is drawn with `drawSprite`'s new `poison` option:
- **Crouch:** two leg rows are folded out, the feet splay, and the body wobbles slightly.
- **Green tint:** every color is shifted toward a sickly green (`sickCol`, cached) while the features stay readable.
- **Bubbles:** five green bubbles swirl around and rise above the hero's head, popping at the top (`drawPoisonBubbles`). These replace the old random green specks.
- **Cure:** it all clears the moment the poison is cured. KO and stone take priority.

## Airship and sailboat on the expanded mini map (v3.105.0)
When the world mini map is expanded (tap it), a sharper overlay canvas (`#miniIco`, 6× the mini map's resolution) draws the vessels as small pixel-art icons with a drop shadow:
- **Airship (Aurora):** a striped blue balloon, a wooden gondola and a spinning propeller, floating just above its spot.
- **Sailboat:** a red hull and a white sail, bobbing on the water.

Each icon sits where that vessel is parked. While you're aboard, it travels with you and your blinking marker is drawn on top. The small mini map keeps its simple dots, and dungeon and town maps are unchanged.

## Warp to Ironhold (v3.106.0)
- **Warp destination:** Ironhold is in the list once the party has been there (`S.flags.ironhold`). It's underground, so the Deepdelve Mine entrance serves as its world-map spot. The party arrives at Ironhold's normal entrance by the lift tunnel, and the walk back up through the mine still works as before.
- **Casting from Ironhold:** Morrow can now cast Warp from inside Ironhold, as in the surface towns.

## Diner Inventory tab (v3.107.0)
Each diner has a new **Inventory** tab next to Reports (`dinerInv`). It's also available when the diner is opened read-only from Journal › Diners.
- **Dishes on the menu:** for each dish, how many servings the kitchen can make now, and how many it could make counting the homestead larder and your pack. Each dish is marked OK, LOW (under 5) or OUT.
- **Ingredients:** for every ingredient the current menu uses, the counts in the kitchen, at the homestead (larder plus farm crates) and in your pack, and which dishes use it and how many per plate.
  - Using the last 7 days of diner logs, it shows how much was used and roughly how many days the kitchen's supply will last.
  - "Any meat / any vegetable" style ingredients break down into each matching food.
  - Each ingredient is marked OK, LOW (under 2 days or 3 plates), OUT here (but available at home or in your pack) or NONE.

## Diner layout, battle text, camp weather, castle wall depth (v3.108.0)
- **Diner screens** use the Journal's layout. The title, message and content are on the left; the tabs (Overview, Reports, Inventory, Menu, Stock, Staff, Upgrades) are a menu column on the right, with the action buttons and Close under them. On narrow phones it stacks like the Journal.
- **Battle text** at the bottom of the screen (`.note`) now draws in front of the enemy name and health bars (`#fbars`), with a slightly more solid background.
- **Camping matches the weather** on the world map (`campSky`, `campWeather`):
  - **Cloudy:** clouds drift over the stars and moon.
  - **Rain:** an overcast sky, slanted rain over the whole scene and splashes on the ground.
  - **Storm:** heavier wind-driven rain with lightning bolts that flash the camp.
  - **Caption:** the camp caption adds a line about the weather.
- **Castle walls have depth** on the world map. Wall and house tiles in the row in front of the hero are drawn over him (a `drawWalker` wrapper). Walking along the outside of the north wall now shows him behind it instead of standing on the battlements, and the same goes for the inside of the south wall.

## Chickens lay three eggs a day (v3.109.0)
Each chicken in the coop now lays 3 eggs a day instead of 1 (`farmDay`). A full coop of 6 fills the crates with 18 eggs a day. The Homestead journal's egg count and daily value, and the coop's description, match.

## Stacked daily charts for all diners (v3.110.0)
Journal › Diners › All locations now has a **Last 7 days by location** section (`dinerStackCharts`), replacing the single-color daily profit bars.
- **Charts:** a color legend for each town, then two stacked horizontal charts: **Daily sales** and **Daily profit**. Each day's bar is split into one colored piece per diner, sized by its share.
- **Losses:** a diner that lost money that day shows as a striped piece to the left of a zero line.
- **Totals:** the day's total is shown at the right.
- **Tapping a piece:** highlights it and shows the town, day and amount in the message line.

## All-diners Inventory with a where-to-find map (v3.111.0)
Journal › Diners › All locations now has two tabs: **Report** (the consolidated statements) and **Inventory** (`dinerAllInv`).
- **Needs table** (`allNeeds`): one row per ingredient per diner, built from each menu, showing:
  - **Kitchen:** the stock that diner has.
  - **Use/day:** from the last 7 days of logs, or estimated (*) for a diner with no sales yet.
  - **Need:** enough for 3 or 7 days (a toggle), minus kitchen stock. It's gold if the homestead and your pack can cover it, red if not.
  - **Home / Pack:** what's at the homestead and in your pack.
- **Sorting:** **By item** (each ingredient with every diner that needs it, most-needed first) or **By diner** (each diner's shopping list). There's a summary line on top.
- **Where to find map** (`drawInvMap`, `foodSources`): tap any row to map that ingredient on the world mini map.
  - **Dot patterns** mark the terrain where its monsters roam, colored by when: any time, night, rain/storm/clouds, Blood Moon, the far isles, or fishing and sailing waters.
  - **Gold diamonds** mark dungeons and places (Frostfang Peak, Deepdelve Mine, Tower of Aether, the Gloamhollow chasm, the Homestead).
  - **Red pins** label the diners that need it.
  - **Source list:** under the map, each monster that drops it and where (terrain and time, isles, open sea, dungeon floors, bosses), plus fishing, farm fields and season, or coop and barn. "Any meat/vegetable/fish" ingredients list every matching food.
- **Data scanned:** the world, night, weather, Blood Moon, isle and sea encounter tables, every dungeon's encounter list, and the tower and Gloamhollow monster sets.

## Long-press Exit (v3.112.0)
Pressing and holding **Exit** for about half a second, on the touch ring or in the classic command panel, casts it at once, with no second tap.
- **While holding:** the button fills with gold, and the phone gives a short buzz when it casts.
- **Cancelling:** sliding your finger off or letting go early cancels the hold.
- **Quick tap:** still works as before ("Tap again to cast Exit").
- **Code:** ring buttons now carry their command in `data-a`, and the hold is handled by capture-phase pointer listeners.

## Captions no longer cover dialog (v3.112.1)
The notice box (`.note`) was raised in v3.108 so battle text sits in front of the enemy health bars. That made town arrival captions land on top of NPC dialog. Now, while a dialog box is open, the notice moves to the opposite edge of the screen (bottom when the dialog is at the top, top when it's at the bottom) and drops behind the dialog. Battle text is unchanged.

## St. Joseph and the lily garden (v3.113.0)
Coralhaven's church now has a white lily garden left of the door, mirroring the rose garden and Mary's statue on the right (`lilyGardenArt`, `LILY_BEDS`, `JOSEPH_AT`).
- **The statue:** in the middle stands a white statue of St. Joseph with a gold halo, brown beard and brown mantle. The Christ Child, with his own small halo, sits in the crook of his arm, and he holds a staff that has blossomed into a white lily.
- **The beds:** strap-leaved white trumpet lilies with yellow centers.
- **Talking to the statue** gives a short description.

## Croakmire Fen, the frog swamp (v3.114.0)
The bay on the south coast, between the two forests, is now **Croakmire Fen**, a walkable swamp.
- **Terrain:** a new tile type, `T_SWAMP=21`. When the world is generated, `genWorld` flood-fills the bay's water within x 44–62, y 48–56 and turns it into marsh.
  - **Look:** murky pools that bubble, reeds and cattails, and lily pads with the odd pink flower.
  - **Map and name:** the mini map shows it as swamp green, and the location name reads "Croakmire Fen".
  - **Encounter rate:** slightly higher than grassland.
- **Nothing but frogs** (`encPool` returns its own pool for swamp tiles, so night, weather and Blood Moons can't add anything else):
  - **Bog Frog:** common.
  - **Poison Dart Frog:** fast, and poisons.
  - **Giant Bullfrog:** big and tough.
  - **Rain Toad:** the existing one.
  - **Frog King:** rare, wears a crown, and brings two Bog Frogs.

  More frogs turn up at night and in the rain. Battles here use a new murky swamp backdrop.
- **Food:** Bog Frogs, Bullfrogs and the Frog King drop **Toad Legs**, and the diner Inventory map shows the fen as where to find them.
- **The boat:** if it was parked in that bay, it's moved out to the nearest open water.

## The Sky Tree (v3.115.0)
A giant tree now stands in the forest north-east of Thornwick (tile 22,35), with its crown climbing into a cloud bank.
- **On the world map:**
  - **The tree:** a 10×16-tile sprite (`makeSkyTreeSprite`) drawn onto the map. It has flared roots, a lantern-lit doorway, a vine-wrapped trunk, branches with leaf clusters, and a leafy crown with the trunk rising on into the clouds.
  - **New tiles:** `T_TREE=22` is the walkable doorway and `T_TREEB=23` the blocked trunk.
  - **Depth:** walking behind the tree hides the hero behind it.
  - **Entering:** stepping into the doorway leads inside (`mapUpdate` wrapper, with its own lock so leaving doesn't re-enter).
  - **Mini map:** shows it too.
- **Inside: 20 boughs** (`sk1`–`sk20`, `makeSkyFloor`, made on demand by `ensureMap`), in four tiers:
  - **Lower Boughs (1–5)**, **Middle Boughs (6–10)** and **High Canopy (11–15)**: leafy walls over wooden floors that get greener and lighter as you climb.
  - **Cloud Crown (16–20):** cloud walls.
  - **Moving between boughs:** each bough's way up is drawn as a vine ladder, and the way down as a vine-ringed hole.
  - **Saves and travel:** there are save points on boughs 5, 10, 15 and 19. An Old Druid on bough 1 sends you back up to the highest fifth bough you've reached (`S.flags.skyMax`).
- **Birds only:**
  - **Species:** Frost Harpy and Thunderbird, plus three new birds: the Bough Hawk (fast), the Hollow Owl (can confuse) and the Sky Roc (big).
  - **Tiers:** each tier has its own tinted, tougher version (Bough / Leafy / Canopy / Cloud).
  - **Drops:** **every bird drops Harpy Wings**. The diner Inventory map lists the Sky Tree as a source.
- **Bough 20:** the **Harpy Queen** (26,000 HP, with confusing shrieks, gales and a Skyfall Dive) waits in her nest with two Cloud Harpies. Beating her sets `S.flags.harpyQueen` and leaves a Megalixir in the nest.
- **Wipes:** a party wipe inside the tree with no save restarts on bough 1.

## Cancel an inn stay (v3.115.1)
Booking the inn at night used to charge right away with no way out. In Vesh's towns, the "Vesh lies awake" question had only two answers.
- **Vesh's question** now has **Not now**.
- **Other towns at night:** the inn asks "Sleep until morning for 80 G?" with **Not now**.
- **Charging:** gold is only taken after you confirm (`innRest`).

## Sky Tree stays drawn after the app is backgrounded (v3.115.2)
On Android, a canvas can come back blank after the app has been in the background. The world map picture was already repainted (v3.77), but the Sky Tree's sprite was cached separately. When it was wiped, the tree vanished and only the dark ground under the trunk stayed.
- **Every map rebuild** now redraws the tree sprite.
- **`repaintLost`** checks a trunk pixel of the sprite and rebuilds the map if it came back blank.

## The Rabbit Hole (v3.116.0)
A rabbit hole now sits in the northern grassland north-east of Ember Peak (tile 40,20): a burrow in a dirt mound with a little sign. It's a new entrance tile, `T_HOLE=24`, and stepping in leads down (`mapUpdate` wrapper with its own lock).
- **Twenty levels down** (`rh1`–`rh20`, `makeWarrenFloor`, made on demand by `ensureMap`), in four tiers:
  - **Shallow Burrows (1–5)**
  - **Root Tunnels (6–10):** roots hang from the walls.
  - **Deep Warren (11–15)**
  - **Moonlit Hollow (16–20):** dark blue, lit by glowing mushrooms.
  - **Moving between levels:** each level's way down is a burrow hole, and the way back up is a sunlit tunnel.
  - **Saves and travel:** there are save points on levels 5, 10, 15 and 19. A Burrow Warden on level 1 can slide you back down to the deepest fifth level you've reached (`S.flags.warrenMax`).
- **Hares only:**
  - **Species:** the Thornhare plus four new hares built on its sprite:
    - **Burrow Hare:** fast, with an ambush.
    - **Jackalope:** antlers, and a charge.
    - **Fang Bunny:** white with red eyes, and a vicious Vorpal Bite.
    - **Moon Rabbit:** silver, with a crescent mark, moonbeam magic and a confusing Mochi Pound.
  - **Tiers:** each tier has its own tinted, tougher version.
  - **Drops:** **every hare drops a Hare Haunch**. The diner Inventory map lists the Rabbit Hole as a source.
- **Level 20:** the **Hare King** (24,000 HP, with a crown and red cape, Royal Kick, Thump of the Warren, Carrot Cudgel and a confusing Warren Rally) holds court with two Fang Bunny guards. Beating him sets `S.flags.hareKing` and reveals a Megalixir behind his throne.
- **Wipes:** a party wipe inside with no save restarts on level 1.

## Hares come in sixes (v3.116.1)
Every random encounter in the Rabbit Hole is now a pack of six hares in a mix of that level's kinds.
- **Battle layout:** battles support 5 and 6 enemies (`layoutFoes`): two staggered columns of three, drawn at scale 2.
- **Labels:** duplicate-name labels run A–H.
- **The Hare King fight** is unchanged (the King and two guards).

## A path to Coralhaven's church (v3.116.2)
A cobblestone path now runs from Coralhaven's main walkway east along the front of the church gardens (row 16) and turns up between the lily and rose beds to the church door. It uses the road tile `s` and is added by a wrapper on `MAPS.coralhaven.build`.

## Sister Marisol's habit (v3.116.3)
Sister Marisol in the Chapel of the Tide now uses her own sprite (`NPCSPR.nun`) instead of the pink villager dress: a black veil and habit, a white wimple framing her face, a white collar, and a small gold cross.

## Sky Tree birds come in sixes (v3.116.4)
Every random encounter in the Sky Tree is now a flock of six birds in a mix of that bough's kinds, using the six-enemy battle layout from v3.116.1. The Harpy Queen fight is unchanged.

## Birds drop eggs (v3.117.0)
Besides their usual drop (Harpy Wings for most), every bird now also drops an **Egg** at the end of battle (a `rollDrops` wrapper, `BIRDS`). These are the same eggs the coop lays, so they count toward the diners' egg recipes. The **Harpy Queen** leaves a clutch of 6.
- **Which birds:** all the Sky Tree birds, Frost Harpy, Storm Harpy, Thunderbird, Emberwing, Bough Hawk, Hollow Owl and Sky Roc.
- **Diner Inventory map:** for eggs, it now lists the birds and marks the Sky Tree.

## Add money back to a diner's till (v3.118.0)
Each diner's Overview has an **Add to till** button next to Collect/Pay.
- **Amounts:** 100, 500, 1,000, 5,000 or 10,000 G (whichever you can afford), "All of it", or **Just the wages owed** when the till is negative. There's also Cancel.
- **Bookkeeping:** gold put in is recorded as `D.cash.paidIn`, so the cash statement and balance sheet ("You paid in", "Your stake") account for it.
- **Uses:** cover wages before they come due, or keep a float in the till.

## Fix: Add to till opens its menu on top (v3.118.1)
The amount menu opened behind the diner screen, since both sheets sat at z-index 20 and the diner screen comes later in the page. Tapping **Add to till** looked like it did nothing. Choice menus (`#choiceOv`) now sit above every other sheet, so any question asked from inside a menu shows on top.

## Larder +10 and press-and-hold (v3.119.0)
- **+10:** the Homestead Larder has a **+10** button after Pack on each row (`lpk10`). It packs up to ten at once, taking from the larder first and then the farm crates.
- **Press and hold:** holding **Store**, **Pack** or **+10** in the larder, or **+1** / **Take** on a diner's Stock tab, repeats the action.
  - **Speed:** it starts after about 0.4 s and speeds up the longer you hold.
  - **Stopping:** it stops when you let go or run out.
  - **Scrolling:** moving your finger more than a few pixels cancels the hold, so scrolling the list doesn't store or pack anything by accident.
  - **Code:** handled by capture-phase pointer listeners on the diner/larder sheet.

## The Wolf Den (v3.120.0)
A cave mouth in the south face of the central mountains (tile 40,32), reached from the hills below, leads into the **Wolf Den**. It's a new entrance tile, `T_DEN=25`, drawn as the mountain with a dark mouth, rocks and bones.
- **Twenty levels** (`wd1`–`wd20`, `makeDenFloor`), in four sections:
  - **Den Mouth (1–5):** grey rock.
  - **Bone Caverns (6–10):** bones on the floor.
  - **Howling Depths (11–15):** dark blue stone with icicles.
  - **Alpha's Lair (16–20):** deep red rock with patches of moonlight.
  - **Moving between levels:** the way down is a dark tunnel, and the way up a lit passage.
  - **Saves and travel:** there are save points on levels 5, 10, 15 and 19. Hunter Brannoc on level 1 can lead you back down to the deepest fifth level you've reached (`S.flags.denMax`).
- **Six wolves to every fight,** and **every level is tougher than the one above.** Each level has its own copy of each wolf (`wd{n}_{wolf}`), scaled by `wdMult(n)`: from 75% stats on level 1 up to about 218% on level 20, with EXP and gold scaling too.
  - **The wolves:** the Grave Wolf plus four new ones:
    - **Grey Wolf:** fast.
    - **Frost Wolf:** Icy Breath; absorbs ice.
    - **Shadow Wolf:** black, with a confusing Night Veil; weak to holy.
    - **Dire Wolf:** big.
  - **Names:** they carry a tier prefix (Young, Wild, Savage, Elder).
  - **Drops:** every wolf drops **Wolf Flank**, and the diner Inventory map lists the Wolf Den.
- **Level 20:** **Moonfang, the Pack Alpha**, a huge silver wolf (30,000 HP), with Alpha Bite, a confusing Howl of the Pack, Moon Rend and a Savage Lunge. Two Elder Dire Wolves stand with her. Beating her sets `S.flags.wolfAlpha` and leaves a Megalixir among the bones.
- **Wipes:** a party wipe inside with no save restarts on level 1.

## Willow Pond (v3.121.0)
A freshwater pond now sits just east of the homestead.
- **On the map:** pond tiles (`T_POND=26`, blocked, not sailable) with lily pads, and a wooden **dock** on its north shore (`T_PDOCK=27`, tile 79,29).
- **Fishing from the dock:** standing on the dock shows how many fish are rising and enables **Fish** in the command menu (`onPondDock`, `nearSchool` wrapper).
  - **The school:** the pond's school (`pondSchool`, stored in `S.flags.pond`) restocks each new day with 4–7 freshwater fish. Once you've caught them all, it says it's fished out until tomorrow.
- **Nine freshwater fish** (`fresh:true`), found only in the pond and never in sea schools:
  - Bluegill, Yellow Perch, Crappie, Rainbow Trout, Largemouth Bass, Common Carp, Channel Catfish and Northern Pike.
  - A rare **Golden Koi** (worth 900 G).
- **The fishing scene's pond mode** (`fishRender`): green pond water, a muddy bottom, lily pads, reeds and cattails, and Vesh fishing from a wooden dock instead of the boat.
- **Diner Inventory map:** the freshwater fish point to Willow Pond.

## v3.121.1 — Wolf Den: wolves only, six per fight
- Every Wolf Den battle on all 20 levels is six wolves (Grey, Grave, Frost, Shadow and Dire Wolves of that level's tier). Verified over 200 test encounters: no other monsters, always six.
- The Moonfang boss fight now brings the full pack: Moonfang plus five Elder wolves (two Dire, Shadow, Frost and Grey), with Moonfang drawn large on the left.

## v3.122.0 — Diner reputation chart (30 days)
- Hero's Diners → All locations now has a **Reputation, last 30 days** line chart, with one colored line per diner on the same chart (0–100, with ★ marks where each new star is earned). The legend shows each diner's current reputation, and tapping the chart reads out every diner's reputation for that day.
- Each diner now saves its closing reputation every day (the last 30 days are kept). Days before this update are worked out backwards from the daily logs, so you get up to 14 days of history straight away, and the chart fills to 30 days as you play.
- Wide report tables (By location, Top dishes) now scroll sideways within the sheet instead of pushing every chart off the right edge of a phone screen.

## v3.123.0 — Walk-in Chicken Coop, up to 100 hens
- The Chicken Coop door on the homestead now opens into a coop you can walk around in. Every chicken you own lives inside (white, brown and black hens, each with a name), wandering two straw pens on either side of a plank aisle, so the flock never boxes you in.
- Nest boxes line the back wall (they show how many eggs a day your hens lay), plus roosting perches, a feed trough and a sign with the hen count.
- The coop now holds up to 100 chickens (was 6). Old Hob's Animals tab has a **+10** button for chickens, which buys as many as still fit, up to ten.
- Chickens no longer wander the outdoor pen; cows and sheep still do.

## v3.124.0 — Walk-in Barn, up to 100 cows and 100 sheep
- The Barn door on the homestead now opens into a barn you can walk around in. Every cow (black-and-white or brown) grazes the left stalls and every sheep (white or black) the right, each with a name, with a plank aisle and stall rails down the middle.
- Hay bales, milk cans and water troughs line the back wall (the cans and troughs tell you your daily milk and wool), and a sign shows the head count.
- The barn now holds up to 100 cows and 100 sheep (was 4 animals in total). Old Hob's Animals tab has a **+10** button for cows and sheep too.
- Cows and sheep no longer stand in the outdoor pen; they all live in the barn.

## v3.125.0 — Homestead buildings you can tell apart
- The Chicken Coop, Barn and Greenhouse are spaced apart on the homestead (a strip of grass between each) instead of sitting wall to wall.
- Each has its own look:
  - **Coop:** a small plank shed with an orange shingle roof, a chicken-and-egg sign over the door, a little window, a hen peeking from the pop-hole and a slatted ramp.
  - **Barn:** a classic red barn with a grey gambrel roof, white trim, a hayloft door full of hay and big double doors with white X braces.
  - **Greenhouse:** a glass house with white frames on a stone footing, with flowering plants showing through the panes and a glass door.
- Doors moved with the buildings; entering and leaving each one works as before.

## v3.126.0 — Larder sorting, and keeping eggs out of the shipping bin
- The Homestead Larder lists everything in alphabetical order, with type buttons down the right side: All, Meat, Fish, Produce, Eggs & Dairy (and Grain, Spice or Sweets when you have them), each showing how many you hold. Tap one to see only that type.
- Why eggs went missing: eggs, milk and crops sit in the farm crates, which the larder draws from, and the shipping bin sells everything in those crates. The bin now offers **Ship only non-food** (wool and other goods) so your eggs, milk and crops stay in the larder. Runners also take eggs to your diners each morning.
- When you have hens but no eggs in the larder, the larder says how many they lay each morning and where the eggs went.

## v3.127.0 — Croakmire Fen: six frogs every fight
- Every battle in the swamp is now six frogs: Bog Frogs, Poison Dart Frogs and Giant Bullfrogs in mixed packs (more Dart Frogs in the rain, more Bullfrogs at night). No toads or other monsters.
- About 1 fight in 12, the Frog King turns up with five of his court; he stands large on the left.
- Verified over 40 test encounters, day and night: always six, always frogs.

## v3.128.0 — Frog Legs
- New food: **Frog Legs** (meat). Every frog in Croakmire Fen drops them after battle: Bog Frog, Poison Dart Frog, Giant Bullfrog and the Frog King. Night frogs can drop two.
- Frogs used to drop Toad Legs (and the Poison Dart Frog dropped jerky). Toad Legs now come only from Rain Toads.
- Toad Leg Fritters can be cooked with Frog Legs or Toad Legs.

## v3.129.0 — Diner status icons in the Journal
- Each diner line in Journal → Diners has two right-aligned icons before the Reports button:
  - **Bowl (food stock):** green when stocked, yellow when the kitchen holds less than about a day of plates, red when nothing on the menu can be cooked. Tap it to open that diner's Inventory.
  - **G (till):** green normally, red when the till is negative (wages owed). Tap it to open that diner's Overview.
- Red icons pulse gently so problems stand out (no motion if the device asks for reduced motion).

## v3.129.1 — Bowl icon follows the Inventory badges
- The Journal's food-stock bowl now uses exactly the OK / LOW / OUT badges shown on that diner's Inventory tab, for every dish and every ingredient: red if anything is OUT (or NONE), otherwise yellow if anything is LOW, and green only when everything is OK.

## v3.129.2 — Zoomed-out map no longer clips the airship
- In the zoomed-out full map view, things drawn on top of the map were hidden as soon as they left the normal (1×) view area. The parked airship, the boat, fish schools, the whirlpool and the town-wall effects now stay visible across the whole zoomed-out view.

## v3.129.3 — The hero no longer stands on top of walls
- In towns and other indoor maps, walking down toward a wall now stops with the hero's feet at the base of the wall instead of their body overlapping the stones. Exits, stairs and doors along that wall still work as before.
- If the hero ever does overlap something solid below them, that wall is drawn in front of their feet.

## v3.130.0 — Fish breeding ponds at the homestead
- The empty animal pen is gone; in its place are four stone-rimmed fish ponds.
- Face a pond and press the action button to stock it with a pair of any fish you've caught (taken from your pack first, then the larder). Each pond holds one kind of fish.
- Fish breed every morning (the pond grows by half again, up to 30). By default Old Hob nets everything over 8 breeders into the larder each morning, where diner runners can collect it. From the pond menu you can net the extras yourself (a pair stays behind), switch the morning netting off, or release the fish to restock with something else.
- Fish swim visibly in stocked ponds, and the ponds show on the mini-map.

## v3.130.1 — Fish ponds: basket fish and a menu button
- Stocking a pond now counts the fish in your fishing basket (where caught fish go), as well as your pack and the larder. Before, basket fish were missed, so the list could come up empty.
- Standing beside a pond adds a **Fish pond…** button to the action menu, showing what's in it (or that it's empty). Tap it to stock, net or release.

## v3.131.0 — The Rabbitry
- New homestead building: **Rabbitry** (Build tab, 4,000 G), a wooden hutch house with a carrot sign, below the barn.
- Buy a breeding pair of rabbits for 600 G (Animals tab, or the sign inside the rabbitry). From two rabbits on, they multiply every morning (by half again, up to 100).
- Each morning everything over 12 breeders goes to the larder as **Hare Haunch**, ready for your diner runners. You can switch that off to let the hutches fill.
- Step inside to see the bunnies (brown, white, grey and black) hopping around two straw pens, with hutches and carrot troughs along the back.

## v3.132.0 — A bigger homestead, a moved farmhouse and the Harpy Aviary
- The homestead is larger (34 × 24 tiles, up from 26 × 18), with room to the east and south.
- The farmhouse now stands where the fish ponds were, with the mailbox, delivery boxes, shipping bin and Old Hob beside it and a cobbled lane from the main path.
- The old farmhouse yard is now 36 more seasonal field plots, ready to till straight away (Till all, Plant all and the rest include them).
- The four fish ponds moved to the new east side; their fish and settings carry over.
- New building: **Harpy Aviary** (Build tab, 12,000 G), an iron-barred aviary with harpies at the windows. Buy a breeding pair for 3,000 G (Animals tab or the sign inside). They hatch more each morning (up to 40), and everything over 8 breeders goes to the larder as **Harpy Wing** for the diners. Inside, every harpy is kept in its own cage.

## v3.133.0 — Zoom out at the homestead and in towns
- The magnifier under the mini-map (touch view) now also works at the homestead and in every town and village (Valemont, Thornwick, Highmere, Ironhold, Coralhaven, Stormhaven). Tap it to zoom out and see much more of the place at once.
- Each place zooms out as far as its size allows (about 2× for the homestead and towns); the magnifier shows the actual zoom. Indoors (houses, shops, the coop, barn and so on) stays at normal view.
- Your zoom choice is shared with the world map, which still goes out to 3×.

## v3.134.0 — The Horseshoe Homestead: orchard, vineyard, bees, brewery and winery
- The homestead is rebuilt on a 40 × 30 map in the horseshoe layout: a U-shaped cobbled lane starts at the gate, every building sits on it (barn, coop and rabbitry on the left; brewery, winery and aviary on the right; greenhouse and the four fish ponds inside the U), and the farmhouse faces the gate at the top of the U.
- The land wraps around the outside: seasonal fields across the top left (76 plots, plus a row each for Clear more land and Clear the far field), the orchard top right, the vineyard down the west side, a wildflower bee meadow on the east and open pasture for later.
- Existing crops, plots, animals, ponds and buildings all carry over; field plots are moved onto the new field in order.
- New Orchard tab in the homestead menu: plant Apple, Cherry, Peach and Orange trees (1,500 G, 24 spots; each fruits in its own season after 7 days), Grape vines (800 G, 24 spots; grapes in Summer and Fall) and Beehives (1,200 G, 6 hives; honey every day except Winter). Produce goes into the crates each morning for the larder, diner runners or shipping.
- New field crops: Barley (Spring) and Hops (Summer) in the Seeds tab.
- New buildings in the Build tab: Brewery (8,000 G: Ale from barley and hops, Mead from honey) and Winery (9,000 G: Wine from grapes, Cider from apples). Tap the door to start batches in four vats; finished drinks go to the crates.
- New diner dishes: Mug of Homestead Ale, Glass of Homestead Wine, Horn of Honey Mead, Hard Apple Cider, Honey Cake and Orchard Fruit Tart. The larder gains Fruit and Drinks buttons.
- Warping to the Homestead now lands you inside the farmhouse.

## v3.134.1 — Fish ponds grow like a real population
- Pond fish now follow logistic growth: each morning the population grows by r·n·(1 − n/K), with r = 0.6 and capacity K = 30. Growth is fast while the pond is sparse and slows as it fills, so a pair reaches the full 30 in about 11 days (2 → 3 → 5 → 7 → 11 → 15 → 19 → 23 → 26 → 28 → 29 → 30).
- Old Hob no longer nets the pond down every morning. When netting is on, he waits until the pond is full, then nets half (15 fish) into the larder and lets the rest breed back up, about 15 fish every 6 days per pond.

## v3.134.2 — Fish ponds: 20 fish a day across four ponds
- Growth rate raised to r = 2/3 (capacity still 30), so each pond still fills along the S-curve: 2 → 3 → 5 → 8 → 12 → 16.
- Once a pond reaches half capacity (15), where the S-curve grows fastest, Old Hob nets each day's new fish into the larder and keeps it at half: r·K/4 = 5 fish a day per pond, 20 a day with all four ponds stocked (from about day 6 after stocking).
- Turn daily netting off in the pond menu to let a pond fill all the way to 30; you can still net it yourself any time.

## v3.134.3 — Frogs in the fish ponds
- Every stocked fish pond now also has frogs. They arrive as a pair, follow the same S-curve as the fish (r = 2/3, capacity 30), and from half full Old Hob catches each day's new frogs as Frog Legs: 5 a day per pond, 20 a day across all four, on top of the 20 fish.
- Frogs sit on the lily pads, and the pond menu shows the frog count and how many Frog Legs have gone to the larder. Netting by hand takes both fish and frogs down to a breeding pair of each.

## v3.134.4 — Runners restock what the kitchen used
- Each morning, runners first bring back exactly what the diner used the day before (same ingredients, as far as the homestead has them), then top up the shortest ingredients with their usual extra (6 / 12 / 20), plus 2 more for every customer turned away the day before.
- Daily limits: Hire runners up to 60, More runners up to 120, Sky skiff up to 200.
- A diner that starts empty now catches up within 2–3 days instead of never.

## v3.134.5 — Sell homestead goods one item at a time
- The homestead Sell tab lists goods alphabetically, each with **Sell 1**, **Sell 10** and **All** (showing what the whole stack is worth). Ship everything is still at the bottom.

## v3.135.0 — The Homestead ledger
- New **Homestead** menu, right after Party in every menu (once you've found the homestead). It works like the Journal: pick an area on the right, see its details on the left. The Homestead page moved out of the Journal into it.
- Areas: Overview, Fields, Greenhouse, Coop, Barn, Rabbitry, Aviary, Fish ponds, Orchard, Vineyard, Bees, Brewing and Earnings.
- Each shows current numbers (counts, capacity, daily output, what's been sent to the larder) with charts:
  - **Rabbitry and Aviary:** growth rule, how many are born tomorrow, a 30-day population chart against capacity, a 14-day projection, and daily larder deliveries.
  - **Fish ponds:** the logistic formula, each pond's fish, frogs and tomorrow's growth, a 30-day chart per pond, the S-curve for a new pond with and without netting, and fish and Frog Legs netted each morning.
  - **Coop and Barn:** flock and herd size over time and daily eggs, milk and wool.
  - **Fields and Greenhouse:** plots by state, crops in the ground with harvest timing, and harvests per morning.
  - **Orchard, Vineyard and Bees:** trees by kind, what's fruiting, and daily fruit, grapes and honey.
  - **Brewing:** each vat with a progress bar, and how many batches your ingredients could make.
  - **Earnings:** total earned, what's waiting in the crates, sales per day, and the most valuable goods.
- The homestead now keeps a daily record (last 45 days) for these charts, starting from this update.

## v3.135.1 — Winter snow everywhere
- In Winter, rain is Snow and storms are Blizzards in the clock and weather readouts, and the sky icon shows falling flakes instead of raindrops.
- Fishing in Winter: snow drifts down over the water and melts into small rings on the surface (a heavier, wind-driven fall in a blizzard).
- Camping in Winter: snow falls on the camp with a snowy ground strip, and the caption says snow is settling on the tent (or a blizzard is howling) instead of rain.
- Battles on the world map in Winter weather show snow instead of rain.

## v3.136.0 — Homestead financial reports
- New **Financial reports** page in the Homestead menu, laid out like the diners' reports:
  - **Daily income** bars for the last 14 days.
  - **Income statement** (last 7 days and all time): sales by kind (crops; eggs, milk and wool; fruit, grapes and honey; drinks; meat and fish; animals sold back), food supplied to your diners at market value, total revenue, seeds, net income and margin.
  - **Cash flow**: cash from farming (sales minus seeds) and cash invested (animals, buildings and land, trees, vines and hives), net cash to you, and food sent to the diners.
  - **Balance sheet**: goods in the crates, food in the larder, livestock, pond fish and frogs, buildings and land, and trees, vines and hives, against what you've put in, taken out and sent to the diners.
- The homestead's books start from this update. Everything bought before then still shows on the balance sheet at cost.

## v3.136.1 — Sleep at the farmhouse whenever you like
- Inside the farmhouse the action menu has a **Sleep** option (the big bed in the bedroom does the same). It always asks: sleep until morning, sleep until nightfall, or cancel, at any time of day or night. Before, at night it went straight to morning.
- Sleeping fully restores HP and MP and cures status effects. Nobody can sleep under a Blood Moon.

## v3.136.2 — Daily profit as a line chart
- Each diner's Reports page shows daily profit for the last 14 days as a line chart instead of bars: a zero line, a dashed gold average line, red dots on losing days, and the average, best and worst day underneath.
- Tap the chart to read any day's profit, plus how many were served and turned away.

## v3.136.3 — Winter weather messages say snow
- When the weather changes in Winter, the world map now says "It starts to snow." instead of rain, "The wind howls. A blizzard is blowing in!" instead of a thunderstorm, and talks about snow clouds and clear, cold skies.

## v3.136.4 — Runner deliveries on each diner's Reports page
- New **Runner deliveries** section on each diner's Reports page:
  - a line chart of ingredients delivered vs. ingredients used each day;
  - what the runners brought over the last 7 days, by ingredient with value;
  - each morning's delivery item by item, or when it was lost to an ambush or the road was unsafe.
- Deliveries are recorded from this update on, so the section fills in starting tomorrow morning.

## v3.136.5 — Swipe between restaurants
- In a diner's sheet, swipe left or right to flip to the next or previous restaurant, staying on the same page (Overview, Reports or Inventory). A bar at the top also has ◀ / ▶ buttons with the neighbouring restaurants' names and shows "2 of 6". On a keyboard, Shift + ← / → does the same.
- Swiping over a wide table or a chart still scrolls or reads the chart instead.

## v3.136.6 — Foldable report sections, daily profit first
- Every section of a diner's Reports page (and the All locations company report) has a ▾ heading: tap it to fold the section away or open it again. Folded sections stay folded as you swipe between restaurants and the next time you open the reports.
- Daily profit is now the first section on each restaurant's report.
- Runners stop topping up an ingredient once the kitchen already has 30 of it, so a diner that can't cook (for example, eggs but no vegetables) no longer fills up with 50 eggs a day. They still bring back what was used the day before.

## v3.137.0 — The Cloudspire
- The Sky Tree on the world map is redrawn as the Cloudspire: a slender, vine-wrapped trunk that climbs straight up into a bank of clouds, with a few small leafy ledges, flared roots and a lantern-lit doorway at the base. It replaces the huge round-crowned tree, so it sits much better beside the mountains and the volcano.
- The ground around its base is plain grass instead of a dark square. The entrance and the 20 levels inside are unchanged.

## v3.137.1 — Foldable Inventory sections
- On a diner's Inventory tab, "Dishes on the menu" and "Ingredients" fold up like the report sections: tap the ▾ heading. Each heading shows a colour-coded count (for example "2 low · 2 OK" or "1 out · 3 OK"), so you can see what needs attention even when folded.
- Folded sections stay folded as you swipe between restaurants and the next time you open the sheet.

## v3.137.2 — Day & season above the sky window
- A single line — **Day N · Season D/45 · Year Y** — now sits just above the sun/moon window on the world map and in towns.
- The sky window and the Quests panel shift down slightly to make room; the label hides when a menu is open.

## v3.138 — Homestead ledger: Larder
- New **Larder** tab (second in the Homestead menu) tracking supply and demand for every food item.
- Daily flows are recorded: **coming in** (harvests, eggs, milk, ponds, anything you store), **going out** (runners to the diners, sales, other use), and the diners' **kitchen demand**.
- 7-day averages for in / out / demand / net, plus a "Running short" list with days of stock left.
- Charts: in vs. out vs. demand for the last 21 days, and stock on hand with a 14-day projection at the current pace.
- Contents grouped by type (Meat, Fish, Produce, Fruit, Eggs & Dairy, …), alphabetical within each group, foldable; tap an item for its own figures and charts.
- Chart axes now use round tick values.

## v3.138.1 — Wading the fen; the Valemont diner moves
- Walking through Croakmire Fen now shows the hero wading: shins in murky water, reeds swaying around the knees. It covers less of the hero than the forest canopy does.
- The Valemont Village Hero's Diner moves to the red-roof house on the bottom row. The old diner (top-right) is a regular house again.

## v3.138.2 — Larder: diner demand breakdown
- New **Diner demand breakdown** in the Larder tab: a line chart of ingredients needed per diner over the last 14 days.
- **What each diner needs**: per diner, a split bar and a list of items (7-day average per day), with the diner's kitchen stock and the homestead stock (green / yellow / red). Tap an item to open its own charts.
- "Needed" = what the kitchen cooked with plus what it lacked for meals it turned away (diners now log the ingredients behind missed meals), so a shortage still shows as demand.
- An item's page shows which diners need it and how much.

## v3.138.3 — Status shows buffs on top of base stats
- On the Status screen, each stat shows its **base value** with the change from conditions beside it: green **+N** for buffs, red **−N** for debuffs (e.g. Well Fed: Attack 268 +27).
- Max HP and Max MP rows added so the Well Fed HP bonus is visible.
- A short note lists what the active condition changes.

## v3.138.4 — Cloudspire crown fixed
- The Cloudspire's cloud bank was sliced off at the left, right and top edges of its picture. It's now a whole, rounded cloud crown that sits fully inside, and the trunk ends inside the clouds instead of poking out the top.

## v3.139 — "Yesterday" column on income statements
- Each diner's income statement, the consolidated (all diners) statement, and the Homestead income statement now have a **Yesterday** column before Last 7 days and All time.

## v3.140 — Bees at the homestead hives
- Every hive you've set up has five honeybees looping out over the wildflowers and back, with flapping wings.
- They're out in Spring, Summer and Fall during the day. In Winter, at night and in the rain they stay in the hive.

## v3.141 — Choose how many rabbit breeders to keep
- Homestead → Animals has a new **Breeders kept** row with −10 / −2 / +2 / +10 buttons (2 to 66, default 12).
- Each morning the rabbits grow ~50% and everything over the breeder count goes to the larder as Hare Haunch, so the daily yield is about half the breeders (12 → 6 a day, 34 → 17, 66 → 33).
- Buying pairs now gets you to a bigger breeder count faster. The ledger and the rabbitry sign use the new setting.

## v3.142 — Homestead and Diners in the party menu
- The party menu now has **Homestead** and **Diners** under Journal. Homestead appears once you've met Old Hob, and Diners once you own a diner.
- Homestead opens the ledger, and Diners opens the journal on the Diners tab. Closing either one brings you back to the party menu.
- Homestead was removed from the other menus.

## v3.143 — Tidier menus
- The touch action ring no longer has **Journal** or **Classic view**. Journal is in the party menu, and Classic is in Options.
- The Journal no longer has a Diners tab. **Diners** in the party menu opens its own Diners screen, and leaving a diner you opened remotely brings you back to it.
- Every menu's **Close** button now reads **Back ↩**.

## v3.144 — Run the rabbitry from the rabbitry
- Homestead → Animals now only buys and sells. The Rabbits row just has **Buy a pair**.
- The sign inside the Rabbitry is where you manage it: keep more or fewer breeders (+2/+10/−2/−10), start or stop sending extras to the larder, and buy a pair. The menu stays open after each change so you can adjust in one visit.

## v3.144.1 — Bees go home at dusk
- Through dusk the bees' loops shrink toward their hive, they gather at the hive door, and they slip inside one by one. The last one is in at about 7:30 PM.
- At dawn it runs in reverse: they come out one at a time and spread back over the flowers.

## v3.144.2 — Homestead buttons stacked
- In the Homestead menu (Seeds, Animals, Orchard, Build, Sell), each row's buttons (Buy, +10, Sell…) now stack in a neat column instead of squeezing side by side.
- On narrow phone screens the description sits on top with the buttons full width beneath it.

## v3.145 — Swipe between characters
- On any screen with the ◀ ▶ character arrows (Equip, Status, Skills and the rest), swipe left for the next character and right for the previous one.

## v3.145.1 — Hero arrows removed
- The ◀ ▶ arrows are gone from all the character screens (Skills/magic, Equip, Status and the rest).
- Switch characters by swiping left or right, or on a computer by dragging left or right with the mouse.

## v3.146 — Swipe between tabs
- Swipe left or right (or drag with the mouse) to move to the next or previous section on: **Journal** (Stats, Bestiary, Items, Fish Book, Food, Notes), **Homestead ledger**, the **Homestead** menu (Seeds, Animals, Orchard, Build, Sell), **Quests** (Active, Available, Completed), **Options** and shops (Buy/Sell).
- It wraps around from the last section to the first. Swiping on a chart or a wide table doesn't change sections.

## v3.147 — Fold away the section list
- The big two-column menus (Journal, Homestead ledger, Diners, Options, Quests) have a **Hide ›** button above the section list on the right. Tap it to fold the list away so the page uses the full width, and tap **☰** to bring it back.
- Each menu remembers whether it's folded. While it's folded, swipe left or right to switch sections.

## v3.147.1 — Swipe works with the list folded
- Swiping left or right switches sections even when the section list is hidden.

## v3.148 — Swipe through the diner pages
- In any diner, swipe left or right (or drag with the mouse) to turn its pages: Overview → Reports → Inventory → Menu → Stock → Staff → Upgrades.
- Past the last page a swipe rolls on to the next diner's first page, and back past the first page goes to the previous diner's last page. The ◀ ▶ bar and Shift+arrow keys still jump straight between diners.

## v3.149 — Senna's Golem keeps the rain off
- Camping in rain or a storm with Senna in the party plays a new scene. Senna stands in the rain and calls her Golem, which rises out of the ground, raises two earthen pillars and pushes a stone slab roof over the sleeping party.
- Under the roof it's dry. The rain bursts on the roof and drips off the edges, then Senna lies down with the others while the Golem stands guard.
- In Winter the same happens with snow, and the ground under the shelter stays clear.

## v3.149.1 — Senna walks in and Morrow tucks her in
- After the shelter is built, Senna walks in out of the rain instead of popping inside. She lies down next to Morrow, who sits up, pulls a purple blanket over her and lies back down.
- The scene runs a little longer (about 7 seconds) to fit this in.

## v3.150 — 16-bit music and sound effects
- An all-new soundtrack, synthesized live with Web Audio in a Super Nintendo style: flute, brass, harp, pulse, accordion, strings, music-box, bass and drums, run through an SNES-like echo. No audio files to download, and it works offline.
- Original songs: **Title**, **Overworld** (day) and **Moonlit Fields** (night), **Market Square** (towns), **Hob's Acres** (homestead), **Under the Stone** (dungeons), **Steel and Scale** (battle), **The Drake Awakens** (bosses), **Embers** (camp lullaby), plus a **Victory** fanfare and a **Defeat** theme. Songs cross-fade as you move between places.
- Sound effects: menu ticks and back blips, coins when buying or selling, battle start, hits, criticals, misses, spells (fire, ice, holy and the rest), heals, summons, impacts, level up, chests, doors, and the fishing splash, bite and catch.
- **Options › Sound**: mute, a Music volume (Off–100%) and a Sound effects volume (Off–100%), saved on this device. Phones keep audio silent until your first tap.

## v3.150.1 — Battle transition sound
- Walking into a fight (world map or dungeon) now has its own sound, timed to the screen effect: two bright rising stings with the white flashes, a glassy shatter as the screen breaks up, a swirling dive while it pixelates to black, and a deep hit as the battle opens.
- The world or dungeon music fades out during the swirl so the battle theme comes in clean.

## v3.150.2 — Battle entry is a whoosh
- The battle transition sound is now made entirely of air: a quick whoosh sweeping left to right with each white flash, then one big rush that swirls between the speakers as the screen pixelates to black, ending on a soft low thump. The tonal stings and shatter are gone.

## v3.150.3 — Guitar leads the battle music
- *Steel and Scale* (battle) and *The Drake Awakens* (bosses) now carry the melody on an overdriven electric guitar instead of brass: two detuned saws through a soft-clip drive and a cabinet-style filter, with a small bend into each note and vibrato on held notes.

## v3.151 — "Sky Road Shuffle" for the airship
- Boarding the Aurora now plays its own song: a fast Texas-blues shuffle in E (132 bpm, swung), inspired by Stevie Ray Vaughan.
- Overdriven lead guitar plays two 12-bar choruses of blues licks with whole-step string bends. A second guitar chops the chords on the off-beats over a boogie bass line and shuffle drums.
- Landing switches back to the world-map theme.

## v3.151.1 — More bends in Sky Road Shuffle
- The airship theme's lead guitar now bends most of its notes: 70 whole-step bends plus 16 half-step "blue" bends (the minor third up to the major third, and the flat fifth up to the fifth).
- Held notes bend more slowly and vocally than quick ones.

## v3.151.2 — Bigger drums in battle
- The battle and boss themes get a new drum part, about a third louder: a driving kick pattern, a harder snare backbeat, and sixteenth-note hi-hats with accents on the beat.
- A crash cymbal opens every four bars, and every fourth bar ends in a tom fill rolling down four toms.
- The kick drum has a sharper click so it cuts through the guitar.

## v3.151.3 — Short, punchy victory fanfare
- The victory music is now a quick, roughly five-second fanfare: three fast bars on guitar with chord stabs, a snare roll building into a final crash and timpani hit.
- It now plays all the way through instead of getting cut off partway.

## v3.152 — Action ring fans out like the battle menu
- In the touch view, the action ring on the world map, in towns and in dungeons now fans out in an arc on one side of where you tap, like the battle commands, instead of a full circle around it.
- It opens to the right, or to the left when you tap near the right edge, and the arc sizes itself to stay inside the game screen.

## v3.153 — Hold on an enemy to keep fighting it
- In battle (manual control), press and hold your thumb or mouse on an enemy. As long as you hold, every hero you control uses **Fight** on that enemy the moment their turn comes, with a light buzz on phones.
- Slide your thumb to another enemy to switch targets. Let go to choose commands yourself again. A quick tap still works as before.

## v3.153.1 — Zoom out inside homestead buildings
- The magnifier now zooms out inside the Greenhouse, Barn, Coop, Rabbitry and Aviary, as it already does on the homestead grounds and in towns. Each building zooms out as far as its size allows (Greenhouse up to 1.8×, Barn up to 2.4×).

## v3.154 — Customize your diners' floors
- Each Hero's Diner has a new **Customize** tab (it also works from the Diners screen when you're away).
- Pick a floor for each location with a pixel preview: Original oak boards (free), Classic checker (800 G), Cherry checker (800 G), Terracotta (900 G), Herringbone oak (1,200 G), Harlequin (1,000 G) and Flagstone (1,000 G).
- Each floor is bought once per diner, after which you can switch freely. The new floor shows right away, under the tables and chairs too.

## v3.155 — A banjo tune for the homestead
- *Hob's Acres* is now a laid-back, swung banjo tune in G (92 bpm). A five-string banjo plays the melody over forward rolls with the high G drone string, with an upright-style bass and soft brushes.
- New banjo instrument: a bright, short twang with a drum-head resonance.

## v3.156 — Sneaking music for Vesh's night jobs
- When Vesh slips out alone at night, a new song plays: *Night Job*, a swung, suspenseful D-minor creep. A tiptoeing staccato bass walks under a plucked pizzicato melody full of chromatic slips, with low eerie strings and soft ticking hi-hats.
- It switches back to the town music when he returns to the party.

## v3.156.1 — Vesh's lantern when zoomed out; pan-flute homestead
- Fixed: when sneaking at night with the view zoomed out, the soft glow around Vesh sat off to one side. It now stays centered on him at every zoom.
- *Hob's Acres* (homestead) is now slower (70 bpm, unswung) and led by a new **pan flute**: an airy tone with a breathy chiff at the start of each note, a small scoop up into pitch and a slow vibrato, over gentle harp arpeggios, soft strings and bass. No drums.

## v3.156.2 — Thunder that crashes
- Every lightning strike (Thunder, Thundara, Thundaga, Raiton, Raijin's storm and the rest) now plays a real thunderclap: a sharp crack, a deep bass boom that drops in pitch, a rolling low rumble, and a crash cymbal ringing out.
- When bolts strike in quick succession (Raijin, Thundaga across a group), the later ones play a lighter crack and cymbal so the sound doesn't turn to mud.
- Lightning spells wind up with their own electric buzz and crackle instead of the fire whoosh.

## v3.156.3 — Swipe on the All-locations diner screen
- On *Hero's Diners · All locations*, swipe left or right (or drag with the mouse) to switch between **Report** and **Inventory**. It wraps around, and works with the section list hidden.

## v3.157 — Harpies work like the rabbits
- The sign inside the Harpy Aviary now runs it, like the rabbitry: keep more or fewer breeders (+2/+10/−2/−10, from 2 to 32, default 8), start or stop sending extras to the larder, and buy pairs. The menu stays open so you can adjust in one visit.
- Harpies grow about 25% a morning, so the daily Harpy Wing is about a quarter of your breeders (8 breeders: 2 a day, 32 breeders: 8 a day).
- Homestead → Animals only buys harpy pairs now.

## v3.158 — Manage animals from the Homestead ledger
- The Coop, Barn, Rabbitry and Aviary pages of the Homestead ledger now open with a foldable **Manage** panel, so you can act on what the charts show without leaving:
  - **Coop / Barn**: buy 1 or 10 (or up to the room left) and sell 1 or 10 chickens, cows and sheep.
  - **Rabbitry / Aviary**: set breeders kept (−10/−2/+2/+10), turn sending extras on or off, and buy a breeding pair.
- Each change shows a short note and your gold on hand, and the stats and projections below update straight away.

## v3.159 — Bobby, his room, and volleyball
- Old Hob is now **Bobby**.
- Bobby keeps hours: he works the homestead from 6 AM, heads inside at dusk (6:30 PM), sits by his rocking chair in the evening, and sleeps from 10 PM.
- The farmhouse has a new east wing, **Bobby's Room**: straw hat and coat pegs, his almanacs, the Harvest Fair volleyball runner-up cup, a patchwork quilt bed, a photo of his prize pumpkin, a rocking chair, his banjo, a fishing rod, his old dog Biscuit's bed, and jars of saved seed. Each one has a story if you inspect it.
- A sand **volleyball court** east of the house. Inspect the net during the day to play Bobby to 7 points; the rest of the party cheers from the sideline. Drag to move and tap to jump (← → and Space on a keyboard). Your wins and losses are kept.

### v3.159.1
- Walking into the volleyball net now offers a game, and walking into the things in Bobby's room shows their stories.

### v3.159.2
- The volleyball court is about half the size (7×3 tiles, net in the middle).

## v3.160 — Evening chess with Bobby
- A chess table in Bobby's room. From dusk until he turns in (6:30–10 PM), walk into it to play him. You take White.
- **Friendly game** (Bobby looks two moves ahead and makes the odd loose move) or **Play to win** (three moves ahead plus capture sequences).
- Full rules: castling, en passant, promotion (to a queen), check, checkmate, stalemate, and a draw when only kings and minor pieces are left. Tap a piece to see its moves, then tap where it goes. Tap Resign twice to resign.
- During the day the board waits; after 10 PM Bobby's asleep. Your wins, losses and draws are kept.

## v3.161 — Slower leveling
- New EXP curve. EXP to the next level now grows with the game's battle rewards: about 400 at Lv 11, 3,000 at Lv 20, 22,000 at Lv 38, 60,000 at Lv 48 and 110,000 at Lv 59. Reaching Lv 60 takes about 1.5 million EXP (was 113,000).
- Roughly 3–7 battles per level early on, 5–12 through the middle of the game, and 15–25 near the cap.
- Existing saves keep their levels. Each hero's EXP is moved up to the start of their current level, so they only need that level's new amount to reach the next one.
- Monster EXP, quest rewards and dragon payouts are unchanged.

### v3.161.1
- The opening Ember Dragon gives 500 EXP (was 800), so a new party finishes it at Lv 11.
- Saves are re-leveled once from their total EXP on the new curve (a short note shows the change on load). Heroes whose EXP was lifted in v3.161 are treated as having been at the start of that level on the old curve.

## v3.162 — EXP curve doubled
- Every level now needs twice the EXP of v3.161: about 800 to reach Lv 11, 24,800 total for Lv 20, 121,000 for Lv 30, 425,000 for Lv 40 and about 3 million for Lv 60.
- The opening Ember Dragon is back to 800 EXP, so a new party still finishes it at Lv 11.
- Saves are re-leveled once more from their total EXP (EXP itself isn't changed).

## v3.163 — EXP curve doubled again
- Every level needs twice the EXP of v3.162 (four times v3.161): 1,600 for Lv 11, about 49,500 total for Lv 20, 243,000 for Lv 30, 851,000 for Lv 40 and about 6.1 million for Lv 60.
- The opening Ember Dragon gives 1,600 EXP, so a new party finishes it at Lv 11.
- Saves are re-leveled once from their total EXP (EXP itself isn't changed).

## v3.164 — Party portraits
- The party menu shows a head-and-shoulders portrait for each hero (32×32 pixel art in a framed tile) in place of the small walking sprite.
- Garrick's swept silver hair and pauldrons, Vesh's bandana and red scarf, Ilse's white hood with its blue mark, Morrow's shadowed hood, glowing eyes and long beard, Senna's green hair, horns and circlet.
- Promotions change the portrait (the Paladin's circlet, cape and cross, the Ninja's mask, and so on). A knocked-out hero's portrait goes grey with closed eyes; a petrified one turns to stone.

### v3.164.1
- At dusk Bobby walks up to the path, along it to the farmhouse door, and goes in (instead of vanishing). At 6 AM he comes out the door and walks back to his spot. He waits if you are standing in his way.

### v3.164.2
- Bobby has black hair (his own sprite now, separate from the other farmers).

## v3.165 — Bobby's portrait
- Bobby has a hand-drawn head-and-shoulders portrait: black hair going grey at the temples, a bushy mustache and stubble, crinkled smiling eyes, a red flannel shirt and denim overalls, on a warm lamplit backdrop.
- The chess board shows Bobby's portrait on the left and your lead hero's portrait on the right, with crisp name labels.

## v3.166 — Party order
- New **Order** command in the main menu. Tap Order, tap a hero, then tap another hero: the two swap places. Keep swapping, then tap Order again to finish.
- The battle line-up follows the party order (top to bottom), and the first hero in the list leads the party on the map.
- Double-tapping a hero to change their front/back row still works when you are not in Order mode.

### v3.166.1
- Fix: after a long chess game (or volleyball) on a phone, the room could go blank with only the characters showing. Mobile browsers can silently wipe the big cached map images when memory runs low; the game now repaints them after each minigame and checks for a wiped image every few seconds.

## v3.167 — More battle and victory music
- Four new battle themes join the original, and each regular battle picks one at random (never the same one twice in a row). Bosses keep their own theme.
  - **Steel Gale**: D minor guitar riffing at 160 bpm.
  - **Brass Charge**: heroic brass in G minor at 152 bpm.
  - **Clockwork Clash**: fast chiptune square-wave arpeggios in A minor at 172 bpm.
  - **Thunderstep**: a heavy, half-time guitar stomp in F♯ minor with bends.
- Four new victory fanfares join the original, picked at random after each win (about 5 seconds each): Brass Hurrah (F), Guitar Rip (A), Chip Jingle (G) and Flute Triumph (D).

## v3.168 — Chess levels
- Three levels at Bobby's board: **Easy game**, **Friendly game** and **Play to win**.
- Easy: Bobby looks one move ahead, grabs pieces without checking whether you can take back, sometimes doesn't notice a capture at all, and often settles for a decent move instead of the best one.
- Friendly: he checks your best reply, but about one move in six he overlooks it, and now and then plays a looser move.
- Play to win is unchanged. Bobby never misses a mate in one at any level.
- In engine-vs-engine tests, Friendly beat Easy 9–1 and Play to win beat Friendly 6–0.

## v3.169 — Poker night
- Every tenth day (day 10, 20, 30…), from 6:30 PM, Bobby's friends Josh, Billy, Darin and Jason come over and gather with Bobby around the farmhouse table. Bobby reminds you during the day, and you'll hear the wagons arrive if you're at the homestead.
- Talk to any of them, or walk into the table, to buy in for 1,000 gold (1,000 chips). No-limit Texas hold 'em, six-handed: blinds 10/20, rising every 10 hands; a rotating dealer button; side pots for all-ins.
- Each player has a style. Josh is aggressive, Billy calls everything, Darin only plays strong hands, Jason bluffs, and Bobby plays solid poker. They judge their hands by simulating how often they'd win.
- Controls: Fold, Check/Call, a raise slider with ½-pot and pot buttons, and All-in. Cash out between hands for your chips in gold (leaving mid-hand folds you first). The game clock stops while you play.
- Clean out the whole table and Bobby will never live it down. Your nights, net winnings and biggest stack are recorded.

### v3.169.1
- The diner Stock tab is grouped by item type (Meat, Fish, Produce, Fruit, Eggs & Dairy, Grain, Spice, Sweets, Drinks), alphabetical within each group, with a count on each heading. The ✓ still marks items the menu uses.

## v3.170 — The front porch, and talking with Bobby
- The farmhouse has a front porch with a railing and two rocking chairs. Bobby rocks in one through the day (and walks in at dusk, out at dawn).
- Sit in the other chair, or talk to Bobby, and a chat screen opens over the bottom of the screen: Bobby's portrait, what he's saying (tap for more), and questions grouped into four topics. Time stands still while you chat.
  - **Catch up:** how the farm is doing (live counts), your last chess game, his poker buddies, how you've done at poker, and his own story.
  - **Homestead:** what to plant now (with gold-per-day figures for the season and what will finish before it turns), keeping crops alive, which animals pay, rabbits and harpies, brewing and wine, and how to make the most gold.
  - **Hold 'em:** how a hand works, what beats what, which hands to play, pot odds, and how to beat each of his friends.
  - **Chess:** how the pieces move, opening advice, not losing pieces, checkmating, special moves, and how hard each of his levels is.
- Bobby remembers your chess games (your opening, your best capture, whether you castled, if he took your queen) and your poker nights (biggest pot, who you busted), and brings them up.
- Talking to Bobby no longer opens the homestead menu; that's in the main menu under Homestead.
- After dark, sitting on the porch is just a quiet rock under the stars.

## v3.171 — The Aurora's deck, SNES airship style
- The top deck is redrawn as a long, stepped hull in the style of the SNES-era Final Fantasy airships: slate-blue deck planks, a brass balustrade all the way round, and the wooden hull side with portholes and a keel showing below the deck.
- An engine house with a smoking funnel at the stern (and Engineer Tollen tending it), four deck vents, the hatch below amidships, crates and barrels, and the helm at the bow with Helmsman Borin and Lookout Pell.
- Two propellers turn under the keel, and the camera sits a little low on deck so you can see the hull beneath the rail.

## v3.172 — Sorting the Bestiary
- The Bestiary has sort buttons: Most slain, Name (A–Z), HP, EXP, Gold, Region and Weakness. Region and Weakness group enemies under headings with a count. The detail line changes to match (EXP or gold first when sorting by them). Your choice is remembered.

### v3.172.1
- The Battle Simulator list on the Aurora sorts too: Weakest, Toughest, Name, Most defeated, EXP, Gold, Region and Weakness (the last two grouped under headings). Your choice is remembered.

### v3.172.2
- The magnifier works on the Aurora's top deck: zoom out to 1.5× or 2× to see the whole ship, propellers and all.

## v3.173 — The Aurora's balloon
- The airship's gas balloon now hangs over the top deck: a long canvas envelope with seams and brass bands, an iron girder with cross-bracing slung underneath, and rigging ropes fanning down to the top rail. It sways gently as you fly.
- The deck moved down four rows to make room overhead, so the balloon shows best zoomed out.

### v3.173.1
- The Aurora's deck matches her world-map sprite: a gold ram juts off the bow past the helm, and a big propeller spins on a shaft off the stern behind the engine house.

### v3.173.2
- The Aurora reads front-to-back now: the stern is broad and square (engine house and propeller), and the hull steps in toward the bow from about two-thirds of the way along, narrowing to the helm.
- The bow ram is much bigger (about five tiles long): gold with a sunlit upper face, shaded underside, ribs, a glint at the tip, and a riveted mounting collar on the bow.

### v3.173.3
- The bow ram is sized to the bow tip and mounted flush on a riveted collar.
- The balloon sits centred over the hull, and every rigging rope now ties off on the railing below it, including the stepped rails toward the bow.
- The two keel propellers both hang under the keel on struts and spin properly: three blades turning in perspective with a motion blur.

### v3.173.4
- The keel sits flush under the hull (same width, square ends), with the two propellers spaced evenly beneath it.

## v3.174 — The view from the deck
- From the Aurora's top deck you now see the actual ground below the ship (grassland, forest, desert, mountains, coast or open sea), taken from the world map at her position, small with altitude and softened by a haze, with clouds drifting past. Wherever you land or take off from, the view below matches.
- The ground shifts a little slower than the deck as you walk around, for a sense of height.
- The stern propeller is bigger: a longer banded shaft, a heavier mount, longer blades and a larger brass hub.

## v3.175 — Exhaust pipes
- The engine house no longer has a funnel on its roof. Instead, two iron exhaust pipes with brass bands run straight back from its stern wall across the deck and over the stern rail, ending in flared mouths above and below the propeller shaft.
- Smoke puffs from the two pipes in turn, streams aft, and corkscrews as it passes through the propeller wash. At night the pipe mouths glow orange.
- The pipes are solid, so you walk around them at the stern.

### v3.175.1
- Senna wears purple: lavender hair, violet eyes and a deep plum robe with gold trim (her promoted look adds a rose-pink sash), in her portrait, walking sprite and battle sprite.

### v3.175.2
- New looks for three of the party, in their portraits and in every sprite (map, battle, camp, promoted forms): Garrick is Latino, with warm tan skin and brown eyes; Ilse is Black, with deep brown skin, dark brown eyes and dark curls under her hood; Senna is East Asian, with light golden skin and dark brown eyes (keeping her purple hair).

## v3.176 — Archery
- **The range:** the open lawn west of the farmhouse is now an archery range: a dirt lane with a white shooting line, a bow rack, three straw targets backed by hay bales, and a fletcher's crate of arrows. Walk into the rack or a target to shoot a round, or into the crate to shop.
- **The game:** a view down the range. Hold to draw; release when the draw meter is in the gold zone (too early and the arrow drops short, too long and your arms shake and the sight swings wider). Drag (or arrow keys) to aim; the sight always sways, so time the release as it crosses the gold. A wind flag and the header show the wind, which pushes the arrow more at longer range. Three arrows each at 20, 40 and 60 paces, with smaller targets and stronger wind further out; up to 90 points. 50+ wins 3 special arrows, 70+ adds 5 more, 85+ adds 10 Holy Arrows. Your best score is kept.
- **Bows (High Cleric only):** Shortbow, Longbow, Elven Bow and Seraph Bow, sold at the fletcher's crate. Only Ilse can equip them, and only once she is a High Cleric.
- **In battle:** with a bow, Ilse's Fight becomes **Shoot** (full damage from the back row) and she gets **Quiver** to choose the arrow (free action). Wooden arrows never run out.
- **Arrows:** Fire, Frost, Storm and Tide (elemental damage that hits weaknesses), Holy (stronger holy damage), Venom (70% poison), Pinning (knocks the target's next turn back), Leech (heals Ilse for about a third of the damage) and Piercing (40% critical chance). Sold in bundles of 10 or won at the range.

### v3.176.1
- Archery: the bow is mirrored and sits just left of centre (grip in your left hand, string on the right), and an arrow is nocked on the string, resting on the grip and pointing at your sight. Its fletching shows the arrow type you have chosen.
- The range follows the clock: dawn and dusk skies with the sun low, a blue midday sky with the sun overhead, and a starry night with the moon, darker grass and a lantern glow on the target.

### v3.176.2
- Archery view redone in a real first-person stance: the target sits left of centre down the lane; the bow stands upright just right of centre (cream limbs running off the top and bottom of the screen, a red-lacquered riser, a brass arrow rest); your forearm, in the archer's own skin tone and wearing a strapped arm guard, reaches in from the bottom left to grip it; the arrow runs from the bottom-right corner across the rest, its shaft tinted by the arrow type, and slides back as you draw.

### v3.176.3
- Archery: the arm is gone; just the bow and arrow in view.

## v3.176.4
- Archery range flipped: the shooting line, bow rack and arrow crate are now on the east end near the house; the targets and hay bales are on the west end.

## v3.177 — Dagger throwing
- Every thieves’ guild cellar has a dagger board and a dagger case by the north wall.
- Dagger minigame: hold to wind up, release when the spin meter is in the gold (early sinks low, late lands high, way off clangs hilt-first). Three daggers at 3, 5 and 7 paces; the board can swing at range.
- Challenge each guild master (Silk → Old Mags → Grubb → Whisper), dagger for dagger. Each needs the guild rank and the previous master beaten; each is better and their boards swing harder. First wins give daggers, Ironfang and Whisperfang.
- Vesh gets a Throw command in battle: free Throwing Knives, or Flame, Frost, Thunder, Tide, Venom, Jester’s (confusion) and Shadow (pin) Daggers.
- Foes can now be confused: they may hit an ally or themselves. Bosses and dragons are immune.

## v3.177.1
- Archery range moved down one tile, leaving a row of grass between it and the garden.

## v3.178 — High-detail battle sprites
- The battle screen now draws at 3× resolution; everything keeps its size, but the party is drawn at 36×42 (9× the pixels of the old 12×14 sprites).
- Each hero (and promoted form) is built from the old sprite with smoothed edges, shading, a dark outline, two-eyed faces, and hand details: Garrick’s sword and helmet shine, Vesh’s dagger and belt pouch, Ilse’s gold cross, Morrow’s glowing eyes and beard, Senna’s hair strands and circlet gem, stitched trim and robe folds.
- Sprites are drawn once per state (normal, KO/stone, hit flash, poisoned) and cached, so battles draw faster than before. The map keeps its current scale.

## v3.179 — Hand-drawn battle sprites
- All five heroes (and their promoted forms) are now drawn from scratch at 36 wide, the same way as the Senna mock-up: Garrick in a steel helmet with a sword and baldric (Paladin: silver armour, gold-cross tabard, red cape), Vesh with swept-back green hair, scarf and dagger (Ninja: hood, mask and red headband), Ilse in a blue-trimmed white hood with a crook (promoted: gold trim and an orb staff), Morrow in a shadowed hood with glowing eyes and a long beard (promoted: tall green-banded hat), and Senna with her flowing hair, circlet and horn ornaments (promoted: rose mantle and gold embroidery).
- Recolours still flow from each hero’s palette; KO, stone, hit-flash and poison looks all work as before.

## v3.179.1
- Random encounters on the NE and SW islands (day and night) and at sea now give one-eighth the EXP and gold. Tower and boss battles are unchanged.

## v3.180 — Hand-drawn summons
- All twelve summons are redrawn by hand at 330×312 (3× detail; same size in battle): Undine rising from a curling wave, Sylph with veined wings and a leaf crown, a mossy rune-lit Golem, Glacia with an icicle crown and shard-hemmed gown, Raijin on his storm cloud inside a ring of drums, Pyralis with a flaming mane and lava cracks, Gaian of layered rock with crystals and saplings, Odin with a winged helm on eight-legged Sleipnir, a full-spread Phoenix, Drakonis with bone-ribbed wings and a glowing heart, Alexander as a gold-trimmed fortress under a halo, and Leviathan coiling out of the sea.
- Each is snapped to its own palette with a dark outline, so it stays crisp pixel art.

## v3.180.1
- Fix: heroes could vanish in battle (bars and shadows only) after the app sat in the background, because the phone wiped the cached sprite images. Each cached hero and summon image now keeps a copy in memory and repaints itself if wiped.

## v3.181
- Camp scenes (supper, stargazing, song, night watch, sparring, and the rain/snow shelter) now play on their own 3x layer over the map, so the party appears in its hand-drawn detail.

## v3.181.1
- The Aurora’s balloon is now a full cigar-shaped envelope with a domed top, so it looks whole when the deck is zoomed out.

## v3.181.2
- The airship deck now zooms out to 2× at most.

## v3.182
- Random encounters at night (20:00–5:00) are 20× harder: foes have 20× HP and deal 20× damage. Bosses, towers and other scripted battles are unchanged, and so are rewards.

## v3.182.1
- Each diner’s header now shows, under its stars, the money in that diner’s till and its all-time profit margin (profit ÷ sales, with the profit and sales figures). The gold line above is labelled “Party gold”.

## v3.183 — Hand-drawn fishing
- The fishing scene now draws at 3x detail like battles and camp.
- All 21 fish are hand-drawn with their own markings (mackerel waves, perch bars, trout band, koi patches, pike beans, catfish whiskers, swordfish bill, tuna finlets, glowing squid, a writhing sea serpent) and wag their tails as they swim.
- New backdrops: banded skies, a far shore with a lighthouse at sea or a tree line at the pond, deep water bands, sand with coral, starfish and shells or a muddy pond bed with a sunken log; swaying kelp and eelgrass; a sailing boat with a lantern or a dock with posts, a bucket and a tackle box; lily pads and cattails.
- Sun, clouds by weather, rain rings, snow, storm flashes, stars and the moon in its phase; a red-and-white bobber and a proper rod.
- The line gauge, THRASHING!, bite marks and the catch card (fish name, size, NEW!/RECORD!) use the game’s pixel font; the Stop fishing / Reel in buttons match the menus.

## v3.183.1
- Bumping into the farm mailbox no longer opens the Home Goods catalog; it just has a line or two. Orders can now be mailed straight from the catalog wherever it’s opened (Home menu or the magazine in the farmhouse).

## v3.184 — Walk-in inns
- Every inn door (Valemont, Thornwick, Ironhold, Highmere, Coralhaven, Stormhaven, Gloamhollow) now leads inside a hand-painted inn drawn at 3x, each with its own name and colours (The Gilded Hearth, The Sleepy Ox, The Anvil & Ale, The Starlit Spire, The Salty Pearl, The Lightning Rod, The Lantern House).
- Inside: a reception desk (rent a room), a guest room with five beds in the party’s colours (the party sleeps in them while resting), a bar with shelves of bottles and a barkeep, an upright piano against the wall (play it by day; a pianist plays in the evening), a stage with drapes, footlights and a bard, candlelit tables, a fireplace, and patrons who chat, dance, wander and snore. Townsfolk are drawn at 3x too.
- Candles and the fire flicker, lamps glow at night, music notes rise from the stage, and the inn plays swing music.
- The barkeep sells drinks that buff the party for a few battles (one at a time): Hearth Ale (+10% damage), Honey Mead (heal 20% HP at battle start), Ironbrew Stout (-15% damage taken), Elven Wine (+25% MP at battle start), Quicksilver Cider (+20% turn speed), Dragonfire Whiskey (+25% damage, +10% taken), Golden Lager (+30% gold), Scholar’s Sherry (+30% EXP), and a Glass of Milk to sober up.

## v3.185 — Hand-drawn townsfolk everywhere
- Townsfolk are now hand-drawn from templates (man, woman, child, dwarf, king, queen, guard, smith, nun, hooded wizard, Inkwell) in their own colours, with per-person touches: hats, hoods, masks, wizard hats, aprons, beards, crowns, robes, a lute, a miner’s lamp, a spear, a hammer. All 62 named townspeople are covered.
- Towns, the homestead and other interiors now draw at 3x when you aren’t zoomed out, so townsfolk and the party appear in full detail; zooming out with the magnifier works as before. The airship deck keeps its normal view. Animals and objects keep their original pixels.

## v3.185.1
- Fix: the zoom magnifier disappeared in towns after v3.185. Towns are zoomable again; at 1x they use the detailed 3x drawing, and zooming out works as before.

## v3.185.2
- Fix: a gap in the inn wall where the bar meets the guest room; the dividing wall now runs up to the ceiling.

## v3.186 — cutaway inns
- Every inn is now drawn as a cutaway: you look into the room from where the front wall would be, with the back wall facing you, side walls slanting in, a beamed ceiling and a plank floor that narrows toward the back.
- The tavern hall: bar and bottle shelves on the back wall, an arched stairway up, the piano, a stage along the left wall, the fireplace and kitchen door on the right, four candlelit tables, a chandelier and the reception desk.
- The guest room is upstairs: five beds with each hero's quilt, nightstands with lamps, a wardrobe and a window. Walk through the arch to go up; walk to the front edge to come back down.
- People shrink as they walk toward the back and are drawn in depth order, so they pass in front of and behind tables, the bar and the desk.
- Resting shows the party asleep with their heads on the pillows, and you wake up in the guest room.
- Each room is a small 3D box painted at 3× in about 0.15 s; it is a third the memory of the old inn painting.

## v3.187 — isometric inns
- Inns are now little isometric dioramas seen from above at an angle: two back walls with a pale cut edge, the front walls cut away, and the floor sitting on a slab like a model room.
- Tavern hall: the bar and bottle shelves along the right wall, the arched stairway up, the piano, the stage and its drapes along the left wall, the fireplace, four candlelit tables on the rug, the reception desk, and a doormat at the open front where you walk out.
- Guest room: five beds along the wall with each hero's quilt, nightstands and lamps, a wardrobe, a window, and the stairs down at the front edge.
- People are drawn at full detail and sorted by depth, so they pass in front of and behind the furniture.
- Movement follows the screen: up on the screen moves you up and back into the room.
- The whole room fits on one screen; nothing scrolls.

## v3.188 — the isometric farmhouse
- Every farmhouse room is now its own isometric diorama: the bedroom, kitchen, living room, dining room and Bobby's room. Walk through a doorway and the view moves to the next room.
- Bedroom: soft blue walls, the big green-quilted bed, the hearth with a live fire, windows on two walls.
- Kitchen: red-and-white checkered floor, icebox, green cabinets and counters, the iron stove with its pipe, the sink, and the butcher-block island with a bowl of produce.
- Living room: cream walls, the two couches and low table, the magazine stand, and the front door.
- Dining room: panelled walls, the table for six with chairs, plates and candles, on a rug.
- Bobby's room: his coat pegs, almanacs, harvest-fair cup, patchwork bed, rocking chair, banjo, fishing rod, Biscuit's bed, seed jars and the chessboard.
- Every catalog item has its own isometric drawing; tall pieces turn to face the room when set against the left wall. Rugs lie flat on the floor.
- With something in storage, the spot in front of you glows on the floor (gold when it fits, red when it doesn't) so you can see where Place furniture will put it.
- Windows show the night sky after dark; lamps and the hearth glow.
- Moving diagonally into furniture you can use now counts as bumping into it. Arrow-key pairs (up + right, etc.) walk straight along the floor's lines.

## v3.189 — heroes walk
- All five heroes (and their promoted forms) now have hand-drawn back views: Garrick's helmet and the Paladin's long red cape, Vesh's wild hair and streaming scarf (the Ninja's hood and headband tails), Ilse's hood with its cowl point, Morrow's pointed hood (the Archmage's hat with his beard showing past his ears), and Senna's long hair with her sash tied in a bow.
- In the inns and the farmhouse, walking up into the room shows the hero's back; walking down shows the front. Left and right mirror the pose.
- Walking has a four-step cycle: one boot lifts, both down, the other lifts, both down, with a small bob. Robes sway at the hem and the boots peek out in turn.

## v3.189.1 — standing in a doorway
- In the farmhouse, anyone standing in a doorway in a back wall is now framed by it: the wall beside and above the door hides them, so they read as standing inside the opening rather than painted over the wall, with a touch of the doorway's shadow on them.

## v3.190 — the Aurora's deck in isometric view
- The top deck is now an isometric view that scrolls with you: blue-grey planks fore and aft, the wooden hull and portholes dropping away below, brass railings (the near side is just posts and a rail, so it never hides anyone), the riveted engine house with its smoking funnel, the exhaust pipes running over the stern rail to the big propeller, crates, vents, the helm and the brass bow ram.
- The real world map slides by far below through the haze, with clouds drifting between. Two propellers turn under the keel and one off the stern.
- The balloon floats overhead, its rigging running from the rails up to fittings on the envelope.
- The hatch has a ladder standing straight up out of the hole and dropping straight down into the dark. Walking into it, your hero climbs down into the hole before the view goes below, and climbs up out of it when you come back.
- At night the ground darkens and lanterns glow along the rails. The deck no longer zooms; it always shows at full detail.

## v3.191 — below deck in isometric view
- Below deck is now four isometric rooms, like the farmhouse: walk through a doorway and the view moves with you.
- Crew Quarters: six two-tier bunks with fresh pillows and blue blankets, a long runner, brass portholes and swaying lanterns.
- Quartermaster: Hilde behind her counter of potions and parcels, shelves of bottles behind her, crates in the corners.
- Gangway: doors to every room and the ladder up to the deck, standing straight up in a shaft of daylight. Climb it and your hero goes up out of sight before the deck appears; come down and you descend it into the room.
- Training Room: blue padded mats, weapon racks along the wall, an archery target, and the Battle Simulator's floating crystal on its brass pedestal.

## v3.191.1 — portholes and the target lean with the walls
- Below deck, the round portholes (brass rim, glass, rivets) and the training room's archery target are now drawn on the wall's own plane, so they slant with the room instead of facing the screen flat.

## v3.191.2 — airship deck fixes
- The deck (and below deck) no longer zooms: an old zoom setting can't blow the view up any more, and the magnifier is hidden aboard.
- The engine house loses its funnel and smoke. The two exhaust pipes now run dead straight from the engine house over the stern rail, with brass bands and flared nozzles, and grey exhaust puffs drift back out of them. They're cut into slices, so the crew can walk behind them.
- The stern propeller is 2.5 times larger, turning behind a long drive shaft that comes out of the hull on a bracket.
- The balloon is one smooth envelope, lit from above, with gore seams and rope fittings; its top is no longer cut off flat and its edges are no longer jagged.
- The ground far below is painted at full detail, so coastlines are smooth instead of stair-stepped.
- The stern and bow railings are joined into clean runs, with no doubled posts at the steps.
- The hull portholes are round brass portholes that slant with the hull.

## v3.191.3 — climbing the gangway ladder
- The gangway ladder is wider, and the hero now climbs on the far side of it, facing it, so you see them through the rungs instead of walking through the rails. At the bottom they step back off the ladder into the room.

## v3.191.4 — lift propellers on outriggers
- The Aurora now has four lift propellers, two on each side, spinning flat as before but set well out from the hull. Each hangs from a steel outrigger arm that runs straight out from the hull side, then straight down to a brass rotor hub, with brass collars at the joints.

## v3.191.5 — the hatch ladder on the near side
- The top deck's hatch ladder now stands on the opposite (near) side of the hole. Climbing down, the hero faces the ladder and sinks behind it into the hole, matching the ladder below deck.

## v3.191.6 — hatch frame and deck specks
- The hatch on the top deck has a proper frame: four boards round the rim, even on every side, with the dark shaft inside.
- The little orange specks on the deck are gone. They were the autumn leaves of the outdoor seasons overlay, which sat frozen on the screen up at airship height; it no longer draws on the top deck.

## v3.191.7 — exhaust pipes turn down
- The two exhaust pipes now run straight out of the engine house to just past the stern rail, then turn 90° straight down behind the stern, with a steel elbow and a flared outlet. The bulky brass blocks are gone; the pipes carry thin steel bands instead, so they read as one piece with the engine.
- Exhaust puffs out of the outlets below the stern and trails away behind the ship.
- With the pipes out of the way, more of the stern propeller and its drive shaft show.

## v3.191.8 — clouds drift smoothly
- The clouds below the airship now slide continuously as you walk the deck, moving with the same depth as the ground beneath them, instead of jumping back every few steps.

## v3.191.9 — outriggers centred on the hull
- The four side propeller arms now leave the hull halfway up its side, centred between the deck and the keel, and drop to rotors hanging a little lower beneath them.

## v3.191.10 — portholes clear of the outriggers
- The hull portholes are spaced so none sits behind a propeller arm; each arm now leaves the hull on clear planking between two portholes.

## v3.191.11 — a dragon on the bow
- The Aurora's ram is now a bronze dragon figurehead: a long head with swept-back horns, a crest of fins and a ruby eye, riding a fluted brass spike banded like segments, on a riveted collar set with a red jewel. Gilt scrollwork curls across the bow beneath it.

## v3.191.12 — a tapered hull
- The Aurora's deck now tapers smoothly toward the bow and stern: each step in the old outline is joined by a diagonal, so the hull sides, the planking and both railings follow clean slanted lines. The dark notches that showed inside the railing at every step are gone.
- The dragon figurehead is drawn in front of the bow railing instead of behind it.
- Portholes are spaced evenly along each face of the hull, still clear of the propeller arms.

## v3.192 — pause button
- A pause button sits in the upper right, beside the magnifier (or in its place where there's no magnifier). Tap it and the whole game holds still: the day/night clock stops, nobody walks, battles wait, and flames, propellers, clouds and the sea freeze. The sound pauses too. A "PAUSED" banner shows over the scene; tap the button (now a ▶) to carry on. On a keyboard, P does the same.

## v3.192.1 — no zoom-out inside isometric rooms
- Walking into the farmhouse (or an inn, or the airship) while zoomed out on the homestead no longer leaves the room drawn small in one corner over a frozen picture of the farm. Isometric rooms always show full-screen at full detail, and the magnifier steps aside there; your zoom setting comes back when you go outside.

## v3.193 — the family meal in the isometric farmhouse
- Cooking a family meal now plays out in the farmhouse's own isometric rooms. In the kitchen, Ilse stirs a steaming pot at the stove with her back to you, Bobby chops vegetables on a board behind the island (the pile grows as he goes), and Vesh rummages in the icebox.
- Then the dining room: the party sits round the table for six, three on the far side facing you and three on the near side with their backs to you. Bobby walks in through the kitchen door with a platter and the plates fill one by one; everyone raises a mug over the table for the toast, with sparkles and a "Cheers!"; then they tuck in, heads bobbing, plates emptying, steam rising, lit by the candles.

## v3.194 — isometric guild halls, thieves' guilds and diners
- The Adventurers' Guild, the Ironhold Guild Hall, all six Thieves' Guilds and all six Hero's Diners are now isometric rooms like the inns and the farmhouse.
- New iso fixtures: stone walls with mortar courses, red banners and the bounty board on the wall, the long bar counter, guild tables with mugs and papers, potted plants, the dartboard on its easel and the dagger case, the diner's till and chalkboard menu.
- Walking, bumping into things to use them, and leaving by the front door all work as before.

## v3.195 — isometric castles
- Castle Valemont, the Royal Hall of Ironhold and Castle Arcanum are now isometric, one room at a time like the farmhouse: walk through a doorway and the view moves to the next room.
- Doorways are read straight from each castle's walls. Wide openings (into the great halls) become archways you can see through, and NPCs in the next room no longer show up outside the walls.
- New iso fixtures: stone pillars, golden thrones, the red carpet runner, royal and guest beds, weapon racks, treasure chests (they show open once looted), glowing rune circles, windows and banners on the walls, and the castle's entrance mat.

## v3.196 — the Chapel of the Tide in isometric
- The chapel is now an isometric room: the stained-glass rose window and lancets on the back wall, three more windows down the left wall casting coloured light across the floor by day, the red carpet up the aisle, the altar with its candles, the golden tabernacle and its flickering red sanctuary lamp, six pews (the people waiting for confession sit in the back one), the confessional with its curtains and Father Anselm's light, and the holy water font by the door.
- Ilse's night vision plays out in the same room, with the Seraph's glow at the altar.

## v3.197 — isometric farm buildings that scroll with you
- The Chicken Coop, Barn, Rabbitry, Harpy Aviary and Greenhouse are now isometric. They are too big for one screen, so the view scrolls smoothly with the hero, like the airship deck, at a steady size.
- Coop: straw floor, nest boxes along the back (with eggs once you keep hens), perches, feed troughs and the plank aisle, with every hen wandering about.
- Barn: red plank walls, stacked hay bales and milk cans, stall rails either side of the aisle, cows on the left and sheep on the right.
- Rabbitry: wire-fronted hutches and carrot troughs, rabbits hopping in both pens.
- Aviary: rows of iron cages on dark flagstones, each harpy on its perch behind the bars.
- Greenhouse: glass walls, a flagstone floor and every bed drawn live: grass, tilled or watered soil, sprouts, growing plants, ripe crops and withered ones, with sunlight falling through the glass.

## v3.198 — every dungeon in isometric
- All the dungeons are now isometric with a scrolling view: Frostfang Trail and its ledges and summit, all five levels of Deepdelve, all 100 floors of the Tower of Aether, Gloamhollow Depths, the Sky Tree, the Rabbit Hole and the Wolf Den.
- The floor is each dungeon's own tile art laid flat. Rock stands up as blocks: walls at the back of a passage stand tall, walls in front of one stay low, and solid rock is a dark ledge, so every path stays visible. Any block in front of the hero drops to a stub so the party is never hidden.
- Things that stand up: treasure chests (open once looted), crystal seams in the rock, mushrooms, ice crystals and ice blocks, moon lilies, and the stairs up. Save circles shimmer with rising sparks, and lava glows.
- Random encounters, stairs between floors, chests and exits all work as before.
- The houses you break into at night are isometric rooms too, dark except for a little light around the thief, with the sleepers in their beds.

## v3.198.1 — the host's podium
- Every Hero's Diner now has a wooden host podium by the left wall near the door, with the reservation book and a little bell. Your server waits behind it instead of wandering in front of the door. Talk to the server, or bump the podium, to open the diner ledger.

## v3.198.2 — pause button behind dialogue
- The pause button now sits behind a dialogue box instead of covering its corner.

## v3.199 — interactions on/off
- A new speech-bubble button sits under the pause button indoors and in towns. Tap it (or press I) to turn interactions off, and the bubble shows crossed out. Now walking into people and things doesn't start a conversation or open anything, so you can get past a crowd at the bar. Doors and gates still open.
- With interactions off, press Space, E or Enter to use whatever you're facing, or tap the button to turn bumping back on. The setting is remembered.

## v3.199.1 — the switch moves into the action menu
- The interactions switch is no longer an on-screen button. Tap the right side of the screen to open the action menu and choose "Bump to talk: On/Off". Space, E or Enter still use whatever you face, and I still toggles it on a keyboard.
- The zoom (magnifier) button now sits behind dialogue boxes too.

## v3.200 — the Horse Stable
- A signpost on the empty lot below the rabbitry offers a **Horse Stable for 80,000 G** (it's also in the farm ledger's Build tab).
- The stable is timber and stone: stone lower walls, dark half-timbering, a slate roof with a horse weathervane, an arched double door with iron straps, a lantern that glows at night, and a gold horseshoe over the door. A water trough stands beside it, and your horse grazes there when you're not riding.
- Once it's built, Bobby brings out a horse. Pick a coat (Chestnut, Bay, Black, White, Dapple Gray or Palomino) and give it a name of up to 10 letters.
- Ride: tap the right side of the screen and choose "Ride <name>", or walk up to the horse. You ride about 1.7× walking speed around the homestead and out across the world map, and there are **no random battles while you're mounted**. Choose "Dismount" to get off. Towns, dungeons and buildings are entered on foot, and you're back in the saddle when you come out.
- Inside (isometric): three stalls with straw, your horse in the first one under a brass name plate, hay racks, a tack wall with saddle and bridles, a grooming box, hay bales and oat sacks. Talk to your horse to ride out, rename it, or brush it once a day. Each brushing raises your bond (up to 10), and every bond point makes riding 2% faster.

## v3.200.1 — the clock stops for chess
- The world clock now holds still while you play chess with Bobby, just like at the Texas Hold'em table, so a long game no longer eats your evening.

## v3.200.2 — the horse walks home
- Getting off your horse on the homestead no longer makes it vanish and reappear. It steps out from where you dismounted and trots back to its trough by the stable, finding its way around buildings, ponds and fences. It waits politely if you're standing in its path.

## v3.200.3 — a simpler action ring at home
- Sleep, Larder, Read the catalog and Cook a family meal are gone from the farmhouse action ring. You now use the thing itself:
  - **Larder:** a tall pantry cupboard in the kitchen's front-left corner.
  - **Sleep:** the bed.
  - **Read the catalog:** the Home Goods catalog lying on the living-room coffee table.
  - **Cook a family meal:** the icebox. The stove and dining table now just point you to it, and the table still offers poker on poker nights.

## v3.200.4 — no more clipping into furniture
- In the isometric rooms, the hero is now layered against each tile of long furniture (the kitchen island, counters, bars, tables) by where they really stand. Standing in front of or beside the island, you're drawn fully in front of it. Behind it, the island properly hides your legs. No more half-in, half-out overlaps.

## v3.201 — the Farming ring
- On the homestead and in the greenhouse, the action ring (tap the right side) now has one **Farming** entry in place of the field commands and the Homestead book. It opens nested rings, each with "‹ Back":
  - **Field work:** the actions for the plot you're on (Till, Plant…, Water, Harvest, the fish pond) plus Till all, Plant all tilled, Water all and Harvest all.
  - **Buy:** Seeds, Animals and Orchard. Pick an item, then the amount (×1, ×6, +10…). Unaffordable choices are marked ✕.
  - **Build:** every building, with ✓ on the ones you own. Pick one to see what it does, then Build.
  - **Sell:** each crate good (Sell 1, Sell 10, All) and Ship everything.
  - **Homestead book:** the full book, if you'd rather see it all at once.
- Your gold and a short description show at the top while you browse, and the ring refreshes after every purchase so counts stay current.

## v3.201.1 — seeds by season, and custom amounts
- Farming › Buy › Seeds now opens a ring of seasons (the current one marked "now", each with its crop count), then the crops of that season.
- Every seed and animal now also offers **Custom amount…**: a slider (with − and + buttons for fine steps) from 1 up to what you can afford (99 seeds or 100 animals at most), showing the total cost as you slide. The coop and barn still cap animals at their room.

## v3.201.2 — Warp is a world map spell; ride by walking up to your horse
- **Warp** now only works out on the world map. It no longer appears in the action ring on the homestead, in villages, towns, dungeons or indoors. Trying it from the skills menu there explains why.
- On the homestead, "Ride <name>" is no longer in the action ring. Walk into your horse to ride it. "Dismount" still appears while you're riding. On the world map you can still call your horse from the ring.

## v3.201.3 — the greenhouse and stable trade places
- The Greenhouse now stands in the open ground east of the Harpy Aviary, near the right-hand fence. Its door is where the old empty corner was.
- The Horse Stable moves into the greenhouse's old spot, in the middle of the horseshoe lane in front of the gate. The water trough and your horse's grazing spot are just to its right, and a dismounted horse walks back there.
- Saves carry straight over: anything already built simply appears in its new place.

## v3.202 — hand-drawn hens
- The coop's chickens are redrawn from scratch at the same 3× detail as the heroes, with a dark outline. Each has a shaded round body, a wing with feather rows, a fanned tail, a red comb and wattle, a two-tone beak, a bright eye and orange legs and feet.
- Three breeds: White Leghorn, Rhode Island Red (with a dark tail) and Black Australorp (with a green sheen on the tail).
- They step from foot to foot and now and then dip their heads to peck at the straw. They're sized as real hens, a bit smaller than the heroes.

## v3.202.1 — Garrick's face
- Fixed a gray smear across the Fighter's and Paladin's face. The rounded dome of the helmet was painting down over the cheeks and between the eyes. The face is now repainted over it, and the cheek guard still sits on the side of the head.

## v3.203 — hand-drawn rabbits, cows and sheep
- Following the hens, the rest of the farm animals are redrawn from scratch at the heroes' 3× detail, with outlines and shading:
  - **Rabbits** (tan, white, gray and black): long ears with pink insides, a cotton tail, whiskers and big hind feet. They sit, hop now and then, and lower their heads to nibble.
  - **Cows:** black-and-white Holsteins and brown-and-white Herefords, with spotted hides, a pink muzzle and udder, little horns, flapping ears and a tufted tail. They stand, shift their weight, and spend a lot of time grazing.
  - **Sheep** (white and black): a cloud of fluffy wool with highlights, dark faces and legs, and ears out to the side. They stand, step and graze.
- Each animal is sized to scale: a cow is bigger than a hero, and a rabbit is about half a hen's height.

## v3.203.1 — riding through forest and swamp
- On horseback in a **forest**, only the horse's head, neck and back and the rider show above the treetops, with a wider band of swaying canopy across the horse.
- In a **swamp**, the horse wades knee-deep in murky water, with ripples spreading wider than for a walker, splashes when moving, and reeds and cattails on either side.

## v3.203.2 — hay racks in the barn
- The barn now has wooden hay racks heaped with hay: two in the cow pen and two in the sheep pen.
- Cows and sheep no longer peck at the floor like hens. They wander their pens, and every so often amble over to a rack, face it, and eat slowly: head down for a long mouthful, then up to chew. After a while they wander off again. While walking they step along, and standing they stay still.
- Bump a rack for a word about it. The rabbits still nibble wherever they sit.

## v3.204 — walk-in Brewery and Winery; resting cows and sheep
- The Brewery and the Winery are now buildings you step inside (isometric). Bump a vat to see its batch or start a new one, or bump the brew kettle or the wine press to start brewing.
- **Brewery:** a copper brew kettle with banded walls, a domed lid, a steam flue, a temperature gauge and a red valve, over a brick firebox with a flickering fire that casts a glow and sends wisps of steam up the flue. Copper pipes run to a lauter tun with its sparge arm. There's a malt mill with hopper, frame and crank wheel, and wall gauges and a recipe chalkboard. Hop bines hang drying on the wall, with bales of hops, sacks of malt, and a cradle of ale casks lying two high. A workbench holds bottles, a hydrometer jar and the brewing log, plus buckets and a mash paddle. Four oak fermenting vats with iron hoops, spigots and chalk tags. Working vats show a glass airlock with bubbles rising.
- **Winery:** a cool stone cellar with a terracotta floor. There's a basket press with oak slats, a great iron screw and cross-bar, grapes in the basket and a run-off spout into a bucket. A crushing tub is heaped with grapes, with a paddle across it. A wall-length diamond wine rack is full of bottles, and two cradles of aging casks stand nearby. Lug crates hold grapes and apples (for cider). A bottling table has bottles, a funnel, a corker and a basket of corks. Four oak vats show purple must with slow bubbles while they work.
- Every piece has its own description when you bump it, and lanterns light both rooms.
- **Barn:** cows and sheep now lie down in the straw for a rest now and then (legs folded under), then get up and carry on.

## v3.204.1 — proper casks
- The casks on the Brewery and Winery cradles were drawn as boxes, so they looked split open. They're now proper round barrels lying on their sides: bulging oak staves lit along the top, iron hoops wrapping around them, and a planked barrel head with a tap facing you.

## v3.205 — the horse, hand-drawn, in every direction
- The horse is redrawn from scratch at the heroes' 3× detail, with outlines and shading:
  - **From the side:** an arched neck with a strand-lined mane, a long head with a muzzle, nostril and bright eye, pricked ears, a shaded barrel, chest and rump, jointed legs with hooves, and a flowing two-tone tail.
  - **From the front:** a long face with a forelock, both eyes and ears, the nostrils and a broad chest.
  - **From behind:** the rump, the tail down the middle, and the hind legs.
- Coats keep their character: the chestnut, bay and palomino have a white blaze, the chestnut, bay and black have white socks, and the dapple gray has dapples.
- It now faces **up and down** as well as left and right, on the world map and the homestead. Riding toward the camera you see the horse's head in front of your hero, and riding away you see your hero's back over the horse's rump. When the horse walks back to the stable on its own, it turns to face the way it's going.
- Under saddle it wears tack: a red saddle blanket with a gold edge, the saddle, girth, stirrups, a bridle and reins. Each view trots with its legs swinging.
- The horse picker shows the new art.

## v3.205.1 — no more daily farm report
- Bobby no longer greets you with a list of what happened overnight (fish netted, eggs collected and so on) each time you arrive at the homestead. The work still happens, and you can see the results in the larder, the crates and the ledger.

## v3.205.2 — your horse waits where you leave it
- Dismounting on the world map no longer sends the horse home. It stands right where you got off, sinking into the trees in a forest or wading in a swamp. Walk back into it to ride again.
- The map in the corner (and the enlarged map) shows a tan marker where your horse is waiting, like the boat and the airship.
- If you've wandered off, the action ring offers "Call <name>", and the horse comes to you.

## v3.206 — dungeons you have to explore
- The isometric dungeon view is zoomed in nearly twice as close, so you see a few rooms around you rather than the whole floor.
- **Full walls:** every rock face beside a passage now stands full height, so corridors read as real hallways. Walls between you and the camera drop to low stubs near the hero, so you're never hidden.
- **Fog of war:** anything you haven't explored is pitch black, in the view and on the minimap, and is uncovered as you walk. Your progress is saved per floor.
- **Darkness underground:** in Deepdelve, the Tower, Gloamhollow, the Rabbit Hole and the Wolf Den, only a pool of flickering warm light around the party is lit, and explored passages fade into darkness beyond it. The open-air Frostfang Trail and the Sky Tree stay in daylight.
- The minimap in the corner still shows the explored parts of the floor.

## v3.206.1 — your horse comes when called
- "Call <name>" on the world map no longer makes the horse appear. You whistle and it gallops to you, kicking up dust, from where you left it, or in from the edge of view if it was far away or at the stable. It faces the way it runs: sideways, toward you or away. When it reaches you, you swing into the saddle.

## v3.206.2 — the Sky Tree hides horses too
- When you ride behind the Sky Tree, the trunk now hides you and your horse, the same way it already hid you on foot. A horse left waiting behind the tree is hidden too.

## v3.207 — dungeons with atmosphere
- **Capped walls:** underground, wall tops are dark rock with a worn edge, so walls read as the edges of a cave instead of stacked blocks.
- **Cutaway walls:** walls between you and the room drop to a low ledge, with a faint outline of their full height, so you can always see the floor and the party.
- **Rooms and hallways:** hallways sit in shadow, and stone archways frame the places where a hallway opens into a room.
- **Torchlight:** rooms have flickering wall torches that throw warm pools of light. Your own light is smaller, and a distant torch glows through the dark before you've found its room. Lava and save circles light their surroundings.
- **Clutter:** cracks, puddles, moss, rubble, bones and cobwebs in the corners, matched to each dungeon: mushrooms in the Sky Tree, ore in the mines, ice shards and frost on the mountain.
- **Remembered halls:** places you've already explored stay visible but dim and blue-gray when you're away from them. Unexplored areas stay black.
- **Atmosphere:** dust drifts through the light, water drips from the ceiling with a soft echoing plink, and now and then a rat scurries across the floor. The mountain gets falling snow.

## v3.208 — roomier dungeons
- Rooms and hallways are about three times larger compared with the party. People, monsters, chests and clutter are drawn at 60% of a tile, so a room that used to be a few steps across is now a real space to cross, and hallways are wide enough to feel like halls.
- The view pulls back, so the hero is smaller on screen and you see more around you. Because each room is bigger, you still don't see as many rooms at once, and the way down stays hidden until you explore.
- Walls are lower to match the new scale (still more than twice the hero's height). Walking speed is matched so crossing a room feels natural.

## v3.208.1 — walls stay up
- Dungeon walls no longer drop to a low ledge when you're near them. Every wall stays full height, and archways no longer fade out.

## v3.208.2 — dungeon folk in plain sight
- Anyone standing behind a wall in a dungeon (Brom on the Frostfang Trail, the Deepdelve dwarves, the mountain ranger, the Sky Tree elder, the Warren farmer, the Wolf Den ranger) steps out to the nearest open floor where you can see them. Monsters and bosses stay where they are.

## v3.208.3 — stairs you can find
- Every staircase you've seen in a dungeon has a bobbing arrow above it: gold ▲ for stairs up, blue ▼ for stairs down. The arrows are drawn above the walls, so they're never hidden.
- Where a wall stands in front of a staircase, the stairs show through it as a see-through outline.
- Stairs down are now a real opening with steps going down into the dark. In unlit dungeons, both kinds of stairs give off a little light.
- Stairs you haven't explored yet stay hidden in the fog.

## v3.208.4 — clean battle transitions in dungeons
- When a fight starts in a dungeon, the swirl into battle now plays over the isometric dungeon view. The old flat dungeon no longer flashes up first.

## v3.209 — hand-drawn monsters, part 1
- Ten of the most common monsters are redrawn from scratch at the heroes' level of detail: Thornhare, Bog Slime, Grave Wolf, Sand Ray, Stone Imp, Goblin, Dusk Bat, Dune Scorpion, Mandrake and Ash Salamander.
- The new art uses each monster's own colors, so every recolored relative gets it automatically: all the wolves of the Wolf Den (den, frost, shadow and dire wolves on every level), the burrow hares and fang bunnies, and the night versions.
- They flash white when hit, just as before.
- In dungeons, a hero standing behind a wall now shows through it as a faint outline.
- More monster families will follow in later updates.

## v3.210 — hand-drawn monsters, part 2
- Redrawn from scratch for the mountain and the mines: Frost Harpy, Crag Lizard, Snow Wisp, Rime Golem, Mountain Yeti, Deep Crawler, Burrow Mole, Crystal Spider, Gloom Shade, Magma Slug and Magma Worm. All of their recolored versions on every floor get the new art too.
- Also redrawn: Hill Ogre, Vault Sentinel, Ward Orb, Will-o'-Wisp, Rain Toad, Thunderbird, Zombie, Ghoul, Zombie Knight, Basilisk, Krakenling, Abyss Walker, Wyvern, Ironclad and Nightmare.

## v3.211 — hand-drawn monsters, part 3
- Sea: Sea Serpent, Giant Crab, Storm Harpy, Reefkin Chief, Kraken, Ghost Pirate, Abyssal Angler and Siren, with all their stronger versions.
- Gloamhollow: Acolyte, Grimoire and Gargoyle on all twenty floors.
- Night: Shadow Panther, Cinder Jaguar, Night Tiger, Dusk Lion, Moon Lynx and Sabertooth (each with its own spots, stripes, mane, ear tufts or fangs), plus Night Wraith, Night Gargoyle and Moon Moth.
- Sky Tree: Bough Hawk, Hollow Owl and Sky Roc on every bough.

## v3.212 — hand-drawn monsters, part 4 (complete)
- The Warren: Jackalope (with antlers), Moon Rabbit (a crescent on the brow) and the Hare King (crown and red cape).
- Frogs: Bog Frog, Poison Dart Frog, Giant Bullfrog and the crowned Frog King.
- Bosses: Harpy Queen, Iron Sparring Golem, the Black Knight, Plague Lich, Rune Warden, Spirit Warden, King Nocturne and the Seraph. The Yeti King and the Frostfang bosses use the new yeti and golem art in their own colors.
- Every monster that appears in battle now has hand-drawn art: 440 entries across about 80 designs. Only map markers, waystones, the trapdoor, the mine lift and farmhouse furniture keep their old pixel art. The farm animals and the dragons already had their own detailed art.

## v3.213 — dungeon battle backdrops
Every dungeon now fights on its own detailed, painted backdrop, drawn at full resolution and tinted with each floor's own colors:
- **Deepdelve Mine:** timbered gallery with lanterns, a tunnel running into the dark, rails, ore carts, crates and a pickaxe.
- **Crystal Galleries:** glowing crystal clusters on the floor and the ceiling, with reflections and sparkles.
- **Old Sky Road:** an ancient paved road under arches of blue sky-glass, with broken columns.
- **Fungal Hollow:** giant glowing mushrooms, hanging vines and drifting spores.
- **Magma Depths:** lavafalls, a river of lava, glowing cracks in the floor, obsidian and rising embers.
- **Frostfang Trail:** a mountain pass with snowy peaks, pines, patches of snow and the cave mouth.
- **Icy Ledges:** ice cliffs hung with icicles above a sea of cloud, with wind streaks.
- **Frozen Summit:** the frozen spire under stars and an aurora.
- **Tower of Aether:** a marble hall with arched windows, pillars, banners, a checkered floor and floating runes. The sky outside changes as you climb: day, then sunset, then dusk, then a starry night above floor 75.
- **The Sky Tree:** a great bough in open air with sunbeams and falling leaves, or a sea of cloud at the crown.
- **The Rabbit Hole:** a round earthen burrow with hanging roots, side burrows, lanterns and carrots, lit by moonlight on the Moon Rabbit levels.
- **The Wolf Den:** a bone-strewn cave with claw marks, a straw nest and moonlight through a crack overhead. The deep levels turn blood-red.
- **Gloamhollow Depths:** a sunken cathedral with a violet rose window, pointed arches, candelabras, a red carpet and drifting pages.
Torches, lanterns and crystals flicker during the fight. Scenery is kept clear of where the party and the monsters stand.

## v3.213.1 — daylight on the mountain
- Frostfang Peak (and the open-air Sky Tree) are lit by the time of day instead of a torch. In daytime everything you've explored is fully lit, with no dimming.
- The light fades through dusk. At night the land goes dark blue, and the hero carries a flickering torch that lights a circle around the party.

## v3.214 — detailed dungeon floors and walls
The walking view of every dungeon is repainted at full resolution, floor and walls alike, in each dungeon's own materials and each floor's colors:
- **Deepdelve Mine:** packed dirt and gravel with gold flecks, and rock walls with timber props.
- **Crystal Galleries:** dark stone shot through with glowing veins and shards, with crystals in the walls.
- **Old Sky Road:** worn paving slabs with mortar, cracks and moss, and walls of fitted ashlar.
- **Fungal Hollow:** a moss carpet with tiny glowing mushrooms, and fungus growing on the walls.
- **Magma Depths:** basalt plates split by glowing lava seams, and walls cracked with fire.
- **Frostfang Trail:** gravel and rock with snow patches. **Icy Ledges and Frozen Summit:** drifting snow, ice patches and footprints, with snow-capped walls hung with icicles.
- **Tower of Aether:** a checkered marble floor with veining and gold inlay, and brick walls. The tower is now evenly lit, like a hall, instead of torchlit.
- **The Sky Tree:** plank-grained bark with knots and moss, and walls of ridged bark topped with leaves.
- **The Rabbit Hole:** earth with roots, straw and paw prints, and walls of soil threaded with roots.
- **The Wolf Den:** cracked flagstones with scattered bones and claw marks.
- **Gloamhollow:** dark flagstones with faint violet runes, and gothic brick walls with violet windows.
- Soft shadows where the floor meets the walls make every wall look grounded.

## v3.215 — walk into every shop
- All 25 shops in Valemont Village, the Town, Ironhold, Highmere, Coralhaven, Stormhaven and Gloamhollow are now isometric rooms you walk into. Walk up to the counter or the shopkeeper to trade, and leave through the front door.
- Each kind of shop is furnished for its trade:
  - **Weapon shops:** wall racks of swords, spears and axes, a glowing forge and anvil, and a glass display case.
  - **Armor shops:** full suits on armor stands, shields hung above chests, and barrels of gear.
  - **Item shops:** tall shelves of colored potions, jars and parcels, plus barrels and crates.
  - **Magic shops:** bookcases, a crystal ball on a pedestal and a rune circle on the floor.
  - **Ironhold's Training Hall:** straw dummies, weapon racks and a sparring mat.
  - **Ironhold's Rune Hall:** glowing runestones among the bookcases.
- Every town has its own interior style: timber in the village, dwarven stone in Ironhold, pale marble in Highmere, sea-green in Coralhaven, slate in Stormhaven and dusky violet in Gloamhollow. Each shop has its own keeper: a smith, dwarves, magi, sailors or Gloamhollow wizards.
- **Fix:** the king's bed (and the Ironhold royal bed) drew its headboard over the pillows. It now stands properly at the head, with gold posts at both ends, pillows in front of it and a turned-down cover.

## v3.215.1 — time stops at the command ring
- The world clock pauses while the command ring is open, including its deeper pages and the amount slider, and picks up again when the ring closes.

## v3.216 — Coralhaven's south street; Vesh slips out of the inn again
- Coralhaven has a new south street, and the town now has four houses Vesh can break into at night. Houses and shops are mixed along the streets:
  - North street: Coralhaven Arms, a net-mender's cottage, Coralhaven Stores, a coral-carver's home.
  - South street: a pearl diver's house, Coralhaven Armory, a sailor's house, the Reef Library.
- The inn, the guild board, the Hero's Diner and the chapel are where they were. The town exit is now at the end of the new street.
- **Fix:** since the inns became walk-in rooms, resting at an inn at night no longer offered "Let Vesh slip out alone." It does again, in every thief town. Vesh steps out through the inn's front door and returns to bed through it.

## v3.217 — Coralhaven at street level
Coralhaven is now four hand-painted street scenes, in the style of the classic adventure games, instead of a top-down map:
- **The Quay** (where you arrive): the Salty Pearl inn with its timber balcony, the Adventurers' Guild hall, the pier, moored boats and the lighthouse.
- **Chapel Square:** the Hero's Diner with its striped awning, and the Chapel of the Tide with stained glass, a rose window, a bell tower, and Joseph and Mary among the lilies and roses.
- **North Street:** Coralhaven Arms, a net-mender's cottage, Coralhaven Stores with its fish stall, and a coral-carver's home.
- **South Street:** a pearl diver's house, Coralhaven Armory, a sailor's house and the Reef Library.
- Walk off the left or right edge to reach the next scene (small arrows show the way). Walk down off the Quay to leave town. Walk up into a doorway to go inside; every shop, the inn, the guild, the diner and the chapel lead to their rooms as before. Bump into townsfolk to talk.
- Buildings are coral stone with arched shuttered windows, round portholes, hanging trade signs, awnings, flower boxes and chimneys. The hero grows larger as they walk toward the front of the scene.
- At dusk the street darkens, windows and lanterns glow, and the lighthouse beam sweeps across the harbor.
- Vesh's night outings in Coralhaven still use the classic top-down town for now, with its guards and lanterns.

## v3.218 — Vesh's night in Coralhaven, at street level
- Vesh's night outings in Coralhaven now happen in the hand-painted street scenes. Vesh slips out the Salty Pearl's front door onto the Quay.
- **The watch:** four watchmen patrol the Quay, Chapel Square and North and South Streets, each carrying a lantern that lights a pool on the cobbles. Step into the light and you're caught. Sneaking shrinks how far they can see and slows Vesh down. Coming up behind a watchman is safer than walking into his lantern. The Night Veil helps too, and when the watch is on alert they see farther.
- **Thrown stones:** a stone tossed down the street lands with a clack, and the watchman walks over with a "?" to look before returning to his beat.
- **Houses:** walk up to any of the four house doors to kneel and pick the lock. Inside are the same sleepers and loot as before, and you come back out at the same door.
- **The Thieves' Guild:** its trapdoor shows up on the cobbles of Chapel Square at night.
- Shops are shuttered at night. Walk back into the inn door to return to bed.

## v3.219 — living Coralhaven
- **Townsfolk:** hand-drawn from scratch with faces, hair, hats, beards, aprons and striped shirts. They walk with swinging arms and legs, and go about their day:
  - **Quay:** a fisherman casts from the quay with a bobbing float, and a sailor lounges on a bench.
  - **North Street:** the fishwife works her stall and a farmer comes by with coconuts.
  - **South Street:** Old Ada waters the window boxes with her can.
  - **Chapel Square:** Brother Tomas and a little girl kneel before the statues.
  - **Everywhere:** a sweeper sweeps the cobbles with a moving broom, and neighbors stop to chat with their hands going.
- The town's own folk (the harbormaster, the diver, the ranger and the netmaker) walk the streets the same way. Bump anyone to talk, and they stop and turn to you.
- **More street detail:** benches, crates, a rope coil and an anchor on the quay, a covered well on North Street, laundry strung between South Street houses, potted flowers, cats, sand drifting against the walls, worn cobbles, gulls wheeling overhead and smoke curling from chimneys.
- **The chapel statues are carved in detail:**
  - **Saint Joseph:** a bearded Joseph in a cream mantle cradles the Child Jesus in his left arm. The Child has a little halo and his arms open. Joseph's right hand holds a staff blooming with white lilies, and a gold halo crowns him.
  - **Our Lady:** Mary stands in a white gown under a gold-edged, starred sea-blue mantle, with her hands folded in prayer, a crown of twelve stars and the crescent moon at her feet. A red rose and candles have been left before her.

## v3.219.1 — Our Lady of Grace, and townsfolk in the heroes' style
- **Mary:** the statue is now painted in the style of Our Lady of Grace. She has a white veil under a teal mantle with a gold lining, and a cream gown with a gold sash. Her arms are open and lowered with the palms forward. She stands barefoot on the globe, with the serpent and the apple beneath her feet, above a band of sea waves on a dark wooden plinth.
- **Both statues** now stand larger in whitewashed coral niches trimmed in gold. Mary's niche glows soft blue, and Joseph's glows warm gold.
- **Townsfolk** are now drawn with the same figure kit as the heroes and the other towns' people: the fisherman in his yellow hat and beard, the striped sailor, the fishwife with a flower and apron, Old Ada, the bald sweeper, the robed friar, the straw-hatted farmer and the little girl. They still go about their day: they waddle as they walk, push brooms, cast lines, water flowers with a dripping can, carry baskets, kneel in prayer, sit on benches and chat.

## v3.219.2 — townsfolk step like the heroes
- Coralhaven's townsfolk now walk with the heroes' stepping animation, lifting one foot and then the other.
- They face the way they're going: toward you when walking down the street, away from you (the back of the head, hair and hats) when walking up, and turned left or right when crossing.

## v3.219.3 — townsfolk stay the same size
- Townsfolk no longer shrink while walking and grow when they stop. Walking and standing figures are now drawn at the same scale.

## v3.220 — every town at street level
Every town is now a set of hand-painted street scenes like Coralhaven, each styled for its own land:
- **Valemont Village:** half-timbered houses with flower boxes under red and golden tile roofs, green hills with a windmill, hay bales and barrels. Three scenes: Market Row, Valemont Green (the Adventurers' Guild, where you arrive and leave) and Mill Lane.
- **Thornwick:** a farming hamlet with thatched roofs, striped fields, fences, the big red barn, and the windmill on the hill. Two scenes: Thornwick Row and Thornwick Green.
- **Ironhold:** carved stone halls with battlements under a cavern vault, stalactites, a forge glow, hanging lanterns, glowing crystals, anvils and ore carts, a lava channel on Forge Row, and embers drifting up. Four scenes:
  - **The Sky Road:** the dwarf homes and the great sealed arch; walk up to the rubble.
  - **Forge Row.**
  - **Ironhold Plaza:** the Royal Hall with its banners. Walk down here to take the stairs to the mine.
  - **Anvil Street.**
- **Highmere:** white marble with gold trim, purple and blue spires topped with orbs, lavender sky, floating crystals, orb lamps and a rune circle. Two scenes: Spire Walk and Highmere Terrace.
- **Stormhaven:** grey stone under slate roofs bristling with lightning rods, a dark sky, rough sea, wet cobbles with puddles, driving rain and lightning flashes. Three scenes: Rod Street, Storm Quay and Thunder Square.
- **Gloamhollow:** black stone with violet trim, pointed gothic roofs, violet-lit windows, glowing runes in the flagstones and violet motes in the dark. Three scenes: Lantern Row, Whisper Way, and the Chasm Dock where the Aurora is moored. Walk up to the ship to board.
- Every door leads where it did before: shops, inns, guilds, diners, the Royal Hall, the Training Hall, houses and the barn. The town's own people stand at their posts or stroll the streets with the walking animation, joined by locals of each town (dwarves and miners, magi and apprentices, sailors, farmers and black wizards).
- Vesh's night outings work in every thief town, with lantern-carrying watchmen on each street and the Thieves' Guild trapdoor in its own spot in each town.

## v3.221 — every town filled in
Each street scene now has its own set pieces, clutter and moving parts:
- **Valemont:**
  - **Market Row:** a produce stall, crates, barrels, flower boxes, sacks and hens pecking.
  - **Valemont Green:** a fountain with a little statue and splashing water, a notice board and a great oak.
  - **Mill Lane:** a running mill stream under a plank bridge, flour sacks, a wheelbarrow and laundry on the line.
  - **Throughout:** ivy on the timbered walls and chimney smoke.
- **Thornwick:**
  - **Thornwick Row:** a hay wagon, a pitchfork, pumpkins, milk churns and wandering hens.
  - **Thornwick Green:** vegetable rows behind a picket fence, beehives with buzzing bees and a water trough.
- **Ironhold:**
  - **Forge Row:** a brick forge roaring with sparks, bellows, an anvil and a steaming quench barrel.
  - **Ironhold Plaza:** a statue of the first dwarf king and flaming braziers.
  - **Anvil Street:** ore piles, a mushroom planter and a trader's stall.
  - **The Sky Road:** rails and hanging lanterns.
  - **Throughout:** iron rings set in the walls.
- **Highmere:**
  - **Spire Walk:** a crystal fountain, floating spellbooks drifting in the air and a telescope.
  - **Highmere Terrace:** a garden of glowing flowers, topiary and a blinking owl on its perch.
- **Stormhaven:**
  - **Rod Street:** overflowing rain barrels, swinging weathervanes and storm lanterns.
  - **Storm Quay:** boats rocking at the pier, nets and crab traps.
  - **Thunder Square:** a copper storm-tower that crackles with lightning arcs.
  - **Throughout:** rain streaks on the walls and puddles.
- **Gloamhollow:**
  - **Lantern Row:** a bubbling green cauldron, hanging cages with violet lights and stacks of grimoires.
  - **The Chasm Dock:** the Aurora's gangway, chained mooring posts, crates of mana tonics and drifting violet mist.
  - **Whisper Way:** a rune obelisk that pulses with light, glowing mushrooms and cobwebs.
  - **Throughout:** faint runes on the walls.
- Stormhaven's quay now leaves room for the pier and the open sea beside the inn and the guild.

### v3.221.1
- Fixed black or missing town backgrounds once the Sky Road has been blasted open (the scene cache key was being passed as the scene id).

## v3.222 — hand-drawn dragons
Every great wyrm is redrawn from scratch at 3× detail, like the heroes, summons and monsters:
- **Ember Dragon** has red scales, a cream belly, swept-back ivory horns, a spade tail and cheek spikes.
  - In its **magma form**, the charred hide splits into glowing lava seams, the wing bones burn and the horns are tipped with embers.
- **Frostfang** has branching ice antlers, a frill of icicles, crystal spines and icicles hanging from its wings.
- **Gravemaw** has curled stone ram horns, a nose horn and boulders, moss and green crystals grown into its back. Its wings are tattered and its tail ends in a rock club.
- **Zephyrion** is silver-white, with feathered wings, a feathered mane and crest, golden horns, long whiskers and cloud wisps at its feet.
- **Maelstrom** has webbed fin-wings, a fin frill behind its jaw, gills, chin barbels and a fluked tail.

Each dragon has ten wingbeat frames and a jaw that opens in four steps when it breathes. The frames are drawn as they're needed. The title screen and the opening chronicle use the new art too.

### v3.222.1
- The floor you buy for each Hero's Diner (Classic Checker, Cherry Checker, Terracotta, Herringbone Oak, Harlequin or Flagstone) now shows in the isometric diner.
- Each diner now keeps its own room art, so one town's floor no longer shows in another town's diner.

## v3.223 — evenings in the living room
- The chessboard has moved from Bobby's room to the farmhouse living room.
- After chores (6:30 PM), Bobby spends his evenings in the living room beside the board, ready for a game. If you're in the house when he comes home, you'll see him walk in the front door and over to the living room.
- At bedtime (10 PM), Bobby says goodnight and walks through the house to his room and climbs into bed. If you're standing in his way, he waits for you to move.

### v3.223.1
- In the morning (6 AM), Bobby gets out of bed, walks through the house and out the front door to his porch chair. He no longer vanishes from bed.

## v3.224 — Bobby's working day, and piano requests
**Bobby works the whole homestead.** He walks the farm paths from job to job, carrying a prop at each one, and talking to him gets lines about the job at hand:

| Time | Where | Job |
|---|---|---|
| 6:00 | Porch | Morning coffee |
| 6:30 | Chicken Coop | Scattering feed, egg basket |
| 7:30 | Rabbitry | Carrot tops |
| 8:00 | Barn | Milk pail |
| 9:00 | Grape vines | Pruning shears |
| 9:30 to 11:00 | Crop fields | Hoeing and watering, moving along the rows |
| 11:00 | Well | Drawing water |
| 11:15 | Orchard | Pruning |
| 12:00 | Porch | Lunch and a nap |
| 13:00 | Beehives | Smoker, with bees about (not in winter) |
| 13:30 | Brewery | Stirring the kettles |
| 14:45 | Winery | Turning barrels |
| 15:45 | Harpy Aviary | Feed bucket |
| 16:15 | Stable | Grooming brush |
| 17:00 | Fish ponds | Scattering feed |
| 18:30 | The house | Chess in the living room |

- Bobby skips any building you haven't built yet and moves on to his next job.
- In rain or snow he works in the barn (or the brewery) instead of outdoors.
- He walks a little faster between jobs, and uses the real paths to and from the house door.

**Piano requests.** In the evening, talk to the inn's pianist to request any of 15 songs from the game for 20 G. The song plays until you leave the inn or the evening ends.

## v3.225 — write your own songs at the piano
When the inn's pianist is off duty (before 6 PM), bump the piano and choose **Write a song**. Your own furniture piano at home works too. The world clock stops while you're at the keys.
- **Chords:** eight bars. Tap one to choose its root (C to B) and whether it's major, minor or seventh.
- **The band:**
  - Tempo from 60 to 180 BPM.
  - Melody instrument: piano, flute, pan flute, music box, harp, lute, guitar, banjo, accordion, brass, strings or chiptune.
  - Backing: none, strings pad, arpeggio, stabs, rhythm guitar or banjo roll.
  - Bass: none, long notes, walking, oom-pah, boogie, tiptoe or driving.
  - Drums: none, light, brushes, march, shuffle, heartbeat, sneaky, battle, battle II or timpani.
  - Feel: straight or swing.
- **New tune** writes a melody over your chords. Press it until you like what you hear.
- **Edit melody** opens a piano-roll grid from C4 to C6 with eight squares a bar.
  - Tap a square to place a note, tap the square after a note to hold it, and tap a note to remove it.
  - The rows that fit each bar's chord are highlighted, and a playhead follows the music as it loops.
- **Songbook:** save up to 10 songs, then load or tear them out.
- Your songs play on the inn piano (**Play from your songbook**) and stay on until you leave.
- In the evening the pianist will play any of your songs on request, for free.

### v3.225.1
- The melody grid now has a scroll slider underneath, plus ◀ ▶ buttons that jump a bar at a time.
- Only a clean tap places or removes a note. Swiping to scroll the grid no longer changes notes.

### v3.225.2
- The drum track now shows under the melody grid: crash, hi-hat, snare, tom, kick and timpani, in sixteen steps a bar. The playhead runs across it.
- Tap a drum square to add or remove a hit. Your edits become a **Custom** drum pattern that saves with the song. Choosing another drum style starts fresh from that style.

## v3.226 — the songwriter's piano, grown up
**Writing**
- **Undo and Redo** for every change.
- **Copy bar / Paste bar** in the chord picker, plus **Copy first half to second half**.
- **Length** of 4, 8, 12 or 16 bars, and **Form**: straight through, or A A B A (verse, verse, bridge, verse).
- **More chords:** major, minor, seven, minor 7, major 7, diminished and sus.
- **Key − / Key +** transposes the whole song, and the current key is shown.

**Parts**
- The parts grid has **Melody**, **Harmony** and **Bass** tabs, with the drums always underneath.
- The bass line your chosen style plays is written out. Editing it turns it into your own Custom bass.
- **Harmony line:** choose an instrument, write it yourself, or press **Add harmony** for a third above the melody.
- **Accents:** tap a note once to make it ring out louder; tap again to remove it.
- **Mixer:** a volume slider and mute button for the melody, harmony, backing, bass and drums.

**Playing**
- **Live keys:** a two-octave keyboard for the part you're editing.
  - **Record from keys** writes what you play onto the beat while the song loops.
  - New notes join in at the next loop.
- **Loop bar** repeats just the bar you've selected.
- **Metronome** clicks along and gives a four-beat count-in when you press Play.

**Your music in the world**
- **♫ Home** in the songbook makes a song your homestead music, on the farm and in the farmhouse.
- **Gramophone** (2,500 G in the catalog): place it in the farmhouse and wind it up to play any song from your songbook.
- **Play for tips** at an inn piano, once a day per inn.
  - The crowd tips more for richer songs: a good melody, chord variety, a full band, harmony, accents and a good form.
  - Great performances sometimes earn a page of sheet music.
- **Sheet music:** you start with Market Day and Home on the Homestead. The inn bard sells more pages for 60 G each.
  - **Start from this** turns any page into an editable song.
- **Song codes:** **Code** shows a short text code for a song, and **Paste a code** loads one. Use codes to back up or share songs.

### v3.226.1
- **Backgrounds no longer vanish.** Phones can wipe the game's painted backgrounds while the app sits in the background. Town scenes, interiors and dungeon battle backdrops are now checked, and repainted if they've been wiped, as soon as you come back. Only the last few street backgrounds are kept in memory.
- **Highmere is a city of wizards.** Everyone there wears a pointed hat and robes in their own colors: townsfolk, children, the inn's barkeep, clerk, bard, pianist and patrons, and every shopkeeper. Elder wizards carry staffs.

### v3.226.2
- **Gloamhollow is all black mages.** Everyone in the city underground wears the black mage's robe, with glowing eyes under a shadowed hat: townsfolk in the streets and at the Chasm Dock, the inn's staff and patrons, and every shopkeeper.

### v3.226.3
- The airship moored at Gloamhollow's Chasm Dock is now the Aurora herself, not a sailboat. She has:
  - a golden envelope with panel seams, cream stripes and a nose cap, plus tail fins
  - the iron girder slung beneath, with struts and rigging
  - a wooden gondola with a railing, gold trim and six glowing portholes
  - a gilded figurehead and lantern at the bow, and a rudder and spinning propeller at the stern

### v3.226.4
- The Aurora at the Chasm Dock now matches the airship you walk on. She has:
  - a beige paneled envelope with rigging lines down to the deck
  - a dark wooden hull with brass-ringed portholes, gold rails and a raised stern
  - the riveted iron cabin, cargo crates and the ship's wheel
  - the golden dragon figurehead with its red gem eye and gilded scrollwork
  - spinning gold propellers: the big one on its long rear shaft, and two on the outrigger arms

### v3.226.5
- Cleaner Aurora at the Chasm Dock:
  - The envelope's underside is shaded inside its outline, so it no longer looks like a flat saucer rim.
  - The side propellers now face you on short outrigger stubs, instead of hanging below the hull on poles.
  - The rear propeller sits close behind the stern.
  - A proper dragon figurehead: a scaled neck rising from the prow, swept-back horns, an open jaw with teeth and a glowing red gem eye.
  - Mooring lines tie her down to the dock posts.

### v3.226.6
- The docked Aurora's deck is level from stern to bow. There's no more raised step at the back.
- The gangway climbs from the dock all the way to the top of the deck, through a gate in the rail.
- The gold rail runs the full length of the ship, in front of the engine house.
- The side propellers sit between the portholes instead of on top of them.

### v3.226.7
- The Aurora's figurehead on the walkable top deck now matches the one you see when she's docked: a ringed, scaled golden neck rising from the riveted collar, a crest of fins, swept-back horns, an open jaw full of teeth and a glowing red eye. The old fluted spike is gone.

## v3.227 — Stardew-style fishing
Casting, waiting for nibbles and tapping HOOK! on the bite work as before. Once a fish is hooked, the catch minigame takes over:
- A bar appears beside the water with a **green catch zone**. Hold (the Reel button, the screen, or Space/Z/Enter) to raise it, and let go to let it fall. It bounces off the bottom.
- The **fish darts up and down** the bar, each kind in its own way:
  - bluegill and koi swim smooth and steady
  - pike and trout dart
  - carp and catfish sink low
  - crappie float high
  - big, strong fish move faster and more often
- The **catch meter** fills while the fish is inside the green zone and drains while it's outside. It starts at 30%. Fill it to land the fish; let it empty and the fish slips the hook.
- In the water, the hooked fish is drawn toward the dock as the meter fills, and thrashes while it's free of the zone.
- **Perfect catch:** keep the fish in the zone the whole time and it comes up bigger than it first looked.
- **Treasure:** sometimes a chest floats up in the bar. Keep it inside the green zone until its own meter fills, and it comes up with the fish: a sea chest at sea, or a little gold at Willow Pond.
- The Better Line and Fast Reel upgrades widen the green zone.

### v3.227.1
- The catch bar is now a small horizontal bar in the bottom-left corner, about half its old size.
  - Hold to push the green zone right; let go and it drifts back left, bouncing off the left end.
  - The catch meter is a thin strip beneath the bar.
- Reeling a fish in takes about three times as long. The meter fills and drains at a third of the old speed, and treasure takes a little longer to grab.

### v3.227.2
- Grabbing a treasure chest in the catch bar now pays out right away, with a Treasure! banner and a chime, even if the fish later gets away.
  - At sea it's a sea chest.
  - At Willow Pond it's 60 to 200 G, and sometimes a Potion, Hi-Potion or Ether.
- The horizontal catch bar is 25% larger.

## v3.228 — the Games page in the journal
A new **Games** tab sits beside the Fish Book, drawn in the journal's own style: gold labels, stat rows and pixel charts.
- **Overview:** games played, win rate, gold won at games, your favorite game, and a games-per-week chart with wins in green.
- **Chess vs Bobby:** won, lost and drawn; win rate; current and best streak; longest game; quickest win. A strip of your last 30 results.
- **Volleyball:** won and lost, win rate, streaks, points for and against, biggest win, and a results strip.
- **Poker night:** nights played, net winnings, best night, nights in profit, hands played. A running-profit line.
- **Archery:** rounds, best, average and last score, with a score trend line.
- **Dagger board:** practice rounds and best, duels won and lost, guild masters beaten, with a practice-score line.
- **Fishing:** fish and kinds caught, landed versus got away, perfect catches, sea versus pond, biggest fish. Bars of your most-caught kinds.
- **Busking:** shows, total tips, best show, most-played song, and tips by town.
- **Vesh's nights out:** nights, clean getaways versus caught, loot carried home, best night, pieces fenced, and a results strip.
- **Personal bests:** a short trophy list.

The record totals you already had carry over. Game-by-game history, which powers the streaks, charts and weekly view, is logged from this version on.

## v3.229 — the chase ring
The catch bar is gone. Once a fish is hooked, a **green ring** appears around it in the water.
- **Hold** to raise the ring toward the surface; **let go** and it sinks.
- The ring follows the fish sideways on its own, a step behind, so darting fish can still slip out the side.
- The hooked fish roams the pond in its own style: pike and trout dart, carp and catfish dive deep, crappie float near the surface, bluegill and koi cruise smoothly. It's slowly herded toward the dock as you win.
- The **catch meter** is an arc around the ring, red to gold to green.
  - It fills while the fish is inside the ring.
  - When the fish slips out, the ring flashes red and the arc drains.
- **Treasure** shows up as a sparkling bubble with a chest inside. Keep it inside the ring until its little gold arc fills.
- Perfect catches, treasure payouts and line and reel upgrades (a bigger ring) all work as before.

### v3.229.1
The chase ring is fairer against fast fish:
- Hooked fish swim more slowly, both up and down and sideways, and change direction less often. Darters still dart, just not faster than you can follow.
- The ring keeps up with the fish sideways about 70% better, and catches up faster still when the fish has slipped out.
- When the fish escapes, the ring swells a few pixels to help you recapture it, then settles back once the fish is inside.
- If the fish is only just outside the ring, the catch meter drains at less than half speed.

### v3.229.2
- **Going after a chest:** when a treasure bubble appears, a gold arrow blinks over it.
  - **Tap the chest** to swing the ring over to it. The ring turns gold and follows the chest sideways. You still hold and release to line it up with the chest's depth.
  - Tap anywhere to send the ring back to the fish. Once the chest is grabbed, the ring returns to the fish by itself.
- **The risk:** while you're after the chest, the fish's meter keeps draining, at half speed. With the ring on it, the chest fills about twice as fast as before.

### v3.229.3
- **Reeling in:** when the catch meter fills, the fish is reeled all the way to the dock or boat (picking up speed as it comes), splashes at the surface, and is lifted dripping out of the water before the catch card appears.
- **The farmhouse living room:**
  - The near couch, which we see from behind, now looks like a couch: a tufted back panel with buttons, a rolled top edge, little wooden legs, and a striped throw blanket over the back.
  - The chess table has a chair on each side, and Bobby sits on the far one facing you.

## v3.230 — Bobby, hand-drawn
Bobby is redrawn from scratch in the heroes' hand-drawn style, from his portrait: short black hair greying at the temples, a bushy mustache and stubble, crinkled smiling eyes, a red flannel shirt with rolled sleeves, blue overalls with brass buttons and a pencil in the bib pocket, and work boots. He has a full walking sprite sheet — front, back (overall straps crossing) and side views with a stepping leg cycle — used whenever he walks around the farm and through the house.

## v3.231 — Fishing difficulty
Options › Gameplay has a **Fishing difficulty** switch: Easy, Medium or Hard.
- **Easy:** calmer fish, a ring 25% wider, slower slipping. Treasure shows up in about 1 fight in 10 and pays 60%.
- **Medium:** the usual fight. Treasure in about 1 fight in 5.
- **Hard:** fish dart faster and farther, the ring is 20% smaller and the catch meter drains faster. Treasure shows up in about 2 fights in 5, sooner in the fight, pays double, always carries a bonus potion or elixir, and a second chest can surface in the same fight.

## v3.231.1
The living-room chessboard is turned around: Black sits on Bobby's side, White faces your chair.

## Smoke test (tools/smoke.js)
A full-game check that runs on GitHub after every push (Actions › Smoke test). It loads the game in headless Chrome and visits every map and interior, all 21 street scenes, every inn, shop and café, the farm by night, a battle against every everyday foe and each dragon, all the minigames (chess, volleyball, poker, archery, daggers, fishing), the songwriter, the journal and the options. It fails on any script error, console error or blank screen, and keeps a screenshot of every stop plus a gallery page (`smoke-out/index.html`) as a downloadable artifact.
Run it locally with `node tools/smoke.js` (needs Node and Chrome; `--only=battle` to run a subset).

## v3.232 — Error log
Errors the game used to swallow silently (154 places) are now written to an error log on the device, along with any uncaught error. Options › About › Error log lists each problem with where it happened, how many times, when, and on which version, with Copy, Email and Clear buttons. A small red dot on the footer version button means there are new entries. The smoke test now reports anything logged at each stop as a warning.

## v3.233 — Layered code folded into isolated lists
The three busiest functions — tapping (`interact`, 29 layers), drawing a room (`castleRender`, 24) and the clock (`tickClock`, 18) — had grown by each new feature wrapping the one before. They're now each one ordered list (`LAYERS.interact` etc.), registered with `layer(name,label,fn)`. A layer still passes the call on with its `next` argument, so behaviour is unchanged (verified by tapping all 604 special tiles in 64 maps on the old and new builds: identical results). The difference: a layer that throws is written to the error log by name and skipped, and the rest still run, so one broken decoration can no longer blank the screen or freeze the clock. The smoke test now also taps every special tile in every map.

## v3.233.1
Town streets layer properly: fountain spray, smoke, embers and other scenery animations are drawn behind the people walking past, and at night the window and lantern glow lights the street behind everyone instead of shining through them.

## v3.233.2
At night, people standing near a street lamp or a lit window pick up a soft warm glow from it.

## v3.234 — Sugarcane and the Sugar Mill
- **Sugarcane** (summer, or any season in the greenhouse) is planted from setts (stem cuttings), takes 12 days, and regrows from the stubble after each cutting; after three cuttings the plot is cleared for replanting. Cut cane is freshest the day it's cut; older cane gives less juice.
- **Sugar Mill** (10,000 G, east of the winery): a walk-in mill with a three-roller crusher, lime clarifier, a four-kettle train (grande, flambeau, syrup, teache) over a bagasse-fed furnace, coolers, a centrifugal, the mill bench, cane rack, sugar sacks and molasses barrels. Each piece explains what it does when you tap it.
- **The first batch is made by hand**, a step-by-step minigame: cut and haul, crush (keep the crank steady), clarify (lime, heat, skim the scum), boil down (ladle between kettles and feed the fire with bagasse), the strike (test drops in cold water: thread, soft ball, hard ball, crack), and grain-and-spin in the centrifugal. With the **Char Filter** upgrade (6,000 G) there's a seventh step, refining through charcoal for white sugar. After the first batch the mill can run a batch a day on its own, a **mill hand** (150 G a day) can run it every morning, and you can do it by hand again anytime for a better batch. The clock stops while you work.
- **Products:** Raw Cane Sugar, White Cane Sugar, Molasses. The brewery gets a copper **pot still** and brews **Rum** from molasses; diners can serve a Tot of Homestead Rum.

## v3.235 — The Hidden Coffee Grove
- **The rumor:** Old Tobin, a regular at the Valemont diner, tells of a goat that came back from the swamp woods chewing red berries. After that, a few red berries show on the map on one forest tile at the edge of the swamp.
- **The grove:** step on that tile to push through into a hidden isometric clearing: 40 wild coffee bushes in rows under tall shade trees, a spring, a collapsed pickers' shed, drying beds, a depulper, fermentation tank, washing channel, hulling mortar, sorting table and sacks. Fireflies and swamp mist come out at night.
- **Taming:** clear and prune a wild bush (about an hour). Tended bushes flower, set green cherries and ripen red every 4 days; pick the red ones by hand, 5 lbs at a time.
- **Pickers:** rebuild the shed (2,500 G), then hire up to 4 pickers at 120 G a day each. Each morning they clear a wild bush each, pick the ripe ones, and once you've learned how, process the cherries. Unpaid days mean an idle crew.
- **Processing by hand (the first time):** selective picking (red only), then choose **washed** (pulp, ferment with the rub test, wash and skim the floaters, dry the parchment) or **natural** (spread thin, dry in the sun while raking against mold and covering for rain), then hull and winnow, and sort out the bad beans. After that, batches run on their own: washed takes 3 days, natural 6. Green coffee is carted to the farm crates, about 1 lb of beans per 5 lbs of cherries.

## v3.236 — The Roastery
- **Roastery** (9,000 G, beside the stable): a walk-in roastery with a cast-iron drum roaster and cooling tray, sacks of green coffee, resting bins for each roast, a red burr grinder, a cupping table, a bagging bench and shelves of tins.
- **The first roast is by hand**, aiming for light, medium or dark: charge the drum when it's hot enough (about 400°F), then roast while the beans turn green → yellow → tan → brown, watching the color bar and the trier, and listening for **first crack** (pop!, about 390°F) and **second crack** (crackle, about 435°F); drop the beans at the right moment, then stir them in the cooling tray to stop the roast.
- After that you can roast a batch from the menu (light, medium or dark), roast by hand anytime, or hire a **roaster** (110 G a day) who roasts every morning. Beans lose about a sixth of their weight and rest overnight before they go to the crates.
- **Diners can serve coffee:** Cup of House Coffee, Coffee with Cream and Sugar, Espresso and Café Latte, made from your roasted coffee (plus milk and cane sugar), delivered by the diners' runners.

## v3.237 — The coffee bar (barista minigame)
Every Hero's Diner gets a red espresso machine on the counter. Tap it to work a shift of 5 customers, each with an order ticket:
- **Cup of Coffee:** pick the coarse grind and grind a dose, pour a little water and wait for the bloom, pour to the line, then add the right splashes of cream and spoons of sugar.
- **Espresso** (after 5 drinks): fine grind, tamp in the green, pull the shot for 25–30 seconds.
- **Café Latte** (after 10): espresso, then steam the milk (foam near the top, swirl deep, stop at 140–155°F), then **latte art**: trace the heart, leaf or tulip with your finger and the finished pour appears on the crema.
- **Cappuccino** (after 20): more foam, a heart on top. **Mocha** (after 30): chocolate pumps and a swirl of whipped cream.
- Tips depend on how well each step went and the customer's patience; drinks made with your own roast (and the diner's milk and sugar) tip 25% more. Bobby drops in now and then for a black coffee. Difficulty (Easy has no patience timer) is under Options › Gameplay. Shifts, tips and latte art masterpieces are tracked in the journal's Games tab. The clock stops while you work.

## v3.238 — 3D chessboard
Bobby's chess game has a **3D view** button: the board tilts into an isometric view with turned wooden pieces (rooks with crenellations, carved knights that face across the board, a crowned queen and a cross-topped king). Turn the board in 45° steps with the arrows, or drag sideways to spin it to any angle; tap pieces and squares to play as usual. **Flat view** switches back; your choice and angle are remembered.

## v3.239 — Decorating, girly furniture and menu themes
- **Decorate every Hero's Diner** (Customize tab) and **the farmhouse** (catalog › Decorate the house): walls (cream, blush, lavender, mint, butter, sky paint; candy-stripe, polka-dot, sweetheart, rose garden and starry night wallpaper), cabinets and counters, tables and chairs (whitewashed, blush, lavender, mint, butter, sky, walnut, black lacquer; chair cushions follow), and at home sofas and bedding (pink velvet, lavender, powder blue, cream, ruby, mustard). Six new floors for both: pink and white checker, lavender tile, mint checker, sweetheart tile, rose-washed planks and cloud carpet. Each choice is bought once per place; switching back is free.
- **New in the catalog:** Vanity Table, Tea Party Table, Princess Armchair, Vase of Roses, Pot of Tulips, Plush Unicorn, Teddy Bear, Fairy Light Tree, Dollhouse, Golden Harp, Canopy Daybed, Songbird Cage, Heart Rug and Pink Shag Rug.
- **Menu theme** (Options › Display): ten color themes (Classic, Rose, Blossom, Lavender, Mint, Ocean, Sunset, Forest, Parchment, Midnight), your own accent, panel, text and border colors, and fonts for titles and text (Pixel, Storybook, Rounded, Handwritten, Clean, Typewriter). Saved on this device.

## v3.240 — Sit down, and furniture that does things
- **Sitting:** tap a dining chair, a couch, the rocking chair or the princess armchair in the farmhouse, or a chair in any diner, and your hero sits down (front or back view, depending on which way the seat faces); take a step to get up. Tap the canopy daybed to curl up on it. Diner seats taken by customers are left alone.
- **Furniture you can use:** read a book from the bookshelf (ten little books, from *The Wyrms of Old* to *Bobby's Recipe Book*), hug the teddy bear or the unicorn (hearts!), play the golden harp, whistle with the songbird, pour tea for the party at the tea table (a little HP and MP back, once every couple of hours), brush your hair at the vanity, rearrange the dollhouse, make a wish on the fairy lights, smell the roses, tap the fish tank and check the grandfather clock.

## v3.240.1
Sit by walking into a chair, couch or armchair (the same way you talk to people), instead of tapping it. Let go of the stick once, then take a step to get up.

## v3.240.2 — natural sitting pose
- Seated heroes sit on the chair instead of floating above it: lower seat, no push toward the table, shorter torso offset.
- Legs drawn as thighs, shins and boots reaching the floor in the hero's own colors (front-facing seats).

## v3.240.3 — seated pose, take two
- Seated heroes keep their full torso (the body only drops to shin height) with a foreshortened lap, knees and boots in front of the seat.
- Chairs facing away from you now hide the hero's lower back behind the chair back; the hero sits up so the shoulders and head clear it.

## v3.241 — minigames in pixel art
- The sugar mill, coffee grove, roastery and coffee-bar scenes are drawn at the game's native 256x144 and scaled up crisp, so they match the rest of the game instead of looking smooth and vector-drawn.
- Their text uses the game's pixel fonts (VT323 / Silkscreen) instead of Georgia and monospace; lesson, score and message boxes get square pixel frames.

## v3.242 — villager portraits, diner chess, crisp townsfolk
- Hand-drawn 32x32 villager portraits in the same style as the heroes' and Bobby's (8 hair styles, hats, glasses, beards, freckles, earrings, five kinds of clothes, three moods). Every coffee-bar customer is now one of these.
- Chess at every diner: a regular sits at a board by the window (Old Tomas, Mirela, Brother Anselm, Captain Wren, Greta, Durgan), each with their own lines and portrait. Walk into the board or the regular to play. Winning pays the house pot (60/150/300 G); records are kept per diner and don't touch Bobby's.
- Townsfolk standing still now use the same detailed art as when they walk (they used to drop to the old low-res sprites).

## v3.242.1 — Bobby at the coffee bar
- Bobby no longer brings his portrait's lamplit backdrop with him when he orders his black coffee.

## v3.243 — the chapel gardens
- St. Joseph's lily garden and Our Lady's rose garden on the Coralhaven chapel street are now real gardens: low whitewashed coral walls, banks of tall Madonna lilies (some climbing the niche sides), rose bushes in her colours, a climbing rose arch around Mary's niche, and petals on the cobbles.

## v3.243.1 — statues evenly spaced
- St. Joseph and Our Lady now stand the same distance from the chapel door, each niche with an equal gap to the buildings beside it (Joseph centred between the diner and the chapel). The palm moved to the far right, the flower pots flank the chapel door, and kneeling villagers and taps follow the statues.

## v3.244 — Jump and Use buttons
- Two buttons in the bottom-right corner whenever you're on foot: green JUMP (low) and red USE (raised). Keyboard: J or Shift jumps; Space, E or Enter uses.
- Walking into people and things no longer talks, sits or opens menus; only doors and gates still open when you walk into them. USE talks to, opens, sits on or plays whatever you face (or whatever is right beside you).
- Sitting at a chessboard (the farmhouse, or any diner) and pressing USE offers a game. USE anywhere else while seated, or JUMP, stands you up.
- The street exit arrows sit a little higher so the buttons don't cover them; the old 'Bump to talk' switch is gone.

## v3.245 — coffee games in the hand-drawn summon style
- The sugar mill, coffee grove, roastery and coffee-bar scenes now get the same finish as the hand-drawn summons: drawn at 3× detail, every pixel snapped to the scene's own palette (no soft edges, banded gradients) and a two-pixel inked outline wherever shapes meet. Text stays sharp; portraits go on after the pass so they aren't re-inked.
- The coffee bar's equipment is redrawn by hand: a red-enamel espresso machine (cup warmer, maker's plate, pressure and boiler gauges, group head, portafilter, steam wand, drip tray), a conical burr grinder with a bean-filled hopper and setting dial, a ceramic pour-over on a glass carafe with a gooseneck kettle, a wooden tamper, a steel milk jug, tulip cups on saucers, a sugar bowl, cream jug, chocolate pump, whipped-cream siphon and a proper latte cup from above. A chalkboard menu and wainscoting on the café wall.
- The roaster is redrawn as a cast-iron drum roaster in green enamel with brass bands and rivets, a porthole onto the tumbling beans, a brass thermometer, a hand crank, the hopper with its slide gate and a smoking stack.

## v3.245.1 — the tamper meets the coffee
- When you press, the tamper drops right onto the grounds and sits down inside the basket (its rim and handle go back over the tamper base), then sinks a little as the coffee packs down. Let go and it lifts away.

## v3.246 — the archery range, hand-drawn
- The range is drawn at 3× detail with the same summon-style finish as the coffee games (palette-snapped, inked edges).
- New scenery: drifting clouds, two layers of hills, a treeline of oaks and pines, fences down both sides of the range, mowed grass bands with tufts and wildflowers, a worn sandy lane with chalk distance lines, and hay bales.
- The target is a round straw boss bound with rope on a wooden A-frame easel, with a pinned paper face. Arrows stay stuck in it with their shafts and fletching showing. The wind pennant is a striped streamer on a tall pole that streams out with the wind and droops when it's calm.
- Dusk and night shading now follows the round target instead of leaving a square.

## v3.247 — the land changes with the seasons
- **World map, minimap, the homestead and the outdoor towns** are repainted every day for the season:
  - **Fall**: leaves turn gold, orange and red over the first three weeks, grass goes golden, and late in the season trees start to thin. First frosts dust the ground in the last days.
  - **Winter**: trees go bare (evergreens stay dark), and snow builds up day by day, from scattered patches on day 1 to a full blanket by about day 22 and deep drifts by the end. Ridges, outlines and evergreens show through, mountains get blue-shaded snowy peaks, and the shallows freeze over from the edges. Farm fields stay clear so crops are visible, and paths stay trodden.
  - **Spring**: the snow melts away in patches over the first two weeks, the ice breaks up, grass greens, and trees blossom pink and white through the middle of the season.
  - **Summer**: lush and green.
- **The archery range** follows the same calendar: autumn trees and fallen leaves drifting by; bare oaks and snowy pines, snow patches that join into a blanket with a trodden track down the lane, snow on the fence rails, post tops, hay bales and the top of the target, and falling snow (heavier on snowy days); melting snow, blossom trees and spring flowers with drifting petals.
- The old flat season tint is lighter now that the land itself shows the season.

## v3.247.1 — Ember Peak stays warm
- No snow ever settles on Ember Peak or its ash fields, on the world map or the minimap. Around it the snow thins out with the heat, so the land greens up as you get close to the volcano, even in deep winter.

## v3.247.2 — archery no longer slows down
- Fixed the archery range crawling after a couple of shots, worst around dusk. Each arrow moves the clock on, and the changing light kept adding new shades to the hand-drawn finishing pass's palette (and every see-through shade multiplied them), until it held hundreds of thousands of colours and each frame took seconds. Now the range's light changes in small steps, see-through shades are rounded off, new colours are folded into the lookup without rebuilding it, and the palette starts fresh if it ever grows too big. A worst-case dusk test went from 1–2 seconds a frame to about 4 ms. The same fix protects the coffee and sugar minigames.

## v3.247.3 — no more sunset glitches at the range
- Fixed frames at the archery range (and potentially the coffee minigames) breaking into black or see-through bars as the light changed at sunset. When the hand-drawn finish's colour list outgrew its space, a block of new colours was left blank. An 80-frame dusk-to-night test now shows no broken frames in any season (it showed up to a third of the sky broken before).
- Sky gradients now have twice as many colour steps, so the sunset bands are smoother.

## v3.247.4 — no more getting stuck in the chess chair
- When a chess game closes (Bobby's board or any diner's), your hero stands up from the chair.
- While you're seated, the green button reads STAND (arrow flipped) and always gets you up.
- Any push of the joystick or the arrow keys stands you up straight away. The old 'let go first' rule was only there for walking into seats, which no longer sits you down.

## v3.247.5 — never wedged in the furniture
- If your hero ever ends up standing somewhere you can't walk, like inside the chess chair after loading a save made while seated, they're moved to the nearest open floor within a quarter of a second.
- A save made while you're sitting now stores the spot you'll stand up to, not the chair itself.

## v3.247.6 — a trail up Frostfang Peak
- The way into Frostfang Peak on the world map is no longer a black doorway. It's a dusty switchback trail with stone steps, climbing between two grey crags to a notch in the rock, with a wooden signpost and a little cairn of stones at the bottom.
- In winter the trail stays trodden and visible while the mountains around it fill with snow.

## v3.247.7 — the Mill Lane stream is water
- In Valemont's Mill Lane you can no longer walk or stand in the stream. You stop at the bank and cross on the little bridge, and if you were already in the water you step out onto the nearest bank. Villagers keep to the banks too.
- The stream's ripples run under the bridge instead of being drawn over its planks.

## v3.248 — tidy streets, and villagers go home at dusk
- Went through all 21 town streets. Every prop on the ground (fountains, the vegetable patch, the cauldron, stalls, crates, barrels, sacks, benches, the well, carts, statues, braziers, flower beds, the airship gangway) now has a footprint. Nobody, hero or villager, can stand inside a prop or just behind it, where they used to be drawn on top of it. Villagers' favourite spots that sat inside props were moved in front of them.
- Villagers keep a little room between each other instead of piling into one blob (Highmere Terrace and the Chasm Dock were the worst). In tight spots they step forward or back instead of sideways.
- At dusk the villagers head home: walkers start drifting to their nearest door from about 6:30 PM, people who stand in one place follow from about 7:15 PM, and by about 8:30 PM the streets are empty. They come back out between 6 and 7:30 AM and return to their usual places. If you arrive in a street at night it's already empty.
- The red USE button now talks to the villager next to you in the street (it was still looking for the old pixel characters).

## v3.248.1 — villagers walk around things
- Street folk now plan a route around benches, barrels, fences and stalls instead of pushing into them and walking in place.
- In Mill Lane they cross the stream by the bridge and stay on the banks.
- Anyone who ever ends up inside a prop is moved to open ground, and someone who can't reach a spot picks a new one.

## v3.249 — sweepers hold their brooms
- Street sweepers now grip the broom in both hands and swish it back and forth, with a little dust off the bristles.
- In Gloamhollow the black mages don't touch the broom: one hand raised and glowing, a ribbon of violet light steers a floating broom that sweeps by itself, trailing sparkles.

## v3.250 — a stable aboard the Aurora
- Below deck there's a new Stable through a door in the front of the Gangway: a straw-lined stall with a water trough, hay lashed to the walls, oat sacks and a grooming box.
- Ride up to the Aurora and your horse walks aboard into the stall. When she lands, your horse comes down the ramp with you, already saddled.
- Talk to your horse aboard to brush them (bond still grows), rename them, or send them home to the homestead. If your horse is at home, use the empty stall's trough to have Tobb fetch them.
- While the horse is aboard, the homestead stable stands empty.

## v3.250.1 — solid stall rails
- The stall rails in the airship stable and the homestead stable are solid now; you can no longer walk through them.

## v3.251 — the party spreads out, and Magic Missile practice
- Whoever leads the party stays under your control; the others head off to their own spots in town and on the homestead, each in character:
  - Garrick (paladin, ENTP) argues blade theory with the weaponsmith, or spars at the Ironhold dojo.
  - Ilse (white mage, INTJ) plans supplies at the item shop, prays in the Chapel of the Tide, and shoots on the homestead range.
  - Morrow (black mage, INTP) plays chess at the town's Hero's Diner when you own it and it has a cook; otherwise he practises Magic Missile at a ward in the magic shop (the rune hall in Ironhold, the street outside the barn in Thornwick, the yard at home).
  - Vesh (thief, ESFJ) joins the chatter on the main street and helps with the hens at home.
  - Senna (summoner, ESTJ) haggles in the armour shop, organises the street, and inspects the fields at home.
- Talk to any of them for a line in their own voice, to join what they're doing, or to hand them the lead.
- New minigame: Magic Missile. Hold to channel, release in the gold, lead the drifting ward. Nine missiles over three distances, scored to 90; prizes of Mana Tonics, a Greater Tonic and an Elixir. Wards stand in every magic shop, the rune hall and the homestead yard.

## v3.251.1 — Morrow at the board
- When Morrow isn't leading, he takes the regular's chair at your town's Hero's Diner (if it's open with a cook) and your leader plays him: his own portrait, his own lines, and a separate win–loss record. No house pot against your own party member, just his verdict.
- Magic Missile lives in the magic shops (and the Ironhold rune hall) only. The homestead target is gone; at home Morrow reads under a tree, and in Thornwick he counts turnips on the street.

## v3.252 — Morrow hates the dark
- Whenever Morrow leads through a city at night (and always under Gloamhollow), he casts a torch: a little flame bobs above his hat, lighting the street around him and throwing off embers. He says something about it the first time each night in each town.

## v3.253 — a town that talks back
- Every villager on the streets now has a name and an MBTI personality, rolled at random the first time you meet and kept for good. Each has four things of their own to say (two from their nature, one about their town, one about their work), shown as e.g. “Enid (INTP): …”. Quest-givers still say their own piece, and alternate it with their personality lines. Anyone indoors without words now gets some too.
- Villagers comment on the heroes, in a way that fits both the villager's type and the hero's (and what that hero has been up to around town). Two people of the same type get on famously.
- Shopkeepers have opinions about the heroes browsing their shop.
- The party is alive around town: they chat with the people next to them in little speech bubbles, and get answers.
- Vesh now spends his time in the item shops, chatting with the shopkeepers.
- Morrow plays the diner regulars at chess. Talk to him (or use the board) to watch the game play out move by move, or to play him or the regular yourself. His record at the diners is kept.
