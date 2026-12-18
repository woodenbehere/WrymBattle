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

