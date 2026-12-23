---
title: The minigames finished like hand-drawn pixel art
summary: Version 3.245 gave the sugar, coffee, roasting and coffee-bar minigames the look of the hand-drawn summons. Each frame is drawn at three times the game's resolution, then every pixel is snapped to the scene's own palette (no soft edges) and a dark outline is inked wherever light meets dark. It also redrew all the coffee-bar equipment and the roaster by hand.
shots: coffee-bar
---
@@ ^
### Why this is needed

The minigames draw with smooth canvas shapes: anti-aliased edges, gradients, transparency. That looks soft next to the rest of the game's pixel art. Version 3.241 ([[minigames/2930-minigames-drawn-as-pixel-art.js]]) shrank each frame to 256 × 144 and blew it back up, which made it blocky but lost detail. This file keeps the **full 768 × 432 detail** and instead makes it look hand-drawn by two rules pixel artists follow:

1. **A fixed palette**: every pixel is one of a limited set of colours. No in-between shades from smoothing.
2. **Outlines**: a dark edge round shapes, in a darker shade of the shape's own colour rather than plain black.

The trick is that the palette is **collected from the drawing itself**: every colour the scene asks for is noted as it's used, so the palette is exactly the scene's own colours.

@@ "const HDMG = {"
**`HDMG`**: the palette and its working parts:

- `pal`: each colour (as one number, `r << 16 | g << 8 | b`) to its position in `list`, so a colour already seen is found at once.
- `list`: the palette colours, in the order seen.
- `alpha`: translucent colours seen (see below).
- `col`: a cache of colour text already parsed; `imgs`: images already scanned (a `WeakMap`, so images can still be thrown away).
- `lut`: the lookup table that makes the snapping fast (see `hdmgFinish`).
- `seen`: colour strings already added to the palette, so setting one again costs a single lookup (`hdmgSeen` adds a new one).
- `fin`: the last finished frame and its working arrays, so the next frame only redoes what changed.

@@ hdmgParse
**`hdmgParse(v)`**: turns any colour text (`'#c8864a'`, `'rgba(0,0,0,.3)'`, `'red'`) into `[r, g, b, alpha]`. Rather than parse every form itself, it lets the **browser** do it: it sets the text as a hidden canvas's `fillStyle` and reads it back, which always comes back as `#rrggbb` or `rgba(…)`. Results are cached.

@@ hdmgAdd
**`hdmgAdd(r, g, b)`**: adds a solid colour to the palette. It also adds what every **translucent** colour seen so far would look like **over** this one (the blend `new + (alpha colour − new) × alpha`), since that colour can appear on screen wherever the two overlap.

@@ hdmgAddRaw
**`hdmgAddRaw`**: adds a blended colour, first **rounded to 5 bits per channel** (`& 248`, then `+ 4` to sit in the middle of the step). Blends that are nearly the same then become the same entry, which stops the palette filling up with near-duplicates.

@@ hdmgTrack
**`hdmgTrack(v)`**: called whenever the scene sets a colour. Opaque colours are added. Nearly invisible ones (under 4%) are ignored. Translucent ones (up to ten different ones) are remembered and blended against every solid colour already in the palette. The alpha is rounded to steps of 0.05 so slightly different shadows count as one.

@@ hdmgGrad
**`hdmgGrad(G)`**: canvas gradients are smooth; pixel artists draw them as **bands**. When a gradient is made, its `addColorStop` is wrapped: each stop's colour is added, and for each pair of opaque stops, **seven in-between colours** (at 1/8 steps). After snapping, the smooth gradient becomes neat bands of those colours.

@@ hdmgImg
**`hdmgImg(src)`**: when a small image (up to 96 × 96, like a sprite or portrait) is drawn, its pixels are read once and its solid colours added, so they survive the snapping. Larger images aren't scanned (too slow, and they're backgrounds made of colours already seen).

@@ hdmgCtx
**`hdmgCtx(g)`**: makes a drawing context **report** its colours. On this one context object (not every canvas in the game), `fillStyle` and `strokeStyle` are redefined with `Object.defineProperty`: the new setter, for a colour string not yet `seen`, calls `hdmgSeen` (which tracks it); then the browser's own setter (taken from `CanvasRenderingContext2D.prototype`). `createLinearGradient`, `createRadialGradient` and `drawImage` are wrapped the same way. The drawing code doesn't change at all; it just gets watched.

@@ hdmgFinish
### Snapping and inking a frame

**`hdmgFinish(g, W, H)`**, run on every finished frame:

**1. Shades for each palette colour**, worked out once per new colour: its **brightness** (`0.3 r + 0.59 g + 0.11 b`, the usual weights, since the eye is most sensitive to green), its value as a packed pixel, and its **ink** colour: the colour times 0.38, plus a little warm red, so outlines are a deep shade of their own colour.

Pixels are packed as one 32-bit number each (`Uint32Array` over the same bytes as the image data). On almost every device memory is **little-endian**, so the bytes red, green, blue, alpha are read as `alpha << 24 | blue << 16 | green << 8 | red`; that's why the packing puts blue in the high bits.

**2. Each pixel to its nearest palette colour.** Doing a full search of a palette of hundreds of colours for 330,000 pixels every frame would be far too slow, so there's a **lookup table**:

- Each pixel's colour is reduced to 5 bits per channel, giving a number `q` from 0 to 32767. The table `lut[q]` remembers the nearest palette colour for that `q`.
- The "nearest" uses a weighted distance, `2·Δr² + 3·Δg² + Δb²`, again because green differences show most.
- The table is **incremental**: `lutN[q]` remembers how big the palette was when `q` was worked out, and `lutD[q]` how close the match was. When new colours have been added since, only **the new ones** are checked against the stored best. So the table is built up over the first few frames, and after that nearly every pixel is a single lookup.
- Nearly transparent pixels are left alone.

**3. Outlines.** For each pixel and its right and lower neighbours: if they're different palette colours whose brightness differs by more than 34, the **darker** side gets **two pixels** of ink. At 3× scale, two pixels is about one game pixel, the thickness of the rest of the game's outlines.

**4.** Every pixel is written as its palette colour or its ink colour (nearly transparent ones are kept as they were), into the finished picture `fin`, which is then copied over the frame.

**Only what changed.** Most of a minigame's screen is still from one frame to the next: the background, the counter, the machine; only a hand, a needle or some steam moves. So the frame's raw pixels are compared with the last frame's, and the **box** `R` around every pixel that changed is found. Only `R` is looked up again (step 2). A pixel's ink depends only on pixels up to two away, so the outline is redone for `R` grown by 2 (reading pixels up to 4 away), and only that patch is written into `fin` (`putImageData` with a dirty rectangle). An unchanged frame does no per-pixel work at all beyond the comparison. When the palette grows (a new colour appears), every lookup may change, so the whole frame is redone; that happens in the first few frames of a scene and then rarely. The result is identical to redoing everything: the code was checked frame by frame against a full pass. The copy back uses the context's own `drawImage`, not the tracking one, so the finished picture isn't scanned for colours.

**In parts (v3.262).** So that no function runs past 150 lines, `hdmgFinish` is split into named parts, each a function of its own just below it: `hdmgFinishRead`; `hdmgFinishLuminance`; `hdmgFinishApply`. Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

**Starting a second game.** When the palette is rebuilt, the buffers sized for it (`HDMG.px`, `HDMG.dark`) are dropped too. They used to be kept, so a second minigame with a different palette failed on every frame with “offset is out of bounds” (fixed in v3.272).

@@ hdmgReset
**`hdmgReset()`**: starts a new palette (and forgets the `seen` colours and the finished frame), so each run of a minigame collects its own colours.

@@ hdmgTrim
**`hdmgTrim()`**: as the light changes through a long session (dusk tinting everything), colours can pile up; past 2,400 the palette starts fresh.

@@ "'prRun',"
Each minigame (the step runner, which the sugar mill and the coffee steps use, and the coffee bar) starts with a fresh palette.

@@ pxmgOff
**`pxmgOff(G)`** gives each game (`G` is its state object) one hidden 768 × 432 working canvas the first time, with `willReadFrequently` (telling the browser its pixels will be read back often, so it keeps them in ordinary memory), and its context made to report colours.

@@ pxmgFrame
**`pxmgFrame(G, fn, self, args)`: one frame of a minigame.**

1. The game's drawing context `G.c` is **swapped** for the working canvas's, so the game's own drawing code (`fn`) draws there without knowing. `finally` swaps it back even if drawing fails.
2. While it draws, any text goes into a queue instead ([[minigames/2930-minigames-drawn-as-pixel-art.js]]).
3. The picture is **snapped and inked**, then **portraits** are drawn on top (below).
4. The whole frame is copied to the screen crisply.
5. The queued **text** is drawn last, at full resolution, so it stays sharp and isn't inked.

@@ hdmgPost
**`hdmgPost(img, …)`**: queues an image for **after** the pass, clipped above the counter (y 96 in game pixels, 288 at 3×) so customers stand behind it.

@@ "baDrawCust = (f =>"
**Customer portraits** are already pixel art, and inking them again would spoil them. So while a customer is drawn, the context's `drawImage` is swapped for one that sends 32-pixel canvases and `<img>` portraits to `hdmgPost` instead. Afterwards it's put back: deleted if it wasn't the context's own property (so the prototype's version shows through again), or restored if it was.

@@ BK
### The coffee bar's equipment, redrawn

**`BK`**: the bar's palette, in families of three or four shades: enamel **red**, **chrome**, black, wood, **ceramic**, coffee, **crema**, milk. Drawing in a few planned shades of each material is what the snapping rewards; it's also how pixel artists work.

@@ bkChrome
**`bkChrome`**: how to draw **chrome**: a mid-grey shape, a bright band of reflected light a little in from the left, and a dark band near the right. That one stripe of highlight is what makes metal read as shiny.

@@ bkMachine
**`bkMachine(c, o)`**: the espresso machine, large: a shadow; the **cup warmer** on top with two upturned cups; the red enamel body with lit and shaded faces; chrome trim and a front panel with the maker's plate; a **pressure gauge** whose needle rises while brewing (`o.press`), and a boiler gauge; the brew lever and steam knob; the **group head** with the portafilter locked in (handle to the right); the **steam wand**; the drip tray with its grille; feet. It returns where the cup goes, so the steps can place things under the spout.

**In parts (v3.262).** So that no function runs past 150 lines, `bkMachine` is split into named parts, each a function of its own just below it: `bkMachineBody`; `bkMachineGroupHead` (group head). Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ bkCup
**`bkCup`**: a tulip-shaped cup on a saucer, with its contents (coffee, or crema on top), shading down one side and a handle.

@@ bkSteam
**`bkSteam`**: rising wisps. **`bkPitcher`**: a steel milk jug with a spout and handle. **`bkPortafilter`**: the basket, spouts and wooden handle.

@@ bkGrinder
**`bkGrinder(c, s, t)`**: a black grinder: base and catch cup, the body, a chrome collar with the **grind dial** turned towards fine or coarse, a glass **hopper** of beans with a lid, and the spout with grounds falling into the dosing cup while you hold, filling it as the dose grows.

@@ bkPour
**`bkPour(c, s, t)`**: a glass **carafe** filling, a ceramic **dripper** with ribs and the grounds in it (puffing and bubbling during the bloom), and a **gooseneck kettle** that tips to pour while you hold, with the stream.

@@ bkTamp
**`bkTamp(c, s, t)`**: a rubber mat, the portafilter, and the **tamper** (wooden handle, steel shaft and base) which drops onto the grounds as soon as you press and sinks a little as they pack. To make the base sit **inside** the basket, the basket's front lip and handle are drawn again **over** the tamper base: the same layering trick as the rider behind the horse's head.

@@ bkAddins
**`bkAddins`**: the cup, a cream jug and a sugar bowl with cubes and a spoon, with the counts.

@@ bkChoc
**`bkChoc`**: a sauce bottle with a pump that goes down with each press. **`bkWhip`**: a cream siphon and the swirl building up.

@@ bkArtCup
**`bkArtCup`**: the cup seen **from above** for latte art: rim, handle, saucer, crema.

@@ "'baBg',"
**The café wall** gets a **chalkboard menu** (lines of chalk writing, prices in yellow, a pink dot) and wooden wainscot panels.

@@ "const G = (c, v, lo, hi, lab, row) =>"
**Each step draws with the new kit**: the same controls and gauges, with the pictures replaced: the grinder, the pour-over, the tamper, the machine and cup for pulling a shot (the cup filling and crema appearing partway), serving, **steaming** (the jug under the wand, the milk at the rim with foam doming up as it stretches), the art cup (the old art drawing runs on the new cup), the add-ins, the chocolate and the cream.

@@ roDrum
### The roaster

**`roDrum(c, t, beanCol, flame, dump)`** draws the roaster for all three steps: a cast-iron drum in **deep green enamel with brass trim**. Legs and a burner box with flames showing through the grate (taller with more heat, `flame`); the drum housing with brass bands and rivets; a round **sight window** with the beans tumbling inside in their current colour (`beanCol`) and the **vanes** turning; a thermometer dial and the trier port; a hand crank on the side; the hopper with a slide gate; the stack, smoking when the fire is up; and the drop door, with beans pouring into the cooling tray when dropped (`dump` from 0 to 1).
