---
title: One chess record for this device
summary: Chess has a save of its own beside the three slots, shared by all of them and by the title screen, with what each slot had before added together once.
shots: chess-table
---
Every save slot used to keep its own chess. That left the title screen with nowhere to keep anything, and a star earned in one slot was missing from the next. Since v3.286 there is one record, `CHP`, in `localStorage` beside the slots.

What Bobby *remembers* (`S.flags.chessLog`, [[homestead/bobby/1980-the-front-porch-and-sitting-a-spell-with.js]]) is still in the slot: that's part of the story, not of your chess.

@@ ^
**`CHP_NEW()`** is an empty record, with what each part is for. It's a function so that every call makes fresh objects. A new part is added here with its starting value, and **`chpLoad()`** lays the saved record over it, so an older record simply gets the new part as it starts.

If the saved text can't be read, it's put aside under another name and a new record is begun: nothing is thrown away.

**`chSave()`** writes it. If the device is full it says so once, not after every move.

@@ "// #region bringing in what the save slots had before v3.286"
### Adding up the slots

**`chMerge()`** runs each time the game starts. For each slot it reads the old flags and adds them in: results are added together, a line of the school keeps its better mark, games are put in order of date with doubles removed.

**Only once.** `CHP.had` remembers how much came from each slot. `add` puts in only what a slot has *on top* of that, so running again changes nothing, and a slot brought back from an old backup can't be counted twice. The old flags are left where they are.

@@ "/* on the title screen nobody's in a game"
**`chAtTitle()`**: is the title screen up? The board, the kept games and closing a game all ask.
