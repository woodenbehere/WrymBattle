/* v3.56: Ilse's and Morrow's spells open in groups: a ring of groups, then the spells in the one you pick */
const WHITE_STATUS = new Set(['protect', 'shell', 'heal', 'wall', 'wall_white']),
  BLACK_EL = {
    flame: 'Fire',
    fira: 'Fire',
    firaga: 'Fire',
    frost: 'Ice',
    blizzara: 'Ice',
    blizzaga: 'Ice',
    thunder: 'Lightning',
    thundara: 'Lightning',
    thundaga: 'Lightning',
  };
function spellCats(h, rest) {
  if (!h || (h.key !== 'white' && h.key !== 'black')) return null;
  const order = h.key === 'white' ? ['Healing', 'Attack', 'Status'] : ['Fire', 'Ice', 'Lightning', 'Arcane'],
    G = {};
  for (const o of rest) {
    const id = (o.a || '').startsWith('sk:') ? o.a.slice(3) : null;
    if (!id || !SK[id]) continue;
    const sk = SK[id];
    const g =
      h.key === 'white'
        ? sk.t === 'enemy'
          ? 'Attack'
          : WHITE_STATUS.has(id) || sk.t === 'status'
            ? 'Status'
            : 'Healing'
        : BLACK_EL[id] || 'Arcane';
    (G[g] = G[g] || []).push(o);
  }
  return order.filter(n => G[n]).map(n => ({ name: n, list: G[n] }));
}
// #region a skill, magic or item list forms a second ring (two loops if long, with…
/* a skill, magic or item list forms a second ring (two loops if long, with paging) around the hero */
let listPage = 0,
  listKey = '';
function layList(c, back, rest) {
  const k =
    (S.menu && S.menu.view) +
    ':' +
    (S.menu && S.menu.hero && S.menu.hero.key) +
    ':' +
    rest.length +
    ':' +
    (TUI.cat || '');
  if (k !== listKey) {
    listKey = k;
    listPage = 0;
  }
  const tk = (typeof TXT !== 'undefined' && TXT.cmd) || 1;
  /* v3.82: one tidy column beside the hero; if it doesn't fit, "More ›" opens the next page and "‹ Back" steps back a page */
  const vw = innerWidth,
    vh = innerHeight,
    gap = 38 * Math.max(1, tk * 0.9),
    /* v3.262: on a tall phone the commands go in two columns in the empty space under the battle, so they no longer cover the party */
    cr = cv.getBoundingClientRect(),
    gridRows = Math.min(4, Math.floor((vh - cr.bottom - 12) / gap)),
    gridCols = vw >= 600 ? 3 : 2,
    under = S.scene === 'battle' && gridRows >= 3 && vw >= 280,
    sideW = vw - cr.right - 8 /* on a wide screen the black band right of the battle can hold the column instead */,
    side = !under && S.scene === 'battle' && sideW >= 96,
    rows = under
      ? gridRows * gridCols - 1
      : side
        ? Math.max(2, Math.min(7, Math.floor((vh - 30) / gap)) - 1)
        : Math.max(3, Math.min(6, Math.floor((vh - 30) / gap))),
    paged = rest.length > rows,
    per = paged ? rows - 1 : rows,
    pages = Math.max(1, Math.ceil(rest.length / per));
  listPage = Math.min(listPage, pages - 1);
  const show = rest.slice(listPage * per, listPage * per + per);
  if (paged && listPage < pages - 1)
    show.push({
      label: `More › ${listPage + 2}/${pages}`,
      cls: 'sys',
      go: () => {
        listPage++;
        touchSync();
      },
      keepRing: true,
    });
  if (listPage > 0)
    back = [
      {
        label: '‹ Back',
        cls: 'sys',
        go: () => {
          listPage--;
          touchSync();
        },
        keepRing: true,
      },
    ];
  tRing.innerHTML = `<div class="hub" style="left:${c.x}px;top:${c.y}px"></div>`;
  const add = (it, x, y, j) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = esc(it.label) + (it.right ? ` <i>${esc(it.right)}</i>` : '');
    b.className = (it.cls || '') + (it.dis ? ' dis' : '');
    if (it.a) b.dataset.a = it.a;
    b.style.left = Math.max(56, Math.min(vw - 56, x)) + 'px';
    b.style.top = Math.max(20, Math.min(vh - 20, y)) + 'px';
    b.style.animationDelay = j * 14 + 'ms';
    b.addEventListener('pointerdown', e => e.stopPropagation());
    b.onclick = e => {
      e.stopPropagation();
      if (it.dis) return;
      it.go();
    };
    tRing.appendChild(b);
  };
  if (under) {
    const cw = Math.min(180, (vw - 24) / gridCols);
    [...show, ...back].forEach((it, j) => {
      const col = j % gridCols,
        row = Math.floor(j / gridCols);
      add(it, vw / 2 + (col - (gridCols - 1) / 2) * (cw + 8), cr.bottom + 12 + gap / 2 + row * gap, j);
      const b = tRing.lastElementChild;
      b.style.minWidth = cw - 8 + 'px';
      b.style.top = cr.bottom + 12 + gap / 2 + row * gap + 'px';
    });
    tRing.hidden = false;
    return;
  }
  if (side) {
    const items = [...show, ...back],
      top = Math.max(22, vh / 2 - ((items.length - 1) * gap) / 2);
    items.forEach((it, j) => {
      add(it, cr.right + 4 + sideW / 2, top + j * gap, j);
      const b = tRing.lastElementChild;
      b.style.left = cr.right + 4 + sideW / 2 + 'px';
      b.style.minWidth = Math.min(170, sideW - 8) + 'px';
      b.style.maxWidth = sideW - 4 + 'px';
    });
    tRing.hidden = false;
    return;
  }
  for (const it of back) add(it, c.x, c.y + 40 * tk, 0);
  const m = show.length,
    hgt = (m - 1) * gap,
    y0 = Math.max(22, Math.min(vh - 22 - hgt, c.y - hgt / 2)),
    cx = c.x + 120 * Math.max(1, tk * 0.9);
  /* v3.86: the column sits on the right of the hero, pulled in so it never runs off the screen */
  show.forEach((it, j) => {
    const t = m > 1 ? (j - (m - 1) / 2) / ((m - 1) / 2) : 0;
    add(it, cx - Math.abs(t) * 22, y0 + j * gap, j + 1);
    const b = tRing.lastElementChild,
      w = b.offsetWidth || 120,
      x = parseFloat(b.style.left);
    b.style.left = Math.min(vw - 6 - w / 2, Math.max(c.x + 30 + w / 2, x)) + 'px';
  });
  tRing.hidden = false;
}
hook(
  'renderMenu',
  'v3.26: a skill, magic or item list forms a second ring…',
  rmT =>
    function (f) {
      rmT(f);
      try {
        touchSync();
      } catch (e) {
        console.warn(e);
      }
    }
);
function foeAt(x, y) {
  let best = null;
  S.foes.forEach((f, i) => {
    if (f.dead || f.gone) return;
    const m = f.kind === 'wyrm' ? null : MON[f.kind];
    const hw = m ? (m.w * f.s) / 2 : 70,
      hh = m ? (m.h * f.s) / 2 : 65,
      cx = m ? f.ax : 70 + (f.dx || 0),
      cy = m ? f.ay : 70,
      dx = Math.max(0, Math.abs(x - cx) - hw),
      dy = Math.max(0, Math.abs(y - cy) - hh),
      d = Math.hypot(dx, dy);
    if (d <= 10 && (!best || d < best.d || (d === best.d && Math.hypot(x - cx, y - cy) < best.c)))
      best = { i, d, c: Math.hypot(x - cx, y - cy) };
  });
  return best ? best.i : -1;
}
function heroAt(x, y) {
  const m = S.menu;
  if (!m || m.view !== 'target') return -1;
  const tt = m.pending.kind === 'item' ? ITEMS[m.pending.id].t : SK[m.pending.id].t;
  let best = null;
  for (const h of S.heroes) {
    if (!validTarget(tt, h)) continue;
    const cx = h.x + h.dx + (h.mx || 0),
      cy = h.y + (h.my || 0) - 8,
      d = Math.hypot((x - cx) * 0.8, y - cy);
    if (d <= 16 && (!best || d < best.d)) best = { i: h.i, d };
  }
  return best ? best.i : -1;
}
function tapHero(e) {
  if (!S.menu || S.menu.view !== 'target' || S.over) return false;
  const { fx, fy } = stageXY(e),
    i = heroAt(fx * W, fy * H);
  if (i < 0) return false;
  const b = cmdEl.querySelector(`button.opt[data-a="tg:${i}"]`);
  if (b && !b.disabled) {
    b.click();
    return true;
  }
  return false;
}
// #endregion
// #region triple-tap empty space while aiming a single-target offensive spell: it hits…
/* triple-tap empty space while aiming a single-target offensive spell: it hits every enemy, damage split between them */
const canSpread = m =>
  !!(
    m &&
    m.view === 'foe' &&
    m.pending &&
    m.pending.kind === 'skill' &&
    SK[m.pending.id] &&
    SK[m.pending.id].t === 'enemy' &&
    !SK[m.pending.id].all &&
    (SK[m.pending.id].mp || 0) > 0 &&
    liveFoes().length > 1
  );
let spT = { n: 0, t: 0 };
function spreadTap() {
  const m = S.menu;
  if (!canSpread(m)) return false;
  const now = performance.now();
  spT = now - spT.t < 650 ? { n: spT.n + 1, t: now } : { n: 1, t: now };
  const hint = tRing.querySelector('.thint');
  if (spT.n < 3) {
    const msg = spT.n === 1 ? 'Tap twice more to hit every enemy' : 'Once more: hit every enemy';
    if (hint) hint.textContent = msg;
    else say(msg + ' (damage is split).');
    return true;
  }
  spT = { n: 0, t: 0 };
  const h = m.hero,
    pd = m.pending,
    n = liveFoes().length;
  h._spread = true;
  say(`${h.name} spreads ${SK[pd.id].name} across all ${n} enemies. The damage is split.`);
  queueHero(h, pd.kind, pd.id, pd.tg, liveFoes()[0]);
  return true;
}
{
  const dh = doHero;
  doHero = async function (h, ...a) {
    if (!h._spread) return dh(h, ...a);
    h._spread = false;
    S.spread = liveFoes();
    try {
      return await dh(h, ...a);
    } finally {
      S.spread = null;
    }
  };
}
// #endregion
