/* ---------- v3.5: the Journal, and save slots ---------- */
const stObj = () => {
  const f = S.flags;
  if (!f.st) f.st = {};
  const st = f.st;
  for (const k of ['play', 'px', 'sail', 'fly', 'earn', 'spend', 'bat', 'win', 'lose', 'run'])
    if (st[k] == null) st[k] = 0;
  for (const k of ['got', 'used', 'gear']) if (!st[k]) st[k] = {};
  return st;
};
let trkOn = false,
  inLoad = false;
function installTrack() {
  if (!S) return;
  let g = +S.gil || 0;
  Object.defineProperty(S, 'gil', {
    configurable: true,
    enumerable: true,
    get() {
      return g;
    },
    set(v) {
      v = +v || 0;
      const d = v - g;
      if (trkOn && S.flags && !S.sim && d) {
        const st = stObj();
        if (d > 0) st.earn += d;
        else st.spend -= d;
      }
      g = v;
    },
  });
  if (!S.items.__p) {
    const raw = S.items;
    S.items = new Proxy(raw, {
      get(o, k) {
        return k === '__p' ? true : o[k];
      },
      set(o, k, v) {
        const d = (+v || 0) - (+o[k] || 0);
        if (trkOn && S.flags && !S.sim && d) {
          const st = stObj();
          if (d > 0) st.got[k] = (st.got[k] || 0) + d;
          else st.used[k] = (st.used[k] || 0) - d;
        }
        o[k] = v;
        return true;
      },
    });
  }
  const wrapBag = () => {
    if (!S.bag || S.bag.__p) return;
    const raw = S.bag;
    S.bag = new Proxy(raw, {
      get(o, k) {
        return k === '__p' ? true : o[k];
      },
      set(o, k, v) {
        const d = (+v || 0) - (+o[k] || 0);
        if (trkOn && S.flags && !S.sim && d > 0) {
          const st = stObj();
          st.gear[k] = (st.gear[k] || 0) + d;
        }
        o[k] = v;
        return true;
      },
    });
  };
  wrapBag();
}
hook(
  'newGame',
  'v3.5: the journal and save slots',
  ng0 =>
    function (nb) {
      trkOn = false;
      const r = ng0(nb);
      installTrack();
      trkOn = !inLoad;
      return r;
    }
);
hook(
  'loadGame',
  'v3.5: the journal and save slots',
  lg0 =>
    function () {
      inLoad = true;
      trkOn = false;
      let r = false;
      try {
        r = lg0();
      } finally {
        inLoad = false;
      }
      installTrack();
      trkOn = true;
      return r;
    }
);
hook(
  'simRestore',
  'v3.5: the journal and save slots',
  sr0 =>
    function () {
      const t = trkOn;
      trkOn = false;
      sr0();
      trkOn = t;
    }
);
hook(
  'startBattle',
  'v3.5: the journal and save slots',
  sb1 =>
    function (k) {
      if (!S.sim && S.wyrmDone) stObj().bat++;
      return sb1(k);
    }
);
hook(
  'showOver',
  'v3.5: the journal and save slots',
  so1 =>
    function (win) {
      if (!S.sim && S.wyrmDone) {
        const st = stObj();
        if (win) st.win++;
        else st.lose++;
      }
      return so1(win);
    }
);
hook(
  'toMap',
  'v3.5: the journal and save slots',
  tm0 =>
    function (msg) {
      if (S.fled) {
        S.fled = false;
        if (S.wyrmDone) stObj().run++;
      }
      return tm0(msg);
    }
);
hook(
  'toCastle',
  'v3.256: falling back from a dungeon battle counts as fleeing too',
  tc0 =>
    function () {
      if (S.fled) {
        S.fled = false;
        if (S.wyrmDone) stObj().run++;
      }
      return tc0.apply(this, arguments);
    }
);

// #region the Journal
/* the Journal */
const jOv = document.createElement('div');
jOv.className = 'sheet';
jOv.id = 'jOv';
jOv.setAttribute('role', 'dialog');
jOv.setAttribute('aria-modal', 'true');
jOv.setAttribute('aria-label', 'Journal');
jOv.hidden = true;
jOv.innerHTML =
  '<div class="card ffj"><div class="ffj-main"><div class="ffm-box ffj-head"><div class="shop-h"><h2 id="jH">Journal</h2><span class="gil" id="jSub"></span></div></div><div class="ffm-box ffj-body" id="jBody"></div></div><div class="ffm-side"><div class="ffm-box ffm-cmds"><div id="jTabs" class="ffj-tabs"></div><button class="ffm-cmd" id="jClose" type="button">Back ↩</button></div></div></div>';
$('shopOv').parentNode.appendChild(jOv);
let jTab = 'stats';
const hm = sec => {
  sec = Math.floor(sec || 0);
  const h = Math.floor(sec / 3600),
    m = Math.floor((sec % 3600) / 60);
  return h ? `${h} h ${m} min` : `${m} min`;
};
const jRow = (a, b) =>
  `<div class="srow jrow"><div class="sinfo"><b>${esc(a)}</b></div><div class="sbuy"><span class="own">${b}</span></div></div>`;
const jName = id => (ITEMS[id] ? ITEMS[id].name : GEAR[id] ? GEAR[id].name : id);
function drawJournal() {
  const st = stObj(),
    f = S.flags;
  $('jSub').textContent = `Day ${f.day || 1} · ${hm(st.play)} played`;
  $('jH').textContent = jTab === 'diners' ? 'Diners' : 'Journal';
  $('jTabs').innerHTML = (
    jTab === 'diners'
      ? [['diners', 'Diners']]
      : [
          ['stats', 'Stats'],
          ['beasts', 'Bestiary'],
          ['items', 'Items'],
          ['fish', 'Fish Book'],
          ['food', 'Food'],
          ['notes', 'Notes'],
        ]
  )
    .map(([k, n]) => `<button type="button" class="ffm-cmd" data-jt="${k}" aria-pressed="${k === jTab}">${n}</button>`)
    .join('');
  let h = '';
  if (jTab === 'stats') {
    const kills = Object.values(S.kills).reduce((a, b) => a + (b || 0), 0),
      fb = typeof fbook === 'function' ? fbook() : {},
      nf = Object.keys(fb).length,
      big = Object.entries(fb).sort((a, b) => b[1].best - a[1].best)[0];
    const lv = S.heroes.map(x => `${x.name} ${x.lv}`).join(', ');
    h =
      '<div class="slist">' +
      [
        ['Time played', hm(st.play)],
        ['Days passed', (f.day || 1) + ''],
        ['Season', seasonText()],
        ['Homestead earnings', fmtG((f.farm && f.farm.earned) || 0)],
        ['Time of day', `${clockText()} · ${moonName()}`],
        ['Steps on foot', Math.round(st.px / 8).toLocaleString()],
        ['Leagues sailed', Math.round(st.sail / TS).toLocaleString()],
        ['Leagues flown', Math.round(st.fly / TS).toLocaleString()],
        ['Battles fought', st.bat.toLocaleString()],
        ['Won · lost · fled', `${st.win} · ${st.lose} · ${st.run}`],
        ['Monsters slain', kills.toLocaleString()],
        ['Gold on hand', fmtG(S.gil)],
        ['Gold earned', fmtG(st.earn)],
        ['Gold spent', fmtG(st.spend)],
        ['Chests opened', Object.keys(f.chests || {}).length + ''],
        [
          'Fish caught',
          `${nf} of ${FISH.length} kinds${big ? ` · biggest ${FISH.find(x => x.id === big[0]).name}, ${big[1].best} cm` : ''}`,
        ],
        ['Blood Moon Hunt best', f.bmqBest ? `${f.bmqBest} slain` : '—'],
        ['Thieves’ rank', RANK_NAME[thiefRank()]],
        ['Thieves’ sign', f.tsign ? esc(f.tsign.join(' → ')) : 'Not learned yet'],
        ['Party levels', esc(lv)],
      ]
        .map(([a, b]) => jRow(a, b))
        .join('') +
      '</div>';
  } else if (jTab === 'beasts') {
    const ks = Object.keys(S.kills).filter(k => S.kills[k] && MON[k]);
    const seen = Object.keys(f.seen || {}).filter(k => MON[k] && !S.kills[k]);
    /* v3.172: sort the bestiary several ways; region and weakness also group it under headings */
    const BS = [
        ['kills', 'Most slain'],
        ['name', 'Name'],
        ['hp', 'HP'],
        ['exp', 'EXP'],
        ['gil', 'Gold'],
        ['region', 'Region'],
        ['weak', 'Weakness'],
      ],
      so = f.beastSort || 'kills';
    const REG = {
      plains: 'Plains',
      hills: 'Hills',
      forest: 'Forest',
      mtn: 'Mountains',
      storm: 'Storm lands',
      desert: 'Desert',
      deep: 'The deep mine',
      ash: 'Ashlands',
      vault: 'Vaults',
      magma: 'Magma caves',
      umbral: 'Umbral depths',
      crystal: 'Crystal caves',
      sea: 'At sea',
      skytree: 'Skytree',
      warren: 'Warren',
      wolfden: 'Wolf den',
      alphalair: 'Alpha’s lair',
      swamp: 'Swamp',
      tower: 'Tower of Aether',
      skycloud: 'Above the clouds',
      moonhollow: 'Moon Hollow',
    };
    const reg = k => REG[MON[k].bg] || 'Elsewhere',
      wk = k => {
        const w = MON[k].weak || [];
        return w.length ? 'Weak to ' + w[0] : 'No weakness';
      },
      nm = k => MON[k].name;
    const cmp =
      {
        kills: (a, b) => S.kills[b] - S.kills[a],
        name: (a, b) => nm(a).localeCompare(nm(b)),
        hp: (a, b) => MON[b].hp - MON[a].hp,
        exp: (a, b) => (MON[b].exp || 0) - (MON[a].exp || 0),
        gil: (a, b) => (MON[b].gil || 0) - (MON[a].gil || 0),
        region: (a, b) => reg(a).localeCompare(reg(b)) || nm(a).localeCompare(nm(b)),
        weak: (a, b) => wk(a).localeCompare(wk(b)) || nm(a).localeCompare(nm(b)),
      }[so] || ((a, b) => S.kills[b] - S.kills[a]);
    ks.sort(cmp);
    const grpOf = so === 'region' ? reg : so === 'weak' ? wk : null;
    const sub = k => {
      const m = MON[k],
        w = (m.weak || []).length ? ' · weak to ' + esc(m.weak.join(', ')) : '';
      return so === 'exp'
        ? `${(m.exp || 0).toLocaleString()} EXP · ${S.kills[k]} slain`
        : so === 'gil'
          ? `${(m.gil || 0).toLocaleString()} G · ${S.kills[k]} slain`
          : so === 'hp'
            ? `${m.hp.toLocaleString()} HP · ${S.kills[k]} slain${w}`
            : `${S.kills[k]} slain · ${m.hp.toLocaleString()} HP${w}`;
    };
    let last = null,
      rows = '';
    for (const k of ks) {
      const g = grpOf && grpOf(k);
      if (g && g !== last) {
        if (last !== null) rows += '</div>';
        rows += `<p class="lab">${esc(g)} · ${ks.filter(x => grpOf(x) === g).length}</p><div class="slist">`;
        last = g;
      } else if (!grpOf && last === null) {
        rows += '<div class="slist">';
        last = '';
      }
      rows += jRow(nm(k), sub(k));
    }
    if (ks.length) rows += '</div>';
    h =
      `<div class="bsort" role="group" aria-label="Sort the bestiary"><span>Sort:</span>${BS.map(([k, n]) => `<button type="button" data-bs="${k}" aria-pressed="${k === so}">${n}</button>`).join('')}</div>` +
      (ks.length ? rows : '<p class="tip">Nothing slain yet.</p>') +
      (seen.length
        ? '<p class="lab">Seen but not yet beaten</p><div class="slist">' +
          seen.map(k => jRow(MON[k].name, '—')).join('') +
          '</div>'
        : '');
  } else if (jTab === 'items') {
    const ids = [...new Set([...Object.keys(st.got), ...Object.keys(st.used)])].filter(k => ITEMS[k]);
    const gear = Object.keys(st.gear).filter(k => GEAR[k]);
    h =
      (ids.length
        ? '<p class="lab">Items · collected and used or sold</p><div class="slist">' +
          ids
            .sort()
            .map(k => jRow(jName(k), `+${st.got[k] || 0} · −${st.used[k] || 0} · have ${S.items[k] || 0}`))
            .join('') +
          '</div>'
        : '<p class="tip">Items you find, buy and use are tallied here from now on.</p>') +
      (gear.length
        ? '<p class="lab">Gear collected</p><div class="slist">' +
          gear
            .sort()
            .map(k => jRow(jName(k), `×${st.gear[k]}`))
            .join('') +
          '</div>'
        : '');
  } else if (jTab === 'fish') {
    if (typeof drawFishBook === 'function') {
      drawFishBook();
      h = `<p class="tip">${esc($('fishMsg').textContent)}</p><div class="slist">${$('fishList').innerHTML}</div>`;
    }
  } else if (jTab === 'farm') {
    h = farmJournal();
  } else if (jTab === 'food') {
    h = foodJournal();
  } else if (jTab === 'diners') {
    h = dinerJournal();
  } else if (jTab === 'notes') {
    h = `<p class="tip">Your own notes. They’re kept with this save.</p><textarea id="jNotes" rows="10" style="width:100%;font:inherit;font-size:16px;background:var(--panel-2);color:var(--text);border:2px solid var(--line);padding:8px;resize:vertical" placeholder="Where the chests are, what to buy next, which sign the doorman wants…">${esc(f.notes || '')}</textarea>`;
  }
  $('jBody').innerHTML = h;
  const ta = $('jNotes');
  if (ta)
    ta.addEventListener('input', () => {
      S.flags.notes = ta.value.slice(0, 20000);
      clearTimeout(drawJournal.t);
      drawJournal.t = setTimeout(saveGame, 800);
    });
}
jOv.addEventListener('click', e => {
  const c = e.target.closest('[data-jt]');
  if (c) {
    jTab = c.dataset.jt;
    drawJournal();
  }
});
jOv.addEventListener('click', e => {
  const b = e.target.closest('[data-bs]');
  if (b) {
    S.flags.beastSort = b.dataset.bs;
    SND.fx('tick');
    const sc = $('jBody').scrollTop;
    drawJournal();
  }
});
$('jClose').onclick = () => {
  saveGame();
  closeSheet(jOv);
  renderMenu();
};
let jDinOpen = false;
function openJournal() {
  if (!jDinOpen && jTab === 'diners') jTab = 'stats';
  jDinOpen = false;
  drawJournal();
  openSheet(jOv, $('jClose'));
}

// #endregion
// #region save slots
/* save slots */
const SLOT_KEY = 'ember-wyrm-slot',
  slotKey = n => 'ember-wyrm-save-' + n;
let curSlot = 1;
try {
  curSlot = +localStorage.getItem(SLOT_KEY) || 1;
} catch (e) {
  errNote(e, 3);
}
SAVE_KEY = slotKey(curSlot);
const svOv = document.createElement('div');
svOv.className = 'sheet';
svOv.id = 'svOv';
svOv.setAttribute('role', 'dialog');
svOv.setAttribute('aria-modal', 'true');
svOv.setAttribute('aria-label', 'Save and load');
svOv.hidden = true;
svOv.innerHTML =
  '<div class="card help"><div class="shop-h"><h2>Save &amp; Load</h2><span class="gil" id="svSub"></span></div><p class="tip" id="svMsg"></p><div class="slist" id="svList"></div><div class="arow"><button class="btn" id="svClose" type="button">Back ↩</button></div></div>';
$('shopOv').parentNode.appendChild(svOv);
let svArm = null,
  svDel = { n: 0, c: 0, t: 0 };
function slotInfo(n) {
  try {
    const d = JSON.parse(localStorage.getItem(slotKey(n)) || 'null');
    if (!d || d.v !== 1) return null;
    const lv = Math.max(...d.heroes.map(h => h.lv || 1)),
      f = d.flags || {},
      st = f.st || {},
      where = d.town && MAPS[d.town] ? MAPS[d.town].name || d.town : d.castle ? 'Indoors' : 'World map';
    return { lv, day: f.day || 1, play: st.play || 0, gil: d.gil | 0, at: d.at, where };
  } catch (e) {
    return null;
  }
}
function drawSaves(msg) {
  $('svSub').textContent = 'Playing slot ' + curSlot;
  $('svMsg').textContent = msg || 'Your game also saves itself to the slot you are playing as you go.';
  $('svList').innerHTML = [1, 2, 3]
    .map(n => {
      const i = slotInfo(n),
        cur = n === curSlot;
      const info = i
        ? `Lv ${i.lv} · Day ${i.day} · ${hm(i.play)} played · ${fmtG(i.gil)}${i.at ? ' · saved ' + new Date(i.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''}`
        : 'Empty';
      const armed = svArm === n;
      return (
        `<div class="srow"><div class="sinfo"><b>Slot ${n}${cur ? ' · playing' : ''}</b><span>${esc(info)}</span></div><div class="sbuy" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">` +
        `<button type="button" class="btn sm${armed ? ' armed' : ''}" data-save="${n}"${S.wyrmDone ? '' : ' disabled'}>${armed ? 'Tap to overwrite' : 'Save here'}</button>` +
        (i
          ? `<button type="button" class="btn sm" data-load="${n}">Load</button><button type="button" class="btn sm del${svDel.n === n ? ' armed' : ''}" data-del="${n}">${svDel.n === n ? (svDel.c === 1 ? 'Tap 2 more' : 'Tap to delete') : 'Clear'}</button>`
          : `<button type="button" class="btn sm" data-new="${n}">New game</button>`) +
        `</div></div>`
      );
    })
    .join('');
}
function useSlot(n) {
  curSlot = n;
  SAVE_KEY = slotKey(n);
  try {
    localStorage.setItem(SLOT_KEY, String(n));
  } catch (e) {
    errNote(e, 4);
  }
}
svOv.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.del) {
    const n = +b.dataset.del;
    clearTimeout(svDel.t);
    svArm = null;
    if (svDel.n !== n) {
      svDel = { n, c: 1, t: 0 };
    } else svDel.c++;
    if (svDel.c < 3) {
      svDel.t = setTimeout(() => {
        svDel = { n: 0, c: 0, t: 0 };
        if (!svOv.hidden) drawSaves();
      }, 4000);
      drawSaves(
        svDel.c === 1
          ? `Clearing slot ${n} can't be undone. Tap Clear 2 more times to delete it.`
          : `Tap once more to delete slot ${n} for good.`
      );
      return;
    }
    svDel = { n: 0, c: 0, t: 0 };
    try {
      localStorage.removeItem(slotKey(n));
    } catch (e) {
      errNote(e, 5);
    }
    if (n === curSlot) {
      S.cleared = true;
      closeSheet(svOv);
      closeSheet(mOv);
      openTitle();
      return;
    }
    drawSaves(`Slot ${n} cleared.`);
    return;
  }
  if (svDel.n) {
    clearTimeout(svDel.t);
    svDel = { n: 0, c: 0, t: 0 };
  }
  if (b.dataset.save) {
    const n = +b.dataset.save;
    if (n !== curSlot && slotInfo(n) && svArm !== n) {
      svArm = n;
      drawSaves('Slot ' + n + ' already holds a game. Tap again to overwrite it.');
      return;
    }
    svArm = null;
    useSlot(n);
    saveGame();
    drawSaves('Saved to slot ' + n + '.');
    renderMenu();
    return;
  }
  if (b.dataset.load) {
    const n = +b.dataset.load;
    svArm = null;
    saveGame();
    useSlot(n);
    closeSheet(svOv);
    stage.classList.remove('town', 'map', 'castle');
    if (!loadGame()) {
      say('That save could not be read.');
    } else {
      say('Slot ' + n + ' loaded.');
    }
    renderMenu();
    return;
  }
  if (b.dataset.new) {
    const n = +b.dataset.new;
    saveGame();
    useSlot(n);
    closeSheet(svOv);
    stage.classList.remove('town', 'map', 'castle');
    newGame();
    renderMenu();
  }
});
$('svClose').onclick = () => {
  svArm = null;
  closeSheet(svOv);
  renderMenu();
};
function openSaves() {
  svArm = null;
  svDel = { n: 0, c: 0, t: 0 };
  drawSaves();
  openSheet(svOv, $('svClose'));
}
hook(
  'mapCmd',
  'v3.5: save slots',
  mc2 =>
    function (a) {
      if (a === 'journal') return openJournal();
      if (a === 'save') return openSaves();
      return mc2(a);
    }
);
// #endregion
