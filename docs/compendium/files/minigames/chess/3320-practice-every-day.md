---
title: Practice every day
summary: Five short exercises a day, chosen so that each line comes back just before you'd forget it.
shots: chess-practice
---
What you learn in an evening is mostly gone in a week, unless you're asked again. Asking at longer and longer gaps is called **spaced repetition**, and it's the cheapest way there is to remember something for good.

@@ ^
**`CH_GAPS`**: 1, 3, 7 and 21 days. **`chToday()`** is the day as a plain number, so days can be subtracted. It's taken from your own midnight, not the one in Greenwich, or the evening's practice would count for tomorrow.

**`chDueMark(id, clean)`** is told how a line went from memory. Without a slip it moves on to the next gap, but only if it was really due: doing it five times in one evening isn't five gaps. With a slip it starts over tomorrow. After the last gap it has no day any more (`at: null`): it's yours.

**`chLineOf(id)`** turns `'ruy.1'` back into a lesson and a line. **`chDueNow()`** lists what's due, the longest overdue first.

@@ "// #region today's five"
**`chDailyPick()`** chooses: what's due, then up to two of your own mistakes, lines you've been shown but have no star for, and tactics and checkmates you haven't found.

@@ "/* today's list, made the first time it's asked for"
**`chDay()`** makes the list once a day and keeps it, so leaving halfway and coming back goes on with the same five.

**`chStreak()`** is the number of days in a row. Yesterday is still good: today's practice may yet come.

@@ "/* one of the five is done. After the last, the day counts */"
**`chDayStep()`** moves on to the next, and after the last one counts the day, once.

@@ chDaily
**`chDaily(back)`** is the page: the days in a row, and the five with why each is there. Its button hands a line to the school's own `chTeach`, from memory.
