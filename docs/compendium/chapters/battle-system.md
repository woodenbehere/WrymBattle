---
title: How a battle works
summary: The life of a battle from the first step to the victory card: gauges filling, choosing commands, the action queue, damage, enemy turns, and how dozens of files hook into it.
shots: battle_wyrm battle_goblin_slime_wolf
---
The battles use an **Active Time Battle** system, the style of the classic 1990s Japanese RPGs. Nobody takes turns in a fixed order. Each fighter has a **gauge** that fills over time; when it's full, that fighter acts. Fast fighters act more often. The player chooses commands while the clock keeps running (in **Active** mode) or with time paused while a menu is open (in **Wait** mode).

This chapter follows one battle from beginning to end, pointing to the files where each step happens.

## 1. A battle starts

A battle starts in one of two ways:

- **A random encounter.** On the world map, at sea or in a dungeon, walking counts down a danger counter; when it runs out, `encounter(group)` picks a group of monsters. See [[battle/0700-sea-battles-by-day-and-by-night-harder-t.js]] for the sea's version.
- **A set fight.** A boss, a dragon or a story battle calls `startBattle(kinds)` directly.

`startBattle` (in [[world/0190-world-map.js]]):

1. **Enemies.** Turns each monster kind into an **enemy object** with `makeEnemy` ([[art/monsters/0160-field-monsters.js]]): its HP, gauge, position, steals left, label ("Goblin B").
2. **Backdrop.** Paints the backdrop onto the `bg` canvas: the volcano for the Ember Wyrm ([[battle/0090-background.js]]), a field backdrop for its ground ([[battle/0180-a-battle-on-the-world-map-uses-the-grou.js]]) or a dungeon's painted backdrop ([[battle/2500-every-dungeon-fights-on-its-own-ground.js]]).
3. **Heroes.** Places the heroes in their rows and empties the queues.
4. **Scene.** Switches `S.scene` to `'battle'`.

**More than a dozen files hook `startBattle`** to add their part: night difficulty, sea backdrops, summon memories, enemy MP… This is the [[hooks-and-layers|hook]] pattern at its busiest.

## 2. The clock runs

Every frame the main loop calls `update(dt)` ([[core/0830-flow.js]]). In a battle:

- **Status timers.** Poison ticks every 4 seconds; Bulwark, Haste, Spellguard and Renew count down; Renew heals 4% every 2 seconds.
- **Hero gauges** fill by `(speed + 22) × 1.35` points a second (× 1.5 with Haste). A gauge of 100 means **ready**: the hero joins `S.readyQ`, the queue of heroes waiting for a command, and stops defending or guarding.
- **Enemy gauges** fill by `36 × the monster's speed` a second. The Ember Wyrm speeds up in its second phase and again when badly hurt. A full enemy gauge doesn't wait for anyone: its action goes straight into `S.actQ`.

In **Wait** mode, the clock stops while a hero's menu is open, so you can think.

## 3. Choosing a command

The first hero in the ready queue gets the **command menu**:

- the main list (Fight, Magic, Skills, Items, Row, Defend, Run, and Fury when the limit gauge is full);
- the list of spells or items;
- choosing a target.

The menus are HTML built by [[ui/0840-menus.js]]. On phones the commands form a **ring** around the hero, and the hero steps forward ([[battle/0930-auto-heroes-can-spread-single-target.js]]).

There are shortcuts:

- tap an enemy to attack it;
- hold a thumb on an enemy to have everyone attack it ([[battle/1840-hold-your-thumb-on-an-enemy-in-battle.js]]);
- with a controller, the D-pad aims ([[battle/1640-aiming-with-the-controller-in-battle-af.js]]) and holding confirm makes everyone fight ([[battle/1370-hold-the-confirm-button-in-battle-and-e.js]]).

Heroes on **auto** never open a menu: `aiChoose` picks for them ([[battle/0820-auto-battle-ai.js]]). Confused heroes act on their own.

## 4. The action queue

A chosen command doesn't run immediately. `queueHero` ([[battle/0130-hero-actions.js]]) adds it to **`S.actQ`**, the **action queue**, alongside enemy actions. Each frame, if nothing is playing (`S.busy` is false), the first action in the queue runs.

**Why a queue?** Every action is an animation lasting a second or two. If actions ran the moment they were chosen, two attacks would play on top of each other. The queue makes them take turns, in the order their gauges filled, while gauges keep filling behind the scenes.

An action is an **`async` function**:

1. The hero steps in.
2. `await` the slash.
3. Deal damage.
4. `await` stepping back.

`S.busy` stays true until it finishes. Then `afterAction()` checks whether anyone has died and whether the battle is over.

## 5. Damage

All damage goes through two functions in [[battle/0120-combat-math.js]]:

- **`hitDragon`** when an enemy is hit. The name dates from when there was only one enemy; `S.dragon` now means the current target, set by `setTarget` before each action.
- **`hurt`** when a hero is hit.

Each multiplies the raw power by one factor after another: defence, rows, Bulwark or Spellguard, the element's multiplier (weakness ×2, resistance ×0.5, absorption heals). Being hurt fills the hero's **Fury** gauge.

What each command does is in:

- [[battle/0130-hero-actions.js]] (the originals);
- [[battle/0380-status-effects-new-magic-monk-arts-and-t.js]] (status effects and the second wave);
- [[battle/1150-ironhold-s-knightly-arts-for-garrick-rep.js]] (Garrick's knightly arts);
- later files, each passing on what it doesn't know: `doHero` → `doHero2` → `doHero3`.

## 6. The enemies' turn

**Monsters** pick a weighted random attack (`monsterAct`, [[art/monsters/0160-field-monsters.js]]). Night creatures may cast spells instead ([[battle/1080-night-monsters-twice-as-tough-with-mp-an.js]]).

**The Ember Wyrm** has its own AI with phases, a charged Inferno and row-targeting attacks ([[battle/0140-dragon-ai.js]]). The other four dragons' turns are together in [[battle/0141-the-other-four-dragons-turns.js]].

Attacks choose a target with `pickTarget`, where a guarding Garrick can step in.

## 7. The end

`afterAction` ([[core/0830-flow.js]]) decides:

- **Escaped** (Run or Smoke Bomb): back to the map or the dungeon.
- **The Ember Wyrm** falls in phase 1: it rises again, molten (`phaseTwo`). In phase 2: its death animation, then victory.
- **Monsters** that died fade out (`monDeath`); when all are gone, **victory**.
- **All heroes down: defeat.**

`showOver` shows the result card: experience, gold, drops and level-ups. The Continue button returns to wherever the battle started.

## Around the battle

- **Backdrops and look:** [[battle/0170-battle-backgrounds.js]], [[battle/1140-deepdelve-battles-look-like-the-mine-lev.js]], [[battle/2500-every-dungeon-fights-on-its-own-ground.js]]
- **Summons:** [[battle/1000-summon-entrances.js]]
- **Status display:** [[battle/1620-poisoned-heroes-squat-down-turn-green.js]], [[battle/1040-enemy-hp-bars-under-each-enemy.js]]
- **Difficulty:** [[battle/1080-night-monsters-twice-as-tough-with-mp-an.js]], [[battle/2120-random-encounters-at-night-are-20-harde.js]]
- **Resting** (the camp scenes are kept in the battle folder because they replaced the battle's "rest" screen): [[battle/1050-campfire-scenes-when-the-party-rests-5-5.js]], [[battle/1120-camping-in-a-dungeon-shows-that-dungeon.js]], [[battle/1580-camping-matches-the-weather-clouds-over.js]], [[battle/1820-a-rainy-or-snowy-night-in-camp-senna-ca.js]], [[battle/2100-camp-scenes-play-on-their-own-3-layer-o.js]]
