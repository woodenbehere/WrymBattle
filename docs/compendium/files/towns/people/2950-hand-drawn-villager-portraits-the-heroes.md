---
title: Villager portraits and diner chess
summary: Version 3.242 gave villagers hand-drawn 32 × 32 portraits in the same style as the heroes' and Bobby's, generated from a seed: skin, hair and its style, clothes, hats, glasses, beards, freckles, earrings, eye colour, age and mood. Coffee-bar customers use them, and every diner gets a chess regular by the window who will play anyone, with their own lines, portrait and record.
shots: coffee-bar chess map_diner_town map_diner_coralhaven
---
@@ ^
**`VP_IRIS`**: eye colours. **`VP_CACHE`**: every portrait drawn so far, keyed by its look, mood and frame.

@@ vpLook
### A face from a number

**`vpLook(seed)`**: turns any number into a complete, consistent **look**. It uses a **linear congruential generator** (LCG), the simplest random number generator: each step multiplies by 1,664,525 and adds 1,013,904,223, keeping the result as a 32-bit number (`>>> 0`); dividing by 2³² gives a number between 0 and 1. The same seed always gives the same sequence, so the same face.

The choices: 18% are **old** (grey hair); 55% are women; a hair style suited to each (eight styles); skin, hair and shirt colours from shared lists (`BA_SKIN`, `BA_HAIR`, `BA_SHIRT`); a hat 22% of the time; glasses 18%; a moustache or beard for 35% of men; freckles 20%; earrings for 40% of women; a garment (collared shirt, dress with a lace collar, apron, vest, knitted scarf); eye colour.

@@ vilPort
**`vilPort(L, mood, frame)`**: paints the portrait pixel by pixel on a 32 × 32 canvas (`R` fills a rectangle, `D` a single pixel), with shades of each colour made by `pShade` (darker for shadow, lighter for highlights). `ink` is the near-black used for outlines. With `frame`, it sits in a wooden frame of four nested squares.

**In parts (v3.262).** So that no function runs past 150 lines, `vilPort` is split into named parts, each a function of its own just below it: `vilPortCanvas`; `vilPortFrame`; `vilPortFace`; `vilPortHair`; `vilPortHats` (hats). Each part is given the values it reads and hands back the ones the rest of the function goes on to use.

@@ "/* long hair falls behind the shoulders */"
In painting order, so later things cover earlier ones:

1. **Long hair** that falls behind the shoulders (it must be behind the body).
2. **Shoulders and clothes**, in the chosen garment, with shading and details (a collar, a lace collar and bow, apron straps, a vest, a scarf's knit).
3. **Neck and face**: the face shape, shaded on one side, with cheeks and ears.
4. **Eyes by mood**: normal eyes with a coloured iris and a white glint; **happy**, curved closed eyes; **cross**, eyes under lowered brows. Then the nose, the mouth by mood (smile, frown), freckles, glasses, a moustache or beard, earrings, and wrinkles for the old.
5. **Hair styles**: short and tousled, long and straight, a top bun with a pin, short with a side part, balding with hair at the sides, two braids with ribbons, curly, a ponytail with a scrunchie.
6. **Hats**: a straw hat, a flat cap, a headscarf, or a flower in the hair.

(In this file the label comment for each choice comes just *after* its block.)

@@ "'baCustomer',"
### The coffee bar

Each new coffee-bar customer ([[homestead/coffee/2870-the-coffee-bar.js]]) gets a random look, except Bobby.

@@ "'baDrawCust',"
**Drawing a customer** with their portrait, in the mood the coffee bar gives them. The scene is drawn at 3× and then shrunk to the screen; to keep the portrait's pixels **crisp**, the position is snapped to multiples of 6 real pixels and the portrait drawn at 2 × 2 blocks per pixel, bypassing the scene's transform (`setTransform(1, …)`). Customers bob up a step now and then.

@@ "'v3.242: Bobby at the coffee bar uses his portrait the"
**Bobby** is drawn the same way, from his own portrait image (once it has loaded).

@@ baBobCut
**`baBobCut(P)`**: Bobby's portrait has a lamplit wooden backdrop. To make him stand in the coffee bar like everyone else, the backdrop's five colours are made **transparent**: every pixel whose red, green and blue together differ from one of them by less than 6 has its alpha set to 0 (`getImageData`, edit, `putImageData`). Done once and cached.

@@ "const DCH_TABLE = ["
### Chess at every diner

**`DCH_OPP`** ([[data/2940-dch-opp.js]]): each diner's chess regular: their name, sprite, portrait look and lines. **`DCH_TABLE`**, **`DCH_SEAT`** and **`DCH_YOU`**: where the board, their chair and yours are. Each diner's `build` puts a **chessboard** tile there, if the floor is free.

@@ dchOffer
**`dchOffer(t)`**: the regular offers a game (you play White), with your record against them, at three strengths: easy, friendly, or to win. The opponent is remembered in **`CH_OPP`** and Bobby's chess game ([[minigames/chess/1890-evening-chess-with-bobby.js]]) starts.

@@ "'dinerNpcs',"
**The regular sits at the board** whenever the diner is open for business (`dinerOf`), if the board is there.

@@ "layer('interact', 'diner-chess'"
Walking into the board offers a game; when the diner is closed it's dusty and unused.

@@ "'chStart',"
### Playing someone who isn't Bobby

The chess game was written for Bobby. These hooks make it work for anyone:

- **`chStart`**: Bobby's lines (`CH_LINES`) are saved and replaced with the regular's, and restored if starting fails. The game state (`CHG`) remembers the opponent, their **portrait** (made into an image with `toDataURL`), and their name on screen.

An opponent can bring a picture of their own (`O.face`), as Grandpa Amos does (v3.288).

@@ "'chDraw',"
- **`chDraw`**: any message still mentioning Bobby is reworded with the opponent's name.

@@ "'chFinish',"
- **`chFinish`**: the end-of-game message is reworded for the opponent (and a few phrases only Bobby would say are swapped), but the game's own bookkeeping would count it as a game against **Bobby**, so his record and game log are saved before and put back after. The result goes in this regular's record instead, and a win pays from the **house pot**: 60, 150 or 300 gold by strength.

Two things an opponent can have since v3.288: `after(res)`, which adds something to the last message, and `free`, for one who doesn't play for money. The results are in `CHP.opp`, shared by every slot.

@@ "'chEnd',"
- **`chEnd`**: while closing the game, `say` is temporarily replaced to reword its farewell, then restored in `finally`, along with Bobby's lines and `CH_OPP`.

For Grandpa Amos the line about remembering the pieces stays, because his game is kept like Bobby's.
