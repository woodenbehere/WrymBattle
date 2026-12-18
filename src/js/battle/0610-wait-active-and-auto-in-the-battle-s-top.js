/* ---------- v3.37: Wait/Active and Auto in the battle's top-right corner (touch view) ---------- */
let tbHold = 0,
  tbHeld = false;
const tBtl = document.createElement('div');
tBtl.id = 'tbtl';
tBtl.innerHTML =
  '<button type="button" id="tbAuto" title="Tap: auto or manual. Hold: auto battle settings">Auto</button><button type="button" id="tbMode" title="Tap to switch between Wait and Active">Wait</button>';
stage.appendChild(tBtl);
function tbToggleAuto() {
  const on = !S.auto.on;
  if (on && !Object.values(S.auto.who).some(Boolean)) S.auto.who = Object.fromEntries(S.heroes.map(h => [h.key, true]));
  S.auto.on = on;
  if (on && S.menu && isAuto(S.menu.hero)) S.menu = null;
  syncAuto();
  if (typeof saveOpts === 'function') saveOpts();
  renderMenu();
  syncTBtl();
  say(
    on
      ? `Auto battle on (${STRATS[S.auto.strat].name}). Hold Auto for settings.`
      : 'Manual: you choose every command. Hold Auto for settings.'
  );
}
{
  const ab = $('tbAuto');
  tBtl.addEventListener('pointerdown', e => {
    e.stopPropagation();
    if (!e.target.closest('#tbAuto')) return;
    tbHeld = false;
    clearTimeout(tbHold);
    ab.classList.add('press');
    tbHold = setTimeout(() => {
      tbHeld = true;
      ab.classList.remove('press');
      try {
        navigator.vibrate && navigator.vibrate(15);
      } catch (_) {
        errNote(_, 30);
      }
      autoBtn.click();
    }, 550);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave'])
    ab.addEventListener(ev, () => {
      clearTimeout(tbHold);
      ab.classList.remove('press');
    });
  ab.addEventListener('contextmenu', e => e.preventDefault());
}
tBtl.addEventListener('click', e => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'tbMode') {
    const m = S.mode === 'wait' ? 'active' : 'wait';
    setMode(m);
    say(m === 'wait' ? 'Wait: gauges pause while you choose.' : 'Active: gauges keep filling while you choose.');
    syncTBtl();
    return;
  }
  if (b.id === 'tbAuto') {
    if (tbHeld) {
      tbHeld = false;
      return;
    }
    tbToggleAuto();
  }
});
function syncTBtl() {
  const on = TUI.on && S && S.scene === 'battle' && !S.over;
  tBtl.classList.toggle('on', on);
  if (!on) return;
  const m = $('tbMode');
  m.textContent = S.mode === 'active' ? 'Active' : 'Wait';
  m.classList.toggle('act', S.mode === 'active');
  const a = $('tbAuto'),
    n = S.heroes.filter(h => S.auto.who[h.key]).length;
  a.textContent = S.auto.on && n ? `Auto · ${n}` : 'Manual';
  a.classList.toggle('on', !!(S.auto.on && n));
}
hook(
  'touchFrame',
  'v3.37: wait active and auto in the battle s top',
  tf2 =>
    function () {
      tf2();
      try {
        syncTBtl();
      } catch (e) {
        errNote(e, 31);
      }
    }
);
