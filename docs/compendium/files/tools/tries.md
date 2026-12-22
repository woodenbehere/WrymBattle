---
title: Live examples: finding the game code each one needs
summary: Turns a ```try block into an example the compendium can run: the game's own declarations for the editor, and every other declaration they and the try-it code need, found by following names, in the order the game loads them.
---
@@ ^
How a `try` block is written (the settings, `---`, then the try-it code) and the promise this file keeps: **the game's code is never rewritten**. What the editor shows is the source text of the declarations named in `show:`; what runs beside it is the rest of the game's declarations the example needs, each exactly as written.

@@ "const walk ="
**`walk`** visits every node of a syntax tree. **`freeNames`** lists the names a piece of code reads from outside itself: every identifier that isn't a property name or a label, minus every name declared anywhere inside it (parameters, `const`/`let`/`var`, functions, classes, `catch`). That's deliberately over-careful: a name declared in one inner function counts as local everywhere in the piece, which can only ever leave something out, and the browser check ([[tools/try-check.js]]) would catch that.

@@ "/* the names a statement changes:"
**`targetsOf`** finds the names a top-level statement **changes**: the table on the left of an assignment (`SPR[k].grey = …`), the list in `X.push(…)`, `X.add(…)` and the like, or the first argument of `Object.assign`. That's how the builder knows a statement fills in a table an example loads.

@@ "const iifeBody ="
**`iifeBody`**: a `const` set to a function that runs at once (`const SND = (() => { … })()`) is a **module**; its inner declarations can be shown one by one, as `SND.build`.

@@ "export function indexGame("
### indexGame: every declaration, in load order

Every game file is parsed once, with its comments. For each top-level declaration it records the key (`name`, or `SND.name` inside a module), the source text, the text to **show** (with the comment lines just above it and a comment at the end of its last line, moved left if it sat inside a module, `shownOf`), the names it reads (`free`), its order, file and line.

Statements that aren't declarations are kept too (`STMTS`), with what they read and what they change. Two kinds of statement can also be **shown**: `MON_ART.slime = …` (one entry in a table) under the key `MON_ART.slime`, and a whole replacement like `drawSkyHud = function () {…}` under `drawSkyHud@0480` (the name and the file's number).

@@ "const parseSpec ="
**`parseSpec`** splits a block into its settings (`id:`, `title:`, `show:`…) and its try-it code. **`SPLIT`** is the line the editor puts between the game's code and the try-it code.

@@ "export function buildTry("
### buildTry: one example

1. **Settings.** The id must be made of a–z, 0–9 and `-` (it's also where a reader's edits are saved). Every `show:` name must exist in the game. `stub:` names are loaded as an empty object and `cut:` names not at all.
2. **What's needed.** Starting from the shown names, the `pull:` names, and every name the try-it code and the input buttons use (looked up among the game's names first, then inside the modules it shows), `add` follows each declaration to the declarations it reads, and so on (`edges` remembers who needs whom).
3. **Tables filled in later.** A short statement (under 1,500 characters) that changes a table the example loads is brought too, with what it needs, if that's small (`weight`, under 20 KB): this is how `SPR`'s grey palettes come along with `SPR`. What such a statement brings is marked (`viaStmt`) so the statements that change *those* names don't snowball into the whole game; `bare:` turns it off for a table (an example showing one monster design doesn't want all sixty).
4. **Name clashes.** Everything runs in one scope, so two different declarations with the same name (say a module's inner `ctx` and the game's `ctx`) is a problem to `cut:`.
5. **Early and late.** A value whose start-up needs the shown code (directly or through what it reads) must wait until after the shown code has run: it goes in `late`; everything else in `early`, in load order.
6. **Emitting.** Functions are copied as they are. Each value becomes `var name;` and `try { name = … } catch (e) { __skip(…) }`, so a value that needs the real page (a canvas on screen, say) is skipped and noted instead of stopping the example. Statements are wrapped the same way.
7. **The editor's code**: each shown declaration with a `// From file, line N` heading, then the `Try it` line, then the try-it code.
8. **Checks.** A shown function that later files wrap must be listed in `hooked:` (and the text around the example must say what they add); an example needing more than 400 KB of the game is a problem.
9. **The result**: the title, kind, code, the early and late game code, the inputs (`Label = expression`), the ideas, where each shown declaration comes from, the wrapped names, an optional time limit (`time:`, in seconds) and whether it's playable (`play: yes`, which adds Take back and Start over).
