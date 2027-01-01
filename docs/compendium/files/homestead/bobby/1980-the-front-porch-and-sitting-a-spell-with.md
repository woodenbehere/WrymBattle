---
title: The front porch and talking with Bobby
summary: Version 3.170 built a front porch with two rocking chairs. Bobby rocks in one through the day; sit in the other, or just talk to him, and a chat screen opens with his portrait and four topics of questions. He remembers your last chess game move by move and your last poker night, and gives farming advice worked out from your actual fields.
shots: map_farm
---
@@ ^
### The porch

`PORCH_Y` and the two `PORCH_X` values set the porch along the front of the farmhouse (row 12, columns 17 to 22); `BOB_CHAIR` and `YOU_CHAIR` are the two chairs. The farm's `build` lays the boards (`ɧ`) and chairs (`ɥ`, solid and bumpable).

@@ porchChair
**`porchChair(f, tx)`**: a rocking chair in rectangles: two back posts, a top rail, two slats, the seat with a **red cushion**, legs, and the curved **rocker** drawn as a long bar with its ends a pixel higher.

@@ porchTiles
**The boards** (`porchTiles`, one of `drawExtraTile`'s extra tiles): three dark seams, a lighter board, a dark band of **shade** from the porch roof along the top, end posts at either end, and a **railing** of balusters everywhere except at column 19, where the steps come down.

@@ drawRocker
**`drawRocker(c, sx, sy, spr, flip)`**: someone sitting in a rocking chair, used by the farm's character drawing ([[towns/0300-castle-valemont-interior.js]]) for Bobby and for you. The whole thing **rocks** up and down a pixel on a sine wave. The sprite is **clipped** above the seat so its legs are hidden, then the chair is drawn over it: the seat, the arms, the rocker.

@@ bobbyOnPorch
**Bobby's day spot** (`bobbyOnPorch`, a step of `farmNpcs`) is now his chair (sitting), unless he's walking. Talking to him opens the chat, except that on a poker day there's a 15% chance he tells you about tonight instead. Anyone else who'd stand on the porch is moved down a row. While you're sitting, a stand-in character (`heroSit`) is added in your chair, so the hero is drawn rocking there.

@@ "'bobbyWalk',"
Getting up to walk ([[homestead/bobby/1880-bobby-keeps-a-schedule-has-his-own-room.js]]) he stops sitting, and he sits again if the walk ends at his chair. **`hobTalk()`**, talking to him anywhere else, opens the chat too.

@@ "const d = Object.getOwnPropertyDescriptor(MAPS.farmhouse, 'npcs');"
Indoors in the evening (awake, and not a poker night), talking to him opens the chat as well.

@@ "layer('interact', 'farm@10062'"
**Walking into a chair**: his, while he's in it, opens the chat; yours sits you down and opens it (`sitting` true); after dark you rock alone with the crickets.

@@ CH_FILE
### Remembering your games

So Bobby can talk about your chess games, the chess game ([[minigames/chess]]) is hooked to keep a record:

- **`chSq(s)`**: a board index (0 to 63, from the top left) as a square name: the file letter from the low three bits (`s & 7`), the rank from the rest (`8 − (s >> 3)`).
- **`chSan(m)`**: a move in **algebraic notation**, as chess players write it: `O-O` / `O-O-O` for castling; for pawns just the square (with the file and `x` for a capture, `exd5`); for pieces the letter, `x` if it captures, and the square (`Nf3`, `Bxc6`); `=Q` for a promotion, or the letter of what you chose.

@@ "'chStart',"
**`chStart`**: an empty record for the new game.

@@ "'chPlay',"
**`chPlay`**: each move is noted: your moves in order, pieces **you took** and pieces **you lost** (with the move number and notation), and when you castled.

“Yours” goes by the side you have (`H.you`), so it works with Black too.

@@ "'chFinish',"
**`chFinish`**: the game is summarised into `S.flags.chessLog` (newest first, the last five): the day, the result, level, number of moves, your first three moves (**the opening**), castling, and up to 12 captures each way.

This log stays with the save slot, because it's what *this* Bobby remembers. A game on the title screen isn't in it: there's no slot open to keep it.

@@ "'pkFinish',"
**Poker** ([[minigames/poker]]): after each hand, your **biggest win** of the night (what you won minus what you'd put in) and the name of your best hand, and who's gone bust. **`pkLeave`** saves the night into `S.flags.pokerLog`.

@@ PCE_V
### What Bobby says

**`PCE_V`**: the usual chess piece values (pawn 1, knight and bishop 3, rook 5, queen 9), to decide which capture is worth mentioning.

**`bobNextPoker()`**: poker night is every tenth day, so: "tonight", "right now, at the kitchen table" (after dusk on the day), "tomorrow night", or "in 4 days, on day 30".

@@ bobChessTalk
**`bobChessTalk()`**: about your last game, as a series of lines:

- How it went, with "tonight", "last night" or "the other night" from the day it was played.
- **Your opening**, with a comment (a centre pawn is a good habit, a knight first is sneaky).
- Your **best capture** of a piece worth 3 or more ("move 14, Bxf7… you took my bishop").
- If he took your **queen**, the move, and advice about checking what attacks a square.
- Whether and when you castled.
- A remark on a very long or very short game.

If you had Black, he talks about how you met him instead of how you opened.

@@ bobPokerTalk
**`bobPokerTalk()`**: how many nights you've played and whether you're up or down overall (`S.flags.poker`), then your biggest pot last time and with what, who you busted, what you walked away with, and when the next game is. Before your first night, how poker night works.

@@ bobFarmTalk
**`bobFarmTalk()`**: worked out from the farm's state: the season and days left in it (seasons are 45 days); how many plots are growing, ready or withered; goods in the crates; your animals; and the next thing worth building (a well, then a scarecrow).

@@ bobPlantAdvice
**`bobPlantAdvice()`**: this season's crops, **ranked by profit per day** (`(sell − seed) / days`), with each one's days, seed cost, price and gold per day. Then the important part: which crops will **finish before the season ends** (anything slower withers when it turns), and that the greenhouse has no seasons.

@@ BOB_TOPICS
**`BOB_TOPICS`**: four tabs of questions, each with either fixed lines or one of the functions above:

- **Catch up**: the farm, the last chess game, his poker friends (a tell for each: Josh raises everything, Billy calls everything so never bluff him, Darin plays tight, Jason bluffs), how you've done at poker, and about Bobby himself.
- **Homestead**: what to plant, keeping crops alive, which animals pay, rabbits and harpies, brewing and wine, making the most gold.
- **Hold 'em**: how a hand works, what beats what, which hands to play, when to call or fold, how to beat his friends.
- **Chess**: how the pieces move, openings, not losing pieces, checkmate, the special moves, and how hard each level is.

These double as the game's in-world **help**: the rules and strategy of each system, in Bobby's voice.

@@ BOB_GREET
**`BOB_GREET()`**: a random opening line, from a pool that grows with what's happened: remarks about your last chess game (your best capture, your opening, not castling, a win), his poker friends, and poker night tonight.

@@ "let BC = null;"
### The chat screen

**`bobbyChat(sitting)`**: an overlay on the **bottom half** of the game screen: his portrait ([[minigames/chess/1920-bobby-s-own-portrait-drawn-like-the-par.js]]), the topic tabs, what he's saying and the questions. If you sat down, the hero is moved into the chair (`porchSit`). One click handler on the whole overlay works out what was clicked by **closest** (`[data-bt]` a tab, `[data-bq]` a question, the speech to go to the next line, or Back), a pattern called **event delegation** that saves a handler per button.

@@ bcDraw
**`bcDraw()`**: marks the chosen tab (`aria-pressed`, for screen readers too), shows the current line without its "Bobby:" prefix (escaped with `esc`, since it goes in as HTML), "tap for more (2/5)" if there are more, and the topic's questions.

@@ bcClose
**`bcClose()`**: removes the overlay (and its window-resize listener, so conversations don't leave listeners behind) and, if you were sitting, stands you up in front of the chair, with a parting line.

@@ "layer('tickClock', 'any@10183'"
**The clock stops** while you chat. Keys: Escape closes, Space or Enter goes to the next line, and every key is kept from the rest of the game.
