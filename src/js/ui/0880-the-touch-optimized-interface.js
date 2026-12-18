/* ---------- v3.26: the touch-optimized interface ---------- */
const TUI = { on: false, joy: null, ring: null };
const uiBtn = $('uiBtn'),
  tJoy = document.createElement('div'),
  tRing = document.createElement('div'),
  tBars = document.createElement('div');
tJoy.id = 'tjoy';
tJoy.hidden = true;
tJoy.innerHTML = '<i></i>';
tRing.id = 'tring';
tRing.hidden = true;
tBars.id = 'tbars';
tBars.hidden = true;
document.body.append(tJoy, tRing, tBars);
// #region in touch view the battle-result card lives on the page itself, so it can use…
/* in touch view the battle-result card lives on the page itself, so it can use the whole screen instead of the small game band */
const overEl = $('over'),
  overHome = overEl.parentNode;
function placeOver(on) {
  if (on && overEl.parentNode !== document.body) document.body.appendChild(overEl);
  else if (!on && overEl.parentNode !== overHome) overHome.appendChild(overEl);
}
function setUI(on) {
  TUI.on = on;
  placeOver(on);
  try {
    localStorage.setItem('ew-ui', on ? 'touch' : 'classic');
  } catch (e) {
    errNote(e, 17);
  }
  if (on && document.body.classList.contains('bigmap')) setBig(false);
  document.body.classList.toggle('touchui', on);
  closeRing();
  endJoy();
  if (on)
    say(
      innerHeight > innerWidth
        ? 'Touch view: turn your phone sideways for the biggest view. Hold the left side to walk, tap the right side for actions.'
        : 'Touch view: hold the left side to walk, tap the right side for actions.'
    );
  renderMenu();
}
uiBtn.onclick = () => setUI(true);
const stageXY = e => {
  const r = cv.getBoundingClientRect();
  return { fx: (e.clientX - r.left) / r.width, fy: (e.clientY - r.top) / r.height, r };
};
function optList(withDis) {
  return [...cmdEl.querySelectorAll('button.opt')]
    .filter(b => (withDis || !b.disabled) && !(b.dataset.a === 'big') && !(b.dataset.a === 'journal'))
    .map(b => {
      const l = b.querySelector('.l'),
        t = l
          ? [...l.childNodes]
              .filter(n => n.nodeType === 3)
              .map(n => n.textContent)
              .join('')
              .trim()
          : b.textContent.trim();
      const r = b.querySelector('.r');
      return {
        label: t,
        right: r ? r.textContent.trim() : '',
        dis: b.disabled,
        cls: b.classList.contains('lim') ? 'lim' : '',
        go: () => {
          if (!b.disabled) b.click();
        },
        a: b.dataset.a,
        keep:
          b.dataset.a === 'exit' &&
          !exitArmed() &&
          S.scene !== 'battle' /* v3.96: first tap on Exit keeps the ring open and relabels it */,
      };
    });
}
function sysChips() {
  const L = [];
  if (S.scene === 'battle') {
    L.push({ label: S.auto.on ? 'Auto: on' : 'Auto', go: () => autoBtn.click(), cls: 'sys' });
    L.push({
      label: S.mode === 'wait' ? 'Mode: Wait' : 'Mode: Active',
      go: () => setMode(S.mode === 'wait' ? 'active' : 'wait'),
      keep: true,
      cls: 'sys',
    });
  }
  if (!fsBtn.hidden)
    L.push({ label: fsEl() ? 'Exit full screen' : 'Full screen', go: () => fsBtn.click(), cls: 'sys' });
  {
    const boarded = (S.flags.ship && S.flags.ship.boarded) || (S.flags.boat && S.flags.boat.boarded),
      tn = S.items.tent || 0,
      lb = 'Camp' + (tn ? ` (Tent ×${tn})` : '');
    if (S.scene === 'map' && S.world && !S.world.camping && !boarded) L.push({ label: lb, go: () => mapCmd('camp') });
    else if (S.scene === 'castle' && typeof onSave === 'function' && onSave() && !S.resting)
      L.push({ label: lb, go: () => dungeonCamp() });
  }
  {
    const wh = S.scene !== 'battle' && S.heroes.find(x => x.skills.includes('warp'));
    if (wh && !warpWhy()) L.push({ label: 'Warp', go: () => openWarpRing(wh) });
  }
  L.push(
    { label: 'Options', go: () => openOptions(), cls: 'sys' },
    { label: 'Help', go: () => $('helpBtn').click(), cls: 'sys' } /* v3.143: Classic view lives in Options only */
  );
  return L;
}
function closeRing() {
  TUI.ring = null;
  tRing.hidden = true;
  tRing.className = '';
  tRing.innerHTML = '';
}
function layRing(cx, cy, items, hero) {
  const vw = innerWidth,
    vh = innerHeight,
    n = items.length;
  let R = Math.max(64, Math.min(130, 26 + n * 15));
  const tk = (typeof TXT !== 'undefined' && TXT.cmd) || 1;
  let a0 = -Math.PI / 2,
    span = Math.PI * 2,
    step = span / n;
  if (hero === 'full') {
    R = Math.max(62, Math.min(110, 22 + n * 12)) * Math.max(1, tk * 0.9);
    step = (Math.PI * 2) / n;
    a0 = -Math.PI / 2;
  } else if (hero) {
    a0 = 1.5 * Math.PI - 0.32;
    span = Math.PI - 0.64;
    step = n > 1 ? -span / (n - 1) : 0;
    R = Math.max(70, Math.min(120, 24 + n * 13)) * Math.max(1, tk * 0.9);
    if (n === 1) a0 = Math.PI;
  } else {
    /* v3.152: world, town and dungeon rings fan out in an arc on one side of the tap, like the battle commands */
    const sr = stage.getBoundingClientRect(),
      top = Math.max(0, sr.top),
      bot = Math.min(vh, sr.bottom),
      L = Math.max(0, sr.left),
      Rt = Math.min(vw, sr.right);
    R = Math.max(80, Math.min(150, 30 + n * 17)) * Math.max(1, tk * 0.9);
    R = Math.min(R, Math.max(60, (bot - top - 44) / 2 / Math.cos(0.3)));
    const right = cx < L + (Rt - L) * 0.6;
    span = Math.PI - 0.6;
    step = n > 1 ? ((right ? 1 : -1) * span) / (n - 1) : 0;
    a0 = right ? -Math.PI / 2 + 0.3 : 1.5 * Math.PI - 0.3;
    if (n === 1) a0 = right ? 0 : Math.PI;
    cy = Math.max(top + R * Math.cos(0.3) + 22, Math.min(bot - R * Math.cos(0.3) - 22, cy));
    cx = right
      ? Math.max(L + 24, Math.min(Rt - R * 1.15 - 80, cx))
      : Math.min(Rt - 24, Math.max(L + R * 1.15 + 80, cx));
  }
  tRing.innerHTML = `<div class="hub" style="left:${cx}px;top:${cy}px"></div>`;
  items.forEach((it, i) => {
    const a = a0 + i * step,
      b = document.createElement('button');
    b.type = 'button';
    b.textContent = it.label;
    if (it.cls) b.className = it.cls;
    if (it.a) b.dataset.a = it.a;
    let x = cx + Math.cos(a) * R * (hero ? 1.15 : 1.25),
      y = cy + Math.sin(a) * R;
    if (hero === true) {
      x = Math.min(x, cx - 24);
      y = Math.max(22, Math.min(vh - 22, y));
    } else if (hero === 'full') {
      y = Math.max(22, Math.min(vh - 22, y));
      x = Math.max(50, Math.min(vw - 50, x));
    }
    b.style.left = x + 'px';
    b.style.top = y + 'px';
    b.style.animationDelay = i * 18 + 'ms';
    b.addEventListener('pointerdown', e => e.stopPropagation());
    b.onclick = e => {
      e.stopPropagation();
      const wasHero = hero;
      if (!it.keep) closeRing();
      it.go();
      if (it.keep) {
        openSysRing(cx, cy);
        return;
      }
      if (!wasHero)
        setTimeout(() => {
          if (!TUI.on || TUI.ring || S.scene === 'battle') return;
          const open = [...document.querySelectorAll('.sheet')].some(x => !x.hidden);
          if (!open && !S.dlg && cmdEl.querySelector('button.opt[data-a="back"]')) openSysRing(cx, cy);
        }, 40);
    };
    tRing.appendChild(b);
  });
  tRing.hidden = false;
}
// #endregion
