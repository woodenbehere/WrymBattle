/* v3.153: hold your thumb on an enemy in battle and every hero you control Fights that enemy as soon as their turn comes */
{
  const HF = { on: false, id: null, x: 0, y: 0, t0: 0, said: false, foe: null };
  const pt = e => {
    const { fx, fy } = stageXY(e);
    return { x: fx * W, y: fy * H };
  };
  document.addEventListener(
    'pointerdown',
    e => {
      if (S.scene !== 'battle' || S.over || !e.isPrimary) return;
      if (e.target.closest('button,.sheet:not([hidden])')) return;
      const r = cv.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      const p = pt(e),
        i = foeAt(p.x, p.y);
      if (i < 0) return;
      Object.assign(HF, { on: true, id: e.pointerId, x: p.x, y: p.y, t0: performance.now(), foe: S.foes[i] });
    },
    { capture: true }
  );
  {
    window.__HF = HF;
  }
  document.addEventListener(
    'pointermove',
    e => {
      if (!HF.on || e.pointerId !== HF.id) return;
      const p = pt(e);
      HF.x = p.x;
      HF.y = p.y;
    },
    { capture: true, passive: true }
  );
  const stop = e => {
    if (HF.on && (!e || e.pointerId === HF.id)) HF.on = false;
  };
  ['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, stop, { capture: true }));
  window.addEventListener('blur', () => stop());
  every(
    80,
    () => {
      if (!HF.on) return;
      if (S.scene !== 'battle' || S.over) {
        HF.on = false;
        return;
      }
      if (performance.now() - HF.t0 < 280) return;
      const i = foeAt(HF.x, HF.y);
      if (i < 0) return;
      const foe = S.foes[i];
      if (!foe || foe.dead) return;
      HF.foe = foe;
      const m = S.menu,
        h = m && m.hero;
      if (!h || h.ko || h.stone) return;
      if (m.view !== 'root' && !(m.view === 'foe' && m.pending && m.pending.kind === 'fight')) return;
      const fb = cmdEl.querySelector('button.opt[data-a="fight"]');
      if (m.view === 'root' && (!fb || fb.disabled)) return;
      if (!tRing.hidden) closeRing();
      queueHero(h, 'fight', null, null, foe);
      try {
        navigator.vibrate && navigator.vibrate(12);
      } catch (_) {
        errNote(_, 86);
      }
      if (!HF.said) {
        HF.said = true;
        say(`Holding on the ${foe.label || 'enemy'}: everyone fights it.`);
      }
    },
    'hold on a foe'
  );
  {
    const sb = startBattle;
    startBattle = function () {
      HF.on = false;
      HF.said = false;
      return sb.apply(this, arguments);
    };
  }
}
