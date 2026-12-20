/* Frame-time benchmark: node tools/perf.js [file.html]  — times update()+render() in a few scenes (ms per frame; 16.7 is one frame at 60 fps) */
const {chromium}=(()=>{try{return require('playwright');}catch(e){try{return require('playwright-core');}catch(e2){return require('/opt/npm-tools/node_modules/playwright');}}})();const fs=require('fs');
const file=process.argv[2]||require('path').join(__dirname,'..','index.html');const src=fs.readFileSync(file,'utf8');const cut=src.lastIndexOf('})();');
fs.writeFileSync('/tmp/perf.html',src.slice(0,cut)+'window.__ev=c=>eval(c);\n'+src.slice(cut));
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:1000,height:600}});
const t0=Date.now();await p.goto('file:///tmp/perf.html');await p.waitForFunction(()=>!!window.__ev);const load=Date.now()-t0;const ev=c=>p.evaluate(c=>window.__ev(c),c);
await ev(`titleOv.hidden=true;newGame(true);S.actQ=[];S.flags.clock=11*60;1`);
const scenes={world:`toMap('')`,street:`toMap('');enterInterior('village');ST.on=true;stGo('v_square',0)`,farm:`toMap('');enterInterior('farm')`,shop:`toMap('');enterInterior('shop_village_item')`,diner:`toMap('');enterInterior('diner_village')`,castle:`toMap('');enterInterior('castle')`};
const out={load};
for(const[k,code]of Object.entries(scenes)){await ev(code+';S.dlg=null;1');await p.waitForTimeout(600);
 out[k]=+(await ev(`(()=>{S.paused=false;for(let i=0;i<20;i++){update(1/60);render(1/60);}const t=performance.now();for(let i=0;i<200;i++){update(1/60);render(1/60);}return ((performance.now()-t)/200).toFixed(2);})()`));}
console.log(JSON.stringify(out));await b.close();})();
