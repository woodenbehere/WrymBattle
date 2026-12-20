---
title: The Adventurers' Guild
summary: Bounty quests (defeat so many of a monster), guild ranks earned by completing them, progress counted from your kill records, claiming rewards, and the guild sheet with its tabs and quest tracking.
shots: map_guild
---
@@ ^
**`QUESTS`**: each bounty's id, name, description, which monster (`kind`) and how many (`n`), the guild rank needed, and the reward (gold, experience, items or gear).

| Quest | Target | Rank | Reward |
|---|---|---|---|
| Goblin Trouble | 5 goblins | Copper | 400 G, 300 EXP |
| Slime Samples | 4 Bog Slimes | Copper | 300 G, 3 Greater Potions |
| Bat Swarm | 6 Dusk Bats | Copper | 450 G, 300 EXP |
| Wolf Pack | 4 Grave Wolves | Bronze | 500 G, an Angel Ring |
| Desert Menace | 3 Dune Scorpions | Bronze | 600 G, a Speed Band |
| Salamander Scales | 3 Ash Salamanders | Silver | 800 G, an Elixir |
| Ogre Bounty | the Hill Ogre | Silver | 1,500 G, 600 EXP |

Ironhold's guild adds a harder board ([[towns/1160-ironhold-s-guild-hall-with-a-tougher-boa.js]]).

@@ "const RANKS = ["
**Ranks**: Copper, then Bronze after 2 completed bounties, Silver after 4, Gold after 6.

**Progress without extra bookkeeping.** When you accept a bounty, the guild notes your **current kill count** of that monster (`base`). Progress is simply kills now minus kills then. The game already counts every kill (`S.kills`), so a quest needs no code in the battle at all.

`rewText(r)` describes a reward.

@@ questNotices
**`questNotices()`**: after a battle, any bounty that's just reached its target is marked ready, with "Quest complete! Report to the guild."

@@ "const guildOv = $('guildOv');"
**`openGuild(remote)`**: the guild sheet. From the menu anywhere (`remote`) you can see your bounties, but accepting and claiming only work in a guild hall.

@@ "let gTab = null;"
**Tabs**: Active (in progress), Available (not yet taken) and Completed. It opens on Active if anything's in progress.

@@ drawGuild
**`drawGuild()`**: gold, your rank and count, and the bounties on this tab, from the board of the hall you're in (main or Ironhold).

- **Available bounties:** an Accept button, disabled if your rank is too low, you're away from a hall, or it belongs to the other board.
- **Active bounties:** progress, a **Claim** button when complete, and a **Track** button to show it in the quest tracker under the sky icon.
- **Main story goal:** the Active tab also starts with the current goal, which can be tracked too.

@@ "$('guildList').onclick"
**Actions**:

- **Track** toggles tracking.
- **Accept** records the bounty with the kill count now.
- **Claim** pays the reward: gold, items, gear, and experience through [[awardBattle]], so heroes can level up. It reports a **rank up** if completing it raised your rank.

Then everything redraws and saves.
