/* ---------- v3.15: Item, Magic, Equip and Status screens in the classic layout ---------- */
const sOv = document.createElement('div');
sOv.className = 'sheet';
sOv.id = 'sOv';
sOv.setAttribute('role', 'dialog');
sOv.setAttribute('aria-modal', 'true');
sOv.setAttribute('aria-label', 'Menu');
sOv.hidden = true;
sOv.innerHTML = '<div class="card ffs" id="ffsCard"></div>';
$('shopOv').parentNode.appendChild(sOv);
const FS = { mode: 'item', sel: null, pend: null, note: '', slot: null, eqMode: 'equip', tab: 'use' };
const curHero = () => S.heroes.find(x => x.key === partyKey) || S.heroes[0];
const GEAR_FLAVOR = {
  ribbon: 'A charm-stitched sash. Its wearer shrugs off poison, stone, confusion and every other ailment.',
  economizer: 'A plain copper band that hoards magic. Every spell costs only 1 MP, so casters can fire freely.',
  frostward: 'Cold-forged silver that halves ice damage.',
  maelstromring: 'Taken from the deep. It halves water damage and sharpens body and mind.',
  dragoncrest: 'A crest of dragon bone that lifts every stat a little.',
  heroring: 'The ring of a true hero. A big boost to every stat.',
  genjihelm: 'A wandering swordsman’s helm, light enough to keep you quick.',
  ultimaweapon: 'A legendary blade from the top of the tower.',
  holyrobe: 'A robe woven with blessed thread. Superb against magic.',
  dawnbringer: 'Garrick’s finest blade, forged to greet the dawn.',
  wyrmscale: 'Mail made from shed dragon scales. Tough against blades and spells alike.',
};
function gearKind(it) {
  const n = it.name.toLowerCase(),
    k = [
      ['sword', 'sword'],
      ['blade', 'blade'],
      ['dagger', 'dagger'],
      ['knife', 'knife'],
      ['gauche', 'parrying dagger'],
      ['staff', 'staff'],
      ['rod', 'rod'],
      ['wand', 'wand'],
      ['whip', 'whip'],
      ['katana', 'katana'],
      ['shield', 'shield'],
      ['buckler', 'shield'],
      ['helm', 'helm'],
      ['hat', 'hat'],
      ['cap', 'cap'],
      ['crown', 'crown'],
      ['bandana', 'headband'],
      ['robe', 'robe'],
      ['mail', 'mail'],
      ['armor', 'armor'],
      ['vest', 'vest'],
      ['garb', 'garb'],
      ['ring', 'ring'],
      ['band', 'band'],
      ['bracer', 'bracer'],
      ['armlet', 'armlet'],
      ['charm', 'charm'],
      ['pendant', 'pendant'],
      ['sash', 'sash'],
    ].find(([w]) => n.includes(w));
  return k
    ? k[1]
    : { weapon: 'weapon', shield: 'shield', head: 'piece of headgear', body: 'piece of armor', acc: 'accessory' }[
        it.slot
      ];
}
function gearDesc(id) {
  const it = GEAR[id];
  if (!it) return '';
  const who =
    it.who.length >= 5
      ? 'anyone'
      : it.who.map(k => (CL[k] ? CL[k].name : k)).join(it.who.length === 2 ? ' and ' : ', ');
  const SN = { atk: 'Weapon power', str: 'Attack', mag: 'Magic', def: 'Defense', mdef: 'Magic def.', spd: 'Speed' };
  const st = Object.keys(SN)
    .filter(k => it[k])
    .map(k => (k === 'atk' ? `${SN[k]} ${it[k]}` : `${SN[k]} ${it[k] > 0 ? '+' : ''}${it[k]}`));
  const fx = [];
  if (!GEAR_FLAVOR[id]) {
    if (it.immune) fx.push('Blocks all status ailments');
    if (it.res) fx.push(`Halves ${it.res} damage`);
    if (it.eco) fx.push('Every spell costs 1 MP');
  }
  const kind = gearKind(it),
    lead =
      GEAR_FLAVOR[id] ||
      (it.slot === 'weapon'
        ? `A ${kind} that hits harder the higher its power.`
        : it.slot === 'acc'
          ? `A ${kind} worn for its special edge.`
          : `A ${kind} that soaks up ${it.mdef > it.def ? 'magic' : 'blows'}.`);
  return `${lead} ${[...st, ...fx].join(' · ')}${st.length || fx.length ? '. ' : ''}Can equip: ${who}.`;
}
function fsBox(cls, inner) {
  return `<div class="ffm-box ${cls}">${inner}</div>`;
}
function fsHeroBox(h, big) {
  return `<div class="ffs-hero">${S.heroes.length > 1 ? '<button type="button" class="ffs-arr" data-hero="-1" aria-label="Previous hero">◀</button>' : ''}<img alt="" src="${ffmPortrait(h)}" class="${big ? 'big' : ''}"><span class="ffm-info"><span class="ffm-name">${esc(h.name)}<em>${esc(h.cls)}</em></span><span class="ffm-stats">
  <span class="ffm-num"><span class="ffc">LV</span><b>${h.lv}</b></span><span class="ffm-num"><span class="ffc">HP</span><b class="${h.hp <= h.maxhp / 4 ? 'low' : ''}">${h.hp}/${h.maxhp}</b></span>${h.maxmp ? `<span class="ffm-num"><span class="ffc">MP</span><b>${h.mp}/${h.maxmp}</b></span>` : ''}</span></span>${S.heroes.length > 1 ? '<button type="button" class="ffs-arr" data-hero="1" aria-label="Next hero">▶</button>' : ''}</div>`;
}
function fsTargets() {
  const p = FS.pend;
  if (!p) return '';
  const t = p.kind === 'sk' ? skType(p.id) : itType(p.id),
    list = t === 'hpmp' ? S.heroes.filter(fieldOk) : fieldTargets(t);
  return `<div class="ffs-targets"><span class="ffc">Use on</span>${list.map(x => `<button type="button" class="ffs-tg" data-tg="${x.i}">${esc(x.name)} <em>${x.ko ? 'KO' : x.stone ? 'Stone' : t === 'mp' ? `MP ${x.mp}/${x.maxmp}` : `${x.hp}/${x.maxhp}`}</em></button>`).join('')}<button type="button" class="ffs-tg" data-tg="-1">Cancel</button></div>`;
}
function fsTop(title, tabs) {
  return `<div class="ffs-top">${fsBox('ffs-title', `<b>${title}</b>`)}${fsBox('ffs-tabs', tabs.map(([k, n, on]) => `<button type="button" class="ffm-cmd" data-tab="${k}" aria-pressed="${!!on}">${n}</button>`).join('') + '<button type="button" class="ffm-cmd" data-tab="back">Back</button>')}</div>`;
}
const itemSort = () => S.flags.itemSort || 'type';
function tentWhy() {
  if (S.scene === 'map') {
    const w = S.world;
    if (w.camping) return 'Resting…';
    if ((S.flags.ship && S.flags.ship.boarded) || (S.flags.boat && S.flags.boat.boarded)) return 'Land first';
    return '';
  }
  if (S.scene === 'castle' && IM && IM.dungeon) return onSave() ? (S.resting ? 'Resting…' : '') : 'Find a save circle';
  return 'Use on the world map';
}
function itemNeed(id) {
  if (id === 'tent') return tentWhy();
  if (!FIELD_IT.includes(id)) return 'Use in battle';
  if (S.scene === 'battle') return 'Use in battle';
  const t = itType(id);
  const need =
    t === 'party' || t === 'hpmp'
      ? S.heroes.some(x => fieldOk(x) && (x.hp < x.maxhp || x.mp < x.maxmp))
      : fieldTargets(t).length;
  return need ? '' : 'No one needs it';
}
function skWhy(h, id) {
  const sk = SK[id],
    k = FIELD_SK[id];
  if (!k) return 'Battle only';
  if (!fieldOk(h)) return h.ko ? 'Knocked out' : 'Turned to stone';
  if (h.mp < mpCost(h, sk)) return 'Not enough MP';
  if (k === 'exit' && !exitOk()) return 'Only indoors';
  if (k === 'warp') return warpWhy();
  if (k === 'phoenix' && !S.heroes.some(x => x.ko) && !fieldTargets('hp').length) return 'No one needs it';
  if (k !== 'exit' && k !== 'phoenix' && !fieldTargets(skType(id)).length) return 'No one needs it';
  return '';
}
function eqPreview(h, slot, id) {
  const keep = { hp: h.hp, mp: h.mp },
    old = h.eq[slot];
  h.eq[slot] = id;
  recalc(h);
  const r = { str: h.str, mag: h.mag, spd: h.spd, def: h.def, mdef: h.mdef, maxhp: h.maxhp, maxmp: h.maxmp };
  h.eq[slot] = old;
  recalc(h);
  h.hp = keep.hp;
  h.mp = keep.mp;
  return r;
}
function drawFfs() {
  const h = curHero(),
    m = FS.mode;
  let html = '';
  if (m === 'item') {
    const sort = itemSort(),
      gear = FS.tab === 'gear';
    let ids = gear
      ? Object.keys(S.bag).filter(k => S.bag[k] > 0 && GEAR[k])
      : Object.keys(ITEMS).filter(k => S.items[k] > 0);
    if (sort === 'name') ids.sort((a, b) => (gear ? GEAR : ITEMS)[a].name.localeCompare((gear ? GEAR : ITEMS)[b].name));
    else if (sort === 'count') ids.sort((a, b) => (gear ? S.bag : S.items)[b] - (gear ? S.bag : S.items)[a]);
    const sel = ids.includes(FS.sel) ? FS.sel : null,
      D = sel && (gear ? GEAR[sel] : ITEMS[sel]);
    html += fsTop('Item', [
      ['use', 'Use', !gear],
      ['arrange', `Arrange · ${{ type: 'Type', name: 'A–Z', count: 'Most' }[sort]}`],
      ['gear', 'Gear', gear],
    ]);
    let desc = FS.note
      ? esc(FS.note)
      : D
        ? esc(gear ? gearLine(D) || 'Equipment' : D.d)
        : gear
          ? 'Spare equipment in the bag. Equip it from the Equip screen.'
          : 'Tap an item to read it. Tap again to use it.';
    let act = '';
    if (sel && !gear && !FS.pend) {
      const why = itemNeed(sel);
      act = why
        ? `<span class="own">${why}</span>`
        : `<button type="button" class="btn sm" data-use="${sel}">Use</button>`;
    }
    html += fsBox(
      'ffs-desc',
      `<p>${desc}</p><span class="ffs-count">${sel ? (gear ? S.bag[sel] : S.items[sel]) : ''}</span>${act}${fsTargets()}`
    );
    html += fsBox(
      'ffs-list',
      ids.length
        ? `<div class="ffs-grid">${ids
            .map(k => {
              const dim = !gear && !!itemNeed(k);
              return `<button type="button" class="ffs-it${dim ? ' dim' : ''}" data-it="${k}" aria-pressed="${k === sel}"><span>${esc((gear ? GEAR : ITEMS)[k].name)}</span><b>:${String(gear ? S.bag[k] : S.items[k]).padStart(2, ' ')}</b></button>`;
            })
            .join('')}</div>`
        : '<p class="tip">Nothing here yet.</p>'
    );
  } else if (m === 'magic') {
    const sel = h.skills.includes(FS.sel) ? FS.sel : null,
      sk = sel && SK[sel];
    html += fsTop(esc(h.spLabel || 'Skills'), []);
    let act = '';
    if (sel && !FS.pend) {
      const why = skWhy(h, sel);
      act = why
        ? `<span class="own">${why}</span>`
        : `<button type="button" class="btn sm${sel === 'exit' && exitArmed() ? ' armed' : ''}" data-cast="${sel}">${sel === 'exit' && exitArmed() ? 'Tap again' : 'Cast'}</button>`;
    }
    html += `<div class="ffs-row2">${fsBox('ffs-desc', `<p>${FS.note ? esc(FS.note) : sk ? esc(sel === 'exit' ? 'Warp out of any dungeon, castle or town to the world map' : sk.d) : 'Tap a skill to read it. Bright ones can be used outside battle.'}</p>${act}${fsTargets()}`)}${fsBox('ffs-mp', `<span class="ffc">MP</span><b>${sk ? mpCost(h, sk) : '—'}</b>`)}</div>`;
    html += fsBox('ffs-herobox', fsHeroBox(h, true));
    html += fsBox(
      'ffs-list',
      h.skills.length
        ? `<div class="ffs-grid">${h.skills.map(id => `<button type="button" class="ffs-it${skWhy(h, id) ? ' dim' : ''}" data-sk="${id}" aria-pressed="${id === sel}"><span>${esc(SK[id].name)}</span><b>${mpCost(h, SK[id]) || ''}</b></button>`).join('')}</div>`
        : '<p class="tip">No skills yet.</p>'
    );
  } else if (m === 'equip') {
    const em = FS.eqMode,
      slot = FS.slot;
    html += fsTop('Equip', [
      ['equip', 'Equip', em === 'equip'],
      ['optimum', 'Optimum'],
      ['remove', 'Remove', em === 'remove'],
      ['empty', 'Empty'],
    ]);
    {
      const did = FS.sel && GEAR[FS.sel] ? FS.sel : slot && h.eq[slot],
        gi = did && GEAR[did];
      if (gi)
        html += fsBox(
          'ffs-gdesc',
          `<div class="gd-head"><b>${esc(gi.name)}</b><span class="ffc">${did === h.eq[slot] && !FS.sel ? 'Equipped · ' : ''}${SLOT_NAME[gi.slot]}</span></div><p>${esc(gearDesc(did))}</p>`
        );
    }
    html += fsBox(
      'ffs-slots',
      `<div class="ffs-slotlist">${SLOTS.map(s => {
        const it = GEAR[h.eq[s]],
          can = Object.keys(GEAR).some(id => GEAR[id].slot === baseSlot(s) && gearOk(GEAR[id], h));
        return `<button type="button" class="ffs-slot" data-slot="${s}" aria-pressed="${s === slot}"${can ? '' : ' disabled'}><span class="ffc">${SLOT_NAME[s]}</span><span>${it ? esc(it.name) : '—'}</span></button>`;
      }).join('')}</div>${fsHeroBox(h, false)}`
    );
    let left = '',
      prev = null;
    if (FS.note) left += `<p class="tip">${esc(FS.note)}</p>`;
    if (slot && em === 'equip') {
      const opts = Object.keys(S.bag).filter(
        id => S.bag[id] > 0 && GEAR[id] && GEAR[id].slot === baseSlot(slot) && gearOk(GEAR[id], h)
      );
      left += opts.length
        ? opts
            .map(
              id =>
                `<button type="button" class="ffs-it" data-eq="${id}" aria-pressed="${FS.sel === id}"><span>${esc(GEAR[id].name)}</span><b>:${S.bag[id]}</b></button>`
            )
            .join('')
        : `<p class="tip">No spare ${SLOT_NAME[slot].toLowerCase()} gear for ${esc(h.name)}.</p>`;
      if (FS.sel && opts.includes(FS.sel)) prev = eqPreview(h, slot, FS.sel);
    } else if (!FS.note)
      left += `<p class="tip">${em === 'remove' ? 'Tap a slot to take that piece off.' : 'Tap a slot, then a piece to compare it. Tap the piece again to equip it.'}</p>`;
    const rows = [
      ['Attack', 'str'],
      ['Magic', 'mag'],
      ['Speed', 'spd'],
      ['Defense', 'def'],
      ['Magic def.', 'mdef'],
      ['Max HP', 'maxhp'],
      ['Max MP', 'maxmp'],
    ];
    const stats = rows
      .map(([n, k]) => {
        const v = h[k],
          p = prev ? prev[k] : null,
          cls = p == null || p === v ? '' : p > v ? 'up' : 'down';
        return `<span class="ffc">${n}</span><b>${v}</b><i class="${cls}">${p == null ? '' : '→ ' + p}</i>`;
      })
      .join('');
    html += `<div class="ffs-row2">${fsBox('ffs-list ffs-cands', left)}${fsBox('ffs-stats', `<div class="ffs-statgrid">${stats}</div>`)}</div>`;
  } else if (m === 'status') {
    const nxt = h.lv >= MAX_LV ? '—' : (expAt(h.lv + 1) - h.exp).toLocaleString(),
      stt =
        [
          h.ko && 'KO',
          h.stone && 'Stone',
          h.poison && 'Poison',
          h.confuse && 'Confused',
          wellFed() && `Well Fed (${wellFed()} day${wellFed() > 1 ? 's' : ''})`,
        ]
          .filter(Boolean)
          .join(', ') || 'Normal';
    html += fsTop('Status', []);
    html += `<div class="ffs-row2 ffs-strow">${fsBox('ffs-herobox', fsHeroBox(h, true) + `<div class="ffs-exp"><span class="ffc">Your EXP</span><b>${h.exp.toLocaleString()}</b><span class="ffc">For level up</span><b>${nxt}</b><span class="ffc">Condition</span><b>${stt}</b></div>`)}${fsBox('ffs-cmdlist', ['Fight', h.spLabel || 'Skills', 'Item', 'Defend'].map(c => `<b>${esc(c)}</b>`).join(''))}</div>`;
    /* v3.138.3: buffs and debuffs show as base value plus the change */
    const md = h.mods || {},
      sv = k => {
        const d = md[k] || 0;
        return [h[k] - d, d];
      },
      L = [
        ['Strength', [h.bstr, 0]],
        ['Attack', sv('str')],
        ['Magic', sv('mag')],
        ['Speed', sv('spd')],
        ['Max HP', sv('maxhp')],
      ],
      R = [
        ['Defense', sv('def')],
        ['Magic def.', sv('mdef')],
        ['Max MP', sv('maxmp')],
        ['Skills known', [h.skills.length, 0]],
        ['Class', [esc(h.cls), 0]],
      ];
    const cell = ([n, [v, d]]) =>
      `<span class="ffc">${n}</span><b>${v}</b><i class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d > 0 ? '+' + d : d < 0 ? '−' + -d : ''}</i>`;
    html +=
      fsBox(
        'ffs-stats',
        `<div class="ffs-two"><div class="ffs-statgrid">${L.map(cell).join('')}</div><div class="ffs-statgrid">${R.map(cell).join('')}</div></div>` +
          (Object.values(md).some(x => x)
            ? `<p class="tip ffs-modnote">Green and red numbers are what conditions add or take away from the base value.${wellFed() ? ' Well Fed: +10% Attack, Magic, Defense, Magic def. and Max HP.' : ''}</p>`
            : '')
      ) +
      fsBox(
        'ffs-list',
        `<span class="ffc">Equipment</span><div class="ffs-grid">${SLOTS.map(s => `<span class="ffs-eqline"><span class="ffc">${SLOT_NAME[s]}</span> ${h.eq[s] && GEAR[h.eq[s]] ? esc(GEAR[h.eq[s]].name) : '—'}</span>`).join('')}</div>`
      );
  }
  $('ffsCard').innerHTML = html;
}
function ffsOpen(mode) {
  FS.mode = mode;
  FS.sel = null;
  FS.pend = null;
  FS.note = '';
  FS.slot = null;
  FS.eqMode = 'equip';
  FS.tab = 'use';
  drawFfs();
  openSheet(sOv, sOv.querySelector('button'));
}
function ffsBack() {
  closeSheet(sOv);
  drawMain();
  openSheet(mOv, mOv.querySelector('.ffm-cmd'));
}
sOv.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const h = curHero(),
    d = b.dataset;
  if (d.tab) {
    const t = d.tab;
    FS.note = '';
    if (t === 'back') return ffsBack();
    if (t === 'use') {
      FS.tab = 'use';
      FS.sel = null;
    } else if (t === 'gear') {
      FS.tab = 'gear';
      FS.sel = null;
      FS.pend = null;
    } else if (t === 'arrange') {
      const o = ['type', 'name', 'count'];
      S.flags.itemSort = o[(o.indexOf(itemSort()) + 1) % 3];
    } else if (t === 'equip') {
      FS.eqMode = 'equip';
    } else if (t === 'remove') {
      FS.eqMode = 'remove';
      FS.slot = null;
      FS.sel = null;
    } else if (t === 'empty') {
      for (const s of SLOTS) if (h.eq[s]) equipItem(h, s, null);
      FS.note = `${h.name} takes off all equipment.`;
      FS.slot = null;
      saveGame();
    } else if (t === 'optimum') {
      for (const s of SLOTS) {
        const cands = Object.keys(S.bag).filter(
          id => S.bag[id] > 0 && GEAR[id] && GEAR[id].slot === baseSlot(s) && gearOk(GEAR[id], h)
        );
        let best = h.eq[s],
          bs = gearScore(GEAR[best], h);
        for (const id of cands) {
          const sc = gearScore(GEAR[id], h);
          if (sc > bs) {
            bs = sc;
            best = id;
          }
        }
        if (best !== h.eq[s]) equipItem(h, s, best);
      }
      FS.note = `${h.name} is equipped with the best gear on hand.`;
      FS.slot = null;
      saveGame();
    }
    return drawFfs();
  }
  if (d.hero) {
    const i = S.heroes.findIndex(x => x.key === partyKey);
    partyKey = S.heroes[(i + +d.hero + S.heroes.length) % S.heroes.length].key;
    ffmSel = partyKey;
    FS.sel = null;
    FS.pend = null;
    FS.note = '';
    FS.slot = null;
    return drawFfs();
  }
  if (d.it) {
    FS.note = '';
    FS.pend = null;
    if (FS.sel === d.it && FS.tab !== 'gear' && !itemNeed(d.it)) {
      startUse(d.it);
    } else FS.sel = d.it;
    return drawFfs();
  }
  if (d.use) {
    startUse(d.use);
    return drawFfs();
  }
  if (d.sk) {
    FS.note = '';
    FS.pend = null;
    if (FS.sel === d.sk && !skWhy(h, d.sk)) return startCast(h, d.sk);
    FS.sel = d.sk;
    return drawFfs();
  }
  if (d.cast) return startCast(h, d.cast);
  if (d.tg) {
    const i = +d.tg,
      p = FS.pend;
    FS.pend = null;
    if (i >= 0 && p) {
      const tg = S.heroes.find(x => x.i === i);
      FS.note = p.kind === 'sk' ? castField(curHero(), p.id, tg) : useField(p.id, tg);
      renderMenu();
      saveGame();
    }
    return drawFfs();
  }
  if (d.slot) {
    if (FS.eqMode === 'remove') {
      if (h.eq[d.slot]) {
        const n = GEAR[h.eq[d.slot]].name;
        equipItem(h, d.slot, null);
        FS.note = `Took off the ${n}.`;
        saveGame();
      }
      return drawFfs();
    }
    FS.slot = FS.slot === d.slot ? null : d.slot;
    FS.sel = null;
    FS.note = '';
    return drawFfs();
  }
  if (d.eq) {
    if (FS.sel === d.eq) {
      equipItem(h, FS.slot, d.eq);
      FS.note = `${h.name} equips the ${GEAR[d.eq].name}.`;
      FS.sel = null;
      FS.slot = null;
      saveGame();
    } else FS.sel = d.eq;
    return drawFfs();
  }
});
function startUse(id) {
  if (id === 'tent') {
    closeSheet(sOv);
    ffmBack = false;
    renderMenu();
    mapCmd('camp');
    return;
  }
  if (itType(id) === 'party') {
    FS.note = useField(id);
    renderMenu();
    saveGame();
  } else FS.pend = { kind: 'it', id };
}
function startCast(h, id) {
  const k = FIELD_SK[id];
  FS.note = '';
  if (k === 'warp') {
    closeSheet(sOv);
    ffmBack = false;
    castWarp(h);
    return;
  }
  if (k === 'exit') {
    if (!exitArmed()) {
      armExit();
      drawFfs();
      setTimeout(() => {
        if (!sOv.hidden) drawFfs();
      }, 3100);
      return;
    }
    closeSheet(sOv);
    ffmBack = false;
    castExit();
    return;
  }
  if (k === 'all' || k === 'phoenix') {
    FS.note = castField(h, id);
    renderMenu();
    saveGame();
  } else FS.pend = { kind: 'sk', id };
  drawFfs();
}
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !sOv.hidden) ffsBack();
});
