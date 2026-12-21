---
title: When bees are out
summary: Version 3.140: honeybees come out of the hives except in winter, at night and in the rain.
shots: map_farm
---
@@ ^
**`beesOut()`**: true unless it's winter, night or raining. Wrapped in `try` so that if it's called before the clock or weather exists, it just says no. The bees themselves are drawn by [[homestead/animals/1780-how-far-out-the-bees-roam-1-in-daylight.js]].
