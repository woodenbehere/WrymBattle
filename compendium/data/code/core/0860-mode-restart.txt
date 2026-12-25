/* ---------- mode + restart ---------- */
function setMode(m) {
  S.mode = m;
  $('mWait').setAttribute('aria-pressed', m === 'wait');
  $('mActive').setAttribute('aria-pressed', m === 'active');
}
$('mWait').onclick = () => setMode('wait');
$('mActive').onclick = () => setMode('active');
const fsBtn = $('fs'),
  docEl = document.documentElement;
const fsReq = docEl.requestFullscreen || docEl.webkitRequestFullscreen,
  fsExit = document.exitFullscreen || document.webkitExitFullscreen;
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
if (!fsReq || matchMedia('(display-mode: fullscreen)').matches) fsBtn.hidden = true;
fsBtn.onclick = () => {
  try {
    const r = fsEl() ? fsExit.call(document) : fsReq.call(docEl, { navigationUI: 'hide' });
    if (r && r.catch)
      r.catch(() => {
        fsBtn.hidden = true;
      });
  } catch (e) {
    fsBtn.hidden = true;
  }
};
const fsSync = () => {
  fsBtn.textContent = fsEl() ? 'Exit full screen' : 'Full screen';
};
document.addEventListener('fullscreenchange', fsSync);
document.addEventListener('webkitfullscreenchange', fsSync);
const helpOv = $('helpOv'),
  autoOv = $('autoOv'),
  autoBtn = $('autoBtn');
function openSheet(el, f) {
  S.paused = true;
  el.hidden = false;
  if (f) f.focus({ preventScroll: true });
}
function closeSheet(el) {
  if (el.contains(document.activeElement)) document.activeElement.blur();
  el.hidden = true;
  S.paused = [...document.querySelectorAll('.sheet')].some(x => !x.hidden);
}
$('helpBtn').onclick = () => openSheet(helpOv, $('helpClose'));
$('helpClose').onclick = () => closeSheet(helpOv);
let ngArm = 0;
$('newGameBtn').onclick = () => {
  const b = $('newGameBtn'),
    free = [1, 2, 3].find(n => !slotInfo(n));
  if (free) {
    clearTimeout(ngArm);
    ngArm = 0;
    saveGame();
    useSlot(free);
    closeSheet(helpOv);
    stage.classList.remove('map', 'castle');
    newGame();
    say(`New game started in empty slot ${free}. Your other saves are untouched.`);
    renderMenu();
    return;
  }
  if (!ngArm) {
    b.textContent = `All slots are full. Tap again to erase slot ${curSlot}`;
    ngArm = setTimeout(() => {
      ngArm = 0;
      b.textContent = 'Start a new game';
    }, 3500);
    return;
  }
  clearTimeout(ngArm);
  ngArm = 0;
  b.textContent = 'Start a new game';
  try {
    dropSlot(SAVE_KEY);
  } catch (e) {
    errNote(e, 13);
  }
  closeSheet(helpOv);
  stage.classList.remove('map');
  newGame();
};
let pickStrat = 'balanced',
  pickWho = {},
  pickHabit = {},
  pickSpread = 'off';
const SPREAD_OPTS = [
  ['off', 'Never'],
  ['3', '3 or more enemies'],
  ['2', '2 or more enemies'],
];
function drawAuto() {
  $('stratList').innerHTML = Object.entries(STRATS)
    .map(
      ([k, v]) =>
        `<button type="button" class="strat" data-s="${k}" aria-pressed="${k === pickStrat}"><b>${esc(v.name)}</b><span>${esc(v.d)}</span></button>`
    )
    .join('');
  $('autoWho').innerHTML = S.heroes
    .map(h => {
      const on = !!pickWho[h.key],
        hv = pickHabit[h.key] || '';
      const opts = ['<option value="">Follow strategy</option>']
        .concat(
          Object.entries(HABITS[h.key])
            .filter(([v]) => !TOMES[v] || h.skills.includes(v))
            .map(([v, l]) => `<option value="${v}"${v === hv ? ' selected' : ''}>${esc(l)}</option>`)
        )
        .join('');
      return `<div class="hrow"><button type="button" class="chip" data-k="${h.key}" aria-pressed="${on}">${esc(h.name)} <em>${esc(h.cls)}</em></button><select class="hab" id="hab-${h.key}" data-k="${h.key}" aria-label="Habit for ${esc(h.name)}"${on ? '' : ' disabled'}>${opts}</select></div>`;
    })
    .join('');
  $('autoSpread').innerHTML = SPREAD_OPTS.map(
    ([v, l]) => `<button type="button" data-sp="${v}" aria-pressed="${v === pickSpread}">${l}</button>`
  ).join('');
  $('autoOff').hidden = !S.auto.on;
  $('autoGo').textContent = S.auto.on ? 'Update auto battle' : 'Start auto battle';
  $('autoGo').disabled = !Object.values(pickWho).some(Boolean);
}
function syncAuto() {
  autoBtn.setAttribute('aria-pressed', String(S.auto.on));
  autoBtn.textContent = S.auto.on ? 'Auto ●' : 'Auto';
}
autoBtn.onclick = () => {
  pickSpread = S.auto.spread || 'off';
  pickStrat = S.auto.strat;
  pickWho = { ...S.auto.who };
  pickHabit = { ...(S.auto.habit || {}) };
  drawAuto();
  openSheet(autoOv, $('stratList').querySelector('[aria-pressed="true"]'));
};
$('stratList').onclick = e => {
  const b = e.target.closest('.strat');
  if (!b) return;
  pickStrat = b.dataset.s;
  drawAuto();
  $('stratList').querySelector(`[data-s="${pickStrat}"]`).focus({ preventScroll: true });
};
$('autoWho').onchange = e => {
  const sel = e.target.closest('select.hab');
  if (sel) pickHabit[sel.dataset.k] = sel.value;
};
$('autoWho').onclick = e => {
  const b = e.target.closest('.chip');
  if (!b) return;
  const k = b.dataset.k;
  pickWho[k] = !pickWho[k];
  drawAuto();
  $('autoWho').querySelector(`[data-k="${k}"]`).focus({ preventScroll: true });
};
$('autoSpread').onclick = e => {
  const b = e.target.closest('[data-sp]');
  if (!b) return;
  pickSpread = b.dataset.sp;
  drawAuto();
  $('autoSpread').querySelector(`[data-sp="${pickSpread}"]`).focus({ preventScroll: true });
};
$('autoGo').onclick = () => {
  S.auto = { on: true, strat: pickStrat, who: { ...pickWho }, habit: { ...pickHabit }, spread: pickSpread };
  if (typeof saveOpts === 'function') saveOpts();
  if (S.menu && isAuto(S.menu.hero)) S.menu = null;
  closeSheet(autoOv);
  syncAuto();
  say(`Auto battle: ${STRATS[pickStrat].name}.`);
  renderMenu();
};
$('autoOff').onclick = () => {
  S.auto.on = false;
  closeSheet(autoOv);
  syncAuto();
  say('Manual control restored.');
  renderMenu();
};
$('autoCancel').onclick = () => closeSheet(autoOv);
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!chSheet.hidden) return; /* the chess sheet minds its own keys (chSheetKey) */
  const open = [...document.querySelectorAll('.sheet')].find(x => !x.hidden);
  if (open) {
    closeSheet(open);
    renderMenu();
  }
});
$('again').onclick = async () => {
  while (S.busy) await sleep(50);
  const f = S.onContinue || newGame;
  S.onContinue = null;
  f();
};
