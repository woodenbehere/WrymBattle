---
title: Jump and Use buttons
summary: Version 3.244 stopped bumping into things from using them: walking into people, chairs or chests no longer talks, sits or opens anything (doors and gates still open when you walk through them). Instead there's a red Use button that uses whatever you're facing and a green Jump button, on screen whenever you're walking around a place, with keyboard keys too.
---
@@ ^
**Turning bump-to-use off**: `setInt` (the old setting for it) is called with "off", and wrapped so it always stays off; its entry is removed from the action ring.

@@ JUMP
### Jumping

**`JUMP`**: the jump's time so far (`t`, −1 when not jumping) and its length (`D`, 0.46 s). **`jumpH()`**: the hero's height in the jump, `sin(π × progress) × 9` pixels, a smooth arch that's 0 at both ends and highest halfway: a simple way to fake the curve of a real jump.

@@ heroJump
**`heroJump()`**: indoors or in a town, when nothing else is going on: stands you up if you're sitting; not on horseback; otherwise starts the jump with a step sound.

@@ heroUse
### Using what you face

**`heroUse()`**:

- During a **dialogue**, it moves the dialogue on.
- On a **street scene** ([[towns/streets]]): talks to the nearest person within 18 pixels (squashing the vertical distance, `× 1.6`, since the street is drawn in perspective), or goes through a door you're standing at, or uses the statue, mural or lift beside you (`streetThing`, [[towns/streets/3160-things-in-the-street-you-can-use.js]]).
- **Sitting**: at a chessboard (a board tile beside your chair), offers a game; anywhere else, stands you up.
- Otherwise, **what you face** (`intFacing`), or something next to you (`useNear`), is used as if you'd bumped it (`INT.bump = false` tells the interact code it's a deliberate use).
- Nothing there: a "nope" sound and the button **shakes**.

@@ useNear
**`useNear()`**: if nothing is straight ahead (say you walked into a chair and never moved), the eight tiles around you are checked, **people first**, then anything else that `canUse` accepts ([[towns/0300-castle-valemont-interior.js]]).

@@ useNone
**`useNone()`**: the sound and shake (a CSS animation class added for its length).

@@ "const USEB = {};"
### The buttons

**Styles**: two round arcade-style buttons, green Jump and red Use (set higher, so the thumb rolls between them), with a hard shadow under each that shrinks when pressed (`translateY(3px)`), and smaller on short screens.

**`pressBtn(el, fn)`**: acts on **press**, not release (`pointerdown`, which feels instant), shows the pressed look until release, and stops the press and the click from reaching the game underneath.

**Keeping clear of words (v3.278).** The buttons sit in the bottom right corner, where the talk box and one-line messages also appear. The style sheet settles it: while the buttons are showing, `--pad` is the room they take, and the box and messages end there. While someone is talking, Jump (which does nothing then) is hidden, so the box only makes room for Use, and Use doesn't move from under your thumb. It's done with `:has()`, which lets a style depend on what's showing elsewhere on the stage, so no code runs for it.

@@ "onFrame(() => {"
**Showing them**: a frame job (`onFrame`) checks every frame whether you're walking around a place on foot with nothing else on screen (no cutscene, lock, open sheet or minigame), and shows or hides the pad. Whether a sheet is open comes from `FRAME.sheet`, measured once a frame, rather than searching the page again.

@@ "addEventListener('keydown', e => {"
**Keyboard**: Space, E and Enter already use what you face; **J** or **Shift** jumps.

@@ "addEventListener("
While sitting, Space, E and Enter go to Use (so they offer chess or stand you up), caught first.

@@ "layer('interact', 'no-bump'"
**The gate**: the newest interact layer runs first, so this one, registered last, sees every interaction before anything else. A **bump** only gets through for doors (`d`, `D`) and gates (`L`) with nobody standing in them; everything else needs the Use button.
