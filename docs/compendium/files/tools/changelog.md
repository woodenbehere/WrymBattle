---
title: The change log tool
summary: Rebuilds the game's change log (shown in Options › About) from the git history, adding the release being made, then rebuilds index.html.
---
@@ ^
**Usage**: `python3 tools/changelog.py v3.256 "What changed"`, as step 2 of every release.

- **`git log --reverse --format=%aI\t%s`** lists every commit, oldest first, as its date (in ISO form) and subject.
- **`add(v, when, msg)`**: one entry per version (a version seen twice keeps its first entry), with the message cleaned (`scrub`, from the rename tool, replaces the game's old names), the full stop removed and a capital first letter.
- Subjects are read in two forms: `v3.2.1: message` or `message (v3.2.1)`. Housekeeping commits (redeploys, README edits) are skipped; the very first commit is recognised by its wording.
- The new release given on the command line is added with today's date and time.
- The list is put **newest first** and written into the change log data file between its markers, `/*CHANGELOG*/ [ … ] /*/CHANGELOG*/`, one JSON object per line, replacing whatever was there (`re.subn` must find exactly one marker pair, or it stops). `// prettier-ignore` is added so the formatter doesn't spread the entries over many lines.
- Then the build tool runs.

Keeping the change log in git (where the releases already are) and generating the data from it means it can never drift from what was actually released.
