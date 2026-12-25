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
  '<div class="tin"><canvas id="titleCv" width="380" height="144" aria-hidden="true"></canvas><div class="ttl" role="heading" aria-level="1"><span class="t1">Drakes</span><span class="t2">of Dusk and Dawn</span></div><div class="tbtns"><button type="button" id="tStart">Start</button><div id="tPick" role="group" aria-label="Saved games"><button type="button" id="tCont">Continue</button><button type="button" class="tarr" id="tPrev" aria-label="Previous save slot">‹</button><button type="button" class="tarr" id="tNext" aria-label="Next save slot">›</button></div></div><div class="tfoot">Parden Web Apps 2026</div><button type="button" class="tver" id="tVer"></button></div>';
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
/* v3.277: which slot the title is on. It opens on the latest save; a swipe on Continue (or ‹ ›, or the arrow keys)
   turns to another, and both buttons then mean that slot. */
let tSlot = 0; /* 0 until you choose one */
const titleSlot = () => {
  const L = tSlot ? null : latestSlot();
  return tSlot || (L ? L.n : 1);
};
/* where Start would put a new game: the slot you chose or, if you haven't, an empty one when there is one.
   `over` is the save it would replace. */
function startSlot() {
  const n = (!tSlot && [1, 2, 3].find(n => !slotInfo(n))) || titleSlot();
  return { n, over: slotInfo(n) };
}
function drawTitle() {
  const n = titleSlot(),
    i = slotInfo(n),
    to = startSlot(),
    c = $('tCont');
  /* not `disabled`: an empty slot still has to take a swipe */
  c.setAttribute('aria-disabled', String(!i));
  c.innerHTML =
    'Continue' +
    (i
      ? `<small>Slot ${n} · Lv ${i.lv} · ${esc(i.where)}</small><small class="when">Day ${i.day} · ${hm(i.play)} played</small>`
      : `<small>Slot ${n} · Empty</small><small class="when">${latestSlot() ? 'Start begins a new game here' : 'No saved game yet'}</small>`);
  $('tStart').innerHTML =
    'Start' +
    (tArm
      ? `<small>Tap again: slot ${to.n} (Lv ${to.over.lv}) will be replaced once you beat the dragon</small>`
      : `<small>${to.over ? 'New game, replacing' : 'New game in'} slot ${to.n}</small>`);
  $('tStart').classList.toggle('armed', !!tArm);
}
/* turn to the next or previous slot, round and round */
function turnSlot(dir) {
  tSlot = ((titleSlot() - 1 + dir + 3) % 3) + 1;
  tArm = 0; /* a warning about one slot must not carry over to another */
  ahead = null; /* get this save's map ready instead */
  drawTitle();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    for (const t of $('tCont').querySelectorAll('small'))
      t.animate(
        [
          { transform: `translateX(${dir * 40}px)`, opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 180, easing: 'ease-out' }
      );
}
$('tPrev').onclick = () => turnSlot(-1);
$('tNext').onclick = () => turnSlot(1);
{
  const box = $('tPick');
  let from = null,
    swiped = false;
  box.addEventListener('pointerdown', e => {
    from = { x: e.clientX, y: e.clientY, id: e.pointerId };
    swiped = false;
  });
  /* on the window, so a swipe that ends off the button still counts */
  addEventListener('pointerup', e => {
    if (!from || e.pointerId !== from.id) return;
    const dx = e.clientX - from.x,
      dy = e.clientY - from.y;
    from = null;
    if (Math.abs(dx) < 30 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    swiped = true;
    turnSlot(dx < 0 ? 1 : -1);
  });
  addEventListener('pointercancel', () => (from = null));
  /* the click that can follow a swipe must not also press Continue */
  box.addEventListener(
    'click',
    e => {
      if (!swiped || !e.detail) return;
      swiped = false;
      e.preventDefault();
      e.stopPropagation();
    },
    true
  );
  titleOv.addEventListener('keydown', e => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    turnSlot(d);
  });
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
    const n = titleSlot(),
      d = slotInfo(n) && readSlot(slotKey(n)),
      flags = (d && d.flags) || {};
    ahead = { ...worldFor(flags), day: flags.day || 1 };
  }
  if (paintSome(ms, ahead.key, ahead.land)) seasonSome(ms, seasonState(ahead.day), ahead.land);
}
function openTitle() {
  tArm = 0;
  tSlot = 0;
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
  const to = startSlot();
  if (to.over && !tArm) {
    tArm = 1;
    drawTitle();
    return;
  }
  useSlot(to.n);
  stage.classList.remove('map', 'castle');
  newGame();
  leaveTitle();
};
$('tCont').onclick = () => {
  const n = titleSlot();
  if (!slotInfo(n)) return;
  useSlot(n);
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
