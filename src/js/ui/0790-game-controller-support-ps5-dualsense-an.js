/* ---------- v3.98: game controller support (PS5 DualSense and any standard Bluetooth/USB gamepad) ----------
   Polls the Gamepad API every frame. The left stick walks with full analog direction; the D-pad and stick also move a gold
   focus ring around whatever is on top (a menu sheet, the battle commands, the touch ring, the title screen). ✕ confirms,
   ○ goes back, △/Options opens the command menu, L1/R1 flip tabs, R2/L2 or the right stick scroll long lists. */
const GP = {
  idx: null,
  prev: [],
  dir: null,
  next: 0,
  foc: null,
  panel: false,
  drive: false,
  fishSt: null,
  rumble: true,
  swap: false,
  name: '',
};
try {
  GP.rumble = localStorage.getItem('ew-gp-rumble') !== '0';
} catch (e) {
  errNote(e, 58);
}
const GB = {
  X: 0,
  O: 1,
  SQ: 2,
  TRI: 3,
  L1: 4,
  R1: 5,
  L2: 6,
  R2: 7,
  CREATE: 8,
  OPT: 9,
  L3: 10,
  R3: 11,
  UP: 12,
  DOWN: 13,
  LEFT: 14,
  RIGHT: 15,
};
function gpPad() {
  const L = navigator.getGamepads ? [...navigator.getGamepads()] : [];
  if (GP.idx != null && L[GP.idx] && L[GP.idx].connected) return L[GP.idx];
  const p = L.find(x => x && x.connected);
  if (p) GP.idx = p.index;
  return p || null;
}
function gpNice(id) {
  id = id || '';
  return /dualsense|054c.*0ce6|0ce6/i.test(id)
    ? 'PS5 DualSense'
    : /dualshock|054c/i.test(id)
      ? 'PlayStation controller'
      : /xbox|xinput|045e/i.test(id)
        ? 'Xbox controller'
        : /pro controller|057e/i.test(id)
          ? 'Switch Pro Controller'
          : 'Controller';
}
function gpRumble(ms, strong, weak) {
  const p = gpPad();
  if (!GP.rumble || !p || !p.vibrationActuator) return;
  try {
    const r = p.vibrationActuator.playEffect('dual-rumble', {
      duration: ms,
      strongMagnitude: strong,
      weakMagnitude: weak,
    });
    if (r && r.catch) r.catch(() => {});
  } catch (e) {
    errNote(e, 59);
  }
}
const gpVis = el => {
  if (!el || el.hidden) return false;
  const r = el.getClientRects();
  if (!r.length) return false;
  const b = r[0];
  if (b.width < 2 || b.height < 2) return false;
  const cs = getComputedStyle(el);
  return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity !== 0;
};
function gpItems(c) {
  return [
    ...c.querySelectorAll('button,input:not([type=hidden]),select,textarea,a[href],[tabindex]:not([tabindex="-1"])'),
  ].filter(e => !e.disabled && !e.closest('[hidden]') && gpVis(e));
}
// #region which part of the screen the controller is talking to right now
/* which part of the screen the controller is talking to right now */
function gpLayer() {
  if (!introOv.hidden) return { k: 'intro', el: introOv };
  if (S && S.dlg) return { k: 'dlg' };
  const sh = [...document.querySelectorAll('.sheet')].filter(x => !x.hidden && gpVis(x));
  if (sh.length) {
    const all = [...document.querySelectorAll('.sheet')];
    sh.sort(
      (a, b) =>
        (+getComputedStyle(b).zIndex || 0) - (+getComputedStyle(a).zIndex || 0) || all.indexOf(b) - all.indexOf(a)
    );
    return { k: 'sheet', el: sh[0] };
  }
  if (S && S.lock && S.scene === 'castle') return { k: 'lock' };
  if (!overEl.hidden && gpVis(overEl)) return { k: 'over', el: overEl };
  if (S && S.scene === 'battle' && S.menu && !S.over && (S.menu.view === 'foe' || S.menu.view === 'target'))
    return { k: 'aim' };
  if (!tRing.hidden && tRing.children.length) return { k: 'ring', el: tRing };
  if (!S) return { k: 'none' };
  if (S.scene === 'battle') return { k: 'battle', el: cmdEl };
  if (S.scene === 'fish') return { k: 'fish' };
  if (S.scene === 'town') return { k: 'panel', el: cmdEl };
  if (GP.panel && !TUI.on) return { k: 'panel', el: cmdEl };
  return { k: 'field' };
}
function gpFocus(el) {
  if (GP.foc && GP.foc !== el) GP.foc.classList.remove('gpf');
  GP.foc = el;
  if (!el) return;
  el.classList.add('gpf');
  try {
    el.focus({ preventScroll: true });
  } catch (e) {
    errNote(e, 60);
  }
  try {
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  } catch (e) {
    errNote(e, 61);
  }
}
function gpCur(L) {
  const a = document.activeElement;
  if (a && L.includes(a)) return a;
  return GP.foc && L.includes(GP.foc) ? GP.foc : null;
}
function gpDefault(L) {
  return (
    L.find(
      e =>
        !e.classList.contains('sheetX') &&
        !/tab/i.test((e.parentNode && e.parentNode.id + ' ' + e.parentNode.className) || '')
    ) || L[0]
  );
}
// #endregion
// #region spatial navigation: go to the nearest control in the pressed direction; wrap…
/* spatial navigation: go to the nearest control in the pressed direction; wrap around when the edge is reached */
function gpMove(c, dx, dy) {
  const L = gpItems(c);
  if (!L.length) return;
  const cur = gpCur(L);
  if (!cur) {
    gpFocus(gpDefault(L));
    return;
  }
  if (cur.matches('input[type=range]') && dx) {
    dx > 0 ? cur.stepUp() : cur.stepDown();
    cur.dispatchEvent(new Event('input', { bubbles: true }));
    cur.dispatchEvent(new Event('change', { bubbles: true }));
    return;
  }
  if (cur.tagName === 'SELECT' && dx) {
    const n = cur.selectedIndex + dx;
    if (n >= 0 && n < cur.options.length) {
      cur.selectedIndex = n;
      cur.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return;
  }
  const r = cur.getBoundingClientRect(),
    cx = r.left + r.width / 2,
    cy = r.top + r.height / 2;
  let best = null,
    bs = 1e9,
    far = null,
    fs = 1e9;
  for (const e of L) {
    if (e === cur) continue;
    const q = e.getBoundingClientRect(),
      vx = q.left + q.width / 2 - cx,
      vy = q.top + q.height / 2 - cy,
      along = vx * dx + vy * dy,
      perp = Math.abs(vx * dy - vy * dx);
    if (along > 4) {
      const s = along + perp * 2.2;
      if (s < bs) {
        bs = s;
        best = e;
      }
    } else if (along < -4 && perp < Math.max(40, (dx ? r.height : r.width) * 0.8)) {
      const s = along + perp * 0.5;
      if (s < fs) {
        fs = s;
        far = e;
      }
    }
  }
  const t = best || far;
  if (t) {
    gpFocus(t);
    gpRumble(18, 0, 0.12);
  }
}
// #endregion
// #region ○ / Back: close or step back in whatever is on top, the way the screen's own…
/* ○ / Back: close or step back in whatever is on top, the way the screen's own Back or ✕ would */
function gpBack(ly) {
  if (ly.k === 'intro') {
    introNext();
    return;
  }
  if (ly.k === 'dlg') {
    advanceDlg();
    return;
  }
  if (ly.k === 'ring') {
    const b = [...tRing.querySelectorAll('button')].find(x => /^‹/.test(x.textContent.trim()));
    if (b) b.click();
    else closeRing();
    return;
  }
  if (ly.k === 'lock') {
    mapCmd('pickstop');
    gpRumble(60, 0, 0.2);
    return;
  }
  if (ly.k === 'battle' || ly.k === 'aim') {
    GP.aimAll = false;
    const b = cmdEl.querySelector('[data-a="back"]');
    if (b && !b.disabled) b.click();
    return;
  }
  if (ly.k === 'panel') {
    GP.panel = false;
    if (GP.foc) GP.foc.classList.remove('gpf');
    if (cmdEl.contains(document.activeElement)) document.activeElement.blur();
    const b = cmdEl.querySelector('[data-a="back"],[data-a="leave"]');
    if (S.scene === 'town' && b) b.click();
    return;
  }
  if (ly.k === 'fish') {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    return;
  }
  if (ly.k !== 'sheet') return;
  const el = ly.el;
  if (el === titleOv) return;
  const before = el.innerHTML,
    hid = () => el.hidden;
  (document.activeElement && el.contains(document.activeElement) ? document.activeElement : window).dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
  );
  if (hid() || el.innerHTML !== before) return;
  const L = gpItems(el),
    back = L.find(b => /^\s*(‹|←|back\b|close\b|cancel\b|done\b|leave\b|not now\b|no\b)/i.test(b.textContent));
  if (back) {
    back.click();
    return;
  }
  const x = el.querySelector('.sheetX');
  if (x && gpVis(x)) x.click();
}
// #endregion
// #region ✕ / Confirm
/* ✕ / Confirm */
function gpOk(ly, down) {
  if (ly.k === 'fish') {
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { key: ' ', bubbles: true, cancelable: true }));
    return;
  }
  if (!down) return;
  if (ly.k === 'intro') {
    introNext();
    return;
  }
  if (ly.k === 'dlg') {
    advanceDlg();
    return;
  }
  if (ly.k === 'aim') {
    gpAimOk();
    return;
  }
  if (ly.k === 'lock') {
    gpPick();
    return;
  }
  if (ly.k === 'field') {
    if (S.lock && S.scene === 'castle') {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
      return;
    }
    gpMenu();
    return;
  }
  if (!ly.el) return;
  const L = gpItems(ly.el);
  if (!L.length) return;
  const cur = gpCur(L);
  if (!cur) {
    gpFocus(gpDefault(L));
    return;
  }
  if (cur.matches('input[type=text],input:not([type]),textarea')) {
    cur.focus();
    return;
  }
  gpRumble(30, 0, 0.25);
  cur.click();
  /* after a click the screen usually redraws: put the ring on the first control of whatever comes up next */
  setTimeout(() => {
    const n = gpLayer();
    if (!n.el) return;
    const M = gpItems(n.el);
    if (M.length && !gpCur(M)) gpFocus(gpDefault(M));
  }, 60);
}
// #endregion
// #region △ / Options: the command menu (touch ring next to the hero, or the command…
/* △ / Options: the command menu (touch ring next to the hero, or the command panel in classic view) */
function gpMenu() {
  if (!S || (S.scene !== 'map' && S.scene !== 'castle') || S.cut) return;
  if (TUI.on) {
    if (!tRing.hidden) {
      closeRing();
      return;
    }
    const r = cv.getBoundingClientRect(),
      z = S.zoom || 1,
      ps = S.scene === 'castle' && S.pScreen ? S.pScreen : { x: W / 2, y: (PY - 7 + ((z - 1) * H) / 2) / z };
    openSysRing(Math.min(innerWidth - 140, r.left + (ps.x / W) * r.width + 120), r.top + (ps.y / H) * r.height);
    setTimeout(() => {
      const L = gpItems(tRing);
      if (L.length) gpFocus(L[0]);
    }, 30);
    return;
  }
  GP.panel = !GP.panel;
  if (GP.panel) {
    kb = true;
    const L = gpItems(cmdEl);
    if (L.length) gpFocus(gpDefault(L));
  } else {
    if (GP.foc) GP.foc.classList.remove('gpf');
    document.activeElement && document.activeElement.blur();
  }
}
// #endregion
// #region L1 / R1: the tab row of the open sheet (Options, Equip, Journal, Diner...)
/* L1 / R1: the tab row of the open sheet (Options, Equip, Journal, Diner...) */
function gpTab(ly, d) {
  if (ly.k === 'battle' && S.readyQ && S.readyQ.length > 1) {
    const q = S.readyQ;
    if (d > 0) q.push(q.shift());
    else q.unshift(q.pop());
    openMenu(q[0]);
    return;
  }
  if (ly.k !== 'sheet') return;
  const groups = new Map();
  for (const b of gpItems(ly.el)) {
    const p = b.parentNode;
    if (!b.hasAttribute('aria-pressed') || !p || !/tab/i.test(p.id + ' ' + p.className)) continue;
    if (!groups.has(p)) groups.set(p, []);
    groups.get(p).push(b);
  }
  const T = [...groups.values()].find(g => g.length > 1);
  if (!T) return;
  const i = T.findIndex(b => b.getAttribute('aria-pressed') === 'true');
  T[(i + d + T.length) % T.length].click();
  gpRumble(25, 0, 0.2);
  setTimeout(() => {
    const n = gpLayer();
    if (n.el) {
      const M = gpItems(n.el);
      const on = M.find(
        b => b.getAttribute('aria-pressed') === 'true' && /tab/i.test(b.parentNode.id + ' ' + b.parentNode.className)
      );
      gpFocus(on || gpDefault(M));
    }
  }, 40);
}
function gpScroll(el, dy) {
  if (!el || !dy) return;
  let s = document.activeElement && el.contains(document.activeElement) ? document.activeElement : null;
  while (s && s !== el.parentNode) {
    if (s.scrollHeight > s.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(s).overflowY)) break;
    s = s.parentNode;
  }
  if (!s || s === el.parentNode)
    s = [...el.querySelectorAll('*')]
      .concat([el])
      .filter(x => x.scrollHeight > x.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(x).overflowY))
      .sort((a, b) => b.clientHeight - a.clientHeight)[0];
  if (s) s.scrollTop += dy;
}
function gpTick(now) {
  requestAnimationFrame(gpTick);
  const p = gpPad();
  if (!p || !S) return;
  const B = p.buttons.map(b => b.pressed || b.value > 0.5),
    was = GP.prev,
    hit = i => B[i] && !was[i],
    up = i => !B[i] && was[i];
  GP.prev = B;
  const ax = p.axes || [],
    lx = ax[0] || 0,
    ly0 = ax[1] || 0,
    ry = ax[3] || 0,
    any = B.some(x => x) || Math.hypot(lx, ly0) > 0.35 || Math.abs(ry) > 0.35;
  if (any && !document.body.classList.contains('gp')) {
    document.body.classList.add('gp');
    kb = true;
  }
  if (GP.listen) {
    gpListen(B, was);
    return;
  }
  const hitA = k => (GP.map[k] || []).some(hit),
    upA = k => (GP.map[k] || []).some(up) && !(GP.map[k] || []).some(i => B[i]),
    valA = k => Math.max(0, ...(GP.map[k] || []).map(i => (p.buttons[i] && p.buttons[i].value) || (B[i] ? 1 : 0)));
  const ly = gpLayer();
  /* walking: left stick (analog direction) or D-pad, only when nothing is open on top */
  if (ly.k === 'field' && !S.paused && !S.cut) {
    let vx = lx,
      vy = ly0;
    if (Math.hypot(vx, vy) < 0.28) {
      vx = (B[GB.RIGHT] ? 1 : 0) - (B[GB.LEFT] ? 1 : 0);
      vy = (B[GB.DOWN] ? 1 : 0) - (B[GB.UP] ? 1 : 0);
    }
    if (vx || vy) {
      steer = { x: vx * 40, y: vy * 40 };
      GP.drive = true;
    } else if (GP.drive) {
      steer = null;
      GP.drive = false;
    }
  } else if (GP.drive) {
    steer = null;
    GP.drive = false;
  }
  /* menus: D-pad or stick moves the focus ring, with key-repeat when held */
  if ((ly.el || ly.k === 'aim') && ly.k !== 'intro') {
    let d = null;
    if (B[GB.UP] || ly0 < -0.55) d = 'u';
    else if (B[GB.DOWN] || ly0 > 0.55) d = 'd';
    else if (B[GB.LEFT] || lx < -0.55) d = 'l';
    else if (B[GB.RIGHT] || lx > 0.55) d = 'r';
    if (d && (d !== GP.dir || now > GP.next)) {
      const first = d !== GP.dir;
      GP.next = now + (first ? 340 : 115);
      const v = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }[d];
      if (ly.k === 'aim') gpAim(v[0] + v[1]);
      else gpMove(ly.el, v[0], v[1]);
    }
    GP.dir = d;
  } else GP.dir = null;
  /* make sure something is highlighted as soon as a menu appears */
  if (ly.el && ly.k !== 'intro' && any) {
    const L = gpItems(ly.el);
    if (L.length && !gpCur(L)) gpFocus(gpDefault(L));
  }
  if (ly.k === 'aim') gpAimSync();
  if (ly.k === 'lock') gpLockTick(now);
  {
    const held = (GP.map.confirm || []).some(i => B[i]);
    if (!held) GP.holdT = 0;
    else if (!GP.holdT) GP.holdT = now;
    if (
      held &&
      now - GP.holdT > 320 &&
      S.scene === 'battle' &&
      !S.over &&
      S.menu &&
      (ly.k === 'battle' || ly.k === 'ring' || ly.k === 'aim')
    )
      gpAutoFight();
  }
  if (hitA('confirm')) gpOk(ly, true);
  if (upA('confirm')) gpOk(ly, false);
  if (hitA('back')) gpBack(ly);
  if (hitA('menu')) {
    if (ly.k === 'intro') introEnd();
    else if (ly.k === 'field' || ly.k === 'panel' || (ly.k === 'ring' && TUI.ring && TUI.ring.kind === 'sys')) gpMenu();
    else if (ly.k === 'sheet' && ly.el === optOv) gpBack(ly);
  }
  if (hitA('options') && ly.k !== 'intro' && ly.k !== 'dlg' && !(ly.k === 'sheet' && ly.el === titleOv)) {
    if (ly.k === 'sheet' && ly.el === optOv) gpBack(ly);
    else openOptions();
  }
  if (hitA('auto')) {
    if (S.scene === 'battle' && ly.k === 'battle') autoBtn.click();
    else if (ly.k === 'fish' && typeof fishReelIn === 'function') fishReelIn();
  }
  if (hitA('tabPrev')) gpTab(ly, -1);
  if (hitA('tabNext')) gpTab(ly, 1);
  if (hitA('bigmap') && S.scene === 'map' && typeof setBig === 'function')
    setBig(!document.body.classList.contains('bigmap'));
  for (const A of GP_ACTS) if (A.go && hitA(A.k)) gpQuick(A, ly);
  if (ly.el) {
    const sc = (Math.abs(ry) > 0.25 ? ry * 14 : 0) + valA('scrollDown') * 16 - valA('scrollUp') * 16;
    if (Math.abs(sc) > 1) gpScroll(ly.el, sc);
  }
  /* feel it: a tug on the line when a fish bites */
  const fs = S.fishing && S.fishing.state;
  if (fs === 'bite' && GP.fishSt !== 'bite') gpRumble(260, 0.7, 0.4);
  GP.fishSt = fs;
}
requestAnimationFrame(gpTick);
addEventListener('gamepadconnected', e => {
  GP.idx = e.gamepad.index;
  GP.name = gpNice(e.gamepad.id);
  document.body.classList.add('gp');
  kb = true;
  gpRumble(120, 0.3, 0.3);
  setTimeout(() => {
    try {
      say(
        `${GP.name} connected. ${gpGlyphs('confirm')} confirms, ${gpGlyphs('back')} goes back, ${gpGlyphs('menu')} opens the menu. Map buttons in Options › Controller.`
      );
    } catch (_) {
      errNote(_, 62);
    }
  }, 200);
  if (!optOv.hidden) drawOptions();
});
addEventListener('gamepaddisconnected', e => {
  if (e.gamepad.index === GP.idx) GP.idx = null;
  if (GP.drive) {
    steer = null;
    GP.drive = false;
  }
  GP.prev = [];
  try {
    say('Controller disconnected.');
  } catch (_) {
    errNote(_, 63);
  }
  if (!optOv.hidden) drawOptions();
});
addEventListener(
  'pointerdown',
  () => {
    document.body.classList.remove('gp');
    if (GP.foc) GP.foc.classList.remove('gpf');
    GP.panel = false;
  },
  true
);
// #endregion
// #region hits you take shake the controller too
/* hits you take shake the controller too */
hook(
  'shake',
  'v3.98: hits you take shake the controller too',
  sh0 =>
    function () {
      sh0();
      gpRumble(140, 0.55, 0.35);
    }
);
// #endregion
// #region v3.101: lockpicking with the controller. While Vesh works a lock, the…
/* v3.101: lockpicking with the controller. While Vesh works a lock, the confirm button always sets the pin (nothing else can
   take it), ○ stops, and a press counts if the pick was in the gold during the last ~70 ms, to cover Bluetooth lag. */
function gpLockTick(now) {
  const L = S.lock;
  if (!tRing.hidden) closeRing();
  if (GP.panel) {
    GP.panel = false;
    if (GP.foc) GP.foc.classList.remove('gpf');
  }
  const H = L._gpH || (L._gpH = []);
  H.push([now, L.pos]);
  while (H.length && now - H[0][0] > 90) H.shift();
}
function gpPick() {
  const L = S.lock;
  if (!L) return;
  const now = performance.now(),
    inZ = v => v >= L.zone[0] && v <= L.zone[1];
  if (!inZ(L.pos)) {
    const hit = (L._gpH || [])
      .slice()
      .reverse()
      .find(([t, v]) => now - t <= 70 && inZ(v));
    if (hit) L.pos = hit[1];
  }
  const d0 = L.done,
    m0 = L.miss;
  L._gpH = [];
  lockTap();
  if (!S.lock && d0 + 1 >= L.pins && L.done > d0) gpRumble(260, 0.6, 0.6);
  else if (L.done > d0) gpRumble(90, 0.5, 0.2);
  else if (L.miss > m0) gpRumble(180, 0.9, 0);
}
// #endregion
// #region v3.102: hold the confirm button in battle and every hero Fights as soon as…
/* v3.102: hold the confirm button in battle and every hero Fights as soon as their turn comes, at the enemy you last picked */
GP.holdT = 0;
GP.lastFoe = null;
GP.holdSaid = false;
function gpAutoFight() {
  const m = S.menu,
    h = m && m.hero;
  if (!h || h.ko || h.stone) return;
  const fb = cmdEl.querySelector('button.opt[data-a="fight"]');
  if (m.view === 'root') {
    if (!fb || fb.disabled) return;
  } else if (!(m.view === 'foe' && m.pending && m.pending.kind === 'fight')) return;
  const live = liveFoes();
  if (!live.length) return;
  let foe =
    m.view === 'foe' && m.hl != null && S.foes[m.hl] && !S.foes[m.hl].dead
      ? S.foes[m.hl]
      : GP.lastFoe && !GP.lastFoe.dead && live.includes(GP.lastFoe)
        ? GP.lastFoe
        : live.slice().sort((a, b) => a.ay - b.ay || a.ax - b.ax)[0];
  GP.lastFoe = foe;
  if (!tRing.hidden) closeRing();
  queueHero(h, 'fight', null, null, foe);
  gpRumble(30, 0.15, 0.15);
  if (!GP.holdSaid) {
    GP.holdSaid = true;
    say(`Holding ${gpGlyphs('confirm').split(' / ')[0]}: everyone fights.`);
  }
}
// #endregion
// #region v3.110: stacked charts for Journal › Diners › All locations: each day's bar…
/* v3.110: stacked charts for Journal › Diners › All locations: each day's bar is split into one colored piece per town */
const DSTACK_COL = ['#e8a03a', '#5ab8f2', '#9df29a', '#e88ad0', '#ffe14a', '#b48cff', '#ff7a5a', '#7ad8c8'];
function dinerStackCharts(A, day) {
  const towns = A.map(([t]) => t),
    col = t => DSTACK_COL[towns.indexOf(t) % DSTACK_COL.length],
    nm = t => (MAPS[t] && MAPS[t].name) || t;
  const ds = [];
  for (let d = day - 6; d <= day; d++) if (d >= 1 && A.some(([, D]) => D.log.some(e => e.day === d))) ds.push(d);
  if (!ds.length) return '<p class="tip">No days of business in the last week yet.</p>';
  const val = (D, d, k) => {
    const e = D.log.find(x => x.day === d);
    if (!e) return 0;
    return k === 'sales' ? e.earned || 0 : (e.earned || 0) - (e.cogs || 0) - (e.wages || 0);
  };
  const legend = `<div class="dsleg">${towns.map(t => `<span><i style="background:${col(t)}"></i>${esc(nm(t))}</span>`).join('')}</div>`;
  const chart = (k, title) => {
    const rows = ds.map(d => ({ d, parts: A.map(([t, D]) => ({ t, v: val(D, d, k) })) }));
    const pos = Math.max(1, ...rows.map(r => r.parts.reduce((s, p) => s + Math.max(0, p.v), 0))),
      neg = Math.max(0, ...rows.map(r => r.parts.reduce((s, p) => s + Math.max(0, -p.v), 0))),
      span = pos + neg,
      z = (neg / span) * 100;
    return (
      `<p class="lab">${title}</p><div class="rbars dstack">` +
      rows
        .map(r => {
          let px = z,
            nx = z;
          const seg = r.parts
            .map(p => {
              if (!p.v) return '';
              const wd = (Math.abs(p.v) / span) * 100,
                tip = `${nm(p.t)}: ${sg(p.v)}`;
              let l;
              if (p.v > 0) {
                l = px;
                px += wd;
              } else {
                nx -= wd;
                l = nx;
              }
              return `<i title="${esc(tip)}" aria-label="${esc(tip)}" style="left:${l.toFixed(2)}%;width:${Math.max(0.6, wd).toFixed(2)}%;background:${col(p.t)}${p.v < 0 ? ';opacity:.55;background-image:repeating-linear-gradient(45deg,transparent 0 3px,rgba(0,0,0,.45) 3px 5px)' : ''}"></i>`;
            })
            .join('');
          const tot = r.parts.reduce((s, p) => s + p.v, 0);
          return `<div class="rbar"><span>Day ${r.d}</span><div class="dsbar">${neg ? `<u style="left:${z.toFixed(2)}%"></u>` : ''}${seg}</div><b>${k === 'sales' ? fmtG(tot) : sg(tot)}</b></div>`;
        })
        .join('') +
      '</div>'
    );
  };
  return (
    `<p class="lab">Last 7 days by location</p>` +
    legend +
    chart('sales', 'Daily sales') +
    chart('profit', 'Daily profit') +
    (A.length > 1
      ? '<p class="tip" style="margin-top:-4px">Striped pieces left of the line are losses. Tap a piece to see the town and amount.</p>'
      : '')
  );
}
dOv.addEventListener('click', e => {
  const i = e.target.closest('.dsbar i');
  if (!i) return;
  const row = i.closest('.rbar'),
    chart = i.closest('.dstack').previousElementSibling;
  $('dMsg').textContent =
    `${row.querySelector('span').textContent} ${chart ? chart.textContent.toLowerCase() : ''}: ${i.getAttribute('aria-label')}`;
  for (const x of dOv.querySelectorAll('.dsbar i.sel')) x.classList.remove('sel');
  i.classList.add('sel');
});

// #endregion
// #region v3.136.5: swipe left/right (or use the arrows) to flip between restaurants,…
/* v3.136.5: swipe left/right (or use the arrows) to flip between restaurants, keeping the same page */
function dinerCycle(dir) {
  if (!DUI || !DUI.t || DUI.all || DUI.larder) return;
  const ks = Object.keys(DINER_TOWNS).filter(t => dinerOf(t));
  if (ks.length < 2) return;
  const i = ks.indexOf(DUI.t),
    n = ks[(i + dir + ks.length) % ks.length],
    here = IM && IM.dinerTown === n && S.scene === 'castle',
    tab = DUI.tab,
    tabOk = here || ['over', 'report', 'inv'].includes(tab);
  DUI = { t: n, tab: tabOk ? tab : 'report', note: '', larder: false, remote: !here };
  drawDiner();
  const L = $('dList');
  if (L) L.scrollTop = 0;
  const card = dOv.querySelector('.card');
  if (card && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    card.animate(
      [
        { transform: `translateX(${dir * 24}px)`, opacity: 0.4 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 180, easing: 'ease-out' }
    );
  }
}
{
  let sx = 0,
    sy = 0,
    st = 0,
    ok = false;
  dOv.addEventListener(
    'touchstart',
    e => {
      const t = e.touches[0];
      ok = e.touches.length === 1 && !e.target.closest('.rtabw,svg,input,textarea');
      sx = t.clientX;
      sy = t.clientY;
      st = performance.now();
    },
    { passive: true }
  );
  dOv.addEventListener(
    'touchend',
    e => {
      if (!ok) return;
      ok = false;
      const t = e.changedTouches[0],
        dx = t.clientX - sx,
        dy = t.clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6 && performance.now() - st < 800)
        dinerSwipe(dx < 0 ? 1 : -1);
    },
    { passive: true }
  );
  dOv.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    ok = !e.target.closest('.rtabw,svg,input,textarea,button');
    sx = e.clientX;
    sy = e.clientY;
    st = performance.now();
  });
  dOv.addEventListener('pointerup', e => {
    if (e.pointerType !== 'mouse' || !ok) return;
    ok = false;
    const dx = e.clientX - sx,
      dy = e.clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6 && performance.now() - st < 800)
      dinerSwipe(dx < 0 ? 1 : -1);
  });
}
// #endregion
// #region v3.148: a swipe turns the diner's pages (Overview, Reports, Inventory,…
/* v3.148: a swipe turns the diner's pages (Overview, Reports, Inventory, Menu...); past the last page it rolls on to the next diner, and back past the first to the previous one */
function dinerSwipe(dir) {
  if (!DUI || DUI.larder) return;
  /* v3.156.3: the All-locations view swipes between Report and Inventory */
  if (DUI.all) {
    const T = ['rep', 'inv'],
      i = T.indexOf(DUI.atab || 'rep');
    DUI.atab = T[(i + dir + T.length) % T.length];
    drawDiner();
    const B = $('dList');
    if (B) B.scrollTop = 0;
    const sc = B && B.closest('.ffj-body');
    if (sc) sc.scrollTop = 0;
    return;
  }
  const tabs = () => [...$('dTabs').querySelectorAll('[data-dtab]')];
  let L = tabs();
  const i = L.findIndex(b => b.getAttribute('aria-pressed') === 'true');
  if (L.length && i + dir >= 0 && i + dir < L.length) {
    DUI.tab = L[i + dir].dataset.dtab;
    DUI.note = '';
    drawDiner();
    const B = $('dList');
    if (B) B.scrollTop = 0;
    const card = dOv.querySelector('.card');
    if (card && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      card.animate(
        [
          { transform: `translateX(${dir * 16}px)`, opacity: 0.6 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 150, easing: 'ease-out' }
      );
    return;
  }
  const before = DUI.t;
  dinerCycle(dir);
  if (DUI.t === before) return;
  L = tabs();
  if (!L.length) return;
  DUI.tab = L[dir > 0 ? 0 : L.length - 1].dataset.dtab;
  drawDiner();
}
document.addEventListener('keydown', e => {
  if (dOv.hidden || e.target.closest('input,textarea,select')) return;
  if (e.key === 'ArrowRight' && e.shiftKey) {
    e.preventDefault();
    dinerCycle(1);
  } else if (e.key === 'ArrowLeft' && e.shiftKey) {
    e.preventDefault();
    dinerCycle(-1);
  }
});
hook(
  'drawDiner',
  'v3.98: v3.148: a swipe turns the diner’s pages…',
  dd8 =>
    function () {
      dd8();
      if (!DUI || !DUI.t || DUI.all || DUI.larder) return;
      const ks = Object.keys(DINER_TOWNS).filter(t => dinerOf(t));
      if (ks.length < 2) return;
      const i = ks.indexOf(DUI.t),
        nm = t => (MAPS[t] && MAPS[t].name) || t,
        prev = ks[(i - 1 + ks.length) % ks.length],
        next = ks[(i + 1) % ks.length];
      const bar = `<div class="dcyc"><button type="button" class="btn sm" data-dcyc="-1" aria-label="Previous restaurant: ${esc(nm(prev))}">◀ ${esc(nm(prev))}</button><span>${i + 1} of ${ks.length} · swipe to switch</span><button type="button" class="btn sm" data-dcyc="1" aria-label="Next restaurant: ${esc(nm(next))}">${esc(nm(next))} ▶</button></div>`;
      $('dList').insertAdjacentHTML('afterbegin', bar);
    }
);
dOv.addEventListener('click', e => {
  const b = e.target.closest('[data-dcyc]');
  if (b) {
    e.stopPropagation();
    dinerCycle(+b.dataset.dcyc);
  }
});

// #endregion
// #region v3.136.6: report sections fold up (tap the heading), daily profit comes…
/* v3.136.6: report sections fold up (tap the heading), daily profit comes first; folds are remembered */
const REP_FOLD = (() => {
  try {
    return JSON.parse(localStorage.getItem('repFold') || '{}');
  } catch (e) {
    return {};
  }
})();
hook(
  'drawDiner',
  'v3.98: v3.136.6: report sections fold up (tap the…',
  dd9 =>
    function () {
      dd9();
      if (!DUI || !(DUI.tab === 'report' || DUI.tab === 'inv' || DUI.all) || DUI.larder) return;
      const L = $('dList');
      if (!L) return;
      const kids = [...L.children],
        secs = [];
      let cur = null;
      const lead = [];
      for (const el of kids) {
        if (el.classList.contains('lab')) {
          cur = { t: el.textContent.trim(), els: [] };
          secs.push(cur);
        } else if (cur) cur.els.push(el);
        else lead.push(el);
      }
      if (!secs.length) return;
      const key = t =>
        t
          .replace(/\(.*?\)|\d+/g, '')
          .trim()
          .toLowerCase();
      const pi = secs.findIndex(s => /^daily profit/i.test(s.t));
      if (pi > 0) secs.unshift(secs.splice(pi, 1)[0]);
      L.innerHTML = '';
      lead.forEach(e => L.appendChild(e));
      for (const s of secs) {
        const d = document.createElement('details');
        d.className = 'repsec';
        d.open = !REP_FOLD[key(s.t)];
        const sm = document.createElement('summary');
        sm.className = 'lab';
        sm.textContent = s.t;
        d.appendChild(sm);
        s.els.forEach(e => d.appendChild(e));
        /* on the Inventory tab, a folded section still shows how many items are out or low */
        if (DUI.tab === 'inv') {
          const st = { out: 0, low: 0, ok: 0 };
          d.querySelectorAll('span[style*="font-weight:bold"]').forEach(x => {
            const t = x.textContent.trim();
            if (/^(OUT|NONE)/.test(t)) st.out++;
            else if (t === 'LOW') st.low++;
            else if (t === 'OK') st.ok++;
          });
          const bits = [
            st.out ? `<span style="color:#ff6a5a">${st.out} out</span>` : '',
            st.low ? `<span style="color:#ffd34a">${st.low} low</span>` : '',
            st.ok ? `<span style="color:#7ad86a">${st.ok} OK</span>` : '',
          ]
            .filter(Boolean)
            .join(' · ');
          if (bits) sm.insertAdjacentHTML('beforeend', `<span class="repcnt">${bits}</span>`);
        }
        d.addEventListener('toggle', () => {
          REP_FOLD[key(s.t)] = !d.open;
          try {
            localStorage.setItem('repFold', JSON.stringify(REP_FOLD));
          } catch (e) {
            errNote(e, 64);
          }
        });
        L.appendChild(d);
      }
    }
);
// #endregion
// #region v3.136.4: what the runners brought each day
/* v3.136.4: what the runners brought each day */
function runnerReport(D) {
  const up = D.up || {};
  if (!up.runner1 && !up.skiff)
    return `<p class="lab">Runner deliveries</p><p class="tip">No runners yet. Hire them from this diner’s upgrades and they’ll carry food here from the homestead larder every morning.</p>`;
  const L = D.log.slice(0, 14).reverse(),
    has = L.filter(e => e.deliv !== undefined);
  if (!has.length)
    return `<p class="lab">Runner deliveries</p><p class="tip">Deliveries are recorded from this update on. Check back after tomorrow morning.</p>`;
  const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
  let h = hsChart(
    [
      { n: 'Delivered', c: '#5aa8f0', v: has.map(e => sum(e.deliv)) },
      { n: 'Used', c: '#ffd34a', v: has.map(e => sum(e.used)) },
    ],
    has.map(e => e.day),
    { title: 'Runner deliveries vs. ingredients used', legend: true }
  );
  const tot = {};
  for (const e of has.slice(-7)) for (const [k, n] of Object.entries(e.deliv || {})) tot[k] = (tot[k] || 0) + n;
  const top = Object.entries(tot).sort((a, b) => b[1] - a[1]);
  if (top.length) {
    const m = top[0][1];
    h +=
      `<p class="lab">Delivered in the last ${Math.min(7, has.length)} days</p><div class="rbars ring">` +
      top
        .slice(0, 10)
        .map(
          ([k, n]) =>
            `<div class="rbar"><span>${esc(foodName(k))}</span><i style="width:${Math.max(3, Math.round((n / m) * 100))}%;background:#5aa8f0"></i><b>×${n} · ${fmtG(n * foodValue(k))}</b></div>`
        )
        .join('') +
      '</div>';
  }
  h +=
    `<p class="lab">Each morning</p><div class="slist">` +
    has
      .slice()
      .reverse()
      .slice(0, 7)
      .map(e => {
        const n = sum(e.deliv),
          items = Object.entries(e.deliv || {}).sort((a, b) => b[1] - a[1]);
        return `<div class="srow"><div class="sinfo"><b>Day ${e.day} · ${e.runLost ? `<span style="color:#ff8a7a">${e.runLost} lost in an ambush</span>` : e.runNote === 'road' ? '<span style="color:#ff8a7a">road unsafe, no delivery</span>' : `${n} brought`}</b><span>${e.runLost || e.runNote ? '' : n ? items.map(([k, q]) => `${esc(foodName(k))} ×${q}`).join(', ') : 'Nothing needed, or nothing at the homestead'}</span></div></div>`;
      })
      .join('') +
    '</div>';
  return h;
}
// #endregion
// #region v3.136.2: daily profit as a line chart (with a zero line, red dots on losing…
/* v3.136.2: daily profit as a line chart (with a zero line, red dots on losing days, tap a day to read it) */
function profitLine(P) {
  const W2 = 300,
    H2 = 140,
    l = 34,
    r = 8,
    t = 10,
    b = 18,
    pw = W2 - l - r,
    ph = H2 - t - b,
    N = P.length;
  const vs = P.map(p => p.v),
    hi = Math.max(0, ...vs),
    lo = Math.min(0, ...vs);
  const span = Math.max(1, hi - lo),
    stp = Math.pow(10, Math.floor(Math.log10(span / 4))),
    st = [1, 2, 2.5, 5, 10].map(m => m * stp).find(s => span / s <= 5) || stp * 10,
    top = Math.ceil(hi / st) * st,
    bot = Math.floor(lo / st) * st;
  const X = i => l + (N === 1 ? pw / 2 : (i / (N - 1)) * pw),
    Y = v => t + ((top - v) / (top - bot || 1)) * ph,
    k = v => (Math.abs(v) >= 1000 ? Math.round(v / 100) / 10 + 'k' : Math.round(v) + '');
  let g = '';
  for (let v = bot; v <= top + 1e-6; v += st)
    g += `<line x1="${l}" x2="${W2 - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="rgba(255,255,255,${v === 0 ? '.45' : '.1'})"/><text x="${l - 3}" y="${(Y(v) + 3).toFixed(1)}" text-anchor="end" font-size="7" fill="#c8c8d8">${k(v)}</text>`;
  const step = Math.max(1, Math.ceil(N / 7));
  P.forEach((p, i) => {
    if (i % step === 0 || i === N - 1)
      g += `<text x="${X(i).toFixed(1)}" y="${H2 - 5}" text-anchor="middle" font-size="7" fill="#c8c8d8">${p.d}</text>`;
  });
  const avg = vs.reduce((a, b) => a + b, 0) / N;
  g += `<line x1="${l}" x2="${W2 - r}" y1="${Y(avg).toFixed(1)}" y2="${Y(avg).toFixed(1)}" stroke="#ffd34a" stroke-dasharray="3 3" opacity=".6"/><text x="${W2 - r}" y="${(Y(avg) - 2).toFixed(1)}" text-anchor="end" font-size="7" fill="#ffd34a">avg ${k(avg)}</text>`;
  g += `<polygon points="${X(0).toFixed(1)},${Y(0).toFixed(1)} ${P.map((p, i) => `${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ')} ${X(N - 1).toFixed(1)},${Y(0).toFixed(1)}" fill="rgba(90,176,74,.15)"/>`;
  g += `<polyline points="${P.map((p, i) => `${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ')}" fill="none" stroke="#6ad86a" stroke-width="1.8" stroke-linejoin="round"/>`;
  P.forEach((p, i) => {
    g += `<circle cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="${p.v < 0 ? 2.6 : 2}" fill="${p.v < 0 ? '#ff5a4a' : '#6ad86a'}" stroke="#101018" stroke-width=".6"/>`;
  });
  const best = P.reduce((a, p) => (p.v > a.v ? p : a), P[0]),
    worst = P.reduce((a, p) => (p.v < a.v ? p : a), P[0]);
  return `<p class="lab">Daily profit (last ${N} day${N === 1 ? '' : 's'})</p><svg class="pline" viewBox="0 0 ${W2} ${H2}" data-pl='${JSON.stringify(P)}' data-l="${l}" data-pw="${pw}" role="img" aria-label="Daily profit line chart" style="width:100%;height:auto;display:block;background:rgba(0,0,0,.25);border-radius:6px;touch-action:pan-y">${g}<line class="plcur" x1="0" x2="0" y1="${t}" y2="${t + ph}" stroke="#fff" stroke-width=".8" opacity="0"/></svg>
  <p class="tip" style="margin-top:4px">Average ${sg(avg)} a day · best Day ${best.d} (${sg(best.v)}) · worst Day ${worst.d} (${sg(worst.v)}). Tap the chart to read a day.</p>`;
}
dOv.addEventListener('click', e => {
  const sv = e.target.closest('svg.pline');
  if (!sv) return;
  const P = JSON.parse(sv.dataset.pl),
    b = sv.getBoundingClientRect(),
    vb = sv.viewBox.baseVal,
    x = ((e.clientX - b.left) / b.width) * vb.width,
    l = +sv.dataset.l,
    pw = +sv.dataset.pw,
    N = P.length;
  const i = N === 1 ? 0 : Math.max(0, Math.min(N - 1, Math.round(((x - l) / pw) * (N - 1)))),
    p = P[i],
    cx = l + (N === 1 ? pw / 2 : (i / (N - 1)) * pw),
    c = sv.querySelector('.plcur');
  c.setAttribute('x1', cx);
  c.setAttribute('x2', cx);
  c.setAttribute('opacity', '.6');
  $('dMsg').textContent =
    `Day ${p.d}: profit ${sg(p.v)} · ${p.sv} served${p.ms ? `, ${p.ms} turned away` : ''}${!p.sv ? ' (closed or out of food)' : ''}.`;
});
// #endregion
// #region v3.122: reputation over the last 30 days, one line per diner. Each day's…
/* v3.122: reputation over the last 30 days, one line per diner. Each day's closing reputation is saved from now on;
   older days are worked backwards from the daily logs (ratings, turned-away guests and closed days move it the same way). */
hook(
  'dinerDay',
  'v3.98: v3.122: reputation over the last 30 days, one…',
  dd0 =>
    function (t, D, day) {
      const r = dd0(t, D, day);
      const H = D.repH || (D.repH = []);
      const i = H.findIndex(x => x.day === day);
      const v = Math.round(D.rep * 10) / 10;
      if (i >= 0) H[i].rep = v;
      else H.push({ day, rep: v });
      H.sort((a, b) => a.day - b.day);
      if (H.length > 30) H.splice(0, H.length - 30);
      return r;
    }
);
function repSeries(D, day) {
  const out = {};
  const L = (D.log || []).slice().sort((a, b) => b.day - a.day);
  let r = D.rep || 0;
  const gen = D.cook && D.cook.trait === 'Generous' ? 1.25 : 1;
  for (const e of L) {
    out[e.day] = Math.round(r * 10) / 10;
    const closed = (e.news || []).some(n => /^Closed today/.test(n));
    const dl = closed ? -1 : (e.served || 0) * ((e.rate || 0) - 2) * 0.4 * gen - (e.missed || 0) * 0.5;
    r = Math.max(0, Math.min(100, r - dl));
  }
  for (const x of D.repH || []) out[x.day] = x.rep;
  if (D.opened != null && D.opened <= day && out[D.opened - 1] == null && !Object.keys(out).some(k => +k < D.opened))
    out[D.opened - 1] = 10;
  const res = [];
  for (let d = day - 29; d <= day; d++) res.push(out[d] != null ? out[d] : null);
  if (res[29] == null) res[29] = Math.round((D.rep || 0) * 10) / 10;
  return res;
}
function dinerRepChart(A, day) {
  const towns = A.map(([t]) => t),
    col = t => DSTACK_COL[towns.indexOf(t) % DSTACK_COL.length],
    nm = t => (MAPS[t] && MAPS[t].name) || t;
  const S0 = A.map(([t, D]) => ({ t, v: repSeries(D, day) }));
  const Wd = 300,
    Hd = 160,
    l = 26,
    r = 8,
    tp = 8,
    bt = 20,
    pw = Wd - l - r,
    ph = Hd - tp - bt,
    X = i => l + (i / 29) * pw,
    Y = v => tp + (1 - v / 100) * ph;
  let g = '';
  for (const v of [0, 25, 50, 75, 100]) {
    g += `<line x1="${l}" x2="${Wd - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,${v % 50 ? '.12' : '.22'})" ${v % 50 ? 'stroke-dasharray="2 3"' : ''}/><text x="${l - 3}" y="${Y(v) + 3}" text-anchor="end" font-size="7" fill="#c8c8d8">${v}</text>`;
  }
  for (const s of [25, 50, 75])
    g += `<text x="${Wd - r - 1}" y="${Y(s) - 2}" text-anchor="end" font-size="6" fill="#ffe14a" opacity=".75">${'★'.repeat(1 + s / 25)}</text>`;
  for (let i = 0; i < 30; i += 5) {
    const d = day - 29 + i;
    if (d < 1) continue;
    g += `<text x="${X(i)}" y="${Hd - 6}" text-anchor="middle" font-size="7" fill="#c8c8d8">${d}</text>`;
  }
  g += `<text x="${X(29)}" y="${Hd - 6}" text-anchor="middle" font-size="7" fill="#fff">${day}</text>`;
  let lines = '';
  for (const s of S0) {
    let seg = [],
      segs = [];
    s.v.forEach((v, i) => {
      if (v == null) {
        if (seg.length) segs.push(seg);
        seg = [];
      } else seg.push([X(i), Y(v)]);
    });
    if (seg.length) segs.push(seg);
    for (const q of segs)
      lines +=
        q.length > 1
          ? `<polyline points="${q.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${col(s.t)}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>`
          : `<circle cx="${q[0][0]}" cy="${q[0][1]}" r="1.6" fill="${col(s.t)}"/>`;
    const lv = s.v[29];
    if (lv != null)
      lines += `<circle cx="${X(29)}" cy="${Y(lv)}" r="2.4" fill="${col(s.t)}" stroke="#101018" stroke-width=".8"/>`;
  }
  const legend = `<div class="dsleg">${S0.map(s => `<span><i style="background:${col(s.t)}"></i>${esc(nm(s.t))} ${Math.round(s.v[29] || 0)}</span>`).join('')}</div>`;
  return `<p class="lab">Reputation, last 30 days</p>${legend}<svg class="drep" viewBox="0 0 ${Wd} ${Hd}" data-day="${day}" data-l="${l}" data-pw="${pw}" role="img" aria-label="Reputation of each diner over the last 30 days" style="width:100%;height:auto;display:block;background:rgba(0,0,0,.25);border-radius:6px;touch-action:pan-y">${g}${lines}<line class="drepcur" x1="0" x2="0" y1="${tp}" y2="${tp + ph}" stroke="#fff" stroke-width=".8" opacity="0"/></svg>
    <p class="tip" style="margin-top:4px">Lines show each diner’s reputation (0–100) at the close of each day. ★ marks where the next star is earned. Tap the chart to read a day.</p>`;
}
dOv.addEventListener('click', e => {
  const sv = e.target.closest('svg.drep');
  if (!sv) return;
  const b = sv.getBoundingClientRect(),
    vb = sv.viewBox.baseVal,
    x = ((e.clientX - b.left) / b.width) * vb.width;
  const l = +sv.dataset.l,
    pw = +sv.dataset.pw,
    day = +sv.dataset.day,
    i = Math.max(0, Math.min(29, Math.round(((x - l) / pw) * 29))),
    d = day - 29 + i;
  const A = Object.entries(dinersAll());
  const parts = A.map(([t, D]) => {
    const v = repSeries(D, day)[i];
    return v == null ? null : `${(MAPS[t] && MAPS[t].name) || t} ${Math.round(v)}`;
  }).filter(Boolean);
  const c = sv.querySelector('.drepcur');
  c.setAttribute('x1', l + (i / 29) * pw);
  c.setAttribute('x2', l + (i / 29) * pw);
  c.setAttribute('opacity', '.6');
  $('dMsg').textContent = `Day ${d} reputation: ${parts.length ? parts.join(' · ') : 'no diners open yet'}`;
});
// #endregion
