---
title: Putting gold into a till
summary: Version 3.118: you can put gold back into a diner's till, to cover wages owed or to keep a float.
---
@@ "dOv.addEventListener("
**The deposit button**: amounts of 100, 500, 1,000, 5,000 and 10,000 G that you can afford, plus **all of it**, plus (first in the list) **just the wages owed** if the till is below zero. The gold moves from you to the till and is recorded as **paid in** in the cash flow. The listener runs in the capture phase and stops the click going further, so the sheet's general click handling doesn't also act on it.
