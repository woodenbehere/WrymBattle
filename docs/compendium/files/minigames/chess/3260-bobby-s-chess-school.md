---
title: Bobby's chess school
summary: The school's pages, playing through a line on the board, what Bobby says to a wrong move, and remembering what you've learned.
shots: chess-school chess-lesson chess-lesson-move chess-lesson-mate
---
You learn an opening by playing it. The lessons' words are in the two files before this one; this one is the teacher.

@@ "/* v3.284: Bobby's chess school"
**`chScripts`** keeps lessons that have been read from their text, so each is worked out once.

@@ chScript
**`chScript(L)`** reads a lesson's lines. It goes through the text piece by piece (a note, a wrong move with its reason, or a move) and plays each move with the game's own rules, so it ends up with every position along the way. A move that isn't legal stops it, and the play check notices.

**`known`** is how lines share their notes: notes are kept under the position and the move, so when a second line starts the same way it finds the words that are already there.

```try
id: chess-lesson-text
title: Write a lesson of your own
kind: logic
show: chScript
inputs: The start of the Italian = 'e4 {A pawn in the middle.} e5 Nf3 {Hits e5.} Nc6 {Guards it.} Bc4 {The Italian!} (Nxe5 {That loses a knight.})' | Fool’s Mate = 'f3? {Opens the door.} e5 g4? {Opens it wider.} Qh4# {And that’s that.}' | A move that can’t be played = 'e4 e5 Ke4 {He can’t get there.}'
ideas: Add a move and a note to the end of one: `Bc5 {Black’s turn.}` | Give the wrong move another reason | Change the text after `input` to a whole opening of yours
---
try {
  const [line] = chScript({ lines: [{ pgn: input }] });
  table(line.ms.map((q, k) => ({ move: (k % 2 ? '' : k / 2 + 1 + '. ') + q.san, mistake: q.slip ? '?' : '', note: q.info.note, 'and not': Object.entries(q.info.no).map(([m, why]) => m + ': ' + why).join('; ') })));
} catch (e) {
  print('That lesson doesn’t work: one of its moves can’t be played.');
}
```

@@ "const chAllLessons ="
**`chLessonFor`** finds the lesson for an opening's name and the side you had, for the review. **`chLessonBy`** finds any lesson by its id: the school's, the library's tactics and endgames, and the puzzles made from your own games (they all use the same format and the same pages).

**`chPuzzle`** says whether you're asked to find the move before you've been shown it: true for the checkmates, the tactics and your own mistakes, false for the openings and the endgames.

**Your progress** is one number a line, in `CHP.school`, shared by every save slot: 1 for gone through, 2 for done from memory without a slip. `chMarkIt` writes it down (it never goes back down) and looks for new trophies, and `chMarks` shows them as ○ ✓ ★.

@@ chSchool
**`chSchool(back)`** is the front page: one button to carry on, how much you've been through, a way to the library, and the four lists, which fold up (v3.287; `chRooms` remembers which are open). `chSchoolAt` remembers how far down you were, so coming back from a lesson doesn't start you at the top again. `chHome` is where closing it leads: the chess page, the journal or the guide.

**`chNextUp()`** finds what comes next: from the lesson you were on last (`CHP.last`), round to the beginning, the first line without a star. One you've been shown already is asked from memory.

@@ chLesson
**`chLesson(L)`** is a lesson's own page: the position the opening is known by, the idea, the lines, when to use it and what to look out for, with a link to the library's page on it. A `solo` lesson has no **From memory** button, and one with `play` can be tried on Bobby.

@@ "const chMoveList ="
The moves so far, written out.

@@ "// #region going through a line"
### Going through a line

**`CHL`** is the lesson that's open. Leaving the page (`chSchoolStop`, called by every other page through `chStop`) also stops the engine.

@@ chTeach
**`chTeach(L, i, test)`** starts a line. The same page does both: learning, with an arrow and the reason for each move *before* you play it, and testing, with neither. The right-hand button is "play it for me" in one and "Hint" in the other.

The engine starts up in the background. If it can't be had (no connection yet), the lesson works all the same, and Bobby just has less to say about wrong moves.

`day` is set when the line is one of today's five ([[minigames/chess/3320-practice-every-day.js]]): the heading says how far along you are, and closing leads back there.

@@ "const chMine ="
**`chTeachStep(T)`** is the heart of it, called after every move: draw the board, say what there is to say, and then either wait for you, play the other side's answer after a moment, or finish.

@@ chTeachPlay
Plays the line's next move, whoever's it is.

@@ chTeachBack
**`chTeachBack()`** goes back to your last move. The left and right arrow keys do the same as the two buttons.

@@ chTeachHint
**A hint** first names the piece, then shows the arrow. Both count as slips, so there's no star.

@@ chTeachTap
**`chTeachTap(s)`** works like the board at the table: tap a piece, then a square. When a pawn gets to the far side, it asks what it should become.

@@ chTeachTry
**`chTeachTry(m)`**: is that the move? If it is, on we go. Any other move that gives checkmate is accepted too. Otherwise the move is shown on the board with a red cross, taken back after two seconds, and Bobby says what was wrong with it.

@@ chVerdict
**`chVerdict`: what was wrong with it?** In this order:

1. The lesson's own words for a natural mistake.
2. The engine looks at the position before and after. If the move gives something away, `chWhy` from the review finds the words: "The knight isn't safe on g5: Qxg5. That costs you a knight."
3. If it's a perfectly good move from **another opening**, he says which one, from the list of 3,864 positions.
4. In a checkmate: does it still mate, only slower?
5. In a lesson that starts from a position, there's often a second way that's just as good. He says so, and since v3.285 it doesn't count as a slip.

If the engine isn't ready within two and a half seconds, he says what he can without it.

@@ "// #region what's on the page"
### What's on the page

**`chTeachDraw()`**: the board, with the arrow while you're learning, or after two wrong tries in a test.

@@ chTeachSay
**`chTeachSay()`**: the other side's move and its note, then the prompt for yours. In a test the reason for your own move comes *after* you've made it.

@@ chTeachDone
**`chTeachDone(T)`**: marks the line, works out when it should come back (`chDueMark`), says what to do from here in a real game, and offers the next thing. `told` makes sure stepping back and finishing again doesn't count twice.

**`chTeachMore`** is what it offers: again from memory, the next line you haven't done, or playing the position out. In today's practice there's only one button instead, to the next of the five.

@@ "/* can the position at the end be played on from?"
There's nothing to play on from once it's checkmate.

@@ "// #region what its buttons do"
What each button on these pages does. **`tvs`** puts an endgame on the table to play out against Bobby; doing what it asks for earns the star. **`tplay`** hands the last position to `chPractice` in [[minigames/chess/3230-play-on-from-a-game-you-re-going-over.js]]. **`school`** and **`rules`** lead from the guide to the school and back, and take care not to pile up pages when you go to and fro.

**`chAnyLine`** chooses which line to ask from memory: never the one just done, and the ones without a star before the rest (v3.286).
