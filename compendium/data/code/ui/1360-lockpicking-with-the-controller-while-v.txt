/* v3.101: lockpicking with the controller. While Vesh works a lock, the confirm button always sets the pin (nothing else can
   take it), ○ stops, and a press counts if the pick was in the gold during the last ~70 ms, to cover Bluetooth lag. */
function gpLockTick(now) {
  const L = S.lock;
  if (!tRing.hidden) closeRing();
  if (GP.panel) {
    GP.panel = false;
    if (GP.foc) GP.foc.classList.remove('gpf');
  }
  const H = L._gpH || (L._gpH = []);
  H.push([now, L.pos]);
  while (H.length && now - H[0][0] > 90) H.shift();
}
function gpPick() {
  const L = S.lock;
  if (!L) return;
  const now = performance.now(),
    inZ = v => v >= L.zone[0] && v <= L.zone[1];
  if (!inZ(L.pos)) {
    const hit = (L._gpH || [])
      .slice()
      .reverse()
      .find(([t, v]) => now - t <= 70 && inZ(v));
    if (hit) L.pos = hit[1];
  }
  const d0 = L.done,
    m0 = L.miss;
  L._gpH = [];
  lockTap();
  if (!S.lock && d0 + 1 >= L.pins && L.done > d0) gpRumble(260, 0.6, 0.6);
  else if (L.done > d0) gpRumble(90, 0.5, 0.2);
  else if (L.miss > m0) gpRumble(180, 0.9, 0);
}
