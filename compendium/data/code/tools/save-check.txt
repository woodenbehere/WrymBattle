#!/usr/bin/env node
/* Checks that nothing can cost a player their progress:
     - saves made by old versions (tools/saves/<version>.json, written by those versions themselves) still load
     - a damaged save falls back to its copies, is never overwritten, and slots never mix
     - an error in one frame doesn't stop the game
     - the service worker opens the game offline and on a slow connection, keeps the fonts, and leaves other apps' caches alone
   Usage:  node tools/save-check.js      Needs playwright (or playwright-core) and Chrome, like tools/smoke.js.
   Add a save here when the save format or a big system changes: play a little, then copy localStorage['ember-wyrm-save-1']. */
const fs = require('fs'),
  path = require('path'),
  http = require('http');
let pw;
try {
  pw = require('playwright');
} catch (e) {
  pw = require('playwright-core');
}
const ROOT = path.resolve(__dirname, '..'),
  SAVES = path.join(__dirname, 'saves');
const CHROME = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'),
  cut = html.lastIndexOf('})();');
const HOOKED = html.slice(0, cut) + 'window.__ev=c=>eval(c);\n' + html.slice(cut);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.css': 'text/css', '.wasm': 'application/wasm', '.tsv': 'text/plain', '.txt': 'text/plain' };
let delay = 0; /* how slowly the server answers for a page */
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p.replace(/^\/game\//, ''));
  if (!p.startsWith('/game/') || !f.startsWith(ROOT) || !fs.existsSync(f)) {
    r.writeHead(404);
    return r.end('not here');
  }
  const page = p === '/game/index.html';
  const send = () => {
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
    r.end(page ? HOOKED : fs.readFileSync(f));
  };
  page && delay ? setTimeout(send, delay) : send();
});
let n = 0,
  bad = 0;
const check = (name, ok, info) => {
  n++;
  if (!ok) bad++;
  console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : ': ' + JSON.stringify(info)}`);
};
const K = 'ember-wyrm-save-1';
(async () => {
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${server.address().port}/game/`;
  const browser = await pw.chromium.launch({ executablePath: CHROME });
  /* a page with these things in localStorage before the game starts; service workers off unless asked for */
  const open = async (store = {}, sw = false) => {
    const ctx = await browser.newContext({ viewport: { width: 960, height: 640 }, serviceWorkers: sw ? 'allow' : 'block' });
    await ctx.route(/fonts\.g/, r => r.abort());
    const p = await ctx.newPage();
    p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message));
    if (Object.keys(store).length) {
      await p.goto(url + 'manifest.webmanifest');
      await p.evaluate(s => Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)), store);
    }
    p.start = async () => {
      await p.goto(url);
      await p.waitForFunction(() => !!window.__ev, null, { timeout: 20000 });
      await p.waitForTimeout(400);
    };
    p.ev = c => p.evaluate(c => window.__ev(c), c);
    p.tap = id => p.evaluate(id => document.getElementById(id).click(), id);
    p.keys = () => p.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('ember-wyrm-save')).map(k => [k, localStorage.getItem(k)])));
    p.logged = () => p.ev(`JSON.stringify((window.__errs||[]).map(r=>r.w+' '+r.m))`);
    await p.start();
    return p;
  };
  const shut = p => p.context().close();
  const files = fs.readdirSync(SAVES).filter(f => f.endsWith('.json'));
  const text = f => fs.readFileSync(path.join(SAVES, f), 'utf8').trim();

  console.log('\nSaves made by old versions');
  for (const f of files) {
    const d = JSON.parse(text(f)),
      p = await open({ [K]: text(f) });
    await p.tap('tCont');
    await p.waitForTimeout(700);
    const s = JSON.parse(await p.ev(`JSON.stringify({gil:S.gil,pot:S.items.potion,day:S.flags.day,kills:S.kills,h:S.heroes.map(h=>({key:h.key,lv:h.lv,hp:h.hp,max:h.maxhp})),scene:S.scene,note:saveNote,cleared:!!S.cleared,title:!titleOv.hidden})`));
    const same = s.gil === d.gil && s.pot === d.items.potion && s.day === d.flags.day && s.kills.slime === d.kills.slime && s.h.length === d.heroes.length;
    /* saves from before the new experience curve (v3.161) are re-levelled on purpose */
    const levels = s.h.every((h, i) => h.hp > 0 && h.hp <= h.max && (d.flags.expMulV ? h.lv === d.heroes[i].lv : h.lv >= 10));
    await p.ev('saveGame();1');
    const again = await p.ev('loadSave()&&S.gil');
    const log = JSON.parse(await p.logged()).filter(x => /^(load|save|loop)/.test(x));
    check(f.replace('.json', ''), same && levels && !s.cleared && !s.title && !s.note && again === d.gil && !p.errs.length && !log.length, { s, again, errs: p.errs, log });
    await shut(p);
  }

  console.log('\nDamaged saves');
  const good = text(files[files.length - 1]),
    older = JSON.stringify({ ...JSON.parse(good), gil: 111 });
  for (const [name, raw] of Object.entries({ 'cut short': good.slice(0, -40), 'not a save at all': 'x{', 'heroes missing': JSON.stringify({ ...JSON.parse(good), heroes: null }), 'a hero missing': JSON.stringify({ ...JSON.parse(good), heroes: [null] }), 'looks fine, but breaks while loading': JSON.stringify({ ...JSON.parse(good), mode: 'wait', quests: {}, heroes: JSON.parse(good).heroes.map(h => ({ ...h, skills: 7 })) }) })) {
    const p = await open({ [K]: raw, [K + '-prev']: older, [K + '-good']: good });
    await p.tap('tCont');
    await p.waitForTimeout(900);
    const gil = await p.ev('S.gil'),
      note = await p.ev('saveNote'),
      k = await p.keys();
    check(`${name}: goes back to the copy, says so, and keeps the damaged one`, gil === 111 && /copy/.test(note) && k[K + '-bad'] === raw && JSON.parse(k[K]).gil === 111, { gil, note, bad: k[K + '-bad'] === raw });
    await shut(p);
  }
  {
    const raw = JSON.stringify({ ...JSON.parse(good), heroes: JSON.parse(good).heroes.map(h => ({ ...h, skills: 7 })) }),
      p = await open({ [K]: raw });
    const slot = await p.ev(`(()=>{try{return JSON.stringify(slotInfo(1))}catch(e){return 'threw'}})()`);
    const ok = await p.ev('loadSave()');
    await p.ev(`S.wyrmDone=true;S.scene='map';saveGame();1`);
    check('no copy to go back to: the half-loaded game is never saved over it', ok === false && (await p.keys())[K] === raw, { ok, slot });
    await p.ev(`useSlot(1);newGame(true);S.wyrmDone=true;toMap('');saveFresh=true;saveGame();1`);
    const p2 = await open({ [K]: good.slice(0, -40) });
    await p2.ev(`newGame();S.wyrmDone=true;toMap('');saveGame();1`);
    check('a new game started over an unreadable save keeps the old one aside', (await p2.keys())[K + '-bad'] === good.slice(0, -40), await p2.keys());
    await shut(p2);
    await shut(p);
  }

  console.log('\nCopies and slots');
  {
    const p = await open({ [K]: good });
    await p.tap('tCont');
    await p.waitForTimeout(400);
    check('a save that loads is kept as the known good copy', (await p.keys())[K + '-good'] === good, 0);
    await p.ev(`S.gil=222;saveGame();S.gil=333;saveGame();1`);
    let k = await p.keys();
    check('the copy from up to ten minutes ago is not replaced by every save', JSON.parse(k[K]).gil === 333 && JSON.parse(k[K + '-prev']).gil === JSON.parse(good).gil, { prev: JSON.parse(k[K + '-prev'] || '{}').gil });
    await p.ev(`savePrevAt-=11*60e3;S.gil=444;saveGame();1`);
    k = await p.keys();
    check('…and moves up after ten minutes', JSON.parse(k[K + '-prev']).gil === 333, JSON.parse(k[K + '-prev']).gil);
    await p.ev(`localStorage.setItem('ember-wyrm-save-2',${JSON.stringify(older)});localStorage.setItem('ember-wyrm-save-2-good',${JSON.stringify(older)});openSaves();1`);
    for (let i = 0; i < 2; i++) await p.evaluate(() => document.querySelector('[data-save="2"]').click());
    k = await p.keys();
    check('saving over another slot drops the copies of the game it held', JSON.parse(k['ember-wyrm-save-2']).gil === 444 && !k['ember-wyrm-save-2-good'] && !k['ember-wyrm-save-2-prev'], Object.keys(k));
    for (let i = 0; i < 3; i++) await p.evaluate(() => document.querySelector('[data-del="2"]').click());
    await p.waitForTimeout(200);
    check('a cleared slot stays empty', (await p.ev('slotInfo(2)')) === null && !Object.keys(await p.keys()).some(x => x.startsWith('ember-wyrm-save-2')), Object.keys(await p.keys()));
    /* storage full: the save itself still gets written */
    await p.ev(`useSlot(1);loadSave();1`);
    const full = await p.ev(`(()=>{const o=Storage.prototype.setItem;let room=false;const r=Storage.prototype.removeItem;Storage.prototype.removeItem=function(k){if(k.endsWith('-prev'))room=true;return r.call(this,k)};Storage.prototype.setItem=function(k,v){if(!room&&k===SAVE_KEY)throw new DOMException('full','QuotaExceededError');return o.call(this,k,v)};S.gil=555;saveGame();Storage.prototype.setItem=o;Storage.prototype.removeItem=r;return JSON.parse(localStorage.getItem(SAVE_KEY)).gil})()`);
    check('when storage is full, the copies make way for the save', full === 555, full);
    check('no uncaught errors', !p.errs.length, p.errs);
    await shut(p);
  }

  console.log('\nChoosing a save on the title');
  {
    const slots = { 1: 101, 2: 202, 3: 303 },
      store = Object.fromEntries(Object.entries(slots).map(([n, gil]) => ['ember-wyrm-save-' + n, JSON.stringify({ ...JSON.parse(good), gil, at: n === '2' ? 9e12 : 1e12 })])),
      words = p => p.evaluate(() => document.getElementById('tCont').textContent + ' / ' + document.getElementById('tStart').textContent),
      drag = async (p, d) => {
        const b = await p.locator('#tCont').boundingBox(),
          x = b.x + b.width / 2,
          y = b.y + b.height / 2;
        await p.mouse.move(x - d * 50, y);
        await p.mouse.down();
        await p.mouse.move(x + d * 50, y, { steps: 5 });
        await p.mouse.up();
        await p.waitForTimeout(80);
      };
    let p = await open(store);
    let w = await words(p);
    check('it opens on the latest save', /Slot 2 /.test(w) && /replacing slot 2/.test(w), w);
    await drag(p, -1);
    w = await words(p);
    check('a swipe turns to the next slot, and presses nothing', /Slot 3 /.test(w) && /replacing slot 3/.test(w) && !(await p.ev('titleOv.hidden')), w);
    await p.tap('tStart');
    w = await words(p);
    check('Start asks first, naming the slot', /Tap again: slot 3 /.test(w) && !(await p.ev('titleOv.hidden')), w);
    await drag(p, -1);
    w = await words(p);
    check('another swipe takes the question back', /Slot 1 /.test(w) && !/Tap again/.test(w), w);
    await p.tap('tCont');
    await p.waitForTimeout(500);
    const got = JSON.parse(await p.ev('JSON.stringify([titleOv.hidden,curSlot,S.gil])'));
    check('Continue loads the slot shown', got[0] && got[1] === 1 && got[2] === 101, got);
    check('no uncaught errors', !p.errs.length, p.errs);
    await shut(p);
    delete store['ember-wyrm-save-1'];
    p = await open(store);
    w = await words(p);
    check('with an empty slot, Start goes there unless you choose another', /Slot 2 /.test(w) && /New game in slot 1/.test(w), w);
    await drag(p, 1);
    await p.tap('tCont');
    w = await words(p);
    check('an empty slot has nothing to continue', /Slot 1 · Empty/.test(w) && !(await p.ev('titleOv.hidden')), w);
    await shut(p);
  }

  console.log('\nErrors while playing');
  for (const [name, code] of Object.entries({ 'one bad frame while drawing': `const o=drawWeather;drawWeather=()=>{drawWeather=o;ctx.save();ctx.globalAlpha=.1;ctx.beginPath();ctx.rect(0,0,1,1);ctx.clip();throw new Error('test')}`, 'one bad frame while updating': `const o=update;update=()=>{update=o;throw new Error('test')}`, 'a frame job that always fails': `FRAME_JOBS.push({label:'test',fn(){throw new Error('test')}})` })) {
    const p = await open({ [K]: good });
    await p.tap('tCont');
    await p.waitForTimeout(500);
    await p.ev(`S.paused=false;(()=>{${code}})();1`);
    await p.waitForTimeout(300);
    const a = await p.ev('S.t');
    await p.waitForTimeout(500);
    const b = await p.ev('S.t'),
      alpha = await p.ev('ctx.globalAlpha'),
      seen = await p.ev(`(()=>{const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,s=new Set();for(let i=0;i<d.length;i+=4004)s.add(d[i]+','+d[i+1]+','+d[i+2]);return s.size})()`);
    check(`${name}: the game carries on, and it's in the error log`, b > a && alpha === 1 && seen > 6 && /test/.test(await p.logged()), { moved: b - a, alpha, seen, log: await p.logged() });
    await shut(p);
  }

  console.log('\nOffline and slow connections');
  {
    const p = await open({}, true);
    await p.evaluate(() => navigator.serviceWorker.ready);
    /* another app on this site, and an older version of this game with a font in its cache */
    await p.evaluate(async () => {
      for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
      for (const k of await caches.keys()) await caches.delete(k);
      await (await caches.open('rosary-v9')).put('/rosary/', new Response('rosary'));
      const c = await caches.open('ember-wyrm-v3.1');
      await c.put('https://fonts.gstatic.com/test.woff2', new Response('font'));
    });
    await p.start();
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 10000 });
    await p.waitForTimeout(500);
    const c = await p.evaluate(async () => ({ keys: await caches.keys(), font: await (await caches.match('https://fonts.gstatic.com/test.woff2') || new Response('gone')).text() }));
    check('an update keeps the fonts and other apps’ caches, and clears the old version', c.keys.includes('rosary-v9') && !c.keys.includes('ember-wyrm-v3.1') && c.font === 'font', c);
    await p.goto(url + 'compendium/');
    await p.waitForTimeout(500);
    const kept = await p.evaluate(async () => {
      const k = (await caches.keys()).find(k => k.startsWith('ember-wyrm-v'));
      return (await (await (await caches.open(k)).match(new URL('../index.html', location.href))).text()).includes('id="verBtn"');
    });
    check('opening the compendium doesn’t replace the saved copy of the game', kept, kept);
    delay = 60000;
    let t = Date.now();
    await p.start();
    t = Date.now() - t;
    check(`a stalled connection opens the saved copy (${(t / 1000).toFixed(1)} s)`, t < 6500, t);
    delay = 0;
    await p.context().setOffline(true);
    await p.start();
    check('opens with no connection', (await p.ev('!!S')) === true, 0);
    await p.context().setOffline(false);
    /* the chess engine: a polite word without it, then kept for good once it has been fetched */
    const review = async m => {
      await p.ev(`chReview({w:'A',b:'B',date:'',day:1,you:'w',r:'1-0',m:'${m}'},null);1`);
      await p.waitForFunction(() => window.__ev(`(CHR&&CHR.done)||/internet/.test(chSheet.textContent)`), null, { timeout: 60000 });
      const r = await p.ev(`CHR&&CHR.done?CHR.J.map(j=>j.mark).join(' '):chSheet.textContent`);
      await p.ev('chClose();1');
      return r;
    };
    await p.context().setOffline(true);
    let r = await review('e4 e5 Qh5 Nf6');
    check('a chess review with no connection, before the engine was ever fetched, says so', /needs the internet/.test(r), r);
    await p.context().setOffline(false);
    r = await review('e4 e5 Qh5 Nf6');
    check('…and works once there is one', /^book book /.test(r), r);
    await p.context().setOffline(true);
    await p.start();
    r = await review('e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#');
    check('after that it works offline', /blun best$/.test(r), r);
    await p.context().setOffline(false);
    await p.evaluate(async () => (await caches.open('ember-wyrm-engine-0')).put('/x', new Response('x')));
    /* the update button: only this game's worker and caches */
    await p.evaluate(async () => (await caches.open('rosary-v9')).put('/x', new Response('x')));
    const nav = p.waitForNavigation({ timeout: 15000 });
    await p.tap('verBtn');
    await p.tap('verBtn');
    await nav;
    await p.waitForFunction(() => !!window.__ev, null, { timeout: 20000 });
    check('the update button leaves other apps’ caches alone', (await p.evaluate(() => caches.keys())).includes('rosary-v9'), await p.evaluate(() => caches.keys()));
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.waitForTimeout(500);
    const eng = (await p.evaluate(() => caches.keys())).filter(k => k.startsWith('ember-wyrm-engine-'));
    check('an update keeps the chess engine, and clears an older one', eng.length === 1 && eng[0] !== 'ember-wyrm-engine-0', eng);
    await shut(p);
  }
  await browser.close();
  server.closeAllConnections && server.closeAllConnections();
  server.close();
  console.log(`\n${n - bad}/${n} checks passed`);
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error(e);
  process.exit(2);
});
