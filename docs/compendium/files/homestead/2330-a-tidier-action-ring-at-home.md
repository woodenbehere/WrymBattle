---
title: A tidier action ring at home
summary: Version 3.200.3 took Sleep, Larder, the catalog and the family meal off the farmhouse's command ring and made them things you walk up to: the bed, a new pantry cupboard, the catalog on the coffee table and the icebox.
shots: map_farmhouse
---
@@ ^
**Fewer commands**: the farmhouse's command list is built as HTML, so this hook builds it, parses it into a temporary element, **removes** the four buttons by their `data-a` value, and returns what's left. Filtering the output avoids touching every file that adds a command.

@@ "const fb = MAPS.farmhouse.build;"
**The pantry**: a tall cupboard (`Ϙ`) goes in the kitchen corner, which is kept clear of furniture. Its painter: a tall wooden box with two doors, panels, gold handles, a crock and a jar on top, and a little label. The bed, icebox and coffee table become things you can bump into.

@@ "const hη = HOME_TILE['η'];"
**The catalog** lies on the coffee table: the table's painter is wrapped to add a red book on its middle tile.

@@ "layer('interact', 'farmhouse@12825'"
**Walking up to things**: the pantry opens the larder, the **icebox** offers a family meal, the **coffee table** opens the catalog, the dining table and chairs explain that meals happen there (except on poker night, when the table is for cards), and the stove has a line.
