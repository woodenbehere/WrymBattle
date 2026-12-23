---
title: Tidy streets
summary: Version 3.248 fixed how people move around the painted streets: nobody stands inside or behind the props painted into the background, people don't pile up, walkers plan a route around obstacles and over the bridge (and give up gracefully when stuck), and at dusk everyone walks home through the nearest door, coming back out after sunrise. Also, the USE button talks to the townsperson beside you.
shots: street_v_east street_v_square street_quay
---
@@ ^
### Props you can't stand in

Props such as fountains, wells and carts are **painted into the background**, so the game doesn't know they're there, and a person drawn over one appears to stand inside it. **`ST_OBST`** lists every such prop per scene as `[x0, x1, base y]`: nobody may stand with their feet **between the wall and the prop's base** inside its width.

@@ stObs
**`stObs(sc)`**: a scene's props: its own list, plus ones that every street of a theme shares (the bench; the windmill's fences and a cart in farmland; the anvil and mine cart in Ironhold). Cached on the scene (`_obs`).

@@ "const STO_HW = 3.5;"
**`stObsAt(sc, x, y)`**: is a person standing at `(x, y)` in a prop? A person is 3.5 pixels either side of their feet (`STO_HW`). **`stFreeFrom(sc, x, y)`**: the nearest place outside the prop: in **front** of it (just below its base), or **beside** it on either side, whichever is closest, never in water (`stWet`, from [[world/3000-the-land-changes-with-the-seasons.js]], which adds the mill stream).

@@ streetObstacles
**The hero** (`streetObstacles`, called by `castleUpdate` after each step): after each step, if you've walked into a prop, the step is undone along whichever axis caused it, so you **slide** along the prop's edge rather than stopping dead: keep the new x if the old y is clear, or the new y if the old x is clear, otherwise stay put. If even the old position is inside one, you're moved to the nearest free spot.

@@ stFixSpots
**The spots** where people stop are moved out of props (and out of the stream, onto the bank), once per scene.

@@ stHash
### Going home at dusk

**`stHash(f)`**: a number between 0 and 1 from a person's look and position (the same string hash as `wizHash`), so each person keeps their own timing. **`stWantHome(f)`**: should they be indoors? Walkers go home between 18:30 and 19:45, people standing on their doorstep between 19:15 and 20:15, and everyone comes back out between 6:00 and 7:20, each at their own moment from the hash.

People marked `stays` (King Nocturne and the Gatekeeper of the Depths) never go in: Gloamhollow's gate used to be unattended all night (v3.273).

@@ stDoorFor
**`stDoorFor(sc, f)`**: the nearest door to go in by, or, on a street without doors, the nearer edge of the screen.

@@ "'stFolk',"
**`stFolk`** now also moves anyone placed inside a prop, remembers each person's original spot (`_ox`, `_oy`), and leaves out anyone who's at home.

@@ stSegBad
### Walking with a plan

**`stSegBad(sc, a, b)`**: does the straight line from `a` to `b` cross a prop or water? It checks points every 1.5 pixels along it (at least 8).

@@ stPlan
**`stPlan(sc, from, to)`**: a route as a list of waypoints. If there's a stream between start and finish (on opposite sides of its middle), the route goes to the **bridge**, across it, and on.

@@ stLeg
**`stLeg(sc, a, b)`**: one leg of the route. If the straight line is clear, just go. Otherwise walk **down** to a "lane" in front of everything in the way (the lowest prop base between the two points, plus 2), along it, and back up. Since props sit against the wall, passing in front of them always works. The lane is kept out of water and on screen.

@@ "'stFolkTick',"
**Each frame** (`stFolkTick`, replacing the simpler version in [[towns/streets/2580-living-coralhaven.js]]), for each person:

- **`walk(f, tx, ty, sp)`**: follow the planned route (planned again whenever the target changes), one waypoint at a time. It also watches for being **stuck**: if they haven't got 1 pixel closer to the target in 1.5 seconds, it gives up and reports `'stuck'`.
- **Pushed out** of any prop or water they've ended up in.
- **Evening**: walk to the door (15 pixels a second) and go in. If you weren't watching the scene (no tick for 2 seconds: you were on another street), they're simply home.
- **Morning**: come out of the nearest door and, if they stand in one place, walk back to their spot; if you weren't watching, they're simply back.
- **Daytime**: walk between spots as before; a walker who gets stuck does their activity where they are for a moment, then picks a new spot.

**Room between people**: any two standing people (not walking) closer than 10 pixels across and 4 deep are gently pushed apart, faster the more they overlap, but only a quarter as much for people who belong in one place, and never into a prop.

@@ "'stFolkPose',"
Anyone walking uses the walking pose.

@@ "heroUse = (f0 =>"
### The USE button

`heroUse` is wrapped (by an immediately-called function that receives the old one as `f0`): on a street, pressing USE talks to the nearest townsperson within 16 pixels, who stops and turns to you. Otherwise USE does what it did before.
