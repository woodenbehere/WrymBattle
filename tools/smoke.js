#!/usr/bin/env node
/* Full-game smoke test for Drakes of Dusk and Dawn.
   Visits every map, interior, street scene, inn, shop and café, starts each minigame and a spread of battles,
   then reports page errors, console errors and blank screens, with a screenshot of each stop.
   Usage:  node tools/smoke.js [--only=pattern] [--out=dir]
   Needs playwright (or playwright-core) and Chrome. CHROME=/path/to/chrome overrides the browser. Exit code 1 on any failure. */
const fs=require('fs'),path=require('path');
let pw;try{pw=require('playwright');}catch(e){pw=require('playwright-core');}
const ROOT=path.resolve(__dirname,'..'),arg=k=>{const a=process.argv.find(x=>x.startsWith('--'+k+'='));return a&&a.split('=')[1];};
const OUT=path.resolve(arg('out')||path.join(ROOT,'smoke-out')),ONLY=arg('only')?new RegExp(arg('only')):null;
const CHROME=process.env.CHROME||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(p=>fs.existsSync(p));

/* the game lives inside one closure; open a hook so the test can reach it */
const src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8'),cut=src.lastIndexOf('})();');
const HOOKED=path.join(ROOT,'.smoke.html');fs.writeFileSync(HOOKED,src.slice(0,cut)+'window.__ev=c=>eval(c);\n'+src.slice(cut));
fs.mkdirSync(OUT,{recursive:true});for(const f of fs.readdirSync(OUT))if(f.endsWith('.png'))fs.unlinkSync(path.join(OUT,f));

/* a fresh, mid-game save: the dragon beaten, the farm met, daytime, nothing paused */
const SETUP=`(()=>{try{closeSheet(titleOv);}catch(e){}titleOv.hidden=true;newGame(true);S.wyrmDone=true;S.flags.farmMet=true;S.flags.clock=10*60;S.gil=5000;toMap('');S.paused=false;
  window.__keep=setInterval(()=>{S.paused=false;},50);return 1;})()`;
/* how blank is the game canvas? count the distinct colours on a sample grid */
const PROBE=`(()=>{const c=cv.getContext('2d'),d=c.getImageData(0,0,cv.width,cv.height).data,set=new Set();
  for(let y=4;y<cv.height;y+=Math.max(1,cv.height/24|0))for(let x=4;x<cv.width;x+=Math.max(1,cv.width/24|0)){const i=(y*cv.width+x)*4;set.add(d[i]>>3<<10|d[i+1]>>3<<5|d[i+2]>>3);}return set.size;})()`;

const checks=[];const add=(group,name,code,o={})=>checks.push({group,name,code,...o});
(async()=>{
  const browser=await pw.chromium.launch({executablePath:CHROME,args:['--autoplay-policy=no-user-gesture-required']});
  const page=await browser.newPage({viewport:{width:960,height:640}});
  let errs=[];page.on('pageerror',e=>errs.push('pageerror: '+e.message));page.on('console',m=>{if(m.type()==='error'&&!/favicon|net::|Failed to load resource|service ?worker/i.test(m.text()))errs.push('console: '+m.text());});
  const ev=c=>page.evaluate(c=>window.__ev(c),c);
  const fresh=async()=>{await page.goto('file://'+HOOKED);await page.waitForFunction(()=>!!window.__ev,null,{timeout:15000});await page.waitForTimeout(500);await ev(SETUP);await page.waitForTimeout(300);};

  /* ---- build the list of stops from the game's own tables ---- */
  await fresh();
  const T=JSON.parse(await ev(`JSON.stringify({maps:Object.keys(MAPS),st:Object.fromEntries(Object.entries(ST_SCENES).map(([k,v])=>[k,v.town])),stowns:Object.keys(STOWNS),towns:Object.keys(TOWNS),
    foes:[...new Set(Object.values(ENC).flat(2))]})`));
  add('world','overworld',`toMap('');1`);
  /* riding just north of the castle wall: it must hide the horse's legs (v3.270) */
  add('world','behind-wall',`toMap('');S.flags.horse={coat:'white',name:'Test',bond:1,riding:true};S.world.x=(WORLD.castle.x-1.2)*TS;S.world.y=(WORLD.castle.y-3.05)*TS;S.world.townLock=true;render(0.001);
    const wallAt=[W/2,PY-2,1,1],shown=[...ctx.getImageData(...wallAt).data],w=S.world,T=[tex,tex2,WSEA.a,WSEA.b].filter(Boolean).map(t=>[...t.getContext('2d').getImageData(Math.round(w.x-W/2)+PAD+wallAt[0],Math.round(w.y-H/2)+PAD+wallAt[1],1,1).data]);
    if(WORLD.at(Math.floor(w.x/TS),Math.floor(w.y/TS)+1)!==T_WALL)throw new Error('no wall below: move this test');
    if(!T.some(p=>p.every((v,i)=>Math.abs(v-shown[i])<40)))throw new Error('the horse is drawn over the wall: '+shown);1`,{fresh:1});
  /* the homestead's picture on the world map with everything built (v3.274), in summer and under snow */
  for(const [n,d] of [['homestead-on-map',140],['homestead-on-map-winter',75]])add('world',n,`toMap('');S.flags.day=${d};{const F=farm();F.lay=3;F.lastDay=${d};F.built=Object.fromEntries(Object.keys(BUILD).map(k=>[k,true]));F.animals={chicken:20,cow:12,sheep:12};const L=Object.keys(CROPS).filter(k=>CROPS[k].s===season());for(let y=2;y<8;y++)for(let x=2;x<21;x++)F.plots[x+','+y]={st:'planted',c:L[y%L.length],g:99};ORCH_SPOTS.forEach(([x,y],i)=>F.orch={...F.orch,[x+','+y]:{k:['cherry','peach','apple','orange'][i%4],d:-99}});VINE_SPOTS.forEach(([x,y])=>F.vines={...F.vines,[x+','+y]:{d:-99}});HIVE_SPOTS.forEach(([x,y])=>F.hives={...F.hives,[x+','+y]:{d:1}});}
    S.flags.horse={coat:'white',name:'Test',bond:1};S.world.x=hmAt().x+33;S.world.y=hmAt().y+62;S.world.townLock=true;if(!hmScreen())throw new Error('the homestead is not on the screen');1`,{fresh:1});
  /* towns are walk-in maps, so they're covered by the map stops below */
  for(const m of T.maps){if(m.startsWith('tg_'))continue;add('map','map:'+m,`toMap('');enterInterior('${m}');1`,{blankOk:/^(dd|mt)\d/.test(m)});}
  for(const [sc,town] of Object.entries(T.st)){const town2=town||T.stowns.find(t=>sc.startsWith(t[0]+'_'))||'village';add('street','street:'+sc,`toMap('');enterInterior('${town2}');ST.on=true;ST.scene='${sc}';ST.x=128;ST.shown=null;1`);}
  for(const t of T.stowns)add('inn','inn:'+t,`toMap('');enterInterior('${t}');const M=MAPS['inn_${t}']||makeInn('${t}',MAPS['${t}'].entry);enterInterior(M.id);1`);
  /* battles: each everyday foe in a group, then the dragons */
  for(let i=0;i<T.foes.length;i+=3)add('battle','battle:'+T.foes.slice(i,i+3).join('+'),`startBattle(${JSON.stringify(T.foes.slice(i,i+3))});1`,{fresh:1,wait:1500});
  for(const w of['wyrm','earthwyrm','frostwyrm','skywyrm','beaconkeeper','hollownight'])add('battle','battle:'+w,`startBattle('${w}');1`,{fresh:1,wait:1500});
  /* minigames and menus */
  add('game','chess',`enterInterior('farmhouse');S.flags.clock=19*60;chStart(1);1`,{fresh:1});
  add('game','volleyball',`vbStart();1`,{fresh:1});
  add('game','poker',`pkStart();1`,{fresh:1});
  add('game','archery',`arStart();1`,{fresh:1});
  add('game','daggers',`enterInterior('village');dgStart(0,'village');1`,{fresh:1});
  add('game','fishing',`nearSchool=()=>pondSchool();startFishing();1`,{fresh:1,wait:1500});
  add('game','fishing-fight',`nearSchool=()=>pondSchool();startFishing();setTimeout(()=>{const F=S.fishing,f=F&&F.fish&&F.fish[0];if(f){f.state='hooked';F.hooked=f;F.state='fight';}},800);1`,{fresh:1,wait:2200});
  add('game','sugar-mill',`const F=farm();F.built.sugarmill=true;F.crates.sugarcane=12;enterInterior('sugarmill');smStart();1`,{fresh:1,wait:1500});
  add('game','coffee-grove',`const G=grove();G.found=true;G.cherries=30;enterInterior('coffeegrove');gcStart();1`,{fresh:1,wait:1500});
  add('game','roastery',`const F=farm();F.built.roastery=true;F.crates.greencoffee_w=10;enterInterior('roastery');roStart();setTimeout(()=>{const b=document.querySelectorAll('#choiceBtns button')[1];b&&b.click();},200);1`,{fresh:1,wait:1500});
  add('game','coffee-bar',`dinersAll().village=dinerStats(newDiner('village'));enterInterior('diner_village');baStart('village');1`,{fresh:1,wait:2500});
  add('game','chess-3d',`CHP.iso=true;enterInterior('farmhouse');chStart(1);1`,{fresh:1});
  add('game','chess-moves',`enterInterior('farmhouse');chStart(1);for(const q of ['e2e4','d7d5','e4d5','d8d5','b1c3','d5a5','d2d4','g8f6','g1f3','c8g4','f1e2','g4f3','e2f3'])chPlay(chLegal(CHG.G).find(m=>chName(m.f)+chName(m.t)===q));CHG.state='x';1`,{fresh:1});
  /* going over a game (v3.283): there's no engine without a web server, so what it said is kept in chess-review.json */
  const RV=JSON.parse(fs.readFileSync(path.join(__dirname,'chess-review.json'),'utf8')),review=`enterInterior('farmhouse');{const R=${JSON.stringify(RV)};CH_ECO=new Map(R.book.map(([k,name])=>[k,{name}]));chRead.set(R.m,{ev:R.ev.map(([cp,mate,pv])=>({cp,mate,pv:pv.split(' ')}))});
    chReview({w:'Garrick',b:'Bobby',date:'2026.12.25',day:52,you:'w',r:'1-0',m:R.m},null)}`;
  add('game','chess-review',review+`chGo(29);1`,{fresh:1});
  add('game','chess-review-summary',review+`1`,{fresh:1});
  add('game','chess-load',`chLoad();1`,{fresh:1});
  add('game','chess-school',`enterInterior('farmhouse');CHP.school={'italian.0':2,'italian.1':1,'ruy.0':1,'french.0':2};chSchool();1`,{fresh:1});
  add('game','chess-lesson',`enterInterior('farmhouse');CHP.school={'italian.0':2,'italian.1':1};chLesson(chAllLessons()[0]);1`,{fresh:1});
  add('game','chess-lesson-move',`enterInterior('farmhouse');chTeach(chAllLessons()[0],1,false,null);CHL.k=10;chTeachStep(CHL);1`,{fresh:1});
  add('game','chess-lesson-mate',`enterInterior('farmhouse');chTeach(chAllLessons().find(L=>L.id==='m-smother'),0,true,null);CHL.k=6;chTeachStep(CHL);1`,{fresh:1});
  /* the library (v3.285). The big list of openings comes from the web server too: the Sicilians will do for the picture */
  const ECO=fs.readFileSync(path.join(__dirname,'../engine/openings.tsv'),'utf8').split('\n').map(l=>l.split('\t')).filter(l=>/^e4( c5|$)/.test(l[3]||'')),names=`CH_ECO=new Map(${JSON.stringify(ECO)}.map(([k,eco,name,m])=>[k,{eco,name,m}]));`;
  add('game','chess-library',`enterInterior('farmhouse');chLibrary();1`,{fresh:1});
  add('game','chess-library-find',`enterInterior('farmhouse');${names}chLibrary();$('chFind').value='sicilian';$('chFind').dispatchEvent(new Event('input'));1`,{fresh:1});
  add('game','chess-library-opening',`enterInterior('farmhouse');chLibOpen('ruy',null);1`,{fresh:1});
  add('game','chess-library-game',`enterInterior('farmhouse');chLibOpen('g-century',null);chViewGo(CHV.X.star);1`,{fresh:1});
  add('game','chess-library-endgame',`enterInterior('farmhouse');chTeach(chLessonBy('e-lucena'),0,false,null);CHL.k=4;chTeachStep(CHL);1`,{fresh:1});
  add('game','chess-library-moves',`enterInterior('farmhouse');${names}chLibOpen('f:e4 c5 Nf3',null);setTimeout(()=>{$('chLineIs').hidden=false;$('chLineIs').textContent=chFindSays(CHV.pos[3],{cp:31,mate:null,pv:['d7d6','d2d4','c5d4','f3d4','g8f6']})},300);1`,{fresh:1,wait:900});
  add('game','chess-table',`enterInterior('farmhouse');CHP.miss=[];CHP.rec={w:3,l:5,d:1};CHP.cur={m:'e4 e5 Nf3 Nc6',level:1};chHub();1`,{fresh:1});
  add('game','chess-practice',`enterInterior('farmhouse');CHP.school={'italian.0':2};CHP.run={n:4,last:chToday()-1,best:9};CHP.day=null;chDaily();1`,{fresh:1});
  add('game','chess-trophies',`enterInterior('farmhouse');CHP.tro={first:1,easy:1,friendly:1,win:1};CHP.school={'italian.0':2,'t-legal.0':2};chShelfPage();1`,{fresh:1});
  add('game','chess-mistakes',`enterInterior('farmhouse');CHP.miss=[{id:'x-1',fen:'r1b1kr2/ppp2Npp/8/3Bp2Q/1n6/6q1/PPPP4/RNB2K1R w q - 0 1',side:'w',best:'Bc4',played:'d4',why:'That leaves the bishop on d5 where it can be taken.',from:'Garrick vs Bobby',move:'13.'}];chMissPage();1`,{fresh:1});
  add('game','chess-black',`enterInterior('farmhouse');CHP.look={board:'barn',set:'royal'};chStart(1,{you:'b'});CHG.asked=99;for(const q of ['e2e4','c7c5','g1f3','d7d6'])chPlay(chLegal(CHG.G).find(m=>chName(m.f)+chName(m.t)===q));CHG.asked=99;CHG.state='you';CHG.tip={m:chSanMove({...CHG.G,turn:'b'},'Nf6'),to:true};1`,{fresh:1});
  add('game','chess-amos',`enterInterior('farmhouse');CH_OPP=chAmos();chStart(3);1`,{fresh:1});
  add('game','chess-crown',`enterInterior('farmhouse');chStart(1,{G:chFen('7k/P5pp/8/8/8/5N2/5PPP/6K1 w - -')});chTap(chAt('a7'));chTap(chAt('a8'));1`,{fresh:1});
  add('game','chess-guide',`chGuide(6);1`,{fresh:1});
  add('game','songwriter',`pcOpen();1`,{fresh:1});
  add('menu','journal',`openJournal();1`,{fresh:1});
  add('menu','options',`openOptions();1`,{fresh:1});
  add('menu','shop',`enterInterior('village');openShop('weapon');1`,{fresh:1});
  add('time','night-farm',`S.flags.clock=23*60;enterInterior('farm');1`,{fresh:1,blankOk:1});
  add('time','evening-livingroom',`S.flags.clock=19*60;enterInterior('farmhouse');1`,{fresh:1});

  const list=ONLY?checks.filter(c=>ONLY.test(c.name)):checks,res=[];let inPage=true;
  for(const c of list){if(c.fresh||!inPage){await fresh();}inPage=!c.fresh;errs=[];let fail='';
    try{await ev(c.code);}catch(e){fail='threw: '+String(e.message||e).split('\n')[0];}
    await page.waitForTimeout(c.wait||900);
    /* problems the game caught and logged quietly (Options › About › Error log): reported as warnings */
    let warn=[];try{warn=JSON.parse(await ev(`JSON.stringify((window.__errs||[]).filter(r=>r.new).map(r=>r.w+' '+r.m))`));await ev(`(window.__errs||[]).forEach(r=>r.new=0);1`);}catch(e){}
    /* the main loop catches its own errors and carries on, so they'd only show in the log: here they fail the stop */
    const loop=warn.filter(w=>!/fonts|webgl|localStorage|AudioContext/i.test(w)); /* any error the game wrote in its log, not only one thrown every frame (v3.272) */
   if(loop.length)fail=(fail?fail+' | ':'')+loop.slice(0,3).join(' | ');
    let colours=0;try{colours=await ev(PROBE);}catch(e){}
    if(!fail&&!c.blankOk&&colours<6)fail=`blank screen (${colours} colours)`;
    if(errs.length)fail=(fail?fail+' | ':'')+[...new Set(errs)].slice(0,3).join(' | ');
    const file=c.name.replace(/[^a-z0-9+_-]+/gi,'_')+'.png';await page.screenshot({path:path.join(OUT,file)});
    res.push({name:c.name,group:c.group,ok:!fail,fail,warn,colours,file});process.stdout.write(fail?`✗ ${c.name}: ${fail}\n`:warn.length?`\n! ${c.name}: ${warn.join(' | ')}\n`:'.');
    if(c.fresh||fail)inPage=false;}
  /* use every special tile in every map (doors, counters, signs, furniture): nothing may throw or log an error */
  if(!ONLY||ONLY.test('taps')){await fresh();await ev(`S.flags.clock=19*60;S.paused=true;clearInterval(window.__keep);1`);
    for(const m of T.maps.filter(m=>!m.startsWith('tg_'))){errs=[];await ev(`(window.__errs||[]).forEach(r=>r.new=0);1`);
      const r=JSON.parse(await ev(`(()=>{const bad=[];let n=0;const reset=()=>{for(const e of document.querySelectorAll('.sheet,[role=dialog]'))if(!e.hidden&&e.id!=='optOv')e.hidden=true;dlgEl.hidden=true;S.dlg=null;S.cut=null;toMap('');enterInterior('${m}');S.paused=true;};
        try{reset();}catch(e){return JSON.stringify({n:0,bad:['enter: '+e.message]});}const G=CASTLE,seen=new Set();
        for(let y=0;y<G.length;y++)for(let x=0;x<G[y].length;x++){const ch=G[y][x];if(' .#,uʊ'.includes(ch)||(!'dЩ'.includes(ch)&&seen.has(ch)))continue;seen.add(ch);n++;
          try{S.cpos={x:x*CT+8,y:(y+1)*CT+8};const usable=canUse(x,y);interact(x,y);
            /* something solid that answers must also answer the Use button (v3.271: the coffee grove didn't) */
            if(!usable&&C_BLOCK.has(ch)&&!'dD'.includes(ch)&&(S.dlg||[...document.querySelectorAll('.sheet')].some(e=>!e.hidden&&e.id!=='optOv')))bad.push(x+','+y+' '+ch+': answers, but the Use button ignores it (add it to USE_HERE or BUMP_EXTRA)');}catch(e){bad.push(x+','+y+' '+ch+': '+e.message);}try{reset();}catch(e){}}
        /* can you walk to it? (v3.272: a bed sealed the castle's guest room, and street towns had lost their fixtures) */
        try{reset();
          if(stActive()){const seen=new Set(),Q=[STOWNS['${m}'].entry];while(Q.length){const a=Q.pop();if(seen.has(a)||!ST_SCENES[a])continue;seen.add(a);for(const s of['left','right','bottom'])Q.push(ST_SCENES[a][s]);}
            for(const n of NPCS){if((n.when&&!n.when())||n.guard||n.ship)continue;let ok=false;for(const id of seen){ST.scene=id;if((n.spr&&stSceneOf('${m}',n)===id&&stFolk().some(f=>f.npc===n))||(ST_FIXED[id]||[]).some(f=>f.has&&f.has(n)))ok=true;}if(!ok)bad.push((n.spr||n.mon)+' is nowhere in the streets');}
            for(const k of Object.keys(IM.doors||{}))if(![...seen].some(id=>ST_SCENES[id].doors.some(d=>d.k===k)))bad.push('door '+k+' is in no street');
            for(const k of Object.keys(IM.links||{}))if(![...seen].some(id=>['left','right','bottom'].some(s=>ST_SCENES[id][s]==='link:'+k)))bad.push('the way to '+IM.links[k].to+' is in no street');
          }else{const G2=CASTLE,open=(x,y)=>G2[y]&&G2[y][x]!==undefined&&(!C_BLOCK.has(G2[y][x])||'dDXL'.includes(G2[y][x])),t0=[Math.floor(S.cpos.x/CT),Math.floor(S.cpos.y/CT)],R=new Set([t0+'']),Q=[t0];
            while(Q.length){const [x,y]=Q.shift();for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+a)+','+(y+b);if(!R.has(k)&&open(x+a,y+b)){R.add(k);Q.push([x+a,y+b]);}}}
            const near=(x,y)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(R.has((x+a)+','+(y+b)))return true;return false;};
            /* a big piece is reached if any part of it is */
            const part=(x,y,ch,seen=new Set())=>{const k=x+','+y;if(seen.has(k)||!G2[y]||(G2[y][x]!==ch&&G2[y][x]!=='Щ'))return false;seen.add(k);if(near(x,y))return true;return [[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>part(x+a,y+b,ch,seen));};
            for(let y=0;y<G2.length;y++)for(let x=0;x<G2[y].length;x++){const ch=G2[y][x],p=NPCS.find(n=>n.x===x&&n.y===y&&(!n.when||n.when()));if(p?!near(x,y):((canUse(x,y)&&ch!=='w')||'EUN*'.includes(ch))&&!part(x,y,ch))bad.push(x+','+y+' '+(p?p.spr||p.mon:ch)+": there's no way to walk to it");}}
        }catch(e){bad.push('walking: '+e.message);}
        return JSON.stringify({n,bad});})()`));
      const warn=JSON.parse(await ev(`JSON.stringify((window.__errs||[]).filter(r=>r.new).map(r=>r.w+' '+r.m))`));
      const fail=[...r.bad,...new Set(errs),...warn].slice(0,4).join(' | ');res.push({name:'taps:'+m,group:'taps',ok:!fail,fail,warn,colours:0,file:''});process.stdout.write(fail?`✗ taps:${m}: ${fail}\n`:warn.length?`\n! taps:${m}: ${warn.join(' | ')}\n`:'.');}}
  await browser.close();try{fs.unlinkSync(HOOKED);}catch(e){}
  const bad=res.filter(r=>!r.ok);fs.writeFileSync(path.join(OUT,'report.json'),JSON.stringify(res,null,1));
  /* a one-page gallery to look the whole run over */
  fs.writeFileSync(path.join(OUT,'index.html'),`<!doctype html><meta charset=utf-8><title>Smoke test</title><style>body{background:#16121a;color:#efe5d3;font:14px monospace}div{display:inline-block;margin:6px;width:300px;vertical-align:top}img{width:300px;border:2px solid #4d3828}.bad img{border-color:#e05040}.bad{color:#ff8a70}</style><h2>${res.length-bad.length}/${res.length} passed</h2>`+res.map(r=>`<div class="${r.ok?'':'bad'}">${r.file?`<img src="${r.file}">`:''}<br>${r.name}${r.ok?'':'<br>'+r.fail.replace(/</g,'&lt;')}${r.warn&&r.warn.length?'<br><small style=color:#f2b544>'+r.warn.join('<br>').replace(/</g,'&lt;')+'</small>':''}</div>`).join(''));
  const ws=res.filter(r=>r.warn&&r.warn.length);console.log(`\n\n${res.length-bad.length}/${res.length} passed, ${ws.length} with logged warnings`+(bad.length?`\nFAILED:\n`+bad.map(r=>` - ${r.name}: ${r.fail}`).join('\n'):''));
  process.exit(bad.length?1:0);
})().catch(e=>{console.error(e);try{fs.unlinkSync(HOOKED);}catch(x){}process.exit(2);});
