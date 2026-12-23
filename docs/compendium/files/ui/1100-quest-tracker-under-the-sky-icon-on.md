---
title: The quest tracker
summary: Version 3.55: under the sky window on the world map (and in dungeons), a list of what you're doing: the next step of the main story and each tracked bounty with its progress. It folds up, and tapping it opens the quest board.
shots: overworld
---
@@ trackBtn
**`trackBtn(id)`**: the Tracked / Track button used in the quest menus.

@@ storyGoal
**`storyGoal()`**: the **next main goal**, found by checking the story flags in order: the Ember Dragon, the Hill Ogre, Frostfang Peak, Gravemaw, waking the Aurora, Castle Arcanum, the ship at the Eastern Port, Maelstrom, Zephyrion, and finally "All five dragons are gone". A chain of checks like this is the simplest kind of quest system: the story's state **is** the flags, and the goal is the first one not yet set.

Two in-between steps have a line of their own since v3.272: **telling** King Aldous that the ogre is slain (the mine stays barred until you do) and **asking** him for the port. Before, the tracker pointed at a place you couldn't get into yet.

@@ trackedQuests
**`trackedQuests()`**: the main goal (unless untracked) and every active bounty you haven't untracked, with its progress ("3/5") or "Turn in" once it's done.

@@ "const qTrk = document.createElement('div');"
**The tracker**: a heading with a fold button and count, and a list. Whether it's folded is remembered. Taps on it don't reach the game; the fold button folds it, anything else opens the quest board.

@@ qSync
**`qSync(force)`**: shown on the world map and in dungeons when no menu is open and you're not camping, placed under the sky window (using the positions in `FRAME`) by converting game pixels to page pixels (`k`, the canvas's displayed size ÷ its pixel width). The list is rebuilt at most every 0.4 seconds, and only if it's different (compared as JSON).

@@ "onFrame(() => qSync()"
**Every frame**, `qSync` runs as one of the main loop's frame jobs (`onFrame`, [[core/0080-helpers-timing-fx-particles.js]]). Whether a sheet is open and where the canvas and stage sit on the page come from `FRAME`, measured once at the start of the frame, so the tracker doesn't make the browser work out the layout again.
