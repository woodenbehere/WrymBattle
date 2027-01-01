/* ---------- v3.49: save backup: export every save slot and setting to a file, restore it after a reinstall ---------- */
const BK_LAST = 'ew-lastbackup';
const bkKeys = () => {
  const ks = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('ember-wyrm') || k.startsWith('ew-')) && k !== BK_LAST) ks.push(k);
    }
  } catch (e) {
    errNote(e, 47);
  }
  return ks;
};
function bkSlots(data) {
  return [1, 2, 3].filter(n => data[slotKey(n)]).length;
}
function bkDay(t) {
  try {
    return new Date(t).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return t;
  }
}
function bkLastText() {
  const t = localStorage.getItem(BK_LAST);
  return t ? `Last backup: ${bkDay(t)}.` : 'No backup made yet.';
}
function bkFile() {
  const data = {};
  for (const k of bkKeys()) data[k] = localStorage.getItem(k);
  const json = JSON.stringify(
    { app: 'ember-wyrm', ver: 'v' + APP_VERSION, made: new Date().toISOString(), data },
    null,
    1
  );
  const d = new Date(),
    name = `ember-wyrm-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
  return { json, name, slots: bkSlots(data) };
}
const bkCanShare = (() => {
  try {
    return !!(
      navigator.canShare && navigator.canShare({ files: [new File(['x'], 't.json', { type: 'application/json' })] })
    );
  } catch (e) {
    return false;
  }
})();
async function bkExport(share) {
  if (S.scene === 'battle') {
    say('Finish the battle first.');
    return;
  }
  if (S.scene !== 'title')
    try {
      saveGame();
    } catch (e) {
      errNote(e, 48);
    }
  const { json, name, slots } = bkFile();
  if (!slots && !localStorage.getItem(CHP_KEY)) {
    say('There are no saved games to back up yet.');
    return;
  }
  let done = false;
  if (share && bkCanShare) {
    try {
      await navigator.share({
        files: [new File([json], name, { type: 'application/json' })],
        title: 'Drakes of Dusk and Dawn save backup',
        text: 'Drakes of Dusk and Dawn save backup',
      });
      done = true;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  if (!done) {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' })),
      a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  try {
    localStorage.setItem(BK_LAST, new Date().toISOString());
  } catch (e) {
    errNote(e, 49);
  }
  say(
    share && done
      ? `Backup shared (${slots} saved game${slots > 1 ? 's' : ''}). Keep it somewhere safe, like Google Drive or your email.`
      : `Backup saved as ${name} in your Downloads (${slots} saved game${slots > 1 ? 's' : ''}).`
  );
  if (!optOv.hidden) drawOptions();
}
let bkPending = null,
  bkAfter = null;
const bkInput = document.createElement('input');
bkInput.type = 'file';
bkInput.id = 'bkIn';
bkInput.accept = '.json,application/json,text/plain';
bkInput.hidden = true;
document.body.appendChild(bkInput);
function bkPick(after) {
  bkAfter = after || null;
  bkInput.value = '';
  bkInput.click();
}
bkInput.onchange = () => {
  const f = bkInput.files && bkInput.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    let o = null;
    try {
      o = JSON.parse(r.result);
    } catch (e) {
      errNote(e, 50);
    }
    if (
      !o ||
      o.app !== 'ember-wyrm' ||
      !o.data ||
      typeof o.data !== 'object' ||
      !(bkSlots(o.data) || o.data[CHP_KEY])
    ) {
      say('That file isn’t a Drakes of Dusk and Dawn backup.');
      bkPending = null;
      if (!optOv.hidden) drawOptions();
      return;
    }
    bkPending = o;
    if (bkAfter) bkAfter(o);
    else if (!optOv.hidden) drawOptions();
  };
  r.onerror = () => say('That file couldn’t be read.');
  r.readAsText(f);
};
function bkRestore(o) {
  try {
    for (const k of bkKeys()) if (k.startsWith('ember-wyrm-save')) localStorage.removeItem(k);
    for (const [k, v] of Object.entries(o.data))
      if (typeof v === 'string' && (k.startsWith('ember-wyrm') || k.startsWith('ew-'))) localStorage.setItem(k, v);
    localStorage.setItem(BK_LAST, o.made || new Date().toISOString());
  } catch (e) {
    say('The backup couldn’t be restored: the phone’s storage refused it.');
    return;
  }
  location.reload();
}
// #region Options › Gameplay: the backup rows
/* Options › Gameplay: the backup rows */
/* Options › Gameplay: the save backup rows (v3.49) */
function backupOptions() {
  if (oTab !== 'play') return;
  const card = $('optCard');
  const rows = `<p class="lab">Save backup</p>
  ${optRow(
    'Back up saves',
    `Your saves live only on this device; uninstalling the app or clearing its data erases them. Keep a backup file in Google Drive or your email. ${bkLastText()}`,
    `<span class="bkbtns">${bkCanShare ? '<button type="button" class="btn sm" data-o="bk:share">Share…</button>' : ''}<button type="button" class="btn sm" data-o="bk:save">Download</button></span>`
  )}
  ${
    bkPending
      ? optRow(
          `Restore the backup from ${esc(bkDay(bkPending.made))}?`,
          `${bkSlots(bkPending.data)} saved game${bkSlots(bkPending.data) > 1 ? 's' : ''}${bkPending.ver ? ' from ' + esc(bkPending.ver) : ''}. This replaces every save on this device, and the game restarts.`,
          '<span class="bkbtns"><button type="button" class="btn sm bkgo" data-o="bk:go">Restore</button><button type="button" class="btn sm" data-o="bk:no">Cancel</button></span>'
        )
      : optRow(
          'Restore from backup',
          'Load a backup file. It replaces the saves on this device.',
          '<button type="button" class="btn sm" data-o="bk:pick">Choose file…</button>'
        )
  }`;
  card.insertAdjacentHTML('beforeend', rows);
}
optOv.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-o^="bk:"]');
    if (!b) return;
    e.stopPropagation();
    const a = b.dataset.o.slice(3);
    if (a === 'share') bkExport(true);
    else if (a === 'save') bkExport(false);
    else if (a === 'pick') bkPick();
    else if (a === 'no') {
      bkPending = null;
      drawOptions();
    } else if (a === 'go' && bkPending) bkRestore(bkPending);
  },
  true
);
// #endregion
// #region title screen: restore after a reinstall
/* title screen: restore after a reinstall */
{
  const tb = titleOv.querySelector('.tbtns');
  const rb = document.createElement('button');
  rb.type = 'button';
  rb.id = 'tRest';
  rb.className = 'trest';
  tb.after(rb);
  const dT = drawTitle;
  drawTitle = function () {
    dT();
    const has = !!latestSlot();
    rb.hidden = has && !bkPending;
    rb.innerHTML =
      bkPending && titleOv.contains(rb) && rb.dataset.armed
        ? `Restore backup from ${esc(bkDay(bkPending.made))}? Tap again`
        : 'Restore a saved-game backup';
  };
  rb.onclick = () => {
    if (bkPending && rb.dataset.armed) {
      bkRestore(bkPending);
      return;
    }
    bkPick(o => {
      rb.dataset.armed = '1';
      drawTitle();
    });
  };
  drawTitle();
}
// #endregion
// #region a gentle reminder now and then
/* a gentle reminder now and then */
{
  const tc = $('tCont').onclick;
  $('tCont').onclick = () => {
    tc();
    try {
      const t = localStorage.getItem(BK_LAST),
        old = !t || Date.now() - new Date(t) > 14 * 864e5,
        nag = +localStorage.getItem('ew-bknag') || 0;
      if (!saveNote && old && Date.now() - nag > 3 * 864e5) {
        localStorage.setItem('ew-bknag', String(Date.now()));
        setTimeout(() => say('Tip: back up your saves in Options › Gameplay so a reinstall can’t erase them.'), 2500);
      }
    } catch (e) {
      errNote(e, 51);
    }
  };
}
// #endregion
