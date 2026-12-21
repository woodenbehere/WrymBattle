---
title: Street animations
summary: Every moving part of the street scenes, drawn fresh each frame from the list each painted scene carries: hens pecking, chimney smoke, fountain spray, a mill stream, bees, forge sparks and steam, brazier flames, floating books, a blinking owl, drips, weather vanes, rocking boats, electric arcs, a bubbling cauldron, ground mist, spinning propellers and glowing runes. All are small loops built from sine waves and repeating phases.
shots: street_v_square street_i_west street_s_square street_g_dock
---
@@ ^
**`stAnims(front)`**: draws the animated bits (`anim`) of the current scene's cached painting ([[towns/streets/2620-richer-towns.js]]). It's called twice per frame: with `front` false from the street renderer **before the people** (so smoke and spray stay behind them), and with `front` true afterwards, for **mist** only, which drifts in front of everyone.

Two tricks appear throughout:

- **A repeating phase**: `u = (t × speed + k / n) % 1` runs from 0 to 1 and starts again; giving each of `n` particles a different offset `k / n` spreads them evenly through the cycle, so there's always a stream of them. Smoke, sparks, steam and bubbles all rise by `u` and fade by `1 − u`.
- **A sine wave**: `sin(t × speed + offset)` swings smoothly between −1 and 1; adding the object's position to the offset stops neighbours moving in step.

@@ "case 'hen': {"
- **Hens**: a white body and head that wander back and forth (`sin(t × 0.3)` × 10 pixels), facing the way they're going (the sign of the matching cosine, which is the direction of motion), and **pecking** for 0.6 of every 4 seconds (head down, comb and beak lower).

@@ "case 'smoke': {"
- **Smoke**: five puffs rising 16 pixels, drifting sideways, growing and fading. Not at night.

@@ "case 'fountain': {"
- **Fountain**: three jets curving out each side (quadratic curves whose landing point moves out with the phase), and glints sliding across the basin.

@@ "case 'stream': {"
- **Mill stream**: twelve ripples sliding along, skipped under the bridge (between x = 108 and 148).

@@ "case 'bees': {"
- **Bees**: five yellow dots on looping paths (different sine speeds for x and y make figure-of-eight-like Lissajous curves).

@@ "case 'embers':"
- **Embers** and the **forge**: ten sparks rising 30 pixels, from orange to yellow; the forge also pulses with a glow on its hearth (`0.5 + 0.5 sin(t × 9)`).

@@ "case 'steam': {"
- **Steam** from the quench barrel: four puffs rising and swelling.

@@ "case 'brazier': {"
- **Brazier**: three flame tongues (quadratic curves) flickering in height.

@@ "case 'books': {"
- **Floating books**: an open book bobbing up and down and tilting, with a mote of light beneath it.

@@ "case 'owl': {"
- **Owl**: a brown body and two yellow eyes that **blink** when `sin(t × 0.7)` passes 0.95 (a brief moment every 9 seconds).

@@ "case 'drip': {"
- **Drips** from a gutter: two drops falling in turn.

@@ "case 'vane': {"
- **Weather vane**: a post and an arrow swinging round. Seen from the side, a turning arrow looks shorter as it points towards you, so its length on screen is `5 × cos(angle)`.

@@ "case 'boat': {"
- **Boats**: a hull, a mast and a sail, bobbing (`sin`) and rocking (a small rotation).

@@ "case 'arc': {"
- **Electric arcs** on the storm-tower: when `sin(t × 5)` is above 0.3, two jagged lines crackle out either side, a fresh random path every frame (`Math.random`), so they flicker like real sparks.

@@ "case 'cauldron': {"
- **Cauldron**: green bubbles rising and fading, and a glint swirling on the surface.

@@ "case 'mist': {"
- **Mist**: five wide, faint violet ellipses drifting across the ground (drawn in front of people).

@@ "case 'prop': {"
- **Propellers**: four blades spinning fast (9 radians a second) with a faint disc of motion blur behind them. Seen face-on (`face`), a full circle; seen from the side, everything is squashed to 22% of its width, so the blades sweep up and down in a thin ellipse.

@@ "case 'runes': {"
- **Runes**: six violet marks down a stone, each glowing and dimming in turn.

@@ "layer('castleRender', 'street-mist'"
After the people are drawn (a [[hooks-and-layers|layer]] on `castleRender`), the front pass draws the mist.

@@ stAnims
**`stAnims`**, in parts (v3.262). So that no function runs past 150 lines, `stAnims` is split into named parts, each a function of its own just below it: `stAnimsHen`; `stAnimsSmoke`; `stAnimsFountain`; `stAnimsForge`; `stAnimsSteam`; `stAnimsBrazier`; `stAnimsBooks`; `stAnimsOwl`; `stAnimsVane`; `stAnimsBoat`; `stAnimsArc`; `stAnimsCauldron`; `stAnimsMist`; `stAnimsProp`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.
