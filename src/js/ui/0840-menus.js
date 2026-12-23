/* ---------- menus ---------- */
function openMenu(h) {
  S.menu = { hero: h, view: 'root' };
  renderMenu(true);
}
function opt(a, label, right, sub, dis, cls) {
  return `<button class="opt${cls ? ' ' + cls : ''}" data-a="${a}"${dis ? ' disabled' : ''}><span class="l">${esc(label)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>${right != null ? `<span class="r">${esc(right)}</span>` : ''}</button>`;
}
function renderMenu(focus) {
  if (S.scene === 'castle') {
    renderCastleMenu();
    return;
  }
  if (S.scene === 'fish') {
    renderFishMenu();
    return;
  }
  if (S.scene !== 'battle') {
    renderMapMenu();
    return;
  }
  const m = S.menu;
  if (!m) {
    const head = S.over ? (S.foes.every(f => f.dead) ? 'Victory' : 'Defeat') : 'Waiting';
    const sub = S.over ? 'battle over' : S.auto.on ? 'auto · ' + STRATS[S.auto.strat].name : 'gauges filling';
    cmdEl.innerHTML = `<div class="cmd-h"><span class="who">${head}</span><span class="cls">${sub}</span></div><div class="log">${S.log
      .slice(-5)
      .map(x => `<p>${esc(x)}</p>`)
      .join('')}</div>`;
    return;
  }
  const h = m.hero;
  let html = `<div class="cmd-h"><span class="who">${esc(h.name)}</span><span class="cls">${esc(h.cls)}${m.view !== 'root' ? ' · ' + esc(m.view === 'skills' ? h.spLabel : m.view === 'items' ? 'Item' : m.view === 'pouch' ? 'Throw' : 'Choose target') : ''}</span></div>`;
  if (m.view === 'root') {
    if (h.limit >= 100) html += opt('limit', 'Fury · ' + LB[h.key].name, null, LB[h.key].d, false, 'lim');
    html +=
      (isArcher(h)
        ? opt(
            'fight',
            'Shoot',
            null,
            ARROWS[quiverId()].n + (quiverId() !== 'plain' ? ' ×' + arrowsHave()[quiverId()] : '')
          ) + opt('quiver', 'Quiver', null, 'Choose an arrow')
        : opt('fight', 'Fight', null, h.row === 'back' ? 'Back row: half damage' : null)) +
      (h.key === 'thief' ? opt('throw', 'Throw', null, 'Hurl a dagger. No back-row penalty') : '') +
      (S.hollow ? lanternOpt() : '') +
      opt('sp', h.spLabel, h.snuff ? 'snuffed' : null) +
      opt('item', 'Item') +
      opt('def', 'Defend') +
      opt('row', 'Row', h.row === 'front' ? 'to back' : 'to front') +
      (S.foes[0].kind !== 'wyrm' ? opt('run', 'Run') : '');
  } else if (m.view === 'skills') {
    for (const id of h.skills) {
      const sk = SK[id];
      if (sk.t === 'field') continue;
      const noT = (sk.t === 'ko' || sk.t === 'status') && !S.heroes.some(x => validTarget(sk.t, x));
      html += opt(
        'sk:' + id,
        sk.name,
        sk.mp ? (h.snuff ? 'Snuffed out' : mpCost(h, sk) + ' MP') : null,
        sk.d,
        h.mp < mpCost(h, sk) || noT
      );
    }
    html += opt('back', '‹ Back');
  } else if (m.view === 'items') {
    for (const id in ITEMS) {
      const it = ITEMS[id];
      if (it.t === 'camp') continue;
      const noT = !S.heroes.some(x => validTarget(it.t, x));
      html += opt('it:' + id, it.name, '×' + S.items[id], it.d, !S.items[id] || noT);
    }
    html += opt('back', '‹ Back');
  } else if (m.view === 'quiver') {
    for (const id in ARROWS) {
      const A = ARROWS[id],
        n = id === 'plain' ? '∞' : arrowsHave()[id] || 0;
      if (id !== 'plain' && !n) continue;
      html += opt('qv:' + id, (quiverId() === id ? '▸ ' : '') + A.n, id === 'plain' ? '∞' : '×' + n, A.d);
    }
    html += opt('back', '‹ Back');
  } else if (m.view === 'pouch') {
    for (const id in DAGGERS) {
      const D = DAGGERS[id],
        n = id === 'plain' ? '∞' : daggersHave()[id] || 0;
      if (id !== 'plain' && !n) continue;
      html += opt('dg:' + id, D.n, id === 'plain' ? '∞' : '×' + n, D.d);
    }
    html += opt('back', '‹ Back');
  } else if (m.view === 'foe') {
    S.foes.forEach((f, i) => {
      if (!f.dead) html += opt('fo:' + i, f.label, Math.round((f.hp / f.max) * 100) + '%');
    });
    html += opt('back', '‹ Back');
  } else if (m.view === 'target') {
    const tt = m.pending.kind === 'item' ? ITEMS[m.pending.id].t : SK[m.pending.id].t;
    for (const x of S.heroes) {
      if (!validTarget(tt, x)) continue;
      html += opt(
        'tg:' + x.i,
        x.name,
        x.ko ? 'KO' : `${x.hp}/${x.maxhp}`,
        tt === 'mp' ? `MP ${x.mp}/${x.maxmp}` : x.cls
      );
    }
    html += opt('back', '‹ Back');
  }
  cmdEl.innerHTML = html;
  if (focus && kb) {
    const b = cmdEl.querySelector('.opt:not(:disabled)');
    if (b) b.focus({ preventScroll: true });
  }
}
cmdEl.addEventListener('click', e => {
  const b = e.target.closest('button.opt');
  if (!b || b.disabled) return;
  if (S.scene !== 'battle') {
    mapCmd(b.dataset.a);
    return;
  }
  if (!S.menu) return;
  const m = S.menu,
    h = m.hero,
    a = b.dataset.a;
  const askFoe = pd => {
    m.view = 'foe';
    m.pending = pd;
    m.hl = S.foes.findIndex(f => !f.dead);
    return renderMenu(true);
  };
  if (a === 'fight') return liveFoes().length > 1 ? askFoe({ kind: 'fight' }) : queueHero(h, 'fight');
  if (a.startsWith('fo:')) {
    const pd = m.pending;
    return queueHero(h, pd.kind, pd.id, pd.tg, S.foes[+a.slice(3)]);
  }
  if (a === 'run') return queueHero(h, 'run');
  if (a === 'limit')
    return ['fighter', 'thief', 'black'].includes(h.key) && liveFoes().length > 1
      ? askFoe({ kind: 'limit' })
      : queueHero(h, 'limit');
  if (a === 'row') return queueHero(h, 'row');
  if (a === 'def') return queueHero(h, 'defend');
  if (a === 'lantern') return queueHero(h, 'lantern'); /* against the Hollow Night (battle/3180) */
  if (a === 'throw') {
    m.view = 'pouch';
    return renderMenu(true);
  }
  if (a.startsWith('dg:')) {
    const id = a.slice(3);
    return liveFoes().length > 1 ? askFoe({ kind: 'throw', id }) : queueHero(h, 'throw', id);
  }
  if (a === 'quiver') {
    m.view = 'quiver';
    return renderMenu(true);
  }
  if (a.startsWith('qv:')) {
    S.quiver = a.slice(3);
    m.view = 'root';
    SND.fx('tick');
    return renderMenu(true);
  }
  if (a === 'sp') {
    m.view = 'skills';
    return renderMenu(true);
  }
  if (a === 'item') {
    m.view = 'items';
    return renderMenu(true);
  }
  if (a === 'back') {
    m.view =
      m.view === 'target'
        ? m.pending.kind === 'item'
          ? 'items'
          : 'skills'
        : m.view === 'foe'
          ? m.pending.kind === 'skill'
            ? 'skills'
            : m.pending.kind === 'throw'
              ? 'pouch'
              : 'root'
          : 'root';
    m.hl = null;
    return renderMenu(true);
  }
  if (a.startsWith('sk:')) {
    const id = a.slice(3),
      sk = SK[id];
    if (sk.t === 'ally' || sk.t === 'ko' || sk.t === 'status') {
      m.view = 'target';
      m.pending = { kind: 'skill', id };
      return renderMenu(true);
    }
    if (sk.t === 'enemy' && !sk.all && liveFoes().length > 1) return askFoe({ kind: 'skill', id });
    return queueHero(h, 'skill', id);
  }
  if (a.startsWith('it:')) {
    m.view = 'target';
    m.pending = { kind: 'item', id: a.slice(3) };
    return renderMenu(true);
  }
  if (a.startsWith('tg:')) {
    const tg = S.heroes[+a.slice(3)];
    return queueHero(h, m.pending.kind, m.pending.id, tg);
  }
});
const hlFoe = e => {
  const b = e.target.closest && e.target.closest('[data-a^="fo:"]');
  if (b && S.menu) {
    S.menu.hl = +b.dataset.a.slice(3);
  }
};
cmdEl.addEventListener('mouseover', hlFoe);
cmdEl.addEventListener('focusin', hlFoe);
cmdEl.addEventListener('keydown', e => {
  if (S.scene !== 'battle') return;
  const bs = [...cmdEl.querySelectorAll('.opt:not(:disabled)')];
  const i = bs.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    (bs[(i + 1) % bs.length] || bs[0])?.focus();
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault();
    (bs[(i - 1 + bs.length) % bs.length] || bs[0])?.focus();
  }
  if (e.key === 'Escape' && S.menu && S.menu.view !== 'root') {
    const b = cmdEl.querySelector('[data-a="back"]');
    b && b.click();
  }
});
addEventListener(
  'keydown',
  () => {
    kb = true;
  },
  true
);
addEventListener(
  'pointerdown',
  () => {
    kb = false;
  },
  true
);
