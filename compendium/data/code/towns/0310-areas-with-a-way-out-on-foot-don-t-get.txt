/* v3.57.1: areas with a way out on foot don't get a Leave command: walk out, or cast Exit */
function mapHasExit() {
  try {
    return CASTLE.some(r => r.includes('E'));
  } catch (e) {
    return false;
  }
}
function renderCastleMenu() {
  if (S.flags.solo) return renderSoloMenu();
  cmdEl.innerHTML =
    `<div class="cmd-h"><span class="who">${esc(IM ? IM.name : 'Castle Valemont')}</span><span class="cls">${esc(S.croom || '')} · ${fmtG(S.gil)} · <span class="clk">${clkText()}</span></span></div>` +
    opt('party', 'Party', '', 'Status and equipment') +
    hsOpt() +
    opt('journal', 'Journal', '', 'Stats, records, the Fish Book and your notes') +
    (exitOk()
      ? opt(
          'exit',
          exitArmed() ? 'Tap again to cast Exit' : 'Exit',
          SK.exit.mp + ' MP',
          'Ilse warps the party out to the world map',
          !exitReady(),
          exitArmed() ? 'armed' : ''
        )
      : '') +
    (IM && (!IM.leave || mapHasExit()) ? '' : opt('leave', IM ? IM.leave : 'Leave castle')) +
    `<div class="log"><p>${esc('Walk into people to talk, and into doors, chests and beds to use them.')}</p><p>${esc(S.log[S.log.length - 1] || '')}</p></div>`;
}
// #region dialogue window
/* dialogue window */
const dlgEl = $('dlg'),
  dlgText = $('dlgText');
function showDialog(lines, done) {
  if (!lines || !lines.length) {
    if (done) done();
    return;
  }
  S.dlg = { lines, i: 0, done };
  dlgText.textContent = lines[0];
  dlgEl.hidden = false;
  for (const k in keys) keys[k] = false;
  steer = null;
}
function advanceDlg() {
  const d = S.dlg;
  if (!d) return;
  d.i++;
  if (d.i >= d.lines.length) {
    dlgEl.hidden = true;
    S.dlg = null;
    renderMenu();
    if (d.done) d.done();
    return;
  }
  dlgText.textContent = d.lines[d.i];
}
dlgEl.addEventListener('pointerdown', e => {
  e.stopPropagation();
  advanceDlg();
});
addEventListener(
  'keydown',
  e => {
    if (!S || !S.dlg) return;
    if (['Enter', ' ', 'z', 'Z', 'Escape'].includes(e.key) || MOVE_KEYS.includes(e.key.toLowerCase())) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) advanceDlg();
    }
  },
  true
);
// #endregion
