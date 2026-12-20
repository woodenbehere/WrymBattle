/* ---------- magic and items outside battle (Party screen) ---------- */
const FIELD_SK = {
  cure: 'one',
  cura: 'one',
  curaga: 'all',
  cureall: 'all',
  heal: 'status',
  revive: 'ko',
  arise: 'ko',
  exit: 'exit',
  sylph: 'all',
  phoenix: 'phoenix',
};
const FIELD_IT = [
  'potion',
  'hipotion',
  'xpotion',
  'ether',
  'hiether',
  'feather',
  'elixir',
  'megalixir',
  'antidote',
  'goldneedle',
  'remedy',
];
let fieldPend = null,
  fieldNote = '';
function poisonStep() {
  let hit = false;
  for (const h of S.heroes)
    if (h.poison && !h.ko && h.hp > 1) {
      h.hp = Math.max(1, h.hp - Math.max(1, Math.round(h.maxhp * 0.02)));
      hit = true;
    }
  if (hit) flash('#7ad05a', 120);
}
const fieldOk = h => !h.ko && !h.stone;
function fieldTargets(type) {
  return S.heroes.filter(x =>
    type === 'ko'
      ? x.ko
      : type === 'status'
        ? !x.ko && (x.poison || x.stone || x.confuse)
        : type === 'poison'
          ? !x.ko && x.poison
          : type === 'stone'
            ? !x.ko && x.stone
            : type === 'mp'
              ? fieldOk(x) && x.maxmp > 0 && x.mp < x.maxmp
              : fieldOk(x) && x.hp < x.maxhp
  );
}
function skType(id) {
  const k = FIELD_SK[id];
  return k === 'one' || k === 'all' ? 'hp' : k === 'phoenix' ? 'any' : k;
}
function itType(id) {
  return (
    {
      feather: 'ko',
      ether: 'mp',
      hiether: 'mp',
      antidote: 'poison',
      goldneedle: 'stone',
      remedy: 'status',
      megalixir: 'party',
      elixir: 'hpmp',
    }[id] || 'hp'
  );
}
function drawField(h) {
  const fs = h.skills.filter(id => FIELD_SK[id]),
    busy = S.scene === 'battle' || S.scene === 'trans';
  let html = '';
  if (fieldPend) {
    const name = fieldPend.kind === 'sk' ? SK[fieldPend.id].name : ITEMS[fieldPend.id].name,
      t = fieldPend.kind === 'sk' ? skType(fieldPend.id) : itType(fieldPend.id),
      list = t === 'hpmp' ? S.heroes.filter(fieldOk) : fieldTargets(t);
    html +=
      `<p class="lab">${esc(name)}: choose who</p><div class="chips">` +
      list
        .map(
          x =>
            `<button type="button" class="chip" data-ft="${x.i}">${esc(x.name)} <em>${x.ko ? 'KO' : x.stone ? 'Stone' : t === 'mp' ? `MP ${x.mp}/${x.maxmp}` : `${x.hp}/${x.maxhp}`}</em></button>`
        )
        .join('') +
      `<button type="button" class="chip" data-ft="-1">Cancel</button></div>`;
  }
  if (fieldNote) html += `<p class="tip">${esc(fieldNote)}</p>`;
  if (fs.length) {
    html +=
      `<p class="lab">Magic</p><div class="slist">` +
      fs
        .map(id => {
          const sk = SK[id],
            k = FIELD_SK[id];
          let why = '';
          if (busy) why = 'Use in battle';
          else if (!fieldOk(h)) why = h.ko ? 'Knocked out' : 'Turned to stone';
          else if (h.mp < mpCost(h, sk)) why = 'Not enough MP';
          else if (k === 'exit' && !exitOk()) why = 'Only indoors';
          else if (k === 'warp') why = warpWhy();
          else if (k === 'phoenix' && !S.heroes.some(x => x.ko) && !fieldTargets('hp').length) why = 'No one needs it';
          else if (k !== 'exit' && k !== 'phoenix' && k !== 'warp' && !fieldTargets(skType(id)).length)
            why = 'No one needs it';
          return `<div class="srow"><div class="sinfo"><b>${esc(sk.name)}</b><span>${esc(k === 'exit' ? 'Warp out of any dungeon, castle or town to the world map' : sk.d)} · ${mpCost(h, sk)} MP</span></div><div class="sbuy">${why ? `<span class="own">${why}</span>` : ''}<button type="button" class="btn sm${id === 'exit' && exitArmed() ? ' armed' : ''}" data-fs="${id}"${why ? ' disabled' : ''}>${id === 'exit' && exitArmed() ? 'Tap again' : 'Cast'}</button></div></div>`;
        })
        .join('') +
      '</div>';
  }
  const its = FIELD_IT.filter(id => S.items[id] > 0);
  html +=
    `<p class="lab">Items</p>` +
    (its.length
      ? `<div class="slist">` +
        its
          .map(id => {
            const t = itType(id),
              need =
                t === 'party' || t === 'hpmp'
                  ? S.heroes.some(x => fieldOk(x) && (x.hp < x.maxhp || x.mp < x.maxmp))
                  : fieldTargets(t).length;
            return `<div class="srow"><div class="sinfo"><b>${esc(ITEMS[id].name)}</b><span>${esc(ITEMS[id].d)} · have ${S.items[id]}</span></div><div class="sbuy">${busy || !need ? `<span class="own">${busy ? 'Use in battle' : 'No one needs it'}</span>` : ''}<button type="button" class="btn sm" data-fi="${id}"${busy || !need ? ' disabled' : ''}>Use</button></div></div>`;
          })
          .join('') +
        '</div>'
      : '<p class="tip">No usable items.</p>');
  $('pField').innerHTML = html;
}
function fieldHealHp(x, n) {
  if (!fieldOk(x)) return 0;
  const v = Math.min(Math.round(n), x.maxhp - x.hp);
  x.hp += v;
  return v;
}
function castField(c, id, tg) {
  const sk = SK[id],
    k = FIELD_SK[id];
  c.mp -= mpCost(c, sk);
  switch (id) {
    case 'cure':
      return `${tg.name} recovers ${fieldHealHp(tg, c.mag * 15)} HP.`;
    case 'cura':
      return `${tg.name} recovers ${fieldHealHp(tg, c.mag * 32)} HP.`;
    case 'curaga':
      for (const x of S.heroes) fieldHealHp(x, c.mag * 22);
      return 'The whole party is healed.';
    case 'cureall':
      for (const x of S.heroes) fieldHealHp(x, c.mag * 9);
      return 'The whole party is healed.';
    case 'sylph':
      for (const x of S.heroes) fieldHealHp(x, c.mag * 11);
      return 'A healing wind sweeps over the party.';
    case 'heal':
      tg.poison = tg.stone = tg.confuse = false;
      return `${tg.name} is cured.`;
    case 'revive':
      tg.ko = false;
      tg.hp = Math.max(1, Math.round(tg.maxhp * 0.25));
      return `${tg.name} is back on their feet.`;
    case 'arise':
      tg.ko = false;
      tg.hp = tg.maxhp;
      return `${tg.name} is fully revived.`;
    case 'phoenix':
      for (const x of S.heroes) {
        if (x.ko) {
          x.ko = false;
          x.hp = Math.round(x.maxhp * 0.5);
        } else fieldHealHp(x, c.mag * 10);
      }
      return 'The party rises from the flames.';
  }
}
function useField(id, tg) {
  S.items[id]--;
  switch (id) {
    case 'potion':
      return `${tg.name} recovers ${fieldHealHp(tg, 500)} HP.`;
    case 'hipotion':
      return `${tg.name} recovers ${fieldHealHp(tg, 1500)} HP.`;
    case 'xpotion':
      fieldHealHp(tg, tg.maxhp);
      return `${tg.name}’s HP is fully restored.`;
    case 'ether':
      tg.mp = Math.min(tg.maxmp, tg.mp + 60);
      return `${tg.name} recovers MP.`;
    case 'hiether':
      tg.mp = Math.min(tg.maxmp, tg.mp + 200);
      return `${tg.name} recovers MP.`;
    case 'feather':
      tg.ko = false;
      tg.hp = Math.max(1, Math.round(tg.maxhp * 0.3));
      return `${tg.name} is back on their feet.`;
    case 'elixir':
      fieldHealHp(tg, tg.maxhp);
      tg.mp = tg.maxmp;
      return `${tg.name} is fully restored.`;
    case 'megalixir':
      for (const x of S.heroes)
        if (fieldOk(x)) {
          x.hp = x.maxhp;
          x.mp = x.maxmp;
        }
      return 'The whole party is fully restored.';
    case 'antidote':
      tg.poison = false;
      return `${tg.name} is cured of poison.`;
    case 'goldneedle':
      tg.stone = false;
      return `${tg.name} is freed from stone.`;
    case 'remedy':
      tg.poison = tg.stone = tg.confuse = false;
      return `${tg.name} is cured.`;
  }
}
$('pField').onclick = e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const h = S.heroes.find(x => x.key === partyKey);
  if (b.dataset.fs) {
    const id = b.dataset.fs,
      k = FIELD_SK[id];
    fieldNote = '';
    if (k === 'warp') {
      closeSheet(partyOv);
      castWarp(h);
      return;
    }
    if (k === 'exit') {
      if (!exitArmed()) {
        armExit();
        drawParty();
        const e2 = $('pField').querySelector('[data-fs="exit"]');
        if (e2) e2.focus({ preventScroll: true });
        return;
      }
      closeSheet(partyOv);
      castExit();
      return;
    }
    if (k === 'all' || k === 'phoenix') {
      fieldNote = castField(h, id);
      fieldPend = null;
    } else fieldPend = { kind: 'sk', id };
  } else if (b.dataset.fi) {
    const id = b.dataset.fi;
    fieldNote = '';
    if (itType(id) === 'party') {
      fieldNote = useField(id);
      fieldPend = null;
    } else fieldPend = { kind: 'it', id };
  } else if (b.dataset.ft) {
    const i = +b.dataset.ft;
    if (i < 0 || !fieldPend) {
      fieldPend = null;
    } else {
      const tg = S.heroes.find(x => x.i === i);
      fieldNote = fieldPend.kind === 'sk' ? castField(h, fieldPend.id, tg) : useField(fieldPend.id, tg);
      fieldPend = null;
    }
  }
  drawParty();
  renderMenu();
  saveGame();
};
$('partyClose').onclick = () => {
  closeSheet(partyOv);
  renderMenu();
};
