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
function drawTitleArt(ms) {
  if (titleOv.hidden) return;
  const t = (ms / 1000) * 0.45,
    sv = S.dragon;
  tctx.clearRect(0, 0, 380, 144);
  for (const [look, x, flip, ph] of [
    [0, 0, false, 0],
    [2, 190, true, 1.7],
  ]) {
    S.dragon = { look, jaw: Math.max(0, Math.sin(t * 0.9 + ph)) * 0.35, mouth: 0, charging: false, flash: 0 };
    try {
      drawDragon(t + ph);
    } catch (e) {
      errNote(e, 46);
    }
    tctx.save();
    if (flip) {
      tctx.translate(x + 190, 0);
      tctx.scale(-1, 1);
      tctx.drawImage(dc, 0, 0);
    } else tctx.drawImage(dc, x, 0);
    tctx.restore();
  }
  S.dragon = sv;
  requestAnimationFrame(drawTitleArt);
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
function openTitle() {
  tArm = 0;
  syncTVer();
  closeRing && closeRing();
  drawTitle();
  openSheet(titleOv, $(latestSlot() ? 'tCont' : 'tStart'));
  requestAnimationFrame(drawTitleArt);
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
