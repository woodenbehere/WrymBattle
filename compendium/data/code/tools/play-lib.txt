/* What the play-through tests share (tools/play-check.js): a browser page with the game in it and its clock sped up, and
   a player inside the page who may only do what a real one can. They walk (every step is checked for a way through),
   face things, press Use, tap the choices offered and win battles; they never set a story flag. */
const fs = require('fs'),
  path = require('path');
let pw;
try {
  pw = require('playwright');
} catch (e) {
  pw = require('playwright-core');
}
const ROOT = path.resolve(__dirname, '..');
const CHROME = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const src = fs.readFileSync(process.env.GAME || path.join(ROOT, 'index.html'), 'utf8'),
  cut = src.lastIndexOf('})();');

/* the game's clocks, `K` times faster: performance.now, Date.now, timers and animation frames */
const FAST = K => {
  const now = performance.now.bind(performance),
    st = window.setTimeout.bind(window),
    si = window.setInterval.bind(window),
    raf = window.requestAnimationFrame.bind(window),
    D0 = Date.now(),
    d = Date.now.bind(Date);
  performance.now = () => now() * K;
  Date.now = () => D0 + (d() - D0) * K;
  window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / K, ...a);
  window.setInterval = (f, ms, ...a) => si(f, Math.max(4, (ms || 0) / K), ...a);
  window.requestAnimationFrame = f => raf(() => f(performance.now()));
  window.__sleep = ms => new Promise(ok => st(ok, ms));
};

/* the player; runs inside the game's own scope */
function PLAYER() {
  const wait = window.__sleep;
  const until = async (what, f, ms = 20000) => {
    const end = Date.now0() + ms;
    for (;;) {
      const v = f();
      if (v) return v;
      if (Date.now0() > end) throw new Error('waited too long for: ' + what + ' (' + P.where() + ')');
      await wait(15);
    }
  };
  const visible = el => el && !el.hidden && el.getClientRects().length > 0;
  const near4 = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  const flood = (sx, sy, ok) => {
    const seen = new Map([[sx + ',' + sy, null]]),
      Q = [[sx, sy]];
    while (Q.length) {
      const [x, y] = Q.shift();
      for (const [a, b] of near4) {
        const k = x + a + ',' + (y + b);
        if (!seen.has(k) && ok(x + a, y + b)) {
          seen.set(k, [x, y]);
          Q.push([x + a, y + b]);
        }
      }
    }
    return seen;
  };
  const tile = () => [Math.floor(S.cpos.x / CT), Math.floor(S.cpos.y / CT)];
  const P = {
    log: [],
    until,
    wait,
    where: () =>
      `${S.scene}${S.scene === 'castle' && IM ? ' ' + IM.id + ' @' + tile() : S.scene === 'map' ? ' @' + Math.floor(S.world.x / TS) + ',' + Math.floor(S.world.y / TS) : ''}${S.dlg ? ' talking' : ''}${S.cut ? ' cut scene' : ''}${S.paused ? ' paused' : ''}${S.lock ? ' at a lock' : ''}${[...document.querySelectorAll('.sheet')].filter(e => !e.hidden).map(e => ' #' + e.id + (e.id === 'choiceOv' ? ' "' + $('choiceText').textContent.slice(0, 90) + '"' : '')).join('')}`,
    /* read a conversation to its end; returns what was said */
    async read() {
      let out = '';
      for (let i = 0; i < 80; i++) {
        if (!S.dlg) {
          await wait(20);
          if (!S.dlg) break;
        }
        out += ' ' + dlgEl.textContent;
        advanceDlg();
        await wait(6);
      }
      return out;
    },
    /* tap an answer, by what it says */
    async choose(re) {
      const box = await until('a choice like ' + re, () => visible($('choiceOv')) && $('choiceBtns'));
      const b = [...box.children].find(q => re.test(q.textContent));
      if (!b) throw new Error('no answer like ' + re + ' in: ' + [...box.children].map(q => q.textContent).join(' / '));
      const q = $('choiceText').textContent;
      b.click();
      await wait(25);
      return q;
    },
    /* ---- town streets: scenes joined left, right and out of the bottom ---- */
    street: () => stActive(),
    async hold(k, f, ms = 12000) {
      const end = Date.now0() + ms;
      while (!f() && Date.now0() < end) {
        keys[k] = true;
        await wait(10);
      }
      keys[k] = false;
      if (!f()) throw new Error('walking ' + k + ' got nowhere (' + P.where() + ' ' + ST.scene + ' ' + ST.x + ',' + ST.y + ')');
    },
    /* which way to go from this scene to one that passes the test */
    streetWay(ok) {
      const seen = new Map([[ST.scene, []]]),
        Q = [ST.scene];
      while (Q.length) {
        const a = Q.shift();
        if (ok(a)) return seen.get(a);
        for (const side of ['left', 'right', 'bottom']) {
          const b = ST_SCENES[a][side];
          if (b && ST_SCENES[b] && !seen.has(b)) {
            seen.set(b, [...seen.get(a), [side, b]]);
            Q.push(b);
          }
        }
      }
      return null;
    },
    async streetTo(ok, what) {
      const way = P.streetWay(ok);
      if (!way) throw new Error('no street leads to ' + what + ' (' + P.where() + ')');
      for (const [side, to] of way) await P.off(side, () => ST.scene === to);
    },
    /* walk off one side of the scene */
    async off(side, f) {
      if (side === 'left') ST.x = 14;
      if (side === 'right') ST.x = W - 14;
      if (side === 'bottom') {
        ST.x = 128;
        ST.y = ST_BOT - 4;
      }
      await P.hold({ left: 'arrowleft', right: 'arrowright', bottom: 'arrowdown' }[side], f);
    },
    async streetDoor(k) {
      const has = id => ST_SCENES[id].doors.find(d => d.k === k);
      await P.streetTo(has, 'the door ' + k);
      ST.x = has(ST.scene).x;
      ST.y = ST_FLOOR + 6;
    },
    async streetLink(to) {
      const e = Object.entries(IM.links || {}).find(([, L]) => L.to === to),
        side = id => ['left', 'right', 'bottom'].find(q => ST_SCENES[id][q] === 'link:' + e[0]);
      await P.streetTo(side, 'the way to ' + to);
      await P.off(side(ST.scene), () => !IM || IM.id === to);
    },
    /* answer whatever is asked until `f` is true, choosing by the first pattern that matches */
    async answer(f, ...res) {
      for (let i = 0; i < 400 && !f(); i++) {
        if (S.dlg) await P.read();
        else if (visible($('choiceOv'))) {
          const B = [...$('choiceBtns').children],
            b = res.map(re => B.find(q => re.test(q.textContent))).find(Boolean);
          if (!b) throw new Error('asked: ' + $('choiceText').textContent + ' [' + B.map(q => q.textContent).join(' / ') + ']');
          b.click();
        }
        await wait(25);
      }
      if (!f()) throw new Error('the questions led nowhere (' + P.where() + ')');
    },
    /* every tile you can walk to from here */
    reach: () => flood(...tile(), (x, y) => cwalk(x * CT + 8, y * CT + 8)),
    /* walk to a tile, or to beside it if it's solid, and face it */
    async go(x, y) {
      if (S.dlg && !S.cut) await P.read(); /* news from Bobby, a greeting */
      await until('being free to walk', () => S.scene === 'castle' && !S.cut && !S.lock && !S.dlg);
      let c = [];
      /* (somebody may be standing in the way for a moment) */
      for (let i = 0; i < 80 && !c.length; i++) {
        if (i) await wait(40);
        const R = P.reach();
        if (R.has(x + ',' + y)) c.push([x, y]);
        for (const [a, b] of near4) if (R.has(x + a + ',' + (y + b))) c.push([x + a, y + b]);
      }
      if (!c.length) throw new Error(`can't walk to ${x},${y} '${CASTLE[y] && CASTLE[y][x]}' (${P.where()})`);
      const [cx, cy] = c[0];
      S.cpos.x = cx * CT + 8;
      S.cpos.y = cy * CT + 8;
      INT.dir = [Math.sign(x - cx), Math.sign(y - cy)];
      if (!INT.dir[0] && !INT.dir[1]) INT.dir = [0, 1];
      return c[0];
    },
    /* go to a thing and press Use */
    async use(x, y) {
      if (P.street()) {
        if (S.dlg && !S.cut) await P.read();
        await until('being free to walk', () => !S.cut && !S.lock && !S.dlg);
        const n = NPCS.find(q => q.x === x && q.y === y && (!q.when || q.when()));
        if (n && n.spr) {
          /* the townsfolk walk about: go to where this one is */
          await P.streetTo(id => id === stSceneOf(IM.id, n), n.spr);
          const f = stFolk().find(q => q.npc === n);
          if (!f) throw new Error(n.spr + ' is not in the street (' + P.where() + ')');
          ST.x = f.x;
          ST.y = f.y;
        } else if (n) {
          const at = id => (ST_FIXED[id] || []).find(q => q.has && q.has(n));
          await P.streetTo(at, n.mon);
          ST.x = at(ST.scene).x;
          ST.y = ST_FLOOR + 14;
        } else await P.streetDoor(x + ',' + y);
        heroUse();
        await wait(25);
        return;
      }
      await P.go(x, y);
      if (!canUse(x, y)) throw new Error(`the Use button ignores ${x},${y} '${CASTLE[y][x]}' (${P.where()})`);
      heroUse();
      await wait(25);
    },
    findTile(ch) {
      const R = P.reach(),
        out = [];
      CASTLE.forEach((r, y) => [...r].forEach((c, x) => c === ch && out.push([x, y])));
      return out.find(([x, y]) => near4.some(([a, b]) => R.has(x + a + ',' + (y + b)))) || out[0];
    },
    async useTile(ch) {
      const t = P.findTile(ch);
      if (!t) throw new Error(`no '${ch}' in ${P.where()}`);
      await P.use(...t);
    },
    /* talk to someone, by their picture or a test */
    async talk(who, noRead) {
      const f = typeof who === 'function' ? who : n => n.spr === who || n.mon === who,
        n = NPCS.find(q => f(q) && (!q.when || q.when()));
      if (!n) throw new Error('nobody like ' + who + ' (' + P.where() + ')');
      n.wander = null;
      await P.use(n.x, n.y);
      return noRead ? '' : await P.read();
    },
    /* step onto a tile the way walking does: a key held for a moment */
    async step(x, y) {
      await P.go(x, y);
      S.cpos.x = x * CT + 8;
      S.cpos.y = y * CT + 8;
      S.pdist = S.cdist = 0;
      const k = CASTLE[y][x] === 'E' ? 'arrowdown' : 'arrowup',
        from = IM.id;
      keys[k] = true;
      for (let i = 0; i < 12 && S.scene === 'castle' && IM.id === from; i++) await wait(8);
      keys[k] = false;
    },
    /* take the stairs to a map */
    async stairs(to) {
      if (P.street()) return P.streetLink(to);
      const e = Object.entries(IM.links || {}).find(([, L]) => L.to === to);
      if (!e) throw new Error(`no way from ${IM.id} to ${to}`);
      const [x, y] = e[0].split(',').map(Number);
      const guard = NPCS.find(n => n.x === x && n.y === y && n.mon && (!n.when || n.when()));
      if (guard) await P.fightNpc(guard);
      await P.step(x, y);
      await until('the stairs to ' + to, () => IM.id === to);
    },
    async leave() {
      if (P.street()) {
        const side = id => ['left', 'right', 'bottom'].find(q => ST_SCENES[id][q] === 'leave');
        await P.streetTo(side, 'the way out of town');
        return P.off(side(ST.scene), () => S.scene === 'map');
      }
      const t = P.findTile('E'),
        from = IM.id;
      await P.step(...t);
      await until('leaving ' + from, () => S.scene === 'map' || IM.id !== from);
    },
    async fightNpc(n) {
      await P.use(n.x, n.y);
      await P.read();
      await P.win();
    },
    /* win the battle that has started, through the game's own ending of it */
    async win() {
      await until('a battle', () => S.scene === 'battle' && S.foes && S.foes.length && !S.over && !S.busy);
      for (let i = 0; i < 4 && !S.over; i++) {
        await until('a quiet moment', () => !S.busy || S.over);
        for (const f of S.foes) {
          f.hp = 0;
          f.dead = true;
        }
        afterAction();
        await wait(60);
        await until('the next phase', () => !S.busy || S.over, 30000);
      }
      await until('the result card', () => !$('over').hidden, 30000);
      const t = $('overT').textContent + ' ' + $('overP').textContent;
      $('again').click();
      await until('leaving the battle', () => S.scene !== 'battle' || visible(document.querySelector('.sheet:not([hidden])')), 30000);
      await wait(80);
      return t;
    },
    async lose() {
      await until('a battle', () => S.scene === 'battle' && !S.over && !S.busy);
      for (const h of S.heroes) {
        h.hp = 0;
        h.ko = true;
      }
      afterAction();
      await until('the result card', () => !$('over').hidden, 30000);
      const t = $('overT').textContent + ' ' + $('overP').textContent;
      $('again').click();
      await wait(120);
      return t;
    },
    /* ---- the world map ---- */
    mapReach: () => flood(Math.floor(S.world.x / TS), Math.floor(S.world.y / TS), (x, y) => x > 0 && y > 0 && x < WT && y < HT && walkable(x * TS + 8, y * TS + 8) && !ENTRANCES.has(WORLD.at(x, y))),
    /* walk to a place on the world map and in, if it's somewhere you enter */
    async walkTo(x, y) {
      await until('being on the world map', () => S.scene === 'map' && !S.cut && !S.dlg);
      const R = P.mapReach(),
        n = near4.map(([a, b]) => [x + a, y + b]).find(([a, b]) => R.has(a + ',' + b));
      if (!R.has(x + ',' + y) && !n) throw new Error(`no way on foot to ${x},${y} on the world map from ${P.where()}`);
      const w = S.world,
        [ax, ay] = n || [x, y];
      w.x = ax * TS + 8;
      w.y = ay * TS + 8;
      w.townLock = w.treeLock = w.dockLock = false;
      await wait(40);
      const k = x > ax ? 'arrowright' : x < ax ? 'arrowleft' : y > ay ? 'arrowdown' : 'arrowup';
      for (let i = 0; i < 60 && S.scene === 'map'; i++) {
        keys[k] = true;
        await wait(16);
        if (Math.floor(w.x / TS) === x && Math.floor(w.y / TS) === y && i > 40) break;
      }
      for (const q in keys) keys[q] = false;
      await wait(40);
    },
    async enter(x, y, id) {
      await P.walkTo(x, y);
      await until('entering ' + id, () => S.scene === 'castle' && IM.id === id);
    },
    /* press a button in the open sheet, by what it says or by its data attribute (a CSS selector) */
    async press(what) {
      const find = () => {
        const sh = [...document.querySelectorAll('.sheet')].filter(visible);
        for (const q of sh.reverse()) {
          const b = typeof what === 'string' ? q.querySelector(what) : [...q.querySelectorAll('button')].find(b => what.test(b.textContent) && visible(b));
          if (b) return b;
        }
      };
      const b = await until('a button like ' + what, find, 5000);
      if (b.disabled) throw new Error('the button is greyed out: ' + b.textContent + ' (' + P.where() + ')');
      b.click();
      await wait(30);
    },
    /* somebody who doesn't know the game, pressing things: taps, drags and buttons (never Leave) until `over()` */
    async mash(sel, over, ms = 120000) {
      const end = Date.now0() + ms,
        send = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0, clientX: x, clientY: y }));
      let n = 0;
      while (!over()) {
        if (Date.now0() > end) throw new Error('it never ends: ' + sel + ' (' + P.where() + ')');
        const w = document.querySelector(sel);
        if (!w) {
          await wait(20);
          continue;
        }
        const B = [...w.querySelectorAll('button')].filter(b => !b.disabled && visible(b) && !b.classList.contains('vbx') && !/leave|quit|✕|how|rules|help/i.test(b.textContent + (b.getAttribute('aria-label') || '')));
        const c = w.querySelector('canvas');
        if (B.length && (n % 3 === 0 || !c)) {
          const b = B[Math.floor(Math.random() * B.length)],
            r = b.getBoundingClientRect();
          send(b, 'pointerdown', r.x + 4, r.y + 4);
          await wait(8 + Math.random() * (b.dataset.h ? 260 : 40));
          send(b, 'pointerup', r.x + 4, r.y + 4);
          if (b.isConnected) b.click();
        } else if (c) {
          const r = c.getBoundingClientRect(),
            /* half the time, at something on the screen (a cherry, a bean, a stalk) */
            Q = Math.random() < 0.6 && PRG && PRG.s ? Object.values(PRG.s).filter(Array.isArray).flat().filter(q => q && q.x > 0 && q.y > 0 && !q.gone && !q.cut) : [],
            q = Q[Math.floor(Math.random() * Q.length)],
            x = r.x + r.width * (q ? q.x / 256 : 0.05 + Math.random() * 0.9),
            y = r.y + r.height * (q ? q.y / 144 : 0.05 + Math.random() * 0.9);
          const cap = c.setPointerCapture;
          c.setPointerCapture = () => {};
          send(c, 'pointerdown', x, y);
          for (let i = 0; i < 3; i++) {
            await wait(6);
            send(c, 'pointermove', x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 60);
          }
          await wait(Math.random() * 40);
          send(c, 'pointerup', x, y);
          c.setPointerCapture = cap;
        }
        n++;
        await wait(6);
      }
      return n;
    },
    /* a tap in the middle of the picture, as a finger does it */
    tapStage() {
      const r = cv.getBoundingClientRect(),
        o = { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 };
      cv.dispatchEvent(new PointerEvent('pointerdown', o));
      cv.dispatchEvent(new PointerEvent('pointerup', o));
      cv.dispatchEvent(new MouseEvent('click', o));
    },
    peace() {
      S.world.enc = false;
      for (const h of S.heroes) {
        h.ko = false;
        h.hp = h.maxhp;
        h.mp = h.maxmp;
      }
    },
    /* days go by the way they do when the party sleeps */
    async sleepDays(n) {
      for (let i = 0; i < n; i++) {
        toMorning();
        await wait(60);
        if (S.dlg) await P.read();
      }
    },
  };
  return P;
}

let browser, server, URL0;
async function open(o = {}) {
  if (!browser) {
    /* served from a web address, as players get it: Chrome doesn't always carry a loose file's storage over a reload, which
       looked like a lost save */
    const html = src.slice(0, cut) + 'window.__ev=c=>eval(c);\n' + src.slice(cut);
    server = require('http').createServer((q, r) => {
      /* the page, and the chess engine that the game reviews need */
      const eng = /^\/engine\/[\w.-]+$/.test(q.url) && path.join(ROOT, q.url),
        ok = q.url === '/' || (eng && fs.existsSync(eng)),
        type = !eng ? 'text/html; charset=utf-8' : /\.js$/.test(eng) ? 'text/javascript' : /\.wasm$/.test(eng) ? 'application/wasm' : 'text/plain';
      r.writeHead(ok ? 200 : 404, { 'content-type': type });
      r.end(!ok ? '' : eng ? fs.readFileSync(eng) : html);
    });
    await new Promise(f => server.listen(0, '127.0.0.1', f));
    URL0 = `http://127.0.0.1:${server.address().port}/`;
    browser = await pw.chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required'] });
  }
  const ctx = await browser.newContext({ viewport: { width: 960, height: 640 } }),
    page = await ctx.newPage(),
    errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => (Date.now0 = Date.now.bind(Date)));
  await page.addInitScript(FAST, o.speed || 12);
  if (o.store) await page.addInitScript(s => { for (const k in s) if (!localStorage.getItem(k)) localStorage.setItem(k, s[k]); }, o.store);
  const load = async () => {
    await page.goto(URL0);
    await page.waitForFunction(() => !!window.__ev, null, { timeout: 20000 });
    await page.waitForTimeout(400);
    await page.evaluate(f => window.__ev(`window.P=(${f})()`), PLAYER.toString());
  };
  await load();
  /* run code in the game's scope; it may await */
  const run = code => page.evaluate(c => window.__ev(`(async()=>{${c}\n})()`), code);
  const logged = async () => {
    const L = await run(`let L=[];try{L=JSON.parse(localStorage.getItem('dddErrLog')||'[]')}catch(e){}return L.map(r=>r.w+': '+r.m)`);
    return [...new Set([...errs, ...L])];
  };
  return { page, run, load, logged, errs, close: () => ctx.close() };
}
async function done() {
  if (browser) await browser.close();
  if (server) server.close();
}
module.exports = { open, done, ROOT };
