/* v3.87: every menu sheet gets a small ✕ in its top-right corner that closes everything and returns to the hero (town, dungeon or world map) */
const SHEET_SKIP = new Set(['titleOv', 'introOv', 'choiceOv', 'nameOv']);
function closeAllSheets(again) {
  if (typeof DUI !== 'undefined') DUI.remote = false;
  try {
    ffmBack = false;
  } catch (e) {
    errNote(e, 57);
  }
  for (let pass = 0; pass < 8; pass++) {
    const open = [...document.querySelectorAll('.sheet')].filter(x => !x.hidden && !SHEET_SKIP.has(x.id));
    if (!open.length) break;
    const sh = open[open.length - 1];
    const btn =
      sh.querySelector('#' + sh.id.replace(/Ov$/, '') + 'Close') ||
      sh.querySelector('#autoCancel') ||
      [...sh.querySelectorAll('button')].find(
        b => !b.classList.contains('sheetX') && /^(close|back ↩|leave shop|back to th)/i.test(b.textContent.trim())
      );
    if (btn && pass < 4) {
      btn.click();
    } else {
      closeSheet(sh);
    }
  }
  if (!again) setTimeout(() => closeAllSheets(true), 30);
  if (S.scene !== 'battle' && typeof renderMenu === 'function') renderMenu();
}
function ensureX(sh) {
  if (SHEET_SKIP.has(sh.id)) return;
  const host = sh.firstElementChild;
  if (!host || host.classList.contains('sheetX')) return;
  if (host.querySelector(':scope>.sheetX')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sheetX';
  b.setAttribute('aria-label', 'Close and return to the game');
  b.textContent = '✕';
  b.addEventListener('click', e => {
    e.stopPropagation();
    e.preventDefault();
    closeAllSheets();
  });
  host.classList.add('hasX');
  host.appendChild(b);
}
function watchSheet(sh) {
  if (sh.__xw) return;
  sh.__xw = 1;
  ensureX(sh);
  new MutationObserver(() => ensureX(sh)).observe(sh, { childList: true });
}
setTimeout(() => {
  for (const sh of document.querySelectorAll('.sheet')) watchSheet(sh);
}, 0);
hook(
  'openSheet',
  'v3.70: v3.87: every menu sheet gets a small ✕ in its…',
  os2 =>
    function (el, f) {
      watchSheet(el);
      ensureX(el);
      return os2(el, f);
    }
);
