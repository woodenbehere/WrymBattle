#!/usr/bin/env node
/* Builds engine/openings.tsv, the names of the chess openings that the game review looks up.
   Usage:  node tools/openings.mjs <folder>      with a.tsv … e.tsv from https://github.com/lichess-org/chess-openings
   Each line: a key for the position (chKey in the game), the opening's code, its name, and its moves. The moves are played
   through by the game's own rules, so a line the game can't follow stops the build. After changing it, raise ENGINE in sw.js. */
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve(import.meta.dirname, '../src/js/minigames/chess'),
  code = fs
    .readdirSync(dir)
    .filter(f => /^(1890|2885|3200|3210)/.test(f))
    .map(f => fs.readFileSync(path.join(dir, f), 'utf8'))
    .join('\n');
/* the game's functions for the rules and for reading moves, taken out of its source by name */
const need = ['chW', 'chInit', 'chAtt', 'chPseudo', 'chMake', 'chCheck', 'chLegal', 'chName', 'chNote', 'chAt', 'chPro', 'chSanMove', 'chKey'].map(n => {
  const m = new RegExp(`^(function ${n}\\([\\s\\S]*?\\n}|const ${n} = [\\s\\S]*?;)$`, 'm').exec(code) || new RegExp(`\\n  ${n} = [^\\n]*`).exec(code);
  if (!m) throw new Error(`no ${n} in the game`);
  return /^(function|const)/.test(m[0]) ? m[0] : 'const ' + m[0].trim().replace(/,$/, ';');
});
const G = new Function(`${need.join('\n')}\nreturn { chInit, chSanMove, chMake, chNote, chKey };`)();

const seen = new Map(),
  out = [];
for (const f of ['a', 'b', 'c', 'd', 'e'])
  for (const l of fs.readFileSync(path.join(process.argv[2], f + '.tsv'), 'utf8').split('\n').slice(1)) {
    const [eco, name, pgn] = l.split('\t');
    if (!pgn) continue;
    let P = G.chInit();
    const moves = [];
    for (const s of pgn.trim().split(/\s+/).filter(t => !/^\d+\.+$/.test(t))) {
      const m = G.chSanMove(P, s);
      if (!m) throw new Error(`${name}: can't play ${s} in ${pgn}`);
      moves.push(G.chNote(P, m));
      P = G.chMake(P, m);
    }
    const k = G.chKey(P);
    const at = P.B.join() + P.turn;
    if (seen.has(k)) {
      const [n, was] = seen.get(k);
      if (was !== at) throw new Error(`${name} and ${n} have the same key, ${k}`);
      /* they differ only in what may be taken en passant: keep the later one in the book, the better known */
      console.log(`${name}: the same position as ${n}, which is left out`);
      out.splice(out.findIndex(l => l.startsWith(k + '\t')), 1);
    }
    seen.set(k, [name, at]);
    out.push([k, eco, name, moves.join(' ')].join('\t'));
  }
const to = path.resolve(import.meta.dirname, '../engine/openings.tsv');
fs.writeFileSync(to, out.join('\n') + '\n');
console.log(`${out.length} openings, ${(fs.statSync(to).size / 1024).toFixed(0)} KB`);
