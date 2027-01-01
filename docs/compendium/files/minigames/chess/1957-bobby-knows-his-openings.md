---
title: Bobby knows his openings
summary: An opening book made from the lessons and the library, and how Bobby uses it.
shots: chess
---
Until v3.288 Bobby taught twelve openings and played none of them: he worked every move out afresh. Now he has a **book**, as real chess programs do, and it's the same lines he teaches.

@@ ^
**`chBooked`** goes from a position (its key, `chKey`) to the moves the lines play there, and how many lines play each. Going by position instead of by the moves so far means he still finds his way when you reach a known position by another road. Moves marked `?` in a lesson are mistakes, so they're left out.

**`chBookNext()`** reads in one opening. All fifty-odd take about a fifth of a second, which would be a hitch on a phone, so **`chBookSoon()`** reads them one at a time while you look at the chess page. **`chBook()`** finishes the job if a game gets there first.

@@ "/* how often he keeps to it, by level. On Easy he soon forgets */"
**`CH_BOOKISH`**: on Easy he remembers his book about half the time, when he plays to win always.

**`chFromBook(H)`** picks one of the moves, the common ones more often. The square root evens it out: a move played in sixteen lines is four times as likely as one played in a single line, not sixteen, so you see the rarer ones too.

The first time he's out of the book he says what you've been playing (`H.tell`, shown by `chPlay`).

@@ "/* what he decides on: the book, then his own head"
**`chMind(H)`** is what `chReply` asks: the book first, then the opponent's own way of thinking if there is one (`mind`, for Grandpa Amos), or Bobby's.
