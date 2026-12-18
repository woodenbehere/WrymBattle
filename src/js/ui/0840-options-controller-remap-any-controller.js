/* ---------- v3.99: Options › Controller: remap any controller button to any action ---------- */
// #region GP_ACTS: see ../data/0839-gp-acts.js
/* GP_ACTS: see ../data/0839-gp-acts.js */
const GP_DEF = () => Object.fromEntries(GP_ACTS.map(A => [A.k, A.def.slice()]));
GP.map = GP_DEF();
try {
  const s = JSON.parse(localStorage.getItem('ew-gp-map') || 'null');
  if (s) {
    for (const A of GP_ACTS)
      if (Array.isArray(s[A.k])) GP.map[A.k] = s[A.k].filter(i => i >= 0 && i < 18 && (i < 12 || i > 15));
  } else if (localStorage.getItem('ew-gp-swap') === '1') {
    GP.map.confirm = [1];
    GP.map.back = [0];
  }
} catch (e) {
  errNote(e, 71);
}
GP.listen = null;
const gpSaveMap = () => {
  try {
    localStorage.setItem('ew-gp-map', JSON.stringify(GP.map));
  } catch (e) {
    errNote(e, 72);
  }
};
function gpFamily() {
  const p = gpPad(),
    id = (p && p.id) || '';
  return /xbox|xinput|045e/i.test(id) ? 'xbox' : /057e|pro controller|switch/i.test(id) ? 'nin' : 'ps';
}
const GP_GLYPH = {
  ps: [
    '✕',
    '○',
    '□',
    '△',
    'L1',
    'R1',
    'L2',
    'R2',
    'Create',
    'Options',
    'L3',
    'R3',
    '↑',
    '↓',
    '←',
    '→',
    'PS',
    'Touchpad',
  ],
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'LS', 'RS', '↑', '↓', '←', '→', 'Xbox', 'Share'],
  nin: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'LS', 'RS', '↑', '↓', '←', '→', 'Home', 'Capture'],
};
const gpG = i => (GP_GLYPH[gpFamily()] || GP_GLYPH.ps)[i] || 'Button ' + i;
function gpGlyphs(k) {
  const L = GP.map[k] || [];
  return L.length ? L.map(gpG).join(' / ') : '—';
}
// #endregion
// #region bind a button: it moves off whatever had it; an action that must always work…
/* bind a button: it moves off whatever had it; an action that must always work gets the old button in trade */
function gpAssign(k, btn) {
  const prev = (GP.map[k] || [])[0];
  let note = '';
  for (const A of GP_ACTS) {
    if (A.k === k) continue;
    const L = GP.map[A.k];
    const j = L.indexOf(btn);
    if (j < 0) continue;
    L.splice(j, 1);
    if (!L.length && prev != null && prev !== btn) {
      L.push(prev);
      note = ` ${A.n} moves to ${gpG(prev)}.`;
    } else if (!L.length) note = ` ${A.n} is now unassigned.`;
  }
  GP.map[k] = [btn];
  gpSaveMap();
  return note;
}
function gpListen(B, was) {
  const i = B.findIndex((b, j) => b && !was[j]);
  if (i < 0) return;
  const k = GP.listen;
  GP.listen = null;
  clearTimeout(GP.listenT);
  if (i >= 12 && i <= 15) {
    say('The D-pad always moves and navigates. Pick another button.');
    drawOptions();
    gpRefocus(k);
    return;
  }
  const A = GP_ACTS.find(a => a.k === k),
    note = gpAssign(k, i);
  gpRumble(80, 0.3, 0.3);
  say(`${A.n}: ${gpG(i)}.${note}`);
  GP.prev = B.map(() => true); /* the press that set it shouldn't also trigger it */
  drawOptions();
  gpRefocus(k);
}
function gpRefocus(k) {
  const n = optOv.querySelector(`[data-o="gpmap"][data-v="${k}"]`);
  if (n && document.body.classList.contains('gp')) gpFocus(n);
}
// #endregion
// #region the extra actions you can put on a button
/* the extra actions you can put on a button */
function gpQuick(A, ly) {
  const k = A.k,
    free = ly.k === 'field' || ly.k === 'panel' || ly.k === 'ring',
    click = a => {
      const b = cmdEl.querySelector(`button.opt[data-a="${a}"]`);
      if (b && !b.disabled) {
        b.click();
        return true;
      }
      return false;
    };
  if (k === 'fullscreen') {
    if (!fsBtn.hidden) fsBtn.click();
    return;
  }
  if (k === 'mode') {
    setMode(S.mode === 'wait' ? 'active' : 'wait');
    say(S.mode === 'wait' ? 'Wait mode: time stops while you choose.' : 'Active mode: time keeps moving.');
    return;
  }
  if (!free || S.scene === 'battle' || S.cut) return;
  if (ly.k === 'ring') closeRing();
  if (k === 'party') {
    openParty();
    return;
  }
  if (k === 'journal') {
    openJournal();
    return;
  }
  if (k === 'enc') {
    if (S.scene === 'map') mapCmd('enc');
    else say('Encounters can be changed on the world map.');
    return;
  }
  if (k === 'camp') {
    const boarded = (S.flags.ship && S.flags.ship.boarded) || (S.flags.boat && S.flags.boat.boarded);
    if (S.scene === 'map' && !boarded && !S.world.camping) mapCmd('camp');
    else if (S.scene === 'castle' && typeof onSave === 'function' && onSave() && !S.resting) dungeonCamp();
    else say('You can’t camp here.');
    return;
  }
  if (k === 'warp') {
    const wh = S.heroes.find(x => x.skills.includes('warp'));
    if (!wh) {
      say('No one knows Warp yet.');
      return;
    }
    const why = warpWhy();
    if (why) {
      say(why + '.');
      return;
    }
    if (TUI.on) {
      TUI.lastSys = { x: innerWidth / 2 + 120, y: innerHeight / 2 };
      openWarpRing(wh);
      setTimeout(() => {
        const L = gpItems(tRing);
        if (L.length) gpFocus(L[0]);
      }, 30);
    } else castWarp(wh);
    return;
  }
}
// #endregion
// #region the Controller tab
/* the Controller tab */
hook(
  'drawOptions',
  'v3.99: the Controller tab',
  dOpt4 =>
    function () {
      dOpt4();
      const tabs = $('optTabs');
      if (tabs && !tabs.querySelector('[data-v="pad"]')) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ffm-cmd';
        b.dataset.o = 'tab';
        b.dataset.v = 'pad';
        b.textContent = 'Controller';
        const ab = tabs.querySelector('[data-v="about"]');
        ab ? ab.before(b) : tabs.appendChild(b);
      }
      if (tabs)
        for (const b of tabs.querySelectorAll('[data-o="tab"]'))
          b.setAttribute('aria-pressed', String(b.dataset.v === oTab));
      if (oTab !== 'pad') return;
      const p = gpPad();
      const chip = A => {
        const on = GP.listen === A.k;
        return `<span class="gpbind"><button type="button" class="btn sm gpchip${on ? ' listen' : ''}" data-o="gpmap" data-v="${A.k}">${on ? 'Press a button…' : esc(gpGlyphs(A.k))}</button>${!A.must && (GP.map[A.k] || []).length ? `<button type="button" class="btn sm gpclr" data-o="gpclr" data-v="${A.k}" aria-label="Clear ${esc(A.n)}">Clear</button>` : ''}</span>`;
      };
      $('optCard').innerHTML = `<div class="gptab">
    ${optRow('Controller', p ? `${gpNice(p.id)} connected.` : 'No controller found. Pair a PS5 or other Bluetooth controller with this device, then press any button on it.', '')}
    ${optRow(
      'Rumble',
      'Vibrate on hits, menu moves and fish bites (Chrome and Edge).',
      optSeg('gpr', GP.rumble ? 1 : 0, [
        [1, 'On'],
        [0, 'Off'],
      ])
    )}
    <p class="lab">Button mapping</p>
    <p class="gpnote">Select an action, then press the button you want for it. The left stick and D-pad always walk and move through menus. A button you take from another action swaps over to it.</p>
    ${GP_ACTS.filter(A => !A.go)
      .map(A => optRow(A.n, A.d, chip(A)))
      .join('')}
    <p class="lab">Shortcuts</p>
    ${GP_ACTS.filter(A => A.go)
      .map(A => optRow(A.n, A.d, chip(A)))
      .join('')}
    ${optRow('Reset', 'Put every button back the way it started.', '<button type="button" class="btn sm" data-o="gpreset">Reset to default</button>')}
  </div>`;
    }
);
optOv.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-o="gpr"],[data-o="gpmap"],[data-o="gpclr"],[data-o="gpreset"]');
    if (!b) return;
    e.stopPropagation();
    const o = b.dataset.o,
      v = b.dataset.v;
    if (o === 'gpr') {
      GP.rumble = v === '1';
      try {
        localStorage.setItem('ew-gp-rumble', GP.rumble ? '1' : '0');
      } catch (_) {
        errNote(_, 73);
      }
      if (GP.rumble) gpRumble(120, 0.4, 0.3);
    } else if (o === 'gpmap') {
      if (!gpPad()) {
        say('Connect a controller first, then press any button on it.');
        return;
      }
      if (GP.listen === v) {
        GP.listen = null;
      } else {
        GP.listen = v;
        clearTimeout(GP.listenT);
        GP.listenT = setTimeout(() => {
          if (GP.listen === v) {
            GP.listen = null;
            drawOptions();
            gpRefocus(v);
          }
        }, 6000);
      }
    } else if (o === 'gpclr') {
      GP.map[v] = [];
      gpSaveMap();
    } else if (o === 'gpreset') {
      GP.map = GP_DEF();
      gpSaveMap();
      say('Controller buttons reset.');
    }
    drawOptions();
    const n =
      optOv.querySelector(`[data-o="${o}"][data-v="${v}"]`) ||
      optOv.querySelector(`[data-o="gpmap"][data-v="${v}"]`) ||
      optOv.querySelector(`[data-o="${o}"]`);
    if (n && document.body.classList.contains('gp')) gpFocus(n);
  },
  true
);
// #endregion
// #region Warp: the Tower of Aether joins the list once the party has set foot inside
/* Warp: the Tower of Aether joins the list once the party has set foot inside */
hook(
  'warpDest',
  'v3.99: Warp: the Tower of Aether joins the list once…',
  wd0 =>
    function () {
      const L = wd0();
      const here = S.scene === 'castle' && IM ? IM.id : null;
      if ((S.flags.towerMax || 0) >= 1 && !towerSealed() && !(here && /^tw\d+$/.test(here))) {
        const land = WORLD.lands.find(l => l.id === 'tower');
        if (land) L.push({ id: 'tw1', land, name: 'Tower of Aether' });
      }
      return L;
    }
);
// #endregion
// #region v3.68: an on-screen way out of fishing (touch view hides the command list)
/* v3.68: an on-screen way out of fishing (touch view hides the command list) */
// #endregion
// #region v3.78: Stop and Reel in sit right under the boat
/* v3.78: Stop and Reel in sit right under the boat */
function fishReelIn() {
  const F = S.fishing;
  if (!F || ['aim', 'fight', 'treasure', 'land'].includes(F.state)) return;
  for (const f of F.fish)
    if (f.state !== 'swim') {
      f.state = 'swim';
      f.cool = 1;
    }
  F.state = 'aim';
  F.reel = false;
  F.lx = FTIP.x;
  F.ly = FTIP.y;
  say('You reel the line straight in.');
  renderMenu();
  syncFishBtns();
}
const fishBox = document.createElement('div');
fishBox.id = 'fishBtns';
fishBox.innerHTML =
  '<button type="button" id="fishX">✕ Stop fishing</button><button type="button" id="fishR">⤒ Reel in</button>';
stage.appendChild(fishBox);
$('fishX').addEventListener('pointerdown', e => {
  e.stopPropagation();
  e.preventDefault();
  if (S.scene === 'fish') stopFishing();
});
$('fishR').addEventListener('pointerdown', e => {
  e.stopPropagation();
  e.preventDefault();
  if (S.scene === 'fish') fishReelIn();
});
let fishPos = '';
function syncFishBtns() {
  if (S.scene !== 'fish') return;
  const F = S.fishing,
    r = cv.getBoundingClientRect(),
    sr = stage.getBoundingClientRect(),
    k = r.width / W;
  const pos = Math.round(r.left - sr.left + 226 * k) + ',' + Math.round(r.top - sr.top + 52 * (r.height / H));
  if (pos !== fishPos) {
    fishPos = pos;
    const [x, y] = pos.split(',');
    fishBox.style.left = x + 'px';
    fishBox.style.top = y + 'px';
  }
  const can = F && !['aim', 'fight', 'treasure', 'land'].includes(F.state);
  if ($('fishR').disabled === can) $('fishR').disabled = !can;
}
setInterval(syncFishBtns, 150);
addEventListener('resize', () => {
  fishPos = '';
  syncFishBtns();
});
// #endregion
