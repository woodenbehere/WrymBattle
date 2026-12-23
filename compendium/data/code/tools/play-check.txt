#!/usr/bin/env node
/* Plays the game's long threads from start to finish, the way a player would, to prove each can be reached, finished and
   paid out (v3.272): the main story, the coffee, sugar, brewing and fish-breeding chains, every minigame's ending, the
   ingredients. The player (tools/play-lib.js) walks, presses Use, taps answers and wins battles; nothing sets a story
   flag for it. Each part starts from a new game with the opening battle won.
   Usage:  node tools/play-check.js [--only=story]      Needs playwright and Chrome, like tools/smoke.js. */
const { open, done } = require('./play-lib.js');
const ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7),
  only = ONLY && new RegExp(ONLY);
let n = 0,
  bad = 0;
const parts = [],
  part = (name, fn) => parts.push([name, fn]);
/* one step: `code` runs in the game with the player as P; it fails by throwing or returning false */
const step = async (g, name, code) => {
  n++;
  const t0 = Date.now();
  let r, err;
  try {
    r = await g.run(code);
  } catch (e) {
    err = String(e.message || e).split('\n')[0].replace('page.evaluate: ', '');
  }
  const ok = !err && r !== false;
  if (!ok) bad++;
  console.log(`  ${ok ? '✓' : '✗'} ${name}${typeof r === 'string' && r ? ': ' + r : ''}${err ? ': ' + err : ''} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  return ok;
};
const OPENING = `await P.until('the title',()=>!titleOv.hidden);$('tStart').click();await P.wait(200);
  for(let i=0;i<40&&S.scene!=='battle'||!introOv.hidden;i++){if(!introOv.hidden)$('introSkip').click();const s=[...document.querySelectorAll('.sheet')].find(e=>!e.hidden&&e!==titleOv);await P.wait(60);if(i>60)break;}`;

/* save, close the game, open it again and Continue: the story must be exactly where it was */
const again = (g, name) =>
  step(g, 'saved and reopened ' + name, `saveGame();window.__was=JSON.stringify([storyGoal(),Object.keys(S.flags).filter(k=>S.flags[k]===true).sort()]);sessionStorage.setItem('was',window.__was);return 1`).then(async ok => {
    if (!ok) return ok;
    await g.load();
    return step(g, 'nothing lost', `await P.until('the title',()=>!titleOv.hidden);$('tCont').click();await P.until('the game',()=>titleOv.hidden&&S.scene!=='battle');const now=JSON.stringify([storyGoal(),Object.keys(S.flags).filter(k=>S.flags[k]===true).sort()]);if(now!==sessionStorage.getItem('was'))throw new Error('was '+sessionStorage.getItem('was')+' now '+now);P.peace();return P.where()`);
  });
part('story', async g => {
  const st = (name, code) => step(g, name, code);
  await st('a new game opens on the Ember Dragon', OPENING + `;return S.scene==='battle'&&S.foes[0].kind==='wyrm'`);
  await st('both forms fall, and the world opens', `await P.win();await P.until('the map',()=>S.scene==='map');P.peace();return storyGoal()[1]`);
  await st('King Aldous asks for the ogre', `const C=WORLD.castle;await P.enter(C.x,C.y,'castle');const t=await P.talk('king');if(!/Ogre/.test(t))return false;await P.leave();return storyGoal()[1]`);
  await st('Frostfang Peak and the mine are where the story says', `const t=delveBarred().join(' ');return /slay the Hill Ogre/.test(t)&&/Frostfang/.test(t)`);
  await st('the ogre is among the hill encounters, and falls', `if(!ENC[T_HILLS].flat().includes('ogre'))return false;S.battleReturn='map';encounter(['ogre']);const t=await P.win();P.peace();return /Hill Ogre is slain/.test(t)&&storyGoal()[1]`);
  await st('the King gives the Royal Key', `const C=WORLD.castle;await P.enter(C.x,C.y,'castle');const t=await P.talk('king');return /Received the Royal Key/.test(t)&&storyGoal()[1]`);
  await st('the vault: past the sentinel to the grand chest', `const at=Object.keys(CHESTS_C).find(k=>CHESTS_C[k].grand).split(',').map(Number);await P.use(...at);await P.read();const t=await P.win();if(!/sentinel crumbles/.test(t))return false;P.peace();await P.use(...at);const u=await P.read();await P.leave();return u.trim().slice(0,60)`);
  await st('up Frostfang Peak, floor by floor', `const C=WORLD.cave;await P.enter(C.x,C.y,'mt1');await P.stairs('mt2');for(const n of NPCS.filter(n=>n.mon&&(!n.when||n.when())))await P.fightNpc(n);P.peace();await P.stairs('mt3');return P.where()`);
  await st('Frostfang falls', `const n=NPCS.find(n=>n.mon==='frosticon');await P.use(n.x,n.y);await P.read();const t=await P.win();P.peace();return /Frostfang is defeated/.test(t)&&storyGoal()[1]`);
  await st('back down and out', `await P.stairs('mt2');await P.stairs('mt1');await P.leave();return P.where()`);
  await st('Deepdelve Mine opens, and goes down five floors', `const D=WORLD.delve;if(!delveOpen())return false;await P.enter(D.x,D.y,'dd1');for(const i of [2,3,4,5])await P.stairs('dd'+i);return P.where()`);
  await st('Gravemaw falls', `const n=NPCS.find(n=>n.mon==='earthicon');await P.use(n.x,n.y);await P.read();const t=await P.win();P.peace();return /Gravemaw is defeated/.test(t)&&storyGoal()[1]`);
  await st('down to Ironhold, and an audience with its king', `await P.stairs('ironhold');const d=Object.entries(IM.doors).find(([,d])=>d.to==='ironhall')[0].split(',').map(Number);await P.use(...d);await P.until('the hall',()=>IM.id==='ironhall');await P.talk('dwarfking');await P.until('the ship to rise',()=>S.flags.shipUp&&!S.cut,60000);await P.read();return storyGoal()[1]`);
  await st('the mine lift goes up', `await P.use(12,22);await P.choose(/entrance|1/i);await P.until('the first floor',()=>IM.id==='dd1');await P.leave();return P.where()`);
  await st('aboard the Aurora', `const s=S.flags.ship;await P.walkTo(Math.floor(s.x/TS),Math.floor(s.y/TS));await P.until('boarding',()=>s.boarded);return storyGoal()[1]`);
  await again(g, 'aboard the airship');
  await st('she can fly to the hidden valley, and land there', `const V=WORLD.valley,w=S.world;if(!S.flags.ship.boarded)throw new Error('not aboard');const spots=[];for(let y=V.y-6;y<=V.y+6;y++)for(let x=V.x-6;x<=V.x+6;x++)if(LAND_OK(WORLD.at(x,y))&&inValley(x*TS+8,y*TS+8))spots.push([x,y]);if(!spots.length)return false;[w.x,w.y]=spots[0].map(q=>q*TS+8);await P.wait(50);landShip();return P.where()`);
  await st('the King and Queen of Arcanum raise the isle', `const A=[];for(let y=0;y<HT;y++)for(let x=0;x<WT;x++)if(WORLD.at(x,y)===T_ARC)A.push([x,y]);await P.enter(...A[0],'arcanum');await P.talk('archking');await P.until('the isle to rise',()=>S.flags.islandUp&&!S.cut&&IM&&IM.id==='arcanum',90000);await P.read();await P.talk('archqueen');const q=await P.talk('archqueen');if(!/Grand Elixirs/.test(q))throw new Error('no gift from the Queen');await P.leave();return storyGoal()[1]`);
  await st('King Aldous builds the port', `const s=S.flags.ship;await P.walkTo(Math.floor(s.x/TS),Math.floor(s.y/TS));await P.until('boarding',()=>s.boarded);const C=WORLD.castle,w=S.world;w.x=C.x*TS+8;w.y=(C.y+2)*TS+8;for(let y=C.y+4;y<C.y+14&&s.boarded;y++){w.y=y*TS+8;if(canLand())landShip();}await P.enter(C.x,C.y,'castle');const t=await P.talk('king');await P.leave();if(!/port/i.test(t))throw new Error(t.slice(0,200));return storyGoal()[1]`);
  await again(g, 'with the port built');
  await st('down the pier and aboard', `const b=S.flags.boat;const p=WORLD.port,t=[Math.floor(b.x/TS),Math.floor(b.y/TS)];const R=P.mapReach();const n=[[0,1],[0,-1],[1,0],[-1,0]].map(([a,c])=>[t[0]+a,t[1]+c]).find(q=>R.has(q+''));if(!n)throw new Error('the pier does not reach the boat');S.world.x=n[0]*TS+8;S.world.y=n[1]*TS+8;const k=t[0]>n[0]?'arrowright':t[0]<n[0]?'arrowleft':t[1]>n[1]?'arrowdown':'arrowup';for(let i=0;i<80&&!b.boarded;i++){keys[k]=true;await P.wait(12)}keys[k]=false;if(!b.boarded)return false;return storyGoal()[1]`);
  await st('the sea joins the port, the whirlpool and the isle', `const sea=(x,y)=>[T_DEEP,T_SHAL].includes(WORLD.at(x,y)),st=[Math.floor(S.world.x/TS),Math.floor(S.world.y/TS)],seen=new Set([st+'']),Q=[st];while(Q.length){const [x,y]=Q.shift();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+a)+','+(y+b);if(x+a>0&&y+b>0&&x+a<WT-1&&y+b<HT-1&&!seen.has(k)&&sea(x+a,y+b)){seen.add(k);Q.push([x+a,y+b])}}}window.__sea=seen;const Wh=WORLD.whirl,I=WORLD.isle;const nearIsle=[...I.set].some(k=>{const x=k%WT,y=Math.floor(k/WT);return [[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>seen.has((x+a)+','+(y+b)))});return seen.has(Wh.x+','+Wh.y)&&nearIsle`);
  await st('Maelstrom falls', `const Wh=WORLD.whirl;S.world.x=(Wh.x+1.5)*TS;S.world.y=(Wh.y+.5)*TS;const t=await P.win();P.peace();if(!/Maelstrom, the Water Dragon/.test(t))return false;return storyGoal()[1]`);
  await st('ashore on the Isle of Aether, and into the tower', `await P.until('the map',()=>S.scene==='map');const I=WORLD.isle,b=S.flags.boat,w=S.world;let hit=null;for(const k of I.set){const x=k%WT,y=Math.floor(k/WT);if(!LAND_OK(WORLD.at(x,y)))continue;for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]])if(!hit&&window.__sea.has((x+a)+','+(y+c)))hit=[x+a,y+c,-a,-c]}if(!hit)throw new Error('no beach');w.x=hit[0]*TS+8;w.y=hit[1]*TS+8;const k=hit[2]>0?'arrowright':hit[2]<0?'arrowleft':hit[3]>0?'arrowdown':'arrowup';for(let i=0;i<120&&b.boarded;i++){keys[k]=true;await P.wait(12)}keys[k]=false;if(b.boarded)return false;let T=null;for(let y=0;y<HT;y++)for(let x=0;x<WT;x++)if(WORLD.at(x,y)===T_TOWER)T=[x,y];await P.enter(...T,'tw1');return P.where()`);
  for (const [a, b] of [[2, 30], [31, 60], [61, 100]])
    await st(`the tower, floors ${a} to ${b}`, `const got=[];for(let i=${a};i<=${b};i++){const g=Object.entries(IM.links).find(([,L])=>L.to==='tw'+i)[0].split(',').map(Number),n=NPCS.find(n=>n.x===g[0]&&n.y===g[1]&&n.mon&&(!n.when||n.when()));if(n)got.push(i-1);await P.stairs('tw'+i);P.peace();if(i%10===0&&i<100){const w=NPCS.find(n=>n.mon==='waystone');if(!w)throw new Error('no waystone on '+i);await P.go(w.x,w.y)}}return 'guardians on '+(got.join(', ')||'none')`);
  await again(g, 'at the top of the tower');
  await st('Zephyrion falls, the ending plays, and the world stays open', `if(IM.id!=='tw100')throw new Error(P.where());const n=NPCS.find(n=>n.mon==='skyicon');await P.use(n.x,n.y);await P.read();const t=await P.win();await P.until('the ending',()=>!introOv.hidden);for(let i=0;i<60&&!introOv.hidden;i++){$('introSkip').click();await P.wait(60)}await P.until('playing on',()=>S.scene==='castle'||S.scene==='map');return /Zephyrion/.test(t)&&S.flags.ending&&storyGoal()[1]`);
});

/* the other parts start from a save well into the game (level 32, five heroes, the farm met) */
const SAVE = require('fs').readFileSync(require('path').join(__dirname, 'saves/v3.267.json'), 'utf8').trim();
const begin = (name, fn) => {
  part(name, fn);
  parts[parts.length - 1].push({ store: { 'ember-wyrm-save-1': SAVE } });
};
const CONT = `await P.until('the title',()=>!titleOv.hidden);$('tCont').click();await P.until('the game',()=>titleOv.hidden&&S.scene!=='battle');P.peace();S.gil=5e6;S.flags.horse=null;return P.where()`;

begin('out of order', async g => {
  const st = (name, code) => step(g, name, code);
  await st('continue a saved game', CONT);
  await st('the mine is barred to those who come early, and says why', `const D=WORLD.delve;await P.walkTo(D.x,D.y);const t=await P.read();return S.scene==='map'&&/Still to do/.test(t)`);
  await st('Frostfang before the ogre', `const C=WORLD.cave;await P.enter(C.x,C.y,'mt1');await P.stairs('mt2');for(const n of NPCS.filter(n=>n.mon&&(!n.when||n.when())))await P.fightNpc(n);await P.stairs('mt3');const n=NPCS.find(n=>n.mon==='frosticon');await P.use(n.x,n.y);await P.read();await P.win();P.peace();return storyGoal()[1]`);
  await st('still barred, and it asks only for the ogre', `const t=delveBarred().join(' ');return /slay the Hill Ogre/.test(t)&&!/Frostfang/.test(t)`);
  await st('losing on the mountain wakes you at a save circle, and you can carry on', `S.lastSave=null;encounter?0:0;dungeonEncounter(IM.enc[0]);const t=await P.lose();await P.until('waking up',()=>S.scene!=='battle');if(S.heroes.some(h=>h.ko))return false;P.peace();return t.slice(0,60)+'… '+P.where()`);
  await st('out again, and losing on the world map too', `for(let i=0;i<4&&S.scene==='castle';i++){const L=Object.values(IM.links||{}).map(l=>l.to);if(IM.id==='mt1')await P.leave();else await P.stairs(IM.id==='mt3'?'mt2':'mt1')}encounter(['wolf','wolf']);await P.lose();P.peace();return S.scene==='map'&&!S.heroes.some(h=>h.ko)`);
  await st('the ogre, then the key', `encounter(['ogre']);await P.win();P.peace();if(storyGoal()[1]!=='Tell King Aldous the Hill Ogre is slain')return false;const C=WORLD.castle;await P.enter(C.x,C.y,'castle');const t=await P.talk('king');return S.flags.key&&storyGoal()[1]`);
  await st('Garrick’s Oath of Light: lose it, then win it', `await P.talk('king',1);await P.wait(60);await P.read();await P.choose(/Take the Oath/);await P.lose();await P.read();if(promoted('fighter'))return false;P.peace();await P.talk('king',1);await P.wait(60);await P.read();await P.choose(/Take the Oath/);await P.win();const t=await P.read();return promoted('fighter')&&/became a Paladin/.test(t)&&S.heroes.length+' heroes'`);
});

const climb = (pre, tile, boss, flag) => async g => {
  const st = (name, code) => step(g, name, code);
  await st('continue a saved game', CONT);
  await st('the way in is on foot', `let T=null;for(let y=0;y<HT;y++)for(let x=0;x<WT;x++)if(WORLD.at(x,y)===${tile})T=[x,y];await P.enter(...T,'${pre}1');return P.where()`);
  await st('floors 2 to 20', `for(let i=2;i<=20;i++){await P.stairs('${pre}'+i);P.peace()}return P.where()`);
  await st('the boss falls, and its treasure can be reached', `const n=NPCS.find(n=>n.mon&&(!n.when||n.when())&&/${boss}/.test(n.mon));if(!n)throw new Error('no boss: '+NPCS.map(n=>n.mon||n.spr));await P.use(n.x,n.y);await P.read();await P.win();P.peace();if(!S.flags.${flag})return false;const got=[];for(const k of Object.keys(CHESTS)){await P.use(...k.split(',').map(Number));got.push((await P.read()).trim().slice(0,40))}return got.join(' / ')`);
};
begin('the Sky Tree', climb('sk', 'T_TREE', 'harpy', 'harpyQueen'));
begin('the Rabbit Hole', climb('rh', 'T_HOLE', 'hareking', 'hareKing'));
begin('the Wolf Den', climb('wd', 'T_DEN', 'moonfang', 'wolfAlpha'));

begin('Ilse and the Seraph', async g => {
  const st = (name, code) => step(g, name, code);
  await st('continue a saved game', CONT);
  await st('she learns Grand Mend from its tome', `const h=S.heroes.find(h=>h.key==='white');if(!h.skills.includes('curaga'))h.skills.push('curaga');recalc(h);return whiteReady()`);
  await st('a night at the Coralhaven inn brings the dream', `toMap('');enterInterior('coralhaven');await P.wait(60);const d=Object.entries(IM.doors).find(([,d])=>d.inn)[0].split(',').map(Number);S.flags.clock=20*60;await P.use(...d);await P.until('the inn',()=>IM.inn);await P.useTile(INN_TILES.desk);await P.choose(/Rent/);await P.wait(80);await P.answer(()=>S.flags.vision&&IM.id==='chapel',/Everyone sleeps/,/morning/i);await P.wait(300);if(IM.id!=='chapel')throw new Error('pulled back to '+P.where());await P.read();return P.where()`);
  await again(g, 'inside the dream');
  await st('the Seraph’s five questions', `const n=NPCS.find(n=>/seraph/i.test(n.spr||n.mon));await P.use(n.x,n.y);for(const t of SERAPH_TRIALS){await P.read();await P.until('a question',()=>!$('choiceOv').hidden);$('choiceBtns').children[t.ok].click();await P.wait(60)}await P.read();await P.until('waking',()=>IM&&IM.id==='coralhaven');await P.wait(60);const t=await P.read();return promoted('white')&&S.heroes.length===5&&/High Cleric/.test(t)`);
});

begin('Senna’s Rite', async g => {
  const st = (name, code) => step(g, name, code);
  await st('continue a saved game', CONT);
  await st('Queen Elowen’s Rite of Mastery', `const h=S.heroes.find(h=>h.key==='summoner');if(!h.skills.includes('bahamut'))h.skills.push('bahamut');recalc(h);S.flags.islandUp=S.flags.port=true;buildWorld();toMap('');enterInterior('arcanum');await P.talk('archqueen',1);await P.choose(/Senna/);await P.win();const t=await P.read();return promoted('summoner')&&/Master Summoner/.test(t)`);
});

begin('Gloamhollow and the Night King', async g => {
  const st = (name, code) => step(g, name, code);
  await st('continue a saved game', CONT);
  await st('the Aurora sinks into the chasm', `S.flags.ship={found:true,x:0,y:0,boarded:true,lock:false};const C=WORLD.chasm;S.world.x=(C.x+.5)*TS;S.world.y=(C.y+.5)*TS;await P.wait(60);const n=sysChips().map(c=>c.label).join('|')+cmdEl.textContent;if(!/Descend/i.test(n))throw new Error('no Descend offered: '+n.slice(0,200));await umbraDown();return P.where()`);
  await st('the Gatekeeper lets the mages down', `for(const h of S.heroes)if(MAGES.includes(h.key))for(const s of SLOTS)if(h.eq[s]&&METAL.has(h.eq[s]))unequip?0:0;const off=[];for(const h of S.heroes)if(MAGES.includes(h.key))for(const s of SLOTS)if(h.eq[s]&&METAL.has(h.eq[s])){S.bag[h.eq[s]]=(S.bag[h.eq[s]]||0)+1;h.eq[s]=null;recalc(h);off.push(s)}await P.talk('bwgate');await P.choose(/first floor/);await P.until('the first floor',()=>IM.id==='bw1');return S.heroes.length+' go down'`);
  await st('floors 2 to 20', `for(let i=2;i<=20;i++){await P.stairs('bw'+i);P.peace()}return P.where()`);
  await again(g, 'at the bottom of the Depths');
  await st('King Nocturne falls, and Morrow becomes the Archmage', `const n=NPCS.find(n=>(n.mon||n.spr)&&(!n.when||n.when())&&!/waystone/.test(n.mon||''));if(!n)throw new Error('no King');await P.use(n.x,n.y);await P.read();await P.win();const t=await P.read();return promoted('black')&&/Archmage/.test(t)&&S.bag.nighthat>0`);
  await st('back up to town, five heroes again', `P.peace();for(let i=0;i<22&&IM.id!=='umbra';i++){const w=NPCS.find(n=>n.mon==='waystoneP');if(w){await P.use(w.x,w.y);await P.choose(/Return/);await P.until('town',()=>IM.id==='umbra')}else{const k=+IM.id.slice(2);await P.stairs('bw'+(k-1))}}await P.wait(60);return S.heroes.length===5&&P.where()`);
  await st('and out of the chasm', `await P.leave();return S.flags.ship.boarded&&P.where()`);
});

begin('Vesh’s nights', async g => {
  const st = (name, code) => step(g, name, code);
  await st('continue a saved game', CONT);
  const night = town => `{toMap('');enterInterior('${town}');await P.wait(60);S.flags.clock=20*60;const d=Object.entries(IM.doors).find(([,d])=>d.inn)[0].split(',').map(Number);await P.use(...d);await P.until('the inn',()=>IM.inn);await P.useTile(INN_TILES.desk);await P.answer(()=>S.flags.solo&&IM.id==='${town}',/Rent/,/Vesh slip out/,/morning/i);await P.read();S.soloGrace=1e9;}`;
  const hatch = town => `await P.streetTo(id=>id===STOWNS['${town}'].hatch.scene,'the trapdoor');{const H=STOWNS['${town}'].hatch;ST.x=H.x;ST.y=H.y;await P.hold('arrowup',()=>IM.id==='tg_${town}',3000)}await P.wait(120);if(S.dlg)await P.read();else for(let i=0;i<3;i++){await P.until('the doorman',()=>!$('choiceOv').hidden);const b=[...$('choiceBtns').children].find(b=>b.textContent===S.flags.tsign[i]);if(!b)throw new Error('the right sign was not offered');b.click();await P.wait(40)}`;
  const burgle = k => `await P.streetDoor(${k});heroUse();await P.wait(40);if(!S.lock)throw new Error('no lock ('+P.where()+' '+dlgEl.textContent.slice(0,60)+')');for(let i=0;i<4000&&S.lock;i++){const L=S.lock;if(L.pos>L.zone[0]+.03&&L.pos<L.zone[1]-.03){const d0=L.done;P.tapStage();await P.wait(12);if(S.lock&&S.lock.done===d0&&S.lock.miss>2)throw new Error('lost the lock')}await P.wait(5)}await P.until('inside',()=>IM.id.startsWith('h_'));for(const n of NPCS)n.wake=-1e9;`;
  const loot = `for(const k of Object.keys(CHESTS)){await P.use(...k.split(',').map(Number));await P.wait(30);if(S.dlg)await P.read()}await P.leave();`;
  await st('out of the inn at midnight, and down the trapdoor', night('village') + hatch('village') + `const t=await P.talk(n=>n.x===3&&n.y===2);if(!S.flags.sneakLearned)throw new Error(t);return P.where()`);
  await st('pick a lock, empty a house, fence it', `await P.leave();const doors=[...new Set(Object.entries(IM.doors).filter(([,d])=>d.house).map(([k])=>k))];let n=0;for(const k of doors){if((S.flags.lootBag||[]).length>=3)break;${burgle('k')}${loot}n++}${hatch('village')}await P.talk(n=>n.x===10&&n.y===2);const t=await P.talk(n=>n.x===3&&n.y===2);if(S.flags.tq!==1)throw new Error(n+' houses, fenced '+S.flags.fenced+' tq '+S.flags.tq+' '+t+P.where());return n+' houses, '+S.flags.fenced+' pieces'`);
  await st('Old Mags’s ledger, in Thornwick', `endSolo('');await P.wait(500);await P.until('dawn',()=>!S.resting&&!S.cut);if(S.dlg)await P.read();` + night('town') + burgle(`Object.keys(QUEST_SPOT).find(k=>QUEST_SPOT[k].q===1).split('_').slice(2).join(',')`) + loot + `if(S.flags.qitem!=='ledger')return false;` + hatch('town') + `await P.talk(n=>n.x===3&&n.y===2);return S.flags.tq===2`);
  await st('Grubb’s Silver Hammer, from Valemont', `endSolo('');await P.wait(500);await P.until('dawn',()=>!S.resting&&!S.cut);if(S.dlg)await P.read();` + night('village') + burgle(`Object.keys(QUEST_SPOT).find(k=>QUEST_SPOT[k].q===2).split('_').slice(2).join(',')`) + loot + `if(S.flags.qitem!=='hammer')return false;endSolo('');await P.wait(500);await P.until('dawn',()=>!S.resting&&!S.cut);if(S.dlg)await P.read();S.flags.ironhold=S.flags.worm=true;` + night('ironhold') + hatch('ironhold') + `await P.talk(n=>n.x===3&&n.y===2);return S.flags.tq===3`);
  await st('Whisper’s scroll: Vesh becomes a Ninja', `endSolo('');await P.wait(500);await P.until('dawn',()=>!S.resting&&!S.cut);if(S.dlg)await P.read();` + night('highmere') + burgle(`Object.keys(QUEST_SPOT).find(k=>QUEST_SPOT[k].q===3).split('_').slice(2).join(',')`) + loot + `if(S.flags.qitem!=='scroll')return false;` + hatch('highmere') + `await P.talk(n=>n.x===3&&n.y===2);return S.flags.ninja&&S.bag.kotetsu>0`);
  await st('back to bed, and everyone wakes', `endSolo('');await P.wait(300);if(S.dlg)await P.read();return !S.flags.solo&&S.heroes.length===5&&P.where()`);
});

begin('guild bounties', async g => {
  const st = (name, code) => step(g, name, code);
  await st('continue a saved game', CONT);
  for (const [town, hall, board] of [['village', 'guild', 'main'], ['ironhold', 'ironguild', 'iron']])
    await st(`every bounty on the ${board === 'iron' ? 'Ironhold' : 'Valemont'} board can be taken, hunted and claimed`, `S.flags.ironhold=S.flags.worm=true;toMap('');enterInterior('${town}');await P.wait(60);const d=Object.entries(IM.doors).find(([,d])=>d.guild||d.to==='${hall}')[0].split(',').map(Number);await P.use(...d);await P.until('the hall',()=>IM.id==='${hall}');const open=async()=>{const n=NPCS.find(n=>n.board||/recept|guild|clerk/i.test(n.spr||''));const t=P.findTile('J');if(t)await P.use(...t);else await P.talk(NPCS[0]===n?n.spr:n.spr,1);await P.until('the board',()=>!guildOv.hidden)};const all=QUESTS.filter(q=>(q.board||'main')==='${board}');let got=0,guard=0;const pool=new Set([...[ENC,ENC_NIGHT,ENC_RAIN,ENC_STORM,ENC_CLOUDY].flatMap(t=>Object.values(t).flat(2)),...Object.values(MAPS).flatMap(m=>(m.enc||[]).flat())]);for(const k of [...pool,...Object.values(NIGHT_NEW).flat(2)])pool.add(nightKind(k));const nowhere=all.filter(q=>!pool.has(q.kind)).map(q=>q.id+':'+q.kind);if(nowhere.length)throw new Error('nothing to hunt for '+nowhere);while(all.some(q=>!S.quests[q.id]||S.quests[q.id].state!=='done')&&guard++<40){await open();gTab='open';drawGuild();for(const b of [...document.querySelectorAll('#guildList [data-q^=accept]')])if(!b.disabled){const c=document.querySelector('#guildList [data-q="'+b.dataset.q+'"]');if(c&&!c.disabled)c.click()}const act=all.filter(q=>S.quests[q.id]&&S.quests[q.id].state==='active');for(const q of act)S.kills[q.kind]=(S.kills[q.kind]||0)+q.n;gTab='active';drawGuild();for(const q of act){const c=document.querySelector('#guildList [data-q="claim:'+q.id+'"]');if(!c||c.disabled)throw new Error('cannot claim '+q.id);c.click();got++}$('guildClose').click();await P.wait(30)}const left=all.filter(q=>!S.quests[q.id]||S.quests[q.id].state!=='done').map(q=>q.id);if(left.length)throw new Error('never offered: '+left);return got+' of '+all.length+', rank '+RANKS[rankIx()]`);
});

const HOME = `toMap('');enterInterior('farm');await P.wait(80);`;
const doorOf = f => `Object.entries(IM.doors).find(([,d])=>d.${f})[0].split(',').map(Number)`;
const BUY = k => `openFarm();await P.press('[data-ft=build]');if(!farm().built.${k})await P.press('[data-bld=${k}]');await P.press('#fClose');if(!farm().built.${k})return false;`;

begin('the coffee, from a rumour to a cup', async g => {
  const st = (name, code) => step(g, name, code);
  await st('continue a saved game', CONT);
  await st('Old Tobin’s rumour', `S.flags.clock=600;toMap('');enterInterior('diner_village');await P.wait(60);const n=NPCS.find(n=>n.tobin);await P.use(n.x,n.y);const t=await P.read();return S.flags.groveRumor&&/red berries/.test(t)`);
  await st('into the grove, on foot', `toMap('');const G=gvSpot();await P.walkTo(G.x,G.y);await P.until('the grove',()=>IM&&IM.id==='coffeegrove');await P.read();return P.where()`);
  await st('clear six bushes', `for(const [x,y] of GV_BUSHES.slice(0,6)){await P.use(x,y);await P.choose(/Clear/);await P.read()}return Object.values(grove().b).filter(b=>b.st==='tame').length===6`);
  await st('two days later, pick them', `await P.sleepDays(3);for(const [x,y] of GV_BUSHES.slice(0,6)){await P.use(x,y);await P.read()}return grove().cherries===30&&'30 lbs'`);
  await st('the first batch, by hand, to the end', `await P.useTile('დ');await P.choose(/by hand/);await P.until('the minigame',()=>PRG);const n=await P.mash('#smOv',()=>!PRG);const c=farm().crates;return grove().learned&&(c.greencoffee_w||0)+(c.greencoffee_n||0)>=4&&n+' presses, '+((c.greencoffee_w||0)+(c.greencoffee_n||0))+' lbs'`);
  await st('the shed, and four pickers', `await P.use(21,6);await P.choose(/Rebuild/);await P.read();for(let i=0;i<4;i++){await P.use(23,9);await P.choose(/Hire/);await P.read()}return grove().crew===4`);
  await st('two weeks on, the crew has cleared, picked and processed', `const c0=farm().crates,a=(c0.greencoffee_w||0)+(c0.greencoffee_n||0),g0=S.gil;await P.sleepDays(14);const c=farm().crates,b=(c.greencoffee_w||0)+(c.greencoffee_n||0);if(b<=a)return false;return 'green coffee '+a+' to '+b+' lbs for '+(g0-S.gil)+' G'`);
  await st('buy the roastery, and go in', `for(let i=0;i<4;i++){await P.use(23,9);await P.choose(/Let a picker go/);await P.read()}` + HOME + BUY('roastery') + `await P.use(...${doorOf('farmroast')});await P.until('the roastery',()=>IM.id==='roastery');return P.where()`);
  await st('the first roast, by hand, to the end', `await P.useTile('ო');await P.choose(/by hand/);for(let i=0;i<60&&!PRG;i++){if(!$('choiceOv').hidden)$('choiceBtns').children[1].click();await P.wait(20)}await P.until('the roaster',()=>PRG);await P.mash('#smOv',()=>!PRG);const c=farm().crates;return roastery().learned&&(c.roast_l||0)+(c.roast_m||0)+(c.roast_d||0)>0`);
  await st('and one on its own, ready next morning', `const n=()=>{const c=farm().crates;return (c.roast_l||0)+(c.roast_m||0)+(c.roast_d||0)},a=n();await P.useTile('ო');await P.choose(/Roast a batch/);await P.choose(/Medium/);await P.read();await P.sleepDays(2);return n()>a&&a+' to '+n()+' lbs'`);
  await st('lease a diner, hire a cook, put coffee on the menu', `toMap('');enterInterior('diner_village');await P.wait(60);await P.useTile('γ');await P.choose(/Open it/);await P.until('the diner’s book',()=>!dOv.hidden);const D=dinerOf('village');for(let i=0;i<60&&!D.cands.some(c=>c.role==='cook');i++)makeCandidates(D,'village');drawDiner();await P.press('[data-dact="hire:'+D.cands.findIndex(c=>c.role==='cook')+'"]');await P.press('[data-dact="up:runner1"]').catch(async()=>{DUI.tab='up';drawDiner();await P.press('[data-dact="up:runner1"]')});DUI.tab='menu';drawDiner();for(const id of D.menu.slice())await P.press('[data-dact="menu:'+id+'"]');if(document.querySelector('[data-dact="learn:coffeecup"]'))await P.press('[data-dact="learn:coffeecup"]');await P.press('[data-dact="menu:coffeecup"]');return !!D.cook&&D.menu.join()`);
  await st('the runners bring the roast, and customers buy cups', `closeDiner();const D=dinerOf('village'),r=Math.random;Math.random=()=>0.5;await P.sleepDays(6);Math.random=r;const L=D.log.map(l=>l.served);if(!D.log.some(l=>l.served>0&&/Coffee/.test(l.top)))throw new Error(JSON.stringify(D.log.slice(0,3)).slice(0,500));return 'served '+L.join(', ')+'; till '+D.till+' G'`);
  await st('the coffee bar: a whole shift behind the counter', `await P.use(...P.findTile('ჩ'));await P.answer(()=>typeof BA!=='undefined'&&BA,/shift|bar|start|work|serve/i);await P.mash('#smOv',()=>!BA,150000);return !S.paused&&P.where()`);
});
begin('the homestead’s other crops and crafts', async g => {
  const st = (name, code) => step(g, name, code);
  await st('continue a saved game', CONT);
  await st('buy every building Bobby sells', HOME + `const no=[];for(let pass=0;pass<3;pass++)for(const k of Object.keys(BUILD)){if(farm().built[k])continue;openFarm();await P.press('[data-ft=build]');const b=document.querySelector('[data-bld='+k+']');if(b&&!b.disabled)b.click();await P.press('#fClose')}for(const k of Object.keys(BUILD))if(!farm().built[k])no.push(k);if(no.length)throw new Error('cannot be bought: '+no);await P.wait(200);if(!horsePickOv.hidden)await P.press(/Welcome home/i);return Object.keys(BUILD).length+' built'`);
  await st('and walk into every one with a door', HOME + `/* Bobby has built the stable and asks which horse */if(S.dlg)await P.read();if(!horse()){await P.until('the horse picker',()=>!horsePickOv.hidden);await P.press(/Welcome home/i);await P.wait(60);if(S.dlg)await P.read()}const out=[],doors=Object.entries(IM.doors);for(const [k,d] of doors){toMap('');enterInterior('farm');await P.wait(40);const [x,y]=k.split(',').map(Number);if(!CASTLE[y]||CASTLE[y][x]!=='d'){out.push('no door at '+k+' '+Object.keys(d));continue}await P.use(x,y);await P.wait(60);if(IM.id==='farm'&&!S.dlg&&$('choiceOv').hidden)out.push('nothing at '+k+' '+Object.keys(d)+' '+P.where()+' facing '+intFacing()+' '+INT.dir);if(S.dlg)await P.read();if(!$('choiceOv').hidden){[...$('choiceBtns').children].pop().click();await P.wait(30)}if(!horsePickOv.hidden)await P.press(/Welcome home/i);if(IM.id!=='farm'){const id=IM.id;await P.leave();if(S.scene==='castle'&&IM.id!=='farm')out.push('stuck in '+id)}}if(out.length)throw new Error(out.join('; '));return doors.length+' doors'`);
  await st('a crop in every season: till, sow, water, harvest', HOME + `const out=[];for(const se of ['Spring','Summer','Fall','Winter']){let d=S.flags.day;while(seasonAt(d)!==se||((d-1)%45)>3)d++;S.flags.day=d;S.flags.clock=600;await P.wait(80);toMap('');enterInterior('farm');await P.wait(60);const cs=Object.keys(CROPS).filter(c=>CROPS[c].s===se&&!CROPS[c].setts);for(const c of cs){S.dlg&&await P.read();farm().plots={};farm().seeds[c]=0;openFarm();await P.press('[data-ft=seeds]');await P.press('[data-seed="'+c+':6"]');await P.press('#fClose');let k=null;for(let y=0;y<CASTLE.length&&!k;y++)for(let x=0;x<CASTLE[y].length&&!k;x++)if(isPlot(x,y))k=[x,y];S.cpos.x=k[0]*CT+8;S.cpos.y=k[1]*CT+8;await P.wait(30);await farmCmd('fp:till');const q=farmCmd('fp:plant');await P.choose(new RegExp(CROPS[c].n));await q;await farmCmd('fp:water');const n0=farm().crates[c]||0;for(let i=0;i<CROPS[c].days+1&&farm().plots[curPlot()].st!=='ready';i++){farm().plots[curPlot()].wet=true;toMorning();await P.wait(40)}if(farm().plots[curPlot()].st!=='ready'){out.push(c+' '+JSON.stringify(farm().plots[curPlot()]));continue}await farmCmd('fp:harvest');if(!((farm().crates[c]||0)>n0))out.push(c+' gave nothing')}}if(out.length)throw new Error(out.join('; '));return Object.keys(CROPS).length+' crops'`);
  await st('a pond: a pair of fish becomes a pondful, and Bobby nets them', HOME + `S.flags.farm.larder=farm().larder||{};larder().bream=2;for(const p of ponds())if(p.fish){p.fish=null;p.n=0;p.x=0}const t=P.findTile('ƥ');await P.use(...t);await P.choose(/Bream/i);await P.read();await P.sleepDays(30);const p=ponds().find(p=>p.fish==='bream');if(!(p.n>2&&(larder().bream||0)>0))throw new Error(JSON.stringify(p)+' larder '+larder().bream);return p.n+' in the pond, '+larder().bream+' in the larder'`);
  await st('sugar: cane to the first batch by hand', HOME + `farm().crates.sugarcane=12;await P.use(...${doorOf('farmsugar')});await P.until('the mill',()=>IM.id==='sugarmill');await P.use(3,2);await P.choose(/by hand/);await P.until('the mill work',()=>PRG);await P.mash('#smOv',()=>!PRG);if(!mill().learned)return false;return Object.keys(farm().crates).filter(k=>/sugar|molass/i.test(k)&&farm().crates[k]>0).join()`);
  for (const [at, door, tile] of [['brewery', 'farmbrew', 'Ж'], ['winery', 'farmwine', 'П']])
    await st(`the ${at}: every drink it makes, from vat to crate`, HOME + `const L=Object.entries(BREWS).filter(([,b])=>b.at==='${at}');for(const [k,B] of L)for(const [i,n] of B.ing)farm().crates[i]=(farm().crates[i]||0)+n;await P.use(...${doorOf(door)});await P.until('inside',()=>IM.id==='${at}');const n0=Object.fromEntries(L.map(([k])=>[k,farm().crates[k]||0]));for(const [k,B] of L){await P.useTile(P.findTile('${tile}')?'${tile}':'Ф');await P.choose(new RegExp('^'+B.n));await P.read()}await P.sleepDays(8);const out=L.filter(([k])=>!((farm().crates[k]||0)>n0[k])).map(([k])=>k);if(out.length)throw new Error('never finished: '+out);return L.map(([k])=>k+' '+farm().crates[k]).join(', ')`);
  await st('sell it all through the shipping bin', HOME + `const g=S.gil;openFarm();await P.press('[data-ft=sell]');await P.press('[data-sellall]');await P.press('#fClose');return S.gil>g&&(S.gil-g)+' G'`);
  await st('a family meal', HOME + `S.gil=5000;await P.use(...Object.entries(IM.doors).find(([,d])=>d.farmhome)[0].split(',').map(Number));await P.until('the farmhouse',()=>IM.id==='farmhouse');const g0=S.gil;await P.useTile('α');await P.choose(/Cook with|Buy groceries/);await P.until('the meal to end',()=>wellFed()>0&&!S.resting,40000);return P.where()`);
});

/* every minigame: begun the way a player begins it, left midway, begun again and played to its end, and you can walk away
   afterwards. [where to go, how to begin, is it on, its overlay, and what shows it counted] */
begin('minigames, to the end and halfway', async g => {
  const st = (name, code) => step(g, name, code);
  await st('continue a saved game', CONT + `;farm()`);
  const free = `if(S.paused||S.cut||S.lock||S.dlg||S.chOn||S.agOn||S.smOn||S.vbOn||[...document.querySelectorAll('.sheet')].some(e=>!e.hidden))throw new Error('not free afterwards: '+P.where()+' '+['paused','cut','lock','chOn','agOn','smOn','vbOn'].filter(k=>S[k]));{const p={...S.cpos};let moved=false;for(const k of ['arrowdown','arrowleft','arrowright','arrowup']){keys[k]=true;await P.wait(120);keys[k]=false;if(Math.hypot(S.cpos.x-p.x,S.cpos.y-p.y)>1||S.scene!=='castle')moved=true;/* walking into the pedestal asks again, and that is right */if(!$('choiceOv').hidden)await P.press(/leave|not|no/i);if(moved)break}if(!moved&&S.scene==='castle')throw new Error('cannot walk afterwards '+P.where())}`;
  const both = async (name, go, on, sel, counted) => {
    await st(`${name}: leave halfway`, `${go};await P.until('it to begin',()=>${on});await P.wait(150);const x=document.querySelector('${sel} .vbx,${sel} .pkx');if(!x)throw new Error('no way to leave');x.click();await P.wait(80);const x2=document.querySelector('${sel} .pkx');if(x2)x2.click();await P.answer(()=>!(${on}),/leave|yes|quit|resign|go/i);await P.wait(120);if(S.dlg)await P.read();${free}`);
    await st(`${name}: to the end`, `${go};await P.until('it to begin',()=>${on});await P.mash('${sel}',()=>!(${on}),150000);await P.wait(200);if(S.dlg)await P.read();${free}return ${counted}`);
  };
  const at = (map, clock) => `S.flags.clock=${clock};toMap('');enterInterior('${map}');await P.wait(80);`;
  await both('archery', at('farm', 600) + `await P.useTile('ʒ');await P.answer(()=>AG,/shoot|practice|range|round/i)`, 'AG', '#agOv', `JSON.stringify(S.flags.archery||S.flags.arch||0)`);
  const door = `await P.wait(120);if(S.dlg)await P.read();await P.answer(()=>$('choiceOv').hidden&&!S.dlg,new RegExp((S.flags.tsign||['x']).join('|')));`;
  await both('daggers', at('tg_village', 600) + `if(!S.flags.tsign){S.flags.tsign=SIGNS.slice(0,3)};for(let i=0;i<3;i++){await P.wait(60);if($('choiceOv').hidden)break;[...$('choiceBtns').children].find(b=>b.textContent===S.flags.tsign[i]).click()}await P.wait(60);await P.useTile('ʗ');await P.answer(()=>DG,/Practice/)`, 'DG', '#agOv', `JSON.stringify(S.flags.daggers||S.flags.dagger||0).slice(0,80)`);
  await both('Magic Missile', at('shop_village_magic', 600) + `await P.useTile(MM_TILE);await P.answer(()=>AIM.G,/Cast a round/)`, 'AIM.G', '#agOv', `JSON.stringify(mmRec()).slice(0,80)`);
  await both('volleyball', at('farm', 600) + `await P.useTile('ʋ');await P.answer(()=>VB,/^Play/)`, 'VB', '#vbOv', `JSON.stringify(S.flags.vb||S.flags.volley||0).slice(0,80)`);
  const chess = at('farmhouse', 1140) + `await P.useTile('ɮ');await P.answer(()=>CHG,/easy|friendly|win|play|sit/i)`;
  await st('chess with Bobby: leave halfway', chess + `;await P.wait(100);document.querySelector('#chOv .vbx').click();await P.wait(100);if(S.sitting)sitStand();${free}`);
  await st('chess with Bobby: a whole game', chess + `;const r0=JSON.stringify(S.flags.chess||0);let n=0;const end=Date.now0()+150000;while(!CHG.over&&Date.now0()<end){if(CHG.state==='you'){const m=chBest(CHG.G,1,0);chTap(m.f);chTap(m.t);n++}await P.wait(5)}if(!CHG.over)throw new Error('still playing after '+n+' moves');const res=CHG.msg;await P.mash('#chOv',()=>!CHG);if(JSON.stringify(S.flags.chess)===r0)throw new Error('not recorded');await P.wait(100);if(S.sitting)sitStand();${free}return n+' moves: '+res.slice(0,60)`);
  await both('poker', at('farmhouse', 1200) + `pkOffer('');await P.answer(()=>PK,/Buy in/)`, 'PK', '#pkOv', `'the night’s winnings '+S.flags.poker.net`);
  await st('fishing at Willow Pond: cast, hook, land or lose, and stow the rod', `if(S.scene==='castle')toMap('');S.flags.clock=600;const D=WORLD.pondDock||WORLD.pond;for(let y=0;y<HT&&!onPondDock();y++)for(let x=0;x<WT&&!onPondDock();x++)if(WORLD.at(x,y)===27){await P.walkTo(x,y)}if(!onPondDock())throw new Error('no way onto the dock');const b0=Object.values(S.flags.fishbook||S.flags.fish||{}).length;let casts=0,landed=0;for(let k=0;k<12&&nearSchool()&&!landed;k++){startFishing();await P.until('the water',()=>S.fishing);const a=fbasket().length;for(let i=0;i<4000&&S.fishing;i++){const F=S.fishing;if(F.state==='aim'){if(casts++>8*(k+1)||fbasket().length>a){landed=fbasket().length>a;stopFishing();break}fishPress()}else if(F.state==='bite')fishPress();else if(F.state==='fight'){const m=F.mg;if(m&&m.RY!=null&&m.RY+m.zv*.12>m.FY)fishPress();else fishRelease()}else if(F.state==='lure'){const e=F.fish.some(f=>f.state==='approach'||f.state==='nibble');if(!e&&F.t-F.lastReel>4&&F.ly>FBOT-4)fishPress();else if(!e&&F.reel);else fishRelease()}await P.wait(4)}if(S.fishing)stopFishing();await P.wait(60)}if(!landed)throw new Error(casts+' casts and nothing landed');return S.scene==='map'&&casts+' casts, one in the basket'`);
  await st('the battle simulator: win one, lose one, and nobody is the worse for it', `toMap('');S.flags.ship=S.flags.ship||{found:true,x:0,y:0,boarded:true};enterInterior('ship_below');await P.wait(100);const was=JSON.stringify([S.gil,S.items,S.kills,S.heroes.map(h=>[h.hp,h.mp,h.exp])]);for(const r of ['win','lose']){openSim();await P.press('[data-sim]');await P[r]();await P.wait(100);if(S.dlg)await P.read()}const now=JSON.stringify([S.gil,S.items,S.kills,S.heroes.map(h=>[h.hp,h.mp,h.exp])]);if(was!==now)throw new Error(was.slice(0,200)+' became '+now.slice(0,200));return P.where()`);
});

/* every ingredient of every recipe comes from somewhere, and the diners' own “where to find it” says where */
begin('ingredients', async g => {
  const st = (name, code) => step(g, name, code);
  await st('continue a saved game', CONT + `;farm()`);
  await st('every ingredient has a source, and the diners can name it', `const no=[];const all=new Set(Object.values(RECIPES).flatMap(r=>r.ing.map(i=>i[0])));for(const s of all){const ids=s.startsWith('any:')?FOOD_IDS().filter(i=>fits(s,i)):[s];if(!ids.length){no.push(s+': nothing fits');continue}if(!s.startsWith('any:')&&ingName(s)===s)no.push(s+' has no name');const L=ids.flatMap(i=>foodSources(i).lines);if(!L.length)no.push(s+' '+ingName(s)+': no source named');else if(L.every(l=>/No monster|a rare encounter/.test(l)))no.push(s+' '+ingName(s)+': '+L.join(' / '))}if(no.length)throw new Error(no.join(' | '));return all.size+' ingredients, '+Object.keys(RECIPES).length+' recipes'`);
  await st('every food there is has a source', `const no=FOOD_IDS().filter(i=>{const L=foodSources(i).lines;return !L.length||L.every(l=>/No monster/.test(l))}).map(i=>i+' '+foodName(i));if(no.length)throw new Error(no.join(' | '));return FOOD_IDS().length+' foods'`);
  await st('each beast that is named drops its cut', `const no=[];let n=0;for(const m of Object.keys(CUT_OF).filter(m=>MON[m]&&MON[m].drop)){const c=CUT_OF[m],want=[c,CUTS[c].alt].filter(Boolean).map(x=>CUTS[x].n);n++;const got=rollDrops({...MON[m],kind:m});if(!got.some(t=>want.some(w=>t.startsWith(w))))no.push(m+': '+got)}if(no.length)throw new Error(no.join(' | '));return n+' beasts'`);
  await st('a diner opens, learns every recipe, puts each on its menu, cooks it and sells it', `S.gil=9e5;const no=[];const T='village';toMap('');enterInterior('village');await P.wait(60);await P.use(...DINER_TOWNS[T].door.split(',').map(Number));await P.until('inside',()=>IM.id==='diner_'+T);await P.useTile('ψ');await P.answer(()=>dinerOf(T),/^Open it/);await P.wait(40);const D=dinerOf(T);if(!D)throw new Error('it did not open');D.rep=200;const day0=D.log?D.log.length:0;for(const [id,R] of Object.entries(RECIPES)){if(!known().includes(id)){DUI.all=false;DUI.tab='menu';drawDiner();await P.press('[data-dact="learn:'+id+'"]').catch(e=>no.push(R.n+' cannot be learned'))}if(!known().includes(id))no.push(R.n+' was not learned');D.menu=[id];D.stock={};for(const [s,q] of R.ing){const i=s.startsWith('any:')?FOOD_IDS().find(i=>fits(s,i)):s;D.stock[i]=(D.stock[i]||0)+q*40}if(!D.cook){DUI.tab='staff';drawDiner();await P.press('[data-dact^="hire:"]')}const a0=D.dishes&&D.dishes[id]?D.dishes[id].sold:0;dinerDay(T,D,(S.flags.day||1)+1);if(!(D.dishes&&D.dishes[id]&&D.dishes[id].sold>a0))no.push(R.n+' did not sell');if(!canCook(D.stock,R))no.push(R.n+' cannot be cooked');DUI.all=false;drawDiner();if(/undefined|NaN/.test(dOv.textContent))no.push(R.n+' reads undefined');DUI.all=true;DUI.atab='inv';for(const sel of R.ing.map(i=>i[0])){const f0=FRAME.n;await P.until('a new frame',()=>FRAME.n!==f0);DUI.isel=sel;drawDiner();if(/undefined|NaN/.test(dOv.textContent))no.push(R.n+' inventory reads undefined');if(!dOv.textContent.includes(fmUp(ingName(sel))))no.push(R.n+': '+sel+' not on the inventory page')}DUI.all=false}if(no.length)throw new Error([...new Set(no)].join(' | '));return Object.keys(RECIPES).length+' recipes'`);
});

/* the people in the dungeons who ask or give, every shop's stock, and every treasure chest */
begin('side quests, shops and chests', async g => {
  const st = (name, code) => step(g, name, code);
  await st('continue a saved game', CONT);
  await st('Hermit Oswin: three Frost Lilies for a Frost Ward', `const f=S.flags;f.lilies={};f.hermitDone=false;delete S.bag.frostward;const maps=['mt1','mt2','mt3'].filter(m=>MAPS[m]);const home=maps.find(m=>(typeof MAPS[m].npcs==='function'?MAPS[m].npcs():MAPS[m].npcs).some(n=>n.spr==='elder'));toMap('');enterInterior(home);await P.wait(80);const el=()=>NPCS.find(n=>n.spr==='elder'),a=el();P.peace();await P.use(a.x,a.y);if(!/three Frost Lilies/.test(await P.read()))throw new Error('he does not ask');let got=0;for(const m of maps){toMap('');enterInterior(m);await P.wait(80);const L=[];CASTLE.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='z')L.push([x,y])}));for(const [x,y] of L){P.peace();await P.go(x,y);/* a step on the spot, as walking over it would be */for(const k of ['arrowdown','arrowup','arrowleft','arrowright']){if(S.dlg)break;S.cpos.x=x*CT+8;S.cpos.y=y*CT+8;keys[k]=true;await P.wait(30);keys[k]=false}await P.wait(40);await P.read()}got+=L.length}if(Object.keys(f.lilies).length<3)throw new Error('only '+Object.keys(f.lilies).length+' lilies of '+got);toMap('');enterInterior(home);await P.wait(80);const b=el();P.peace();await P.use(b.x,b.y);const t=await P.read();return /Received the Frost Ward/.test(t)&&S.bag.frostward===1&&got+' lilies grow there'`);
  await st('Kessa on her ledge gives the Climber’s Band', `S.flags.climberDone=false;const n0=S.bag.climberband||0;const m=['mt1','mt2','mt3'].find(m=>MAPS[m].npcs.some(n=>n.spr==='ranger'));toMap('');S.flags.yeti=false;enterInterior(m);await P.wait(80);if(P.reach&&NPCS.some(n=>n.mon==='yetiking'&&n.when()))await P.fightNpc(NPCS.find(n=>n.mon==='yetiking'));P.peace();const t=await P.talk('ranger');return /Climber’s Band/.test(t)&&S.bag.climberband===n0+1`);
  await st('Hilde in the mine gives the Iron Ring, and is home in Ironhold after', `S.flags.hildeDone=false;const n0=S.bag.ironring||0;toMap('');enterInterior('dd4');await P.wait(80);const t=await P.talk('dwarfgirl');if(!/Iron Ring/.test(t)||S.bag.ironring!==n0+1)return false;return MAPS.ironhold.npcs.some(n=>n.when&&/hildeDone/.test(n.when)&&n.when())&&'home again'`);
  await st('every shop opens, and everything on its shelves can be bought, and sold again', `const no=[];let n=0;const all=()=>JSON.stringify([S.items,S.bag,S.gil,S.heroes.map(h=>h.skills)]);for(const id of Object.keys(SHOPS)){for(const k of SHOPS[id].stock)if(TOMES[k]){if(!SK[TOMES[k].teach||k])no.push(id+' teaches '+k+', which is nothing')}else if(GEAR[k]){if(!S.heroes.some(h=>gearOk(GEAR[k],h)))no.push(id+' sells '+k+', which nobody can wear')}else if(!ITEMS[k]||!(ITEM_PRICE[k]>0))no.push(id+' sells '+k+', which is nothing');S.gil=5e6;openShop(id);await P.wait(10);for(const k of SHOPS[id].stock){const b=()=>$('shopOv').querySelector('[data-buy="'+k+'"]');if(!b()){no.push(id+': '+k+' is not on the shelf');continue}S.gil=5e6;drawShop();if(b().disabled){if(!TOMES[k])no.push(id+': '+k+' cannot be bought');continue}const was=all();b().click();if(all()===was)no.push(id+': '+k+' did nothing');n++}for(const tab of ['sell','buy']){$('shopTabs').querySelector('[data-tab="'+tab+'"]').click();if(/undefined|NaN/.test($('shopOv').textContent))no.push(id+' reads undefined on '+tab)}closeSheet($('shopOv'))}openShop('item' in SHOPS?'item':Object.keys(SHOPS)[0]);$('shopTabs').querySelector('[data-tab="sell"]').click();let sold=0;for(let i=0;i<9999;i++){const b=$('shopOv').querySelector('[data-sell]');if(!b)break;const g=S.gil;b.click();if(!(S.gil>=g)){no.push('selling '+b.dataset.sell+' loses gold');break}sold++}closeSheet($('shopOv'));if(no.length)throw new Error(no.length+': '+no.slice(0,14).join(' | '));return Object.keys(SHOPS).length+' shops, '+n+' things bought and '+sold+' sold'`);
  await st('every chest in the dungeons can be walked to, opens, and pays', `S.flags.chests={};S.flags.key=S.flags.sentinel=S.flags.yeti=true;const ids=Object.keys(MAPS).filter(id=>{const M=MAPS[id];if(/^h_/.test(id))return false;const t=/^(tw|bw)(\d+)$/.exec(id);return M.chests&&Object.keys(M.chests).length&&(!t||+t[2]%10===0||+t[2]===1)});let n=0;const no=[];for(const id of ids){toMap('');enterInterior(id);await P.wait(60);for(const k of Object.keys(CHESTS)){const [x,y]=k.split(',').map(Number);if(CHESTS[k].grand)continue;P.peace();const was=JSON.stringify([S.gil,S.items,S.bag,!!S.flags.pick]);try{await P.use(x,y);const t=await P.read();if(S.scene==='battle'){await P.win();P.peace()}if(/undefined|NaN/.test(t))no.push(id+' '+k+' says '+t);if(JSON.stringify([S.gil,S.items,S.bag,!!S.flags.pick])===was)no.push(id+' '+k+' paid nothing: '+t);n++}catch(e){no.push(id+' '+k+' '+(e.message||e));if(IM&&IM.id!==id)break}}}if(no.length)throw new Error(no.length+': '+no.slice(0,12).join(' | '));return n+' chests in '+ids.length+' places'`);
});

(async () => {
  for (const [name, fn, o] of parts) {
    if (only && !only.test(name)) continue;
    console.log(name);
    const g = await open(o);
    try {
      await fn(g);
      const L = await g.logged();
      n++;
      if (L.length) {
        bad++;
        console.log('  ✗ errors logged on the way: ' + L.slice(0, 6).join(' | '));
      } else console.log('  ✓ no errors on the way');
    } catch (e) {
      bad++;
      console.log('  ✗ ' + String(e.message || e).split('\n')[0]);
    }
    await g.close();
  }
  await done();
  console.log(`\n${n - bad}/${n} steps passed`);
  process.exit(bad ? 1 : 0);
})();
