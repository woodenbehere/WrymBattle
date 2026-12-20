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
