#!/usr/bin/env node
/* Builds index.html from src/.
   src/index.template.html  the page, with two markers: the CSS and the script body
   src/styles.css           the stylesheet
   src/js/<feature>/NNNN-name.js   the game, one file per feature or change. Files run in order of their number (NNNN),
                            across all folders, inside one shared scope, exactly as if they were one script.
   Usage:  node tools/build.mjs           write index.html (whitespace-minified, names kept)
           node tools/build.mjs --dev     write index.html unminified (same as the sources, handy for debugging)
           node tools/build.mjs --check   exit 1 if index.html is out of date with src/ (used by CI)
           node tools/build.mjs --out=FILE  write somewhere else */
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),SRC=path.join(ROOT,'src');
const args=process.argv.slice(2),dev=args.includes('--dev'),check=args.includes('--check'),outArg=(args.find(a=>a.startsWith('--out='))||'').slice(6);
export function jsFiles(){const out=[];const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(/^\d{4}-.*\.js$/.test(e.name))out.push(p);}};walk(path.join(SRC,'js'));
  out.sort((a,b)=>parseInt(path.basename(a))-parseInt(path.basename(b)));const seen=new Map();for(const f of out){const n=parseInt(path.basename(f));if(seen.has(n))throw new Error(`two files share number ${n}: ${seen.get(n)} and ${f}`);seen.set(n,f);}return out;}
/* the change log as plain JSON, so the published page can be read by an older copy of the game (Options › About › Latest version) even though the script itself is minified */
function logJson(){const f=fs.readdirSync(path.join(SRC,'js','data')).find(n=>/-changelog\.js$/.test(n));if(!f)return'[]';const m=fs.readFileSync(path.join(SRC,'js','data',f),'utf8').match(/\/\*CHANGELOG\*\/\s*(\[[\s\S]*?\])\s*\/\*\/CHANGELOG\*\//);return m?JSON.stringify(JSON.parse(m[1])).replace(/</g,'\\u003c'):'[]';}
export function sources(){return{tpl:fs.readFileSync(path.join(SRC,'index.template.html'),'utf8').replace('/*@@LOG@@*/',()=>logJson()),css:fs.readFileSync(path.join(SRC,'styles.css'),'utf8'),js:jsFiles().map(f=>fs.readFileSync(f,'utf8')).join('')};}
async function minify(js){let esb=null;for(const p of[process.env.ESBUILD,'esbuild','/opt/npm-tools/node_modules/esbuild/lib/main.js'])if(p)try{esb=await import(p);break;}catch(e){}
  if(!esb){console.warn('esbuild not found: writing unminified');return js;}const mod=esb.default||esb;
  /* whitespace and syntax only: names are kept so the debug console and the smoke test can reach the game's functions */
  const r=await mod.transform('(()=>{\n'+js+'\n})();',{minifyWhitespace:true,minifySyntax:true,minifyIdentifiers:false,legalComments:'none',charset:'utf8',target:'es2020'});
  let s=r.code.trim();s=s.replace(/^\(\(\)=>\{/,'').replace(/\}\)\(\);?$/,'');return s;}
async function main(){const S=sources();let js=S.js;if(!dev&&!check)js=await minify(js);
const html=S.tpl.replace('/*@@CSS@@*/',()=>S.css).replace('/*@@JS@@*/',()=>js);
const out=outArg||path.join(ROOT,'index.html');
if(check){const want=(await minify(S.js)),built=S.tpl.replace('/*@@CSS@@*/',()=>S.css).replace('/*@@JS@@*/',()=>want),have=fs.readFileSync(out,'utf8');
  const dev2=S.tpl.replace('/*@@CSS@@*/',()=>S.css).replace('/*@@JS@@*/',()=>S.js);
  if(have!==built&&have!==dev2){console.error('index.html is out of date: run  node tools/build.mjs');process.exit(1);}console.log('index.html is up to date');process.exit(0);}
fs.writeFileSync(out,html);console.log(`wrote ${path.relative(ROOT,out)}: ${(html.length/1024).toFixed(0)} KB from ${jsFiles().length} files${dev?' (unminified)':''}`);}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await main();
