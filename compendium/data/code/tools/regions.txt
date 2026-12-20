#!/usr/bin/env node
/* Adds VS Code fold regions around each sub-section of a source file: every top-level comment that starts a line
   ("/* the grinder *​/") opens a region named after it. Safe to re-run: existing region lines are rebuilt.
   Usage: node tools/regions.mjs [files...]   (default: every file in src/js) */
import fs from 'node:fs';import path from 'node:path';import {jsFiles} from './build.mjs';
const files=process.argv.slice(2).filter(a=>!a.startsWith('--'));const list=files.length?files:jsFiles();let n=0;
for(const f of list){const src=fs.readFileSync(f,'utf8');let L=src.split('\n').filter(l=>!/^\/\/ #(end)?region\b/.test(l));let first=true,open=false;const out=[];
  for(let i=0;i<L.length;i++){const l=L[i];
    if(/^\/\* /.test(l)){if(first){first=false;out.push(l);continue;}
      let t=l.replace(/^\/\*\s*/,'').replace(/\*\/.*$/,'').replace(/^[-=\s]+|[-=\s]+$/g,'').trim();if(t.length>80)t=t.slice(0,77).replace(/\s+\S*$/,'')+'…';
      if(t){if(open)out.push('// #endregion');out.push('// #region '+t);open=true;n++;}}
    else if(first&&l.trim())first=false;
    out.push(l);}
  if(open){let k=out.length;while(k>0&&out[k-1]==='')k--;out.splice(k,0,'// #endregion');}
  const s=out.join('\n');if(s!==src)fs.writeFileSync(f,s);}
console.log(`${n} regions in ${list.length} files`);
