/* ---------- v3.31: the title screen ---------- */
addEventListener(
  'keydown',
  e => {
    if (e.key === 'Escape' && !titleOv.hidden) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },
  true
);
const titleOv = document.createElement('div');
titleOv.id = 'titleOv';
titleOv.className = 'sheet';
titleOv.setAttribute('role', 'dialog');
titleOv.setAttribute('aria-modal', 'true');
titleOv.setAttribute('aria-label', 'Ember Dragon');
titleOv.innerHTML =
  '<div class="tin"><canvas id="titleCv" width="380" height="144" aria-hidden="true"></canvas><div class="ttl" role="heading" aria-level="1"><span class="t1">Drakes</span><span class="t2">of Dusk and Dawn</span></div><div class="tbtns"><button type="button" id="tStart">Start</button><button type="button" id="tCont">Continue</button></div><div class="tfoot">Parden Web Apps 2026</div><button type="button" class="tver" id="tVer"></button></div>';
document.body.appendChild(titleOv);
const titleCv = $('titleCv'),
  tctx = titleCv.getContext('2d');
tctx.imageSmoothingEnabled = false;
let tArm = 0;
function latestSlot() {
  let best = null;
  for (const n of [1, 2, 3]) {
    const i = slotInfo(n);
    if (i && (!best || (i.at || 0) > (best.i.at || 0))) best = { n, i };
  }
  return best;
}
function drawTitle() {
  const L = latestSlot(),
    c = $('tCont');
  c.disabled = !L;
  c.innerHTML =
    'Continue' +
    (L ? `<small>Slot ${L.n} · Lv ${L.i.lv} · ${esc(L.i.where)}</small>` : '<small>No saved game yet</small>');
  $('tStart').innerHTML = tArm
    ? `Start<small>Tap again: slot ${curSlot} will be replaced once you beat the dragon</small>`
    : 'Start';
  $('tStart').classList.toggle('armed', !!tArm);
}
const tVer = $('tVer');
function syncTVer() {
  tVer.textContent = verBtn.classList.contains('armed')
    ? 'Tap again to update'
    : verBtn.textContent.replace(/^v?/, 'v');
  tVer.title = 'Tap twice to check for and install the latest update';
  tVer.classList.toggle('armed', verBtn.classList.contains('armed'));
  tVer.disabled = verBtn.disabled;
}
tVer.onclick = () => {
  verBtn.click();
  const loop = () => {
    if (titleOv.hidden) return;
    syncTVer();
    if (verBtn.classList.contains('armed') || verBtn.disabled) setTimeout(loop, 250);
  };
  loop();
};
/* (v3.269) While the title is up, get the world map ready for the game that Continue would load: its picture, then the
   season's colours for the day it was saved on. Once the title has gone, just finish the picture if it's still needed. */
let ahead = null; /* what to get ready; worked out on the first frame of the title */
function paintAhead(ms) {
  if (titleOv.hidden) {
    paintSome(ms);
    return;
  }
  if (!ahead) {
    const L = latestSlot(),
      d = L && readSlot(slotKey(L.n)),
      flags = (d && d.flags) || {};
    ahead = { ...worldFor(flags), day: flags.day || 1 };
  }
  if (paintSome(ms, ahead.key, ahead.land)) seasonSome(ms, seasonState(ahead.day), ahead.land);
}
function openTitle() {
  tArm = 0;
  ahead = null;
  syncTVer();
  closeRing && closeRing();
  drawTitle();
  openSheet(titleOv, $(latestSlot() ? 'tCont' : 'tStart'));
  setTimeout(() => requestAnimationFrame(drawTitleArt), 30); /* the words and buttons first, then the dragons */
}
function leaveTitle() {
  closeSheet(titleOv);
  renderMenu();
}
$('tStart').onclick = () => {
  const free = [1, 2, 3].find(n => !slotInfo(n));
  if (!free && !tArm) {
    tArm = 1;
    drawTitle();
    return;
  }
  useSlot(free || curSlot);
  stage.classList.remove('map', 'castle');
  newGame();
  leaveTitle();
};
$('tCont').onclick = () => {
  const L = latestSlot();
  if (!L) return;
  useSlot(L.n);
  stage.classList.remove('map', 'castle');
  if (!loadSave()) {
    say('That save could not be read. It has been kept as it is.');
    drawTitle();
    return;
  }
  leaveTitle();
  if (saveNote) setTimeout(() => say(saveNote), 700);
};
openTitle();
