#!/usr/bin/env node
/* Builds the Code Compendium: a companion PWA in compendium/ that explains every file of the game.

   What it reads
     src/js/**            the game's code (every file, every function, every hook)
     src/*, tools/*, sw.js, manifest   the page, stylesheet and tools, shown as code too
     docs/compendium/book.json        the parts of the book and which folders each one covers
     docs/compendium/chapters/*.md    concept chapters (how things work overall)
     docs/compendium/folders/*.md     the introduction to each folder ("chapter" of code)
     docs/compendium/files/<path>.md  the line-by-line explanation of one file (see "Explanation files" below)
     docs/compendium/issues.md        hand-found optimizations and corrections
     docs/compendium/shots.json       which screenshot goes with which files (and the close-ups cut from them)
     docs/compendium/review.json      fingerprints of the code each explanation was written against

   What it writes
     compendium/data/*                everything the app shows (no timestamps, so the output only changes when the
                                      sources do)

   Usage
     node tools/compendium.mjs              rebuild compendium/data
     node tools/compendium.mjs --check      exit 1 if compendium/data is out of date, or an explanation is stale
     node tools/compendium.mjs --accept=PATH   mark the explanations of one file (or 'all') as reviewed against the
                                              current code, after updating them
     node tools/compendium.mjs --status     list files with no explanation yet, and stale explanations

   Explanation files
     docs/compendium/files/minigames/poker/1960-poker-night-at-the-homestead.md looks like:

       ---
       title: Poker night at the homestead
       summary: One line for the contents page.
       shots: poker
       ---
       What the whole file does (shown at the top).

       @@ ^                     lines from the top of the file…
       Explanation.
       @@ pkEval5               …from where pkEval5 is defined…
       Explanation.
       @@ pkEval5 / let st      …from the first line after pkEval5's start that contains "let st"…
       @@ "BUMP_EXTRA.add"      …from the first line of the file containing that text.

     Chapters and explanations can also hold a live example (a ```try block, see tools/tries.mjs), which becomes
     data/try/<id>.json, and a screenshot on a line of its own:  !shot name | caption

     Each block explains the code from its anchor to the next anchor. Anchors follow the code when lines move, and
     each block remembers a fingerprint of its code: when the code changes, the block is marked "needs review" until
     it is re-read and accepted with --accept. In any explanation, [[name]] links to a function or file. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { jsFiles } from './build.mjs';
import { indexGame, buildTry } from './tries.mjs';

const require = createRequire(import.meta.url);
const need = name => {
  for (const p of [name, '/opt/npm-tools/node_modules/' + name])
    try {
      return require(p);
    } catch (e) {}
  throw new Error(`missing package ${name}: npm i --no-save ${name}`);
};
const acorn = need('acorn');
const { marked } = need('marked');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'docs', 'compendium');
const OUT = path.join(ROOT, 'compendium', 'data');
const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const STATUS = args.includes('--status');
const ACCEPT = (args.find(a => a.startsWith('--accept=')) || '').slice(9);

const rel = f => path.relative(ROOT, f).split(path.sep).join('/');
const read = f => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null);
const sha = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);
const lineOf = (src, pos) => {
  let n = 1;
  for (let i = 0; i < pos; i++) if (src.charCodeAt(i) === 10) n++;
  return n;
};
const fileId = p => p.replace(/^src\/js\//, '').replace(/\.(m?js|css|html|py|json|webmanifest|md|yml)$/, '');

/* ---------- 1. the game's files ---------- */
const version = (read(path.join(ROOT, 'sw.js')).match(/ember-wyrm-(v[\d.]+)/) || [, '?'])[1];
const GAME = jsFiles().map(f => ({ abs: f, p: rel(f), code: fs.readFileSync(f, 'utf8'), lang: 'js', game: true }));
const OTHER = [
  ['src/index.template.html', 'html', 'The page the game is built into'],
  ['src/styles.css', 'css', 'The stylesheet'],
  ['sw.js', 'js', 'The service worker: offline play and updates'],
  ['manifest.webmanifest', 'json', 'The web app manifest'],
  ['src/types/game.d.ts', 'js', 'Shapes of the game state, for the editor'],
  ['tools/build.mjs', 'js', 'Builds index.html from src/'],
  ['tools/codemap.mjs', 'js', 'Writes CODEMAP.md and the list of global names'],
  ['tools/compendium.mjs', 'js', 'Builds this compendium'],
  ['tools/tries.mjs', 'js', "Finds the game code each live example needs"],
  ['tools/try-check.js', 'js', 'Runs every live example in a real browser'],
  ['tools/compendium-shots.py', 'py', "Copies the smoke test's screenshots into the compendium"],
  ['tools/regions.mjs', 'js', 'Adds #region markers around commented sections'],
  ['tools/changelog.py', 'py', 'Adds a release to the in-game change log'],
  ['tools/save-check.js', 'js', "Checks that a player's progress can't be lost"],
  ['tools/play-check.js', 'js', 'Plays the story, crafts, quests and minigames to the end'],
  ['tools/play-lib.js', 'js', 'The player that play-check uses'],
  ['tools/openings.mjs', 'js', 'Builds the list of chess openings that the game review looks up'],
  ['tools/smoke.js', 'js', 'The smoke test: visits every scene in a real browser'],
  ['tools/perf.js', 'js', 'Measures frame times'],
  ['eslint.config.mjs', 'js', 'Linter settings'],
  ['package.json', 'json', 'Scripts and development packages'],
  ['.github/workflows/smoke.yml', 'yml', 'The GitHub check run on every push'],
]
  .filter(([p]) => fs.existsSync(path.join(ROOT, p)))
  .map(([p, lang, title]) => ({ abs: path.join(ROOT, p), p, code: read(path.join(ROOT, p)), lang, title, game: false }));
const FILES = [...GAME, ...OTHER];

/* an explanation whose code file was renamed or removed would otherwise be silently ignored */
const ORPHANS = [];
{
  const ids = new Set(FILES.map(F => fileId(F.p)));
  const walk = d =>
    fs.existsSync(d)
      ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
      : [];
  for (const f of walk(path.join(DOCS, 'files')))
    if (f.endsWith('.md') && !ids.has(path.relative(path.join(DOCS, 'files'), f).replace(/\\/g, '/').replace(/\.md$/, '')))
      ORPHANS.push(`${path.relative(ROOT, f)}: no code file of this name (renamed or removed?)`);
}

/* ---------- 2. what each file defines, hooks and uses ---------- */
const DEFS = new Map(); /* name -> {p, l, k} (first definition wins, as in the shared scope) */
const HOOKS = new Map(); /* target -> [{p, l, label}] in load order */
const LAYERS = new Map(); /* group -> [{p, l, name}] */
const walk = (n, f, parent) => {
  if (!n || typeof n.type !== 'string') return;
  if (f(n, parent) === false) return;
  for (const k in n) {
    if (k === 'start' || k === 'end' || k === 'loc') continue;
    const v = n[k];
    if (Array.isArray(v)) for (const c of v) walk(c, f, n);
    else if (v && typeof v.type === 'string') walk(v, f, n);
  }
};
const valueKind = init =>
  !init
    ? 'value'
    : /Function|Arrow/.test(init.type)
      ? 'function'
      : init.type === 'ObjectExpression'
        ? 'table'
        : init.type === 'ArrayExpression'
          ? 'list'
          : init.type === 'NewExpression' && init.callee.name
            ? init.callee.name === 'Set' || init.callee.name === 'Map'
              ? 'table'
              : 'value'
            : 'value';

for (const F of FILES) {
  F.lines = F.code.split('\n');
  if (F.code.endsWith('\n')) F.lines.pop();
  F.syms = [];
  F.regions = [];
  F.hooks = [];
  F.layers = [];
  const head = F.lang === 'js' ? F.code.match(/^\s*\/\*\s*([\s\S]*?)\*\//) : null;
  F.header = head
    ? head[1]
        .replace(/[=\-]{3,}/g, '')
        .split('\n')
        .map(s => s.replace(/^\s{0,3}/, '').trimEnd())
        .join('\n')
        .trim()
    : '';
  if (!F.title)
    F.title =
      (F.header.split('\n')[0] || path.basename(F.p))
        .replace(/[=\-]{3,}.*$/, '')
        .replace(/^v[\d.]+:\s*/, '')
        .trim()
        .replace(/^./, c => c.toUpperCase()) || path.basename(F.p);
  F.since = (F.header.match(/^v[\d.]+/) || [''])[0];
  F.lines.forEach((s, i) => {
    const m = s.match(/^\s*\/\/ #region\s*(.*)$/);
    if (m) F.regions.push({ t: m[1].replace(/…$/, '…'), l: i + 1 });
  });
  if (F.lang !== 'js' || !F.game) continue;
  F.ast = acorn.parse(F.code, { ecmaVersion: 'latest', allowReturnOutsideFunction: true, locations: true });
  const add = (n, k, node, extra) => {
    const s = { n, k, l: node.loc.start.line, e: node.loc.end.line, ...extra };
    F.syms.push(s);
    if (k !== 'hook' && k !== 'layer' && !DEFS.has(n)) DEFS.set(n, { p: F.p, l: s.l, k });
  };
  for (const st of F.ast.body) {
    if (st.type === 'FunctionDeclaration') add(st.id.name, 'function', st, { a: st.params.length });
    else if (st.type === 'VariableDeclaration')
      for (const d of st.declarations) {
        if (d.id.type === 'Identifier') add(d.id.name, valueKind(d.init), d, { d: st.kind });
        else if (d.id.type === 'ObjectPattern' || d.id.type === 'ArrayPattern')
          walk(d.id, x => {
            if (x.type === 'Identifier') add(x.name, 'value', d, { d: st.kind });
          });
      }
    else if (st.type === 'ClassDeclaration') add(st.id.name, 'class', st);
    else
      /* functions and vars declared inside top-level blocks also land in the shared scope */
      walk(st, n => {
        if (/Function/.test(n.type) && n.type !== 'FunctionDeclaration') return false;
        if (n.type === 'FunctionDeclaration') {
          add(n.id.name, 'function', n, { a: n.params.length, inner: 1 });
          return false;
        }
        if (n.type === 'VariableDeclaration' && n.kind === 'var')
          for (const d of n.declarations) if (d.id.type === 'Identifier') add(d.id.name, valueKind(d.init), d, { d: 'var' });
      });
  }
  walk(F.ast, n => {
    if (n.type !== 'CallExpression' || n.callee.type !== 'Identifier') return;
    const a0 = n.arguments[0],
      a1 = n.arguments[1];
    if (n.callee.name === 'hook' && a0 && a0.type === 'Literal') {
      const h = { n: a0.value, k: 'hook', l: n.loc.start.line, e: n.loc.end.line, label: a1 && a1.type === 'Literal' ? a1.value : '' };
      F.syms.push(h);
      F.hooks.push(h);
      if (!HOOKS.has(h.n)) HOOKS.set(h.n, []);
      HOOKS.get(h.n).push({ p: F.p, l: h.l, label: h.label });
    }
    if (n.callee.name === 'layer' && a0 && a0.type === 'Literal') {
      const nm = a1 && a1.type === 'Literal' ? a1.value : '?';
      const L = { n: a0.value, k: 'layer', name: nm, l: n.loc.start.line, e: n.loc.end.line };
      F.syms.push(L);
      F.layers.push(L);
      if (!LAYERS.has(L.n)) LAYERS.set(L.n, []);
      LAYERS.get(L.n).push({ p: F.p, l: L.l, name: nm });
    }
  });
  F.syms.sort((a, b) => a.l - b.l);
}
/* the old  { const keep = fn; fn = function(){…} }  pattern counts as a change too */
for (const F of GAME) {
  for (const st of F.ast.body) {
    if (st.type !== 'BlockStatement') continue;
    const aliases = new Set();
    for (const s of st.body) {
      if (s.type === 'VariableDeclaration')
        for (const d of s.declarations) if (d.init && d.init.type === 'Identifier' && DEFS.has(d.init.name)) aliases.add(d.init.name);
      if (s.type === 'ExpressionStatement' && s.expression.type === 'AssignmentExpression' && s.expression.left.type === 'Identifier') {
        const n = s.expression.left.name;
        if (aliases.has(n)) {
          if (!HOOKS.has(n)) HOOKS.set(n, []);
          HOOKS.get(n).push({ p: F.p, l: s.loc.start.line, label: '(older style: kept and replaced)' });
        }
      }
    }
  }
}
for (const L of HOOKS.values()) L.sort((a, b) => GAME.findIndex(F => F.p === a.p) - GAME.findIndex(F => F.p === b.p) || a.l - b.l);

/* uses: every global name a file reads that another file defines */
const USEDBY = new Map();
for (const F of GAME) {
  const uses = new Map();
  walk(F.ast, (n, parent) => {
    if (n.type !== 'Identifier') return;
    if (parent && parent.type === 'MemberExpression' && parent.property === n && !parent.computed) return;
    if (parent && parent.type === 'Property' && parent.key === n && !parent.computed && !parent.shorthand) return;
    if (parent && parent.type === 'MethodDefinition' && parent.key === n) return;
    const d = DEFS.get(n.name);
    if (d && d.p !== F.p) uses.set(n.name, (uses.get(n.name) || 0) + 1);
  });
  F.uses = [...uses.keys()].sort();
  for (const n of F.uses) {
    const p = DEFS.get(n).p;
    if (!USEDBY.has(p)) USEDBY.set(p, new Map());
    const m = USEDBY.get(p);
    if (!m.has(F.p)) m.set(F.p, []);
    m.get(F.p).push(n);
  }
  delete F.ast;
}

/* ---------- 3. the hand-written explanations ---------- */
const book = JSON.parse(read(path.join(DOCS, 'book.json')));
const review = JSON.parse(read(path.join(DOCS, 'review.json')) || '{}');
const SYMLINK = name => {
  if (DEFS.has(name)) return `#/file/${fileId(DEFS.get(name).p)}?L=${DEFS.get(name).l}`;
  const F = FILES.find(F => F.p === name || F.p === 'src/js/' + name || fileId(F.p) === name || path.basename(F.p) === name || path.basename(F.p).replace(/\.\w+$/, '') === name);
  if (F) return `#/file/${fileId(F.p)}`;
  if (fs.existsSync(path.join(DOCS, 'chapters', name + '.md'))) return `#/chapter/${name}`;
  if (fs.existsSync(path.join(DOCS, 'folders', name.replace(/\//g, '__') + '.md')) || FILES.some(F => F.game && path.dirname(F.p) === 'src/js/' + name)) return `#/folder/${name}`;
  return null;
};
/* live examples: ```try blocks become a placeholder the app fills in (see tools/tries.mjs) */
const TIDX = indexGame(GAME, acorn);
TIDX.hooked = new Set(HOOKS.keys());
const TRIES = new Map();
const SHOT_META = JSON.parse(read(path.join(DOCS, 'shots.json')) || '{}');
const md = (text, where) => {
  if (!text) return '';
  text = text.replace(/^```try\n([\s\S]*?)\n```[ \t]*$/gm, (m, body) => {
    const T = buildTry(TIDX, body, acorn);
    for (const p of T.problems) PROBLEMS.push(`${where}: ${p}`);
    if (!T.out) return '';
    if (TRIES.has(T.id)) PROBLEMS.push(`${where}: try id ${T.id} is used twice`);
    TRIES.set(T.id, { ...T.out, where });
    /* like an explanation, an example is written against the game's code it shows: when that changes, its text and
       ideas need re-reading (--accept=try:<id>, or the chapter's file name) */
    const key = `try::${T.id}`,
      h = sha(T.out.code.split('// ── Try it ──')[0].replace(/^\/\/ From .*$/gm, '')); /* not the "line N" labels, which move whenever anything above does */
    if (ACCEPT && (ACCEPT === 'all' || ACCEPT === 'try:' + T.id || where.includes(ACCEPT))) review[key] = h;
    if (!(key in review)) review[key] = h;
    if (review[key] !== h) STALE.push(`${where}: live example "${T.id}" shows game code that has changed (--accept=try:${T.id} once its text is re-read)`);
    return `\n<div class="try" data-try="${T.id}"><p class="try-wait">${T.out.title} (live example: loading…)</p></div>\n`;
  });
  /* a screenshot in the text:  !shot name | what it shows  (the caption defaults to the one in shots.json) */
  text = text.replace(/^!shot ([\w-]+)(?:\s*\|\s*(.*))?$/gm, (m, name, cap) => {
    if (!fs.existsSync(path.join(ROOT, 'compendium/img', name + '.webp'))) PROBLEMS.push(`${where}: no screenshot compendium/img/${name}.webp`);
    const c = (cap || (SHOT_META[name] || {}).caption || name).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
    return `\n<figure class="shot-inline" data-img="img/${name}.webp" data-cap="${c}"><img loading="lazy" src="img/${name}.webp" alt="${c}"><figcaption>${c}</figcaption></figure>\n`;
  });
  text = text.replace(/\[\[([^\]|#]+)(?:#L(\d+))?(?:\|([^\]]+))?\]\]/g, (m, name, line, label) => {
    const link = SYMLINK(name.trim());
    if (!link) {
      if (where) MISSING_LINKS.push(`${where}: [[${name}]]`);
      return '`' + (label || name) + '`';
    }
    return `[\`${label || name.trim()}\`](${link}${line ? (link.includes('?') ? '&' : '?') + 'L=' + line : ''})`;
  });
  return marked.parse(text, { gfm: true, breaks: false });
};
const MISSING_LINKS = [];
const frontmatter = src => {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  const meta = {};
  if (m)
    for (const line of m[1].split('\n')) {
      const k = line.match(/^(\w+):\s*(.*)$/);
      if (k) meta[k[1]] = k[2].trim();
    }
  return { meta, body: m ? src.slice(m[0].length) : src };
};

const PROBLEMS = [...ORPHANS];
const STALE = [];
for (const F of FILES) {
  const src = read(path.join(DOCS, 'files', fileId(F.p) + '.md'));
  F.doc = null;
  if (!src) continue;
  const { meta, body } = frontmatter(src);
  const parts = body.split(/^@@ (.*)$/m);
  const intro = parts[0].trim();
  const blocks = [];
  for (let i = 1; i < parts.length; i += 2) {
    const spec = parts[i].trim(),
      text = parts[i + 1].trim();
    let line = null;
    const inFile = s => {
      const i = F.lines.findIndex(L => L.includes(s));
      return i < 0 ? null : i + 1;
    };
    if (spec === '^') line = 1;
    else if (/^L\d+$/.test(spec)) line = +spec.slice(1);
    else if (/^".*"$/.test(spec)) line = inFile(spec.slice(1, -1));
    else {
      const [name, sub] = spec.split(' / ');
      const s = F.syms.find(s => s.n === name.trim() || (s.k === 'layer' && s.name === name.trim()));
      if (s) {
        line = s.l;
        if (sub) {
          const j = F.lines.findIndex((L, k) => k >= s.l - 1 && L.includes(sub.trim()));
          line = j < 0 ? null : j + 1;
        }
      }
    }
    if (!line) {
      PROBLEMS.push(`${F.p}: anchor "@@ ${spec}" not found`);
      continue;
    }
    blocks.push({ spec, line, text });
  }
  blocks.sort((a, b) => a.line - b.line);
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    b.end = i + 1 < blocks.length ? blocks[i + 1].line - 1 : F.lines.length;
    const key = `${F.p}::${b.spec}`;
    b.hash = sha(F.lines.slice(b.line - 1, b.end).map(s => s.trimEnd()).join('\n'));
    if (ACCEPT && (ACCEPT === 'all' || F.p.includes(ACCEPT))) review[key] = b.hash;
    if (!(key in review)) review[key] = b.hash; /* a new explanation is written against today's code */
    b.stale = review[key] !== b.hash;
    if (b.stale) STALE.push(`${F.p} @@ ${b.spec} (lines ${b.line}-${b.end})`);
  }
  /* how much of the file the explanations cover */
  const covered = blocks.reduce((s, b) => s + (b.end - b.line + 1), 0);
  F.doc = {
    meta,
    intro: md(intro, F.p),
    blocks: blocks.map(b => ({ l: b.line, e: b.end, html: md(b.text, F.p), stale: b.stale ? 1 : 0 })),
    cover: F.lines.length ? Math.min(1, covered / F.lines.length) : 1,
  };
}
/* forget fingerprints of explanations that no longer exist */
const liveKeys = new Set();
for (const F of FILES) {
  const src = read(path.join(DOCS, 'files', fileId(F.p) + '.md'));
  if (src) for (const m of src.matchAll(/^@@ (.*)$/gm)) liveKeys.add(`${F.p}::${m[1].trim()}`);
}
for (const k of Object.keys(review)) if (!liveKeys.has(k) && !k.startsWith('try::')) delete review[k];

/* ---------- 4. chapters, folders, issues, screenshots ---------- */
const chapters = {};
for (const f of fs.existsSync(path.join(DOCS, 'chapters')) ? fs.readdirSync(path.join(DOCS, 'chapters')).sort() : []) {
  if (!f.endsWith('.md')) continue;
  const { meta, body } = frontmatter(read(path.join(DOCS, 'chapters', f)));
  chapters[f.replace(/\.md$/, '')] = { title: meta.title || f, summary: meta.summary || '', shots: meta.shots || '', html: md(body, 'chapters/' + f) };
}
const folderDoc = folder => {
  const src = read(path.join(DOCS, 'folders', folder.replace(/\//g, '__') + '.md'));
  if (!src) return null;
  const { meta, body } = frontmatter(src);
  return { title: meta.title, summary: meta.summary || '', shots: meta.shots || '', html: md(body, 'folders/' + folder) };
};
const shots = JSON.parse(read(path.join(DOCS, 'shots.json')) || '{}');
const shotsFor = F => {
  const L = ((F.doc && F.doc.meta.shots) || '').split(/[,\s]+/).filter(Boolean);
  for (const [name, s] of Object.entries(shots)) if ((s.files || []).some(g => F.p.includes(g)) && !L.includes(name)) L.push(name);
  for (const n of L) if (!shots[n] && !fs.existsSync(path.join(ROOT, 'compendium/img', n + '.webp'))) PROBLEMS.push(`${F.p}: unknown screenshot "${n}"`);
  return L.slice(0, 8); /* the gallery has the rest */
};

/* automatic findings for the optimizations list */
const AUTO = [];
const longFns = [];
for (const F of GAME)
  for (const s of F.syms) if (s.k === 'function' && s.e - s.l + 1 >= 150) longFns.push({ n: s.n, p: F.p, l: s.l, len: s.e - s.l + 1 });
longFns.sort((a, b) => b.len - a.len);
AUTO.push({
  id: 'long-functions',
  title: `Very long functions (${longFns.length} over 150 lines)`,
  cat: 'Readability',
  pri: 'medium',
  text: 'Long functions are hard to read and to change safely. Each of these could be split into named steps (for example: work out the layout, draw the background, draw each item, draw the overlay).',
  items: longFns.map(x => ({ p: x.p, l: x.l, t: `${x.n}: ${x.len} lines` })),
});
const deep = [...HOOKS.entries()].filter(([, L]) => L.length >= 6).sort((a, b) => b[1].length - a[1].length);
AUTO.push({
  id: 'deep-hooks',
  title: `Functions changed by 6 or more later files (${deep.length})`,
  cat: 'Structure',
  pri: 'medium',
  text: 'Every call goes through each layer of hooks in turn, last added first. A long chain is slower to read than to run, but it means the real behaviour of the function is spread over many files. Folding the stable layers back into the original function makes it readable in one place again.',
  items: deep.slice(0, 60).map(([n, L]) => ({ p: (DEFS.get(n) || L[0]).p, l: (DEFS.get(n) || L[0]).l, t: `${n}: ${L.length} changes` })),
});
const intervals = [];
for (const F of GAME)
  F.lines.forEach((s, i) => {
    const m = s.match(/setInterval\(/);
    if (m) intervals.push({ p: F.p, l: i + 1, t: s.trim().slice(0, 90) });
  });
AUTO.push({
  id: 'intervals',
  title: `Background timers running all the time (${intervals.length} setInterval calls)`,
  cat: 'Performance',
  pri: 'low',
  text: 'Each setInterval wakes the page on its own schedule even when nothing has changed (for example to notice that poker night has started). They are cheap one by one, but together they keep a phone awake. Most could be checked once from the game clock tick instead, or replaced by an event when the thing they watch changes.',
  items: intervals,
});
const unused = [];
const allUses = new Set();
for (const F of GAME) for (const n of F.uses) allUses.add(n);
for (const F of GAME)
  for (const s of F.syms) {
    if (s.k !== 'function' || allUses.has(s.n) || HOOKS.has(s.n)) continue;
    const re = new RegExp('\\b' + s.n.replace(/\$/g, '\\$') + '\\b', 'g');
    if ((F.code.match(re) || []).length <= 1) unused.push({ p: F.p, l: s.l, t: s.n });
  }
AUTO.push({
  id: 'unused',
  title: `Functions that nothing calls (${unused.length})`,
  cat: 'Dead code',
  pri: 'low',
  text: 'These functions are defined but their name never appears again anywhere in the game. Some may be called from the browser console while debugging; the rest can be removed.',
  items: unused,
});
const issuesSrc = read(path.join(DOCS, 'issues.md')) || '';
const MANUAL = [];
for (const blk of issuesSrc.split(/^## /m).slice(1)) {
  const [head, ...rest] = blk.split('\n');
  const m = head.match(/^\[(\w+)\]\s*\[([^\]]+)\]\s*(.*)$/);
  if (!m) {
    PROBLEMS.push(`issues.md: heading "## ${head}" should be "## [high|medium|low] [Category] Title"`);
    continue;
  }
  const body = rest.join('\n').trim();
  const refs = [...body.matchAll(/\[\[([^\]|#]+)(?:#L(\d+))?/g)].map(x => x[1]);
  MANUAL.push({ pri: m[1], cat: m[2], title: m[3], html: md(body, 'issues.md'), refs });
}

/* ---------- 5. write the data ---------- */
const outFiles = new Map();
const put = (name, obj) => outFiles.set(name, JSON.stringify(obj));
/* every file's code is kept as plain text, once: compendium/data/code/<path>.txt */
const fileSummary = F => ({
  id: fileId(F.p),
  p: F.p,
  t: (F.doc && F.doc.meta.title) || F.title,
  s: (F.doc && F.doc.meta.summary) || '',
  n: F.lines.length,
  c: F.doc ? Math.round(F.doc.cover * 100) : 0,
  st: F.doc ? F.doc.blocks.filter(b => b.stale).length : 0,
});
const folderOf = F => (F.game ? path.dirname(F.p).replace(/^src\/js\/?/, '') : 'project');
const used = new Set();
const parts = book.parts.map(P => ({
  id: P.id,
  title: P.title,
  icon: P.icon,
  blurb: P.blurb,
  items: P.items.map(it => {
    if (it.chapter) {
      const C = chapters[it.chapter];
      if (!C) PROBLEMS.push(`book.json: chapter ${it.chapter} has no docs/compendium/chapters/${it.chapter}.md`);
      return { type: 'chapter', id: it.chapter, t: C ? C.title : it.chapter, s: C ? C.summary : '' };
    }
    const folder = it.folder;
    const L = FILES.filter(F => folderOf(F) === folder);
    if (!L.length) PROBLEMS.push(`book.json: folder ${folder} has no files`);
    L.forEach(F => used.add(F.p));
    const D = folderDoc(folder);
    return { type: 'folder', id: folder, t: (D && D.title) || it.title || folder, s: (D && D.summary) || it.summary || '', files: L.map(fileSummary) };
  }),
}));
for (const F of FILES) if (!used.has(F.p)) PROBLEMS.push(`${F.p} is not in any part of book.json`);
const totals = { files: FILES.length, lines: FILES.reduce((s, F) => s + F.lines.length, 0), explained: 0, stale: STALE.length };
totals.explained = Math.round((FILES.reduce((s, F) => s + (F.doc ? F.doc.cover * F.lines.length : 0), 0) / totals.lines) * 1000) / 10;
put('book.json', {
  version,
  ids: FILES.map(F => fileId(F.p)),
  totals,
  functions: [...DEFS.values()].filter(d => d.k === 'function').length,
  hooks: [...HOOKS.values()].reduce((s, L) => s + L.length, 0),
  parts,
  appendix: book.appendix,
});
for (const F of FILES) {
  const ub = USEDBY.get(F.p);
  put('files/' + fileId(F.p) + '.json', {
    ...fileSummary(F),
    lang: F.lang,
    folder: folderOf(F),
    since: F.since,
    header: F.header,
    regions: F.regions,
    syms: F.syms.map(s => ({ n: s.n, k: s.k, l: s.l, e: s.e, ...(s.label ? { label: s.label } : {}), ...(s.name ? { name: s.name } : {}), ...(s.inner ? { inner: 1 } : {}) })),
    chains: F.syms
      .filter(s => s.k === 'function' && HOOKS.has(s.n) && DEFS.get(s.n) && DEFS.get(s.n).p === F.p)
      .map(s => ({ n: s.n, L: HOOKS.get(s.n) })),
    hooked: F.hooks.map(h => ({ n: h.n, l: h.l, def: DEFS.get(h.n) ? [DEFS.get(h.n).p, DEFS.get(h.n).l] : null, pos: (HOOKS.get(h.n) || []).findIndex(x => x.p === F.p && x.l === h.l) + 1, of: (HOOKS.get(h.n) || []).length })),
    uses: (F.uses || []).map(n => [n, DEFS.get(n).p, DEFS.get(n).l]),
    usedBy: ub ? [...ub.entries()].map(([p, names]) => [p, names]) : [],
    shots: shotsFor(F),
    doc: F.doc ? { intro: F.doc.intro, blocks: F.doc.blocks } : null,
  });
}
for (const [id, C] of Object.entries(chapters)) put('chapters/' + id + '.json', C);
for (const P of parts)
  for (const it of P.items)
    if (it.type === 'folder') {
      const D = folderDoc(it.id);
      put('folders/' + it.id.replace(/\//g, '__') + '.json', { ...(D || { title: it.t, html: '' }), id: it.id, files: it.files });
    }
const symbols = {};
for (const [n, d] of DEFS) symbols[n] = [d.p, d.l, d.k, (HOOKS.get(n) || []).length];
put('symbols.json', symbols);
put('hooks.json', {
  chains: [...HOOKS.entries()].map(([n, L]) => ({ n, def: DEFS.get(n) ? [DEFS.get(n).p, DEFS.get(n).l] : null, L })).sort((a, b) => b.L.length - a.L.length || a.n.localeCompare(b.n)),
  layers: [...LAYERS.entries()].map(([g, L]) => ({ g, L })),
});
put('issues.json', { manual: MANUAL, auto: AUTO });
put('status.json', {
  stale: STALE,
  files: FILES.map(F => [F.p, F.doc ? Math.round(F.doc.cover * 100) : 0, F.doc ? F.doc.blocks.filter(b => b.stale).length : 0, F.lines.length]),
});
for (const F of FILES) outFiles.set('code/' + fileId(F.p) + '.txt', F.code);
put('shots.json', shots);
for (const k of Object.keys(review)) if (k.startsWith('try::') && !TRIES.has(k.slice(5))) delete review[k];
/* the live examples, and a list of them for the Examples page */
const tryRoute = w => (w.startsWith('chapters/') ? '#/chapter/' + w.slice(9).replace(/\.md$/, '') : w.startsWith('folders/') ? '#/folder/' + w.slice(8) : '#/file/' + fileId(w));
for (const [id, T] of TRIES) put('try/' + id + '.json', { ...T, r: tryRoute(T.where), hash: sha(T.code) });
put('tries.json', [...TRIES.values()].map(T => [T.id, T.title, T.kind, tryRoute(T.where)]));
/* search: files, functions, hooks, chapters and the words of every explanation */
const strip = h => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
const S = [];
for (const [id, C] of Object.entries(chapters)) S.push(['c', C.title, strip(C.html).slice(0, 4000), '#/chapter/' + id]);
for (const P of parts)
  for (const it of P.items)
    if (it.type === 'folder') {
      const D = folderDoc(it.id);
      S.push(['d', it.t, (it.s + ' ' + (D ? strip(D.html) : '')).slice(0, 2000), '#/folder/' + it.id]);
    }
for (const F of FILES) {
  S.push(['f', (F.doc && F.doc.meta.title) || F.title, (F.p + ' ' + F.header + ' ' + (F.doc ? strip(F.doc.intro) : '')).slice(0, 1500), '#/file/' + fileId(F.p)]);
  if (F.doc) for (const b of F.doc.blocks) S.push(['e', `${(F.doc.meta.title || F.title).slice(0, 60)} · lines ${b.l}–${b.e}`, strip(b.html).slice(0, 1200), `#/file/${fileId(F.p)}?L=${b.l}`]);
  for (const s of F.syms)
    if (s.k === 'hook') S.push(['h', `${s.n} (hook)`, `${s.label || ''} ${F.p}`, `#/file/${fileId(F.p)}?L=${s.l}`]);
    else if (s.k === 'layer') S.push(['h', `${s.n} layer ${s.name}`, F.p, `#/file/${fileId(F.p)}?L=${s.l}`]);
    else if (DEFS.get(s.n) && DEFS.get(s.n).p === F.p && DEFS.get(s.n).l === s.l) S.push(['s', s.n, `${s.k} · ${F.p}`, `#/file/${fileId(F.p)}?L=${s.l}`]);
}
for (const I of MANUAL) S.push(['i', I.title, strip(I.html).slice(0, 800), '#/issues']);
put('search.json', S);

if (STATUS) {
  console.log(`Explained: ${totals.explained}% of ${totals.lines} lines`);
  for (const F of FILES) if (!F.doc) console.log('  no explanation: ' + F.p);
  for (const s of STALE) console.log('  stale: ' + s);
}
for (const p of PROBLEMS) console.error('problem: ' + p);
for (const p of MISSING_LINKS) console.warn('unknown link: ' + p);

if (CHECK) {
  let bad = 0;
  const have = new Set();
  const walkOut = d => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walkOut(p);
      else have.add(path.relative(OUT, p).split(path.sep).join('/'));
    }
  };
  walkOut(OUT);
  for (const [name, s] of outFiles) {
    if (read(path.join(OUT, name)) !== s) {
      if (bad < 10) console.error('out of date: compendium/data/' + name);
      bad++;
    }
    have.delete(name);
  }
  for (const n of have) {
    console.error('left over: compendium/data/' + n);
    bad++;
  }
  if (bad) console.error(`compendium is out of date (${bad} files): run  node tools/compendium.mjs`);
  if (STALE.length) {
    console.error(`${STALE.length} explanation(s) need review because their code changed:`);
    for (const s of STALE.slice(0, 30)) console.error('  ' + s);
    console.error('Update the text in docs/compendium/files/…, then run  node tools/compendium.mjs --accept=<file>');
  }
  if (PROBLEMS.length) console.error(`${PROBLEMS.length} problem(s) above`);
  process.exit(bad || STALE.length || PROBLEMS.length ? 1 : 0);
}
fs.rmSync(OUT, { recursive: true, force: true });
for (const [name, s] of outFiles) {
  fs.mkdirSync(path.dirname(path.join(OUT, name)), { recursive: true });
  fs.writeFileSync(path.join(OUT, name), s);
}
fs.writeFileSync(path.join(DOCS, 'review.json'), JSON.stringify(Object.fromEntries(Object.entries(review).sort()), null, 1) + '\n');
/* the app's offline list: bump its cache whenever the data changes */
const dataHash = sha([...outFiles.values(), ...['index.html', 'app.js', 'try.js', 'app.css'].map(f => read(path.join(ROOT, 'compendium', f)) || '')].join('\n'));
const swPath = path.join(ROOT, 'compendium', 'sw.js');
const sw = read(swPath);
if (sw) fs.writeFileSync(swPath, sw.replace(/const BUILD = '[^']*'/, `const BUILD = '${version}-${dataHash}'`));
console.log(
  `compendium: ${FILES.length} files, ${totals.lines} lines, ${totals.explained}% explained, ${STALE.length} stale, ${MANUAL.length} hand-found + ${AUTO.reduce((s, a) => s + a.items.length, 0)} automatic findings`
);
