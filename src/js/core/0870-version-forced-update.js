/* ---------- version + forced update ---------- */
const verBtn = $('verBtn'),
  APP_VERSION = verBtn.textContent.trim().replace(/^v/, '');
// #region the footer label is the one place the version is written
/* the footer label is the one place the version is written */ let verArm = 0;
verBtn.textContent = 'v' + APP_VERSION;
verBtn.onclick = async () => {
  if (!verArm) {
    verBtn.classList.add('armed');
    verBtn.textContent = 'Tap again to update';
    verArm = setTimeout(() => {
      verArm = 0;
      verBtn.classList.remove('armed');
      verBtn.textContent = 'v' + APP_VERSION;
    }, 3500);
    return;
  }
  clearTimeout(verArm);
  verBtn.classList.remove('armed');
  verBtn.textContent = 'Updating…';
  verBtn.disabled = true;
  let hadWorker = false;
  try {
    if ('serviceWorker' in navigator) {
      /* only this game's: other apps on the same site have their own (v3.268) */
      const reg = await navigator.serviceWorker.getRegistration();
      hadWorker = !!reg;
      if (reg) await reg.unregister();
    }
  } catch (e) {
    errNote(e, 14);
  }
  try {
    if (window.caches) {
      const ks = await caches.keys();
      await Promise.all(ks.filter(k => k.startsWith('ember-wyrm-v')).map(k => caches.delete(k)));
    }
  } catch (e) {
    errNote(e, 15);
  }
  if (!hadWorker) {
    location.reload();
    return;
  }
  const u = new URL(location.href);
  u.searchParams.set('u', Date.now());
  location.replace(u.toString());
};

buildWorld();
newGame(); /* something to stand on until Start or Continue is tapped on the title screen */
syncAuto();
try {
  const u = new URL(location.href);
  if (u.searchParams.has('u')) {
    u.searchParams.delete('u');
    history.replaceState(null, '', u.pathname + u.search + u.hash);
    setTimeout(() => say(`Updated. Running v${APP_VERSION}.`), 400);
  }
} catch (e) {
  errNote(e, 16);
}
// #endregion
