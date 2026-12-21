---
title: The code map tool
summary: Writes CODEMAP.md, the map of where everything lives and which functions later files change, and tools/globals.json, every name declared at the top level of any file, which the linter needs because every file shares one scope.
---
@@ ^
It reads every game file with **acorn**, a JavaScript **parser**: it turns source text into an **abstract syntax tree** (AST), a tree of objects describing the code (this is a function declaration named `drawMain`, this is a call to `hook` with these arguments…). Working on the tree, rather than searching the text, means comments and strings can't fool it.

@@ "for(const f of files){"
**For each file**:

- Its **title**: the first line of its opening comment, with decorative `---` and `===` trimmed.
- **`scanPatchBlock`**: finds the older way of changing a function, a block like `{ const keep = NAME; NAME = function () { … keep … } }`: a variable that holds a top-level name, followed by an assignment of a new function to that name.
- **`walkLayer`**: walks the whole tree looking for calls to **`hook('name', 'label', …)`** and **`layer(group, name, …)`**, recording each with its file and line. It visits every property of every node that is itself a node (`typeof v.type === 'string'`) or a list of them, the standard way to walk an AST without a library.
- **Top-level declarations** (functions, variables, including names unpacked from objects, and classes) go into `globals` and, for functions, `defs` (where each is defined).
- **`hoist`**: also collects `var`s anywhere outside functions and functions declared inside top-level blocks, since JavaScript **hoists** those into the surrounding scope too. It doesn't go inside other functions (their insides are their own scope).

@@ "let md="
**CODEMAP.md**: how the code is laid out (the numbered files, the data folder, the template and stylesheet, `index.html` being built, and how `hook` and `layer` work); then every folder's files as a table with line counts and titles; then **every function changed by later files**, most-changed first, each as a fold-out list: where it's defined, then each change in the order applied (and at run time the **last** runs first); then the layers.

@@ "fs.writeFileSync(path.join(ROOT,'CODEMAP.md'),md);"
**tools/globals.json**: the sorted list of names, which [[eslint.config.mjs]] reads.
