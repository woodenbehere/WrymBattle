---
title: Coralhaven grows a third street
summary: Version 3.216 added a south street to Coralhaven, with four houses Vesh can slip into at night and the armoury and the reef library moved among them.
shots: map_coralhaven
---
@@ ^
**A taller map**: Coralhaven grows from 17 to 26 rows; the entrance moves to the new bottom edge. The wrapped `build` copies the first 17 rows of the old map and fills the rest with grass, then lays the new **north–south road** (x = 14–15) and the new **east–west street** (row 23), with the exit at the bottom.

**The top street**: the two shops that stood there lose their signs and get new roof colours: they're houses now.

**The south street**: four new 5 × 5 buildings: a house, the **armoury**, a house and the **reef library** (the magic shop).

**Doors**: the four houses get descriptions (and, like every house door, can be picked at night: [[towns/0430-day-and-night-vesh-s-night-work-the-thie.js]]). The two moved shops' doors lead into their walk-in rooms ([[towns/2520-walk-into-every-shop.js]]), whose way out is updated to the new doors.

**If you're standing in Coralhaven** when this code runs (it normally runs at start-up, before any map is entered; the check is defensive), the map is rebuilt in place.

**A netmaker** wanders the new street and explains why it's there.
