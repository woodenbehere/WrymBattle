---
title: Sleeping at home, the larder, and the diner sign
summary: Your own bed at the farmhouse: sleep until morning or until nightfall (never under a Blood Moon), free, restoring everyone. Also the Larder command, and the plate-and-cutlery sign for the Hero's Diners.
shots: map_farmhouse
---
@@ ^
**`farmSleep()`**: sleeping in your own bed, free:

- **Not under a Blood Moon**: nobody can sleep on that night ([[world/0450-the-blood-moon.js]]).
- **Until when**: the next morning, or nightfall (tonight, or tomorrow if it's already after 20:00).
- The screen fades to dark and back (a fade-in over the first 30% and out over the last 25%), everyone is fully restored, the clock moves on, and the game saves. Sleeping until nightfall from late at night first jumps to morning, then on to nightfall, so it's the *next* evening.

`S.resting` blocks sleeping twice at once.

@@ "'homeMenuOpts',"
**The farmhouse commands** gain **Sleep** and **Larder** (with a count of what's stored), where you keep food for your diners' runners to collect ([[diners]]).

@@ "'drawSign',"
**The diner sign**: a white plate with something red on it, a fork on the left (a handle and two tines) and a knife on the right.
