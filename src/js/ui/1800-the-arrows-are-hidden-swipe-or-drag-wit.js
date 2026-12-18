/* v3.145.1: the ◀ ▶ arrows are hidden; swipe (or drag with the mouse) left or right on a hero screen to switch characters */
{
  let sx = 0,
    sy = 0,
    st = 0,
    ok = false;
  const arrow = d =>
    [...document.querySelectorAll(`.ffs-arr[data-hero="${d}"]`)].find(
      b => !b.disabled && b.parentElement && b.parentElement.offsetParent && !b.closest('[hidden]')
    );
  /* v3.146: on tabbed screens (Journal, Homestead ledger and menu, Quests, Options, shops) a swipe moves to the next or previous tab */
  const TAB_GROUPS = ['#jTabs', '#lTabs', '#fTabs', '#gTabs', '#optTabs', '#shopTabs'],
    tabGroup = () => {
      for (const s of TAB_GROUPS) {
        const g = document.querySelector(s);
        if (!g || g.closest('[hidden]')) continue;
        const sh = g.closest('.sheet');
        if (!(g.offsetParent || (g.closest('.side-min') && sh && !sh.hidden))) continue;
        const bs = [...g.querySelectorAll('button[aria-pressed]')].filter(b => !b.disabled);
        if (bs.length > 1) return bs;
      }
      return null;
    },
    tabStep = d => {
      const bs = tabGroup();
      if (!bs) return;
      const i = bs.findIndex(b => b.getAttribute('aria-pressed') === 'true');
      const n = bs[((i < 0 ? 0 : i) + d + bs.length) % bs.length];
      n.click();
      const sc = n.closest('.sheet');
      const body = sc && sc.querySelector('.ffj-body,#lBody,.slist');
      if (body) body.scrollTop = 0;
    };
  const start = (x, y, tg) => {
      ok = !tg.closest('.rtabw,svg,input,textarea,select,.dcyc,.dchart,.hschart') && (!!arrow(1) || !!tabGroup());
      sx = x;
      sy = y;
      st = performance.now();
    },
    end = (x, y) => {
      if (!ok) return;
      ok = false;
      const dx = x - sx,
        dy = y - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6 && performance.now() - st < 800) {
        const b = arrow(dx < 0 ? 1 : -1);
        if (b) b.click();
        else tabStep(dx < 0 ? 1 : -1);
      }
    };
  document.addEventListener(
    'touchstart',
    e => {
      if (e.touches.length !== 1) {
        ok = false;
        return;
      }
      const t = e.touches[0];
      start(t.clientX, t.clientY, e.target);
    },
    { passive: true, capture: true }
  );
  document.addEventListener(
    'touchend',
    e => {
      const t = e.changedTouches[0];
      end(t.clientX, t.clientY);
    },
    { passive: true, capture: true }
  );
  document.addEventListener(
    'pointerdown',
    e => {
      if (e.pointerType === 'mouse' && e.button === 0) start(e.clientX, e.clientY, e.target);
    },
    { passive: true, capture: true }
  );
  document.addEventListener(
    'pointerup',
    e => {
      if (e.pointerType === 'mouse') end(e.clientX, e.clientY);
    },
    { passive: true, capture: true }
  );
}

