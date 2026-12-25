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
  /* the title: left and right on Continue turn to another save */
  if (cur.id === 'tCont' && dx) {
    cur.dispatchEvent(new KeyboardEvent('keydown', { key: dx > 0 ? 'ArrowRight' : 'ArrowLeft', bubbles: true }));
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
onFrame(now => gpTick(now), 'gamepad');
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
