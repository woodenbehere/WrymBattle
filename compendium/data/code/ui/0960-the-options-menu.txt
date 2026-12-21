/* ---------- v3.27: the Options menu ---------- */
const optOv = $('optOv');
let optBack = false,
  helpBack = false;
$('helpClose').addEventListener('click', () => {
  if (helpBack) {
    helpBack = false;
    setTimeout(openOptions, 0);
  }
});
function saveOpts() {
  try {
    localStorage.setItem('ew-opts', JSON.stringify({ auto: S.auto, mode: S.mode }));
  } catch (e) {
    errNote(e, 24);
  }
}
try {
  const o = JSON.parse(localStorage.getItem('ew-opts') || 'null');
  if (o) {
    if (o.auto && STRATS[o.auto.strat])
      S.auto = {
        on: !!o.auto.on,
        strat: o.auto.strat,
        who: { ...S.auto.who, ...(o.auto.who || {}) },
        habit: { ...(o.auto.habit || {}) },
      };
    if (o.mode === 'wait' || o.mode === 'active') setMode(o.mode);
    syncAuto();
  }
} catch (e) {
  errNote(e, 25);
}
hook(
  'setMode',
  'v3.27: the options menu',
  sm =>
    function (m) {
      sm(m);
      saveOpts();
    }
);
for (const id of ['autoGo', 'autoOff']) $(id).addEventListener('click', saveOpts);
function optSeg(key, cur, choices) {
  return `<span class="seg" role="group">${choices.map(([v, l]) => `<button type="button" data-o="${key}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</span>`;
}
function optRow(t, d, ctl) {
  return `<div class="orow"><span><b>${t}</b><small>${d}</small></span>${ctl}</div>`;
}
let oTab = 'battle',
  aboutLog = false;
// #region CHANGELOG: see ../data/0950-changelog.js
/* CHANGELOG: see ../data/0950-changelog.js */ /*/CHANGELOG*/
function logWhen(t) {
  try {
    return new Date(t).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch (e) {
    return t;
  }
}
function drawOptions() {
  /* the Options sheet, then the rows later features add to its tabs */
  if (oTab !== 'about') errView = false; /* v3.232: leaving About closes the error log */
  drawOptionsCard();
  backupOptions(); /* v3.49 */
  openingOptions(); /* v3.51 */
  endingOptions(); /* v3.97 */
  controllerOptions(); /* v3.99 */
  fishingOptions(); /* v3.231 */
  errLogOptions(); /* v3.232 */
  coffeeBarOptions(); /* v3.237 */
  lookOptions(); /* v3.239 */
}
/* the Options sheet: the tabs and the card for the open tab (oTab) */
function drawOptionsCard() {
  const enc = S.world && S.world.enc !== false,
    who = S.heroes.filter(h => S.auto.who[h.key]).map(h => h.name);
  $('optSub').textContent =
    `${S.auto.on ? 'Auto · ' + STRATS[S.auto.strat].name : 'Manual'} · ${S.mode === 'wait' ? 'Wait' : 'Active'}`;
  $('optTabs').innerHTML = [
    ['battle', 'Battle'],
    ['play', 'Gameplay'],
    ['sound', 'Sound'],
    ['display', 'Display'],
    ['about', 'About'],
  ]
    .map(
      ([k, n]) =>
        `<button type="button" class="ffm-cmd" data-o="tab" data-v="${k}" aria-pressed="${k === oTab}">${n}</button>`
    )
    .join('');
  let h = '';
  if (oTab === 'battle')
    h = `${optRow(
      'Battle control',
      S.auto.on ? `Auto battle is on for ${who.length ? esc(who.join(', ')) : 'no one'}.` : 'You choose every command.',
      optSeg('auto', S.auto.on ? 1 : 0, [
        [0, 'Manual'],
        [1, 'Auto'],
      ])
    )}
  <p class="lab">Auto strategy</p>
  <div class="strats">${Object.entries(STRATS)
    .map(
      ([k, v]) =>
        `<button type="button" class="strat" data-o="strat" data-v="${k}" aria-pressed="${k === S.auto.strat}"><b>${esc(v.name)}</b><span>${esc(v.d)}</span></button>`
    )
    .join('')}</div>
  ${optRow('Heroes on auto and habits', 'Pick who fights on their own, and any spell or skill each one should favor.', '<button type="button" class="btn sm" data-o="habits">Choose…</button>')}
  ${optRow(
    'Battle mode',
    S.mode === 'wait' ? 'Wait: gauges pause while you pick a command.' : 'Active: gauges keep filling while you pick.',
    optSeg('mode', S.mode, [
      ['wait', 'Wait'],
      ['active', 'Active'],
    ])
  )}`;
  else if (oTab === 'play')
    h = `${optRow(
      'Random encounters',
      enc ? 'Battles can start while you walk.' : 'Walk in peace. Bosses and set battles still happen.',
      optSeg('enc', enc ? 1 : 0, [
        [1, 'On'],
        [0, 'Off'],
      ])
    )}
  ${optRow(
    'Mini map',
    'The small map in the corner of the screen.',
    optSeg('mini', miniOff ? 0 : 1, [
      [1, 'Show'],
      [0, 'Hide'],
    ])
  )}`;
  else if (oTab === 'sound') {
    const V = [
      [0, 'Off'],
      [25, '25%'],
      [50, '50%'],
      [75, '75%'],
      [100, '100%'],
    ];
    h = `${optRow(
      'Sound',
      SND.O.mute ? 'Everything is muted.' : '16-bit music and sound effects. Sound starts after your first tap.',
      optSeg('snd:mute', SND.O.mute ? 1 : 0, [
        [0, 'On'],
        [1, 'Mute'],
      ])
    )}
  ${optRow('Music', 'Songs for the world map, towns, the homestead, dungeons, battles and camp.', optSeg('snd:music', SND.O.music, V))}
  ${optRow('Sound effects', 'Menus, hits, spells, chests, doors, coins and fishing.', optSeg('snd:sfx', SND.O.sfx, V))}`;
  } else if (oTab === 'about' && aboutLog)
    h = `<div class="clog"><div class="clogh"><button type="button" class="btn sm" data-o="logback">&#8249; About</button><span>${CHANGELOG.length} updates, newest first</span></div>${CHANGELOG.map(e => `<div class="cle"><div><b>v${esc(e.v)}</b><small>${esc(logWhen(e.t))}</small></div><p>${esc(e.d)}</p></div>`).join('')}</div>`;
  else if (oTab === 'about')
    h = `<div class="about">
    <p class="lab">Drakes of Dusk and Dawn</p>
    ${optRow('Version', 'Tap the version twice to check for and install the latest update.', `<button type="button" class="ver abv${verBtn.classList.contains('armed') ? ' armed' : ''}" data-o="ver"${verBtn.disabled ? ' disabled' : ''}>${esc(verBtn.textContent)}</button>`)}
    ${optRow('Latest version', latestTxt(), `<button type="button" class="btn sm" data-o="latest"${LATEST.busy ? ' disabled' : ''}>${LATEST.busy ? 'Checking…' : 'Check'}</button>`)}
    ${optRow('Change log', 'Every update to the game, newest first, with the date and time.', '<button type="button" class="btn sm" data-o="log">View</button>')}
    ${optRow('How to play', 'Controls, battles, rows, the touch view and everything else in the game.', '<button type="button" class="btn sm" data-o="help">Read</button>')}
    ${optRow('Made by', 'Parden Web Apps 2026', '')}
    ${optRow('Contact', 'Questions, bugs or ideas? Send an email.', '<a class="btn sm" href="mailto:jdparden@gmail.com?subject=Drakes%20of%20Dusk%20and%20Dawn">Email</a>')}
    ${optRow('Support', 'Enjoying the game? Donations through Venmo (@James-Parden) are appreciated.', '<a class="btn sm abdon" href="https://venmo.com/u/James-Parden" target="_blank" rel="noopener">&#9829; Donate</a>')}
  </div>`;
  else
    h = `${optRow(
      'Interface',
      TUI.on
        ? 'Touch: full-screen view, thumb stick and action rings.'
        : 'Classic: menus and party list below the game.',
      optSeg('ui', TUI.on ? 'touch' : 'classic', [
        ['classic', 'Classic'],
        ['touch', 'Touch'],
      ])
    )}
  ${
    fsBtn.hidden
      ? ''
      : optRow(
          'Full screen',
          'Hide the browser bars.',
          optSeg('fs', fsEl() ? 1 : 0, [
            [0, 'Off'],
            [1, 'On'],
          ])
        )
  }
  <p class="lab">Text size</p>
  ${optRow('All text', 'Set every kind of text at once.', optSeg('tx:all', TXT_KEYS.every(k => TXT[k] === TXT.cmd) ? TXT.cmd : '', TXT_SIZES))}
  ${TXT_KEYS.map(k => optRow(TXT_INFO[k][0], TXT_INFO[k][1], optSeg('tx:' + k, TXT[k], TXT_SIZES))).join('')}`;
  $('optCard').innerHTML = h;
}
function openOptions() {
  drawOptions();
  openSheet(optOv, optOv.querySelector('[data-o="close"]'));
}
optOv.addEventListener('click', e => {
  const b = e.target.closest('[data-o]');
  if (!b) {
    if (e.target === optOv) {
      closeSheet(optOv);
      renderMenu();
      ffmReturn();
    }
    return;
  }
  const o = b.dataset.o,
    v = b.dataset.v;
  if (o === 'close') {
    closeSheet(optOv);
    renderMenu();
    ffmReturn();
    return;
  }
  if (o === 'log' || o === 'logback') {
    aboutLog = o === 'log';
    drawOptions();
    $('optCard').scrollTop = 0;
    const f = optOv.querySelector(aboutLog ? '[data-o="logback"]' : '[data-o="log"]');
    if (f) f.focus({ preventScroll: true });
    return;
  }
  if (o === 'tab') {
    oTab = v;
    aboutLog = false;
    drawOptions();
    const t = optOv.querySelector(`[data-o="tab"][data-v="${v}"]`);
    if (t) t.focus({ preventScroll: true });
    return;
  }
  if (o === 'auto') {
    if (v === '1' && !Object.values(S.auto.who).some(Boolean))
      S.auto.who = Object.fromEntries(S.heroes.map(h => [h.key, true]));
    S.auto.on = v === '1';
    if (S.menu && S.auto.on && isAuto(S.menu.hero)) S.menu = null;
    syncAuto();
    saveOpts();
  } else if (o === 'help') {
    closeSheet(optOv);
    helpBack = true;
    openSheet(helpOv, $('helpClose'));
    return;
  } else if (o === 'ver') {
    verBtn.click();
    const sync = () => {
      const a = optOv.querySelector('.abv');
      if (!a || optOv.hidden) return;
      a.textContent = verBtn.textContent;
      a.classList.toggle('armed', verBtn.classList.contains('armed'));
      a.disabled = verBtn.disabled;
      if (verBtn.classList.contains('armed') || verBtn.disabled) setTimeout(sync, 250);
    };
    sync();
    return;
  } else if (o === 'strat') {
    S.auto.strat = v;
    saveOpts();
  } else if (o === 'habits') {
    closeSheet(optOv);
    optBack = true;
    autoBtn.click();
    return;
  } else if (o.startsWith('tx:')) {
    const k = o.slice(3),
      n = +v;
    if (k === 'all') TXT_KEYS.forEach(q => (TXT[q] = n));
    else TXT[k] = n;
    applyText();
  } else if (o.startsWith('snd:')) {
    const k = o.slice(4);
    if (k === 'mute') SND.O.mute = v === '1';
    else SND.O[k] = +v;
    SND.save();
    if (k === 'sfx' && +v) setTimeout(() => SND.fx('confirm'), 60);
  } else if (o === 'mode') setMode(v);
  else if (o === 'enc') {
    S.world.enc = v === '1';
    saveGame();
  } else if (o === 'mini') setMini(v === '0');
  else if (o === 'ui') {
    const on = v === 'touch';
    if (on !== TUI.on) {
      setUI(on);
    }
  } else if (o === 'fs') {
    if ((v === '1') !== !!fsEl()) {
      fsBtn.click();
      setTimeout(drawOptions, 300);
    }
  }
  drawOptions();
  renderMenu();
  const f = optOv.querySelector(`[data-o="${o}"][data-v="${v}"]`);
  if (f) f.focus({ preventScroll: true });
});
for (const id of ['autoGo', 'autoOff', 'autoCancel'])
  $(id).addEventListener('click', () => {
    if (optBack) {
      optBack = false;
      setTimeout(openOptions, 0);
    }
  });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !optOv.hidden) {
    closeSheet(optOv);
    renderMenu();
    ffmReturn();
  }
});
// #endregion
