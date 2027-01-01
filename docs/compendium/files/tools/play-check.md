---
title: Playing the game to the end
summary: Plays the story, the crafts, the side quests, every recipe, shop and chest and every minigame from start to finish, and fails if any can't be reached, finished or paid out.
---
@@ ^
**Usage**: `node tools/play-check.js`, or `--only=story` for the parts whose name matches. It runs on every push. The player that does the walking and pressing is [[tools/play-lib.js]].

**`part`** and **`begin`** add a part: `part` starts from a new game, `begin` from a saved one well into the story. Each part gets a fresh browser and ends by checking that nothing was written to the error log.

@@ "const step = async"
**`step(g, name, code)`**: one thing a player would do. The code runs inside the game with the player as `P`; the step fails if it throws or returns `false`, and a string it returns is printed beside the tick.

@@ "const again ="
**`again`**: saves, closes the game, opens it and continues, then checks the story is exactly where it was.

@@ "part('story'"
**The main story**, from the title screen to Zephyrion: every step is walked to, asked for and fought, and nothing sets a story flag by hand.

@@ "begin('out of order'"
**Out of order and off the path**: doing things early or in the wrong order must never leave the story stuck. Then the optional dungeons, the two promotions that come in dreams and rites, the Night King, Vesh's nights and the guild boards.

@@ "begin('the coffee"
**The long crafts**: from the rumour of a hidden grove to a customer drinking a cup; and the homestead's crops, buildings, ponds, sugar, brewing and meals.

@@ "begin('minigames"
**Every minigame twice**: once left halfway, once played to its end. After each, no window may be open and the hero must be able to walk. Chess is played with the game's own move picker, fishing by watching the ring and the fish, and the battle simulator must leave the party exactly as it was.

**The chess review** runs with the real engine: a file with comments, side lines, a set-up position, a knight promotion and an impossible move must be read correctly; Scholar's Mate must be marked and explained; and practice from it must turn the board round for Black, count for nothing, and come back to the same move.

**The chess school** is played from end to end: every line of every lesson, by tapping the board, first with the arrows and then from memory. It fails if a lesson has a move that isn't legal, a move of yours without a reason, a checkmate that isn't one, or two answers to the same position. A second step makes wrong moves on purpose and checks what Bobby says to them.

**The chess library** (v3.285): every page is opened, every line of it stepped through to the end, and every link followed there and back. The moves as they're written must be exactly the moves as they're played, down to the last `+` and `#`: that one test would have caught a "checkmate" that wasn't. The tactics and endgames are played like the school's lessons. The search has to find a list of things, however they're typed, and the board has to name openings, ask the engine, and cope without a connection.

**Chess since v3.286**: the slots' records are added up, and only once; a game from the title screen is left and carried on with; promotion, threefold repetition, the fifty-move rule, hints and undo; a whole game with Black, kept the right way round; the daily five over several days, with the clock moved on by hand; every trophy won in turn, and what it unlocks; and your own mistakes as puzzles, with Grandpa Amos on the real engine.

@@ "begin('words and buttons'"
**Words and buttons** (v3.278): beside the king and further down the hall, at five screen sizes, the talk box and the one-line messages must not touch Jump or Use, and Jump must come back afterwards. Since v3.279, messages and place names must not touch the day line either.

**The chessboard** (v3.289), at the same five sizes and with either color: the squares must be as large as the window allows, a tap in the middle of a square must pick that square with nothing lying over it, every button must be on the screen, and the parts of the upright layout mustn't overlap.

@@ "begin('ingredients'"
**Every recipe**: each ingredient must come from somewhere, and the diners must be able to say where; each beast must drop its cut; and a diner learns, stocks, cooks and sells every dish.

@@ "begin('side quests"
**Side quests, shops and chests**: the people in the dungeons who ask or give, everything on every shelf bought and sold again, and the treasure chests walked to and opened (every tenth floor of the two tallest dungeons).

**The Dawn Lantern** (`begin('the Dawn Lantern'`, v3.273): the letter, the three embers and every way of losing the run, the Keeper, the Hollow Night's rules (nothing in the dark, a stop at each phase, magic given back), the blessing, and that a night monster's HP really halves.

**The homestead on the world map** (v3.274): in from each of the four sides and out clear of it, a save made on that ground, and a picture that changes for every building, crop, tree and animal.
