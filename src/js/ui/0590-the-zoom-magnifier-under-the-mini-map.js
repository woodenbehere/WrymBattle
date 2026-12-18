/* ---------- v3.33: the zoom magnifier under the mini map (touch view) ---------- */
const TZ = [1, 1.5, 2, 3];
TUI.z = 1;
try {
  const z = +localStorage.getItem('ew-tzoom');
  if (TZ.includes(z)) TUI.z = z;
} catch (e) {
  errNote(e, 26);
}
const tZoom = document.createElement('button');
tZoom.type = 'button';
tZoom.id = 'tzoom';
tZoom.setAttribute('aria-label', 'Zoom the map out');
tZoom.innerHTML =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 10l4.5 4.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg><span></span>';
stage.appendChild(tZoom);
tZoom.addEventListener('pointerdown', e => e.stopPropagation(), true);
tZoom.onclick = e => {
  e.stopPropagation();
  TUI.z = TZ[(TZ.indexOf(TUI.z) + 1) % TZ.length];
  try {
    localStorage.setItem('ew-tzoom', String(TUI.z));
  } catch (_) {
    errNote(_, 27);
  }
  syncTZoom(true);
  say(
    TUI.z === 1
      ? 'View: normal.'
      : `View: zoomed out ${czZoomable() ? Math.round(Math.min(TUI.z, czMax()) * 10) / 10 : TUI.z}×. Tap the magnifier again to change it.`
  );
};
function syncTZoom(force) {
  const onCz = TUI.on && czZoomable(),
    onMap = (TUI.on && S && S.scene === 'map') || onCz;
  tZoom.classList.toggle('on', onMap);
  const shown = onCz ? Math.min(TUI.z, czMax()) : TUI.z;
  tZoom.querySelector('span').textContent = shown === 1 ? '1×' : Math.round(shown * 10) / 10 + '×';
  if (onMap) {
    const a = !miniEl.hidden && miniEl.offsetHeight ? miniEl : !miniM.hidden && miniM.offsetHeight ? miniM : null;
    tZoom.style.top = (a ? a.offsetTop + a.offsetHeight + 8 : 6) + 'px';
  }
  if (TUI.on && !document.body.classList.contains('bigmap')) {
    const want = onCz ? Math.min(TUI.z, czMax()) : onMap ? TUI.z : 1;
    if ((S.zoom || 1) !== want || cv.width !== Math.round(W * want) || force) setZoom(want);
  }
}
hook(
  'touchFrame',
  'v3.33: the zoom magnifier under the mini map',
  tf =>
    function () {
      tf();
      try {
        syncTZoom();
      } catch (e) {
        errNote(e, 28);
      }
    }
);
hook(
  'setUI',
  'v3.33: the zoom magnifier under the mini map',
  su =>
    function (on) {
      su(on);
      if (!on && !document.body.classList.contains('bigmap')) setZoom(1);
      syncTZoom(true);
    }
);
