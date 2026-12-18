/* ---------- v3.14: the party menu, in the classic style ---------- */
const mOv = document.createElement('div');
mOv.className = 'sheet';
mOv.id = 'mOv';
mOv.setAttribute('role', 'dialog');
mOv.setAttribute('aria-modal', 'true');
mOv.setAttribute('aria-label', 'Party menu');
mOv.hidden = true;
mOv.innerHTML =
  '<div class="card ffm"><div class="ffm-party" id="ffmParty"></div><div class="ffm-side"><div class="ffm-box ffm-cmds" id="ffmCmds"></div><div class="ffm-box ffm-time"><span class="ffc">Time</span><b id="ffmTime"></b></div><div class="ffm-box ffm-steps"><span class="ffc">Steps</span><b id="ffmSteps"></b><span class="ffc">Gold</span><b id="ffmGil"></b></div></div></div>';
$('shopOv').parentNode.appendChild(mOv);
let ffmSel = null,
  ffmBack = false;
function ffmPortrait(h) {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 17;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  drawSprite(x, heroSpr(h), 8, 16, { flip: true, ko: h.ko, stone: h.stone });
  return c.toDataURL();
}
function drawMain() {
  const st = stObj(),
    sec = Math.floor(st.play || 0);
  if (!ffmSel || !S.heroes.some(h => h.key === ffmSel)) ffmSel = S.heroes[0].key;
  $('ffmParty').innerHTML = S.heroes
    .map(h => {
      const lowHp = h.hp <= h.maxhp / 4,
        stt = h.ko ? 'KO' : h.stone ? 'Stone' : h.poison ? 'Poison' : h.confuse ? 'Confused' : '';
      return `<button type="button" class="ffm-row${h.row === 'back' ? ' back' : ''}${ffmOrder === h.key ? ' ord' : ''}" data-hk="${h.key}" aria-pressed="${h.key === ffmSel}"><img alt="" src="${ffmPortrait(h)}"><span class="ffm-info"><span class="ffm-name">${esc(h.name)}<em>${esc(h.cls)}${stt ? ` · <i>${stt}</i>` : ''}</em><span class="ffm-rw">${h.row === 'back' ? 'Back row' : ''}</span></span><span class="ffm-stats">
      <span class="ffm-num"><span class="ffc">LV</span><b>${h.lv}</b></span><span class="ffm-num"><span class="ffc">HP</span><b class="${lowHp ? 'low' : ''}">${h.hp}/${h.maxhp}</b></span>${h.maxmp ? `<span class="ffm-num"><span class="ffc">MP</span><b>${h.mp}/${h.maxmp}</b></span>` : ''}</span></span></button>`;
    })
    .join('');
  const cmds = [
    ['item', 'Item'],
    ['skills', 'Skills'],
    ['equip', 'Equip'],
    ['status', 'Status'],
    ['order', 'Order'],
    ['journal', 'Journal'],
    ...(S.flags.farmMet ? [['homestead', 'Homestead']] : []),
    ...(Object.keys(S.flags.diners || {}).length ? [['diners', 'Diners']] : []),
    ['quests', 'Quests'],
    ['options', 'Options'],
    ['save', 'Save'],
    ['close', 'Back ↩'],
  ];
  $('ffmCmds').innerHTML = cmds
    .map(
      ([k, n]) =>
        `<button type="button" class="ffm-cmd${k === 'order' && ffmOrder !== null ? ' on' : ''}" data-mc="${k}"${k === 'save' && !S.wyrmDone ? ' disabled' : ''}>${n}</button>`
    )
    .join('');
  {
    const P = $('ffmParty');
    P.classList.toggle('ordering', ffmOrder !== null);
    if (ffmOrder !== null)
      P.insertAdjacentHTML(
        'afterbegin',
        `<div class="ffm-hint">${ffmOrder ? 'Now tap the hero to swap with.' : 'Tap a hero, then the hero to swap places with.'} Tap Order again when you’re done.</div>`
      );
  }
  $('ffmTime').textContent = `${Math.floor(sec / 3600)}:${String(Math.floor((sec % 3600) / 60)).padStart(2, '0')}`;
  $('ffmSteps').textContent = Math.round((st.px || 0) / 8).toLocaleString();
  $('ffmGil').textContent = S.gil.toLocaleString();
}
function openMain() {
  drawMain();
  openSheet(mOv, mOv.querySelector('.ffm-cmd'));
}
const ffmReturn = () => {
  if (ffmBack) {
    ffmBack = false;
    setTimeout(() => {
      if (S.scene !== 'battle') {
        drawMain();
        openSheet(mOv, mOv.querySelector('.ffm-cmd'));
      }
    }, 0);
  }
};
// #region double-tap a hero here to move them between the front row (portrait left)…
/* double-tap a hero here to move them between the front row (portrait left) and the back row (portrait right) */
let ffmTap = { k: '', t: 0 },
  ffmOrder = null; /* ffmOrder: null = off, '' = waiting for the first hero, key = first hero picked */
mOv.addEventListener(
  'click',
  e => {
    const r = e.target.closest('[data-hk]');
    if (!r || ffmOrder !== null) return;
    const k = r.dataset.hk,
      now = performance.now();
    if (ffmTap.k === k && now - ffmTap.t < 400) {
      ffmTap = { k: '', t: 0 };
      const h = S.heroes.find(x => x.key === k);
      if (!h) return;
      e.stopImmediatePropagation();
      h.row = h.row === 'back' ? 'front' : 'back';
      h.x = homeX(h);
      const el = mOv.querySelector(`[data-hk="${k}"]`);
      if (el) {
        el.classList.toggle('back', h.row === 'back');
        const rw = el.querySelector('.ffm-rw');
        if (rw) rw.textContent = h.row === 'back' ? 'Back row' : '';
      }
      saveGame();
      updateHud();
      return;
    }
    ffmTap = { k, t: now };
  },
  true
);
mOv.addEventListener('click', e => {
  const r = e.target.closest('[data-hk]');
  if (r && ffmOrder !== null) {
    const k = r.dataset.hk;
    if (!ffmOrder || ffmOrder === k) {
      ffmOrder = ffmOrder === k ? '' : k;
      SND.fx('tick');
      drawMain();
      return;
    }
    /* swap the two heroes' places in the party (and so in the battle line-up) */
    const a = S.heroes.findIndex(x => x.key === ffmOrder),
      b = S.heroes.findIndex(x => x.key === k);
    if (a >= 0 && b >= 0) {
      [S.heroes[a], S.heroes[b]] = [S.heroes[b], S.heroes[a]];
      SND.fx('confirm');
      saveGame();
      updateHud();
    }
    ffmOrder = '';
    drawMain();
    return;
  }
  if (r) {
    ffmSel = r.dataset.hk;
    drawMain();
    return;
  }
  const c = e.target.closest('[data-mc]');
  if (!c) return;
  const k = c.dataset.mc;
  if (k === 'order') {
    ffmOrder = ffmOrder === null ? '' : null;
    SND.fx('tick');
    drawMain();
    const b = mOv.querySelector('[data-mc="order"]');
    if (b) b.focus();
    return;
  }
  ffmOrder = null;
  if (k === 'close') {
    closeSheet(mOv);
    renderMenu();
    return;
  }
  closeSheet(mOv);
  ffmBack = true;
  if (k === 'options') return openOptions();
  if (k === 'journal') return openJournal();
  if (k === 'homestead') return openLedger();
  if (k === 'diners') {
    jTab = 'diners';
    jDinOpen = true;
    return openJournal();
  }
  if (k === 'save') return openSaves();
  if (k === 'quests') return openGuild(!(S.scene === 'castle' && IM && (IM.id === 'guild' || IM.id === 'ironguild')));
  partyKey = ffmSel;
  ffmBack = false;
  ffsOpen({ item: 'item', skills: 'magic', equip: 'equip', status: 'status' }[k]);
});
const openPartyRaw = openParty;
openParty = function () {
  openMain();
};
for (const id of ['partyClose', 'jClose', 'svClose', 'guildClose']) $(id).addEventListener('click', ffmReturn);
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !mOv.hidden) {
    closeSheet(mOv);
    renderMenu();
  }
});
// #endregion
