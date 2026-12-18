/* v3.54: auto heroes can spread single-target attack spells across all enemies */
hook(
  'aiChoose',
  'v3.26: v3.54: auto heroes can spread single-target…',
  aiS =>
    function (h) {
      const c = aiS(h);
      try {
        const need = +(S.auto && S.auto.spread) || 0,
          sk = c && c.kind === 'skill' && SK[c.id];
        if (need && sk && sk.t === 'enemy' && !sk.all && (sk.mp || 0) > 0 && liveFoes().length >= need)
          h._spread = true;
      } catch (e) {
        errNote(e, 18);
      }
      return c;
    }
);
// #region while a spell is spread, its animation plays on every enemy
/* while a spell is spread, its animation plays on every enemy */
const spreadFoes = () => (S.spread ? S.spread.filter(f => !f.dead) : null);
const spreadWrap = f0 => {
  let inner = false;
  return function (x, y, ...a) {
    const L = spreadFoes();
    if (!L || inner || L.length < 2) return f0(x, y, ...a);
    const ox = x - DX,
      oy = y - DY;
    inner = true;
    try {
      return Promise.all(L.map(f => f0(f.ax + ox, f.ay + oy, ...a)));
    } finally {
      inner = false;
    }
  };
};
fireFx = spreadWrap(fireFx);
frostFx = spreadWrap(frostFx);
boltFx = spreadWrap(boltFx);
punchFx = spreadWrap(punchFx);
slashFx = spreadWrap(slashFx);
hook(
  'addFx',
  'v3.26: while a spell is spread, its animation plays on…',
  af =>
    function (dur, draw) {
      const L = spreadFoes();
      if (!L || L.length < 2 || typeof draw !== 'function' || !/\bD[XY]\b/.test(String(draw))) return af(dur, draw);
      const foes = L.slice();
      return af(dur, (c, p) => {
        const sx = DX,
          sy = DY;
        try {
          for (const f of foes) {
            DX = f.ax;
            DY = f.ay;
            draw(c, p);
          }
        } finally {
          DX = sx;
          DY = sy;
        }
      });
    }
);
{
  const hd = hitDragon;
  let inSp = false;
  hitDragon = function (v, elem, crit) {
    if (!S.spread || inSp) return hd(v, elem, crit);
    const L = S.spread.filter(f => !f.dead);
    if (!L.length) return hd(v, elem, crit);
    const keep = S.dragon;
    inSp = true;
    try {
      for (const f of L) {
        setTarget(f);
        hd(v / L.length, elem, crit);
      }
    } finally {
      inSp = false;
      setTarget(keep && !keep.dead ? keep : L.find(f => !f.dead) || keep);
    }
  };
}
function tapFoe(e) {
  if (!S.menu || S.over) return false;
  if (S.menu.view === 'root') {
    const { fx, fy } = stageXY(e),
      i = foeAt(fx * W, fy * H);
    if (i < 0) return false;
    const h = S.menu.hero,
      fb = cmdEl.querySelector('button.opt[data-a="fight"]');
    if (!fb || fb.disabled) return false;
    queueHero(h, 'fight', null, null, S.foes[i]);
    return true;
  }
  if (S.menu.view !== 'foe') return false;
  const { fx, fy } = stageXY(e),
    i = foeAt(fx * W, fy * H);
  if (i < 0) return false;
  S.menu.hl = i;
  const b = cmdEl.querySelector(`button.opt[data-a="fo:${i}"]`);
  if (b && !b.disabled) {
    b.click();
    return true;
  }
  return false;
}
stage.addEventListener(
  'pointerdown',
  e => {
    if (TUI.on || !S || S.scene !== 'battle' || e.target.closest('button,.overlay,.sheet')) return;
    if (tapFoe(e) || tapHero(e) || spreadTap()) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },
  true
);
function endJoy() {
  if (TUI.joy) {
    TUI.joy = null;
    steer = null;
  }
  tJoy.hidden = true;
}
stage.addEventListener(
  'pointerdown',
  e => {
    if (!TUI.on || !S) return;
    if (e.target.closest('button,.overlay,.sheet') || e.target === miniEl) return;
    if (S.dlg) {
      e.preventDefault();
      e.stopImmediatePropagation();
      advanceDlg();
      return;
    }
    const { fx, fy } = stageXY(e);
    if (S.scene === 'battle') {
      e.stopImmediatePropagation();
      if (S.over) return;
      if (tapFoe(e) || tapHero(e)) return;
      if (S.menu && S.menu.view === 'target') return;
      if (S.menu && S.menu.view === 'foe') {
        spreadTap();
        return;
      }
      const x = fx * W,
        y = fy * H;
      const h = S.heroes.find(
        q => Math.abs(x - (q.x + q.dx + (q.mx || 0))) <= 11 && y >= q.y + (q.my || 0) - 20 && y <= q.y + (q.my || 0) + 4
      );
      if (h && h.ready && !h.ko && !h.stone) {
        S.readyQ = [h, ...S.readyQ.filter(q => q !== h)];
        openMenu(h);
        return;
      }
      return;
    }
    if ((S.scene !== 'map' && S.scene !== 'castle') || S.lock || S.cut || S.paused) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (fx < 0.5) {
      closeRing();
      TUI.joy = { id: e.pointerId, x: e.clientX, y: e.clientY };
      tJoy.style.left = e.clientX + 'px';
      tJoy.style.top = e.clientY + 'px';
      tJoy.firstChild.style.transform = '';
      tJoy.hidden = false;
      steer = { x: 0, y: 0 };
      try {
        stage.setPointerCapture(e.pointerId);
      } catch (_) {
        errNote(_, 19);
      }
      return;
    }
    openSysRing(e.clientX, e.clientY);
  },
  true
);
addEventListener(
  'pointermove',
  e => {
    const j = TUI.joy;
    if (!j || e.pointerId !== j.id) return;
    let dx = e.clientX - j.x,
      dy = e.clientY - j.y;
    const L = Math.hypot(dx, dy),
      M = 46;
    if (L > M) {
      dx *= M / L;
      dy *= M / L;
    }
    tJoy.firstChild.style.transform = `translate(${dx}px,${dy}px)`;
    steer = L > 10 ? { x: dx, y: dy } : { x: 0, y: 0 };
  },
  { passive: true }
);
const joyEnd = e => {
  if (TUI.joy && e.pointerId === TUI.joy.id) endJoy();
};
addEventListener('pointerup', joyEnd);
addEventListener('pointercancel', joyEnd);
// #endregion
// #region the battle bars under each hero: HP, MP, Fury and the turn gauge
/* the battle bars under each hero: HP, MP, Fury and the turn gauge */
function touchFrame() {
  if (!TUI.on) {
    return;
  }
  if (TUI.joy && ((S.scene !== 'map' && S.scene !== 'castle') || S.dlg || S.cut)) endJoy();
  else if (TUI.joy && !steer) steer = { x: 0, y: 0 };
  const bt = S.scene === 'battle';
  tBars.hidden = !bt || !!S.over || (typeof sumSkip !== 'undefined' && !!sumSkip);
  if (TUI.ring && !bt && TUI.ring.kind === 'hero') closeRing();
  if (TUI.ring && TUI.ring.kind === 'sys' && S.scene !== 'battle' && S.scene !== 'map' && S.scene !== 'castle')
    closeRing();
  if (!bt) return;
  if (tBars.childElementCount !== S.heroes.length)
    tBars.innerHTML = S.heroes
      .map(
        h =>
          `<div class="tbar"><span class="xh"><i></i></span><span class="xm"><i></i></span><span class="xl"><i></i></span><span class="xa"><i></i></span></div>`
      )
      .join('');
  const r = cv.getBoundingClientRect(),
    k = r.width / W,
    mm = S.menu,
    pk =
      mm && mm.view === 'target'
        ? S.heroes.filter(x =>
            validTarget(mm.pending.kind === 'item' ? ITEMS[mm.pending.id].t : SK[mm.pending.id].t, x)
          )
        : [];
  S.heroes.forEach((h, i) => {
    const el = tBars.children[i],
      sp = el.children,
      hp = h.ko ? 0 : h.hp / h.maxhp;
    el.style.left = r.left + (h.x + h.dx + (h.mx || 0) + 4) * k + 'px';
    el.style.top = r.top + (h.y + (h.my || 0) - 1) * k - el.offsetHeight + 'px';
    el.style.width = Math.max(24, 15 * k) + 'px';
    sp[0].className = 'xh' + (hp <= 0.25 ? ' crit' : hp <= 0.5 ? ' warn' : '');
    sp[0].firstChild.style.width = hp * 100 + '%';
    sp[1].hidden = !h.maxmp;
    if (h.maxmp) sp[1].firstChild.style.width = (h.mp / h.maxmp) * 100 + '%';
    sp[2].className = 'xl' + (h.limit >= 100 ? ' full' : '');
    sp[2].firstChild.style.width = Math.min(100, h.limit) + '%';
    sp[3].firstChild.style.width = (h.ko ? 0 : Math.min(100, h.atb)) + '%';
    el.classList.toggle('ready', !!h.ready && !h.ko);
    el.classList.toggle('pick', pk.includes(h));
  });
  {
    const now = performance.now(),
      dt = Math.min(0.05, (now - (TUI.lt || now)) / 1000);
    TUI.lt = now;
    const act = S.menu && !S.over && S.menu.hero;
    for (const h of S.heroes) {
      const on = h === act && !h.ko,
        tx = on ? SPOT.x - h.x : 0,
        ty = on ? SPOT.y - h.y : 0;
      h.mx = (h.mx || 0) + (tx - (h.mx || 0)) * Math.min(1, dt * 12);
      h.my = (h.my || 0) + (ty - (h.my || 0)) * Math.min(1, dt * 12);
      if (Math.abs(h.mx - tx) < 0.3) h.mx = tx;
      if (Math.abs(h.my - ty) < 0.3) h.my = ty;
    }
  }
  if (TUI.ring && TUI.ring.kind === 'hero') {
    const p = heroScreen(TUI.ring.h),
      hub = tRing.querySelector('.hub');
    if (hub) {
      hub.style.left = p.x + 'px';
      hub.style.top = p.y + 'px';
    }
  }
}
{
  const tl = () => {
    try {
      touchFrame();
    } catch (e) {
      errNote(e, 20);
    }
    requestAnimationFrame(tl);
  };
  requestAnimationFrame(tl);
}
addEventListener('resize', () => {
  if (TUI.on && TUI.ring && TUI.ring.kind === 'hero') touchSync();
  else if (TUI.ring) closeRing();
});
{
  let ui = null;
  try {
    ui = localStorage.getItem('ew-ui');
  } catch (e) {
    errNote(e, 21);
  }
  if (ui !== 'classic') {
    TUI.on = true;
    document.body.classList.add('touchui');
    placeOver(true);
  }
}
// #endregion
