/* ---------- v3.26: the touch-optimized interface ---------- */
const TUI = { on: false, joy: null, ring: null };
const uiBtn = $('uiBtn'),
  tJoy = document.createElement('div'),
  tRing = document.createElement('div'),
  tBars = document.createElement('div');
tJoy.id = 'tjoy';
tJoy.hidden = true;
tJoy.innerHTML = '<i></i>';
tRing.id = 'tring';
tRing.hidden = true;
tBars.id = 'tbars';
tBars.hidden = true;
document.body.append(tJoy, tRing, tBars);
// #region in touch view the battle-result card lives on the page itself, so it can use…
/* in touch view the battle-result card lives on the page itself, so it can use the whole screen instead of the small game band */
const overEl = $('over'),
  overHome = overEl.parentNode;
function placeOver(on) {
  if (on && overEl.parentNode !== document.body) document.body.appendChild(overEl);
  else if (!on && overEl.parentNode !== overHome) overHome.appendChild(overEl);
}
function setUI(on) {
  TUI.on = on;
  placeOver(on);
  try {
    localStorage.setItem('ew-ui', on ? 'touch' : 'classic');
  } catch (e) {
    errNote(e, 17);
  }
  if (on && document.body.classList.contains('bigmap')) setBig(false);
  document.body.classList.toggle('touchui', on);
  closeRing();
  endJoy();
  if (on)
    say(
      innerHeight > innerWidth
        ? 'Touch view: turn your phone sideways for the biggest view. Hold the left side to walk, tap the right side for actions.'
        : 'Touch view: hold the left side to walk, tap the right side for actions.'
    );
  renderMenu();
}
uiBtn.onclick = () => setUI(true);
const stageXY = e => {
  const r = cv.getBoundingClientRect();
  return { fx: (e.clientX - r.left) / r.width, fy: (e.clientY - r.top) / r.height, r };
};
function optList(withDis) {
  return [...cmdEl.querySelectorAll('button.opt')]
    .filter(b => (withDis || !b.disabled) && !(b.dataset.a === 'big') && !(b.dataset.a === 'journal'))
    .map(b => {
      const l = b.querySelector('.l'),
        t = l
          ? [...l.childNodes]
              .filter(n => n.nodeType === 3)
              .map(n => n.textContent)
              .join('')
              .trim()
          : b.textContent.trim();
      const r = b.querySelector('.r');
      return {
        label: t,
        right: r ? r.textContent.trim() : '',
        dis: b.disabled,
        cls: b.classList.contains('lim') ? 'lim' : '',
        go: () => {
          if (!b.disabled) b.click();
        },
        a: b.dataset.a,
        keep:
          b.dataset.a === 'exit' &&
          !exitArmed() &&
          S.scene !== 'battle' /* v3.96: first tap on Exit keeps the ring open and relabels it */,
      };
    });
}
function sysChips() {
  const L = [];
  if (S.scene === 'battle') {
    L.push({ label: S.auto.on ? 'Auto: on' : 'Auto', go: () => autoBtn.click(), cls: 'sys' });
    L.push({
      label: S.mode === 'wait' ? 'Mode: Wait' : 'Mode: Active',
      go: () => setMode(S.mode === 'wait' ? 'active' : 'wait'),
      keep: true,
      cls: 'sys',
    });
  }
  if (!fsBtn.hidden)
    L.push({ label: fsEl() ? 'Exit full screen' : 'Full screen', go: () => fsBtn.click(), cls: 'sys' });
  {
    const boarded = (S.flags.ship && S.flags.ship.boarded) || (S.flags.boat && S.flags.boat.boarded),
      tn = S.items.tent || 0,
      lb = 'Camp' + (tn ? ` (Tent ×${tn})` : '');
    if (S.scene === 'map' && S.world && !S.world.camping && !boarded) L.push({ label: lb, go: () => mapCmd('camp') });
    else if (S.scene === 'castle' && typeof onSave === 'function' && onSave() && !S.resting)
      L.push({ label: lb, go: () => dungeonCamp() });
  }
  {
    const wh = S.scene !== 'battle' && S.heroes.find(x => x.skills.includes('warp'));
    if (wh && !warpWhy()) L.push({ label: 'Warp', go: () => openWarpRing(wh) });
  }
  L.push(
    { label: 'Options', go: () => openOptions(), cls: 'sys' },
    { label: 'Help', go: () => $('helpBtn').click(), cls: 'sys' } /* v3.143: Classic view lives in Options only */
  );
  return L;
}
function closeRing() {
  TUI.ring = null;
  tRing.hidden = true;
  tRing.className = '';
  tRing.innerHTML = '';
}
function layRing(cx, cy, items, hero) {
  const vw = innerWidth,
    vh = innerHeight,
    n = items.length;
  let R = Math.max(64, Math.min(130, 26 + n * 15));
  const tk = (typeof TXT !== 'undefined' && TXT.cmd) || 1;
  let a0 = -Math.PI / 2,
    span = Math.PI * 2,
    step = span / n;
  if (hero === 'full') {
    R = Math.max(62, Math.min(110, 22 + n * 12)) * Math.max(1, tk * 0.9);
    step = (Math.PI * 2) / n;
    a0 = -Math.PI / 2;
  } else if (hero) {
    a0 = 1.5 * Math.PI - 0.32;
    span = Math.PI - 0.64;
    step = n > 1 ? -span / (n - 1) : 0;
    R = Math.max(70, Math.min(120, 24 + n * 13)) * Math.max(1, tk * 0.9);
    if (n === 1) a0 = Math.PI;
  } else {
    /* v3.152: world, town and dungeon rings fan out in an arc on one side of the tap, like the battle commands */
    const sr = stage.getBoundingClientRect(),
      top = Math.max(0, sr.top),
      bot = Math.min(vh, sr.bottom),
      L = Math.max(0, sr.left),
      Rt = Math.min(vw, sr.right);
    R = Math.max(80, Math.min(150, 30 + n * 17)) * Math.max(1, tk * 0.9);
    R = Math.min(R, Math.max(60, (bot - top - 44) / 2 / Math.cos(0.3)));
    const right = cx < L + (Rt - L) * 0.6;
    span = Math.PI - 0.6;
    step = n > 1 ? ((right ? 1 : -1) * span) / (n - 1) : 0;
    a0 = right ? -Math.PI / 2 + 0.3 : 1.5 * Math.PI - 0.3;
    if (n === 1) a0 = right ? 0 : Math.PI;
    cy = Math.max(top + R * Math.cos(0.3) + 22, Math.min(bot - R * Math.cos(0.3) - 22, cy));
    cx = right
      ? Math.max(L + 24, Math.min(Rt - R * 1.15 - 80, cx))
      : Math.min(Rt - 24, Math.max(L + R * 1.15 + 80, cx));
  }
  tRing.innerHTML = `<div class="hub" style="left:${cx}px;top:${cy}px"></div>`;
  items.forEach((it, i) => {
    const a = a0 + i * step,
      b = document.createElement('button');
    b.type = 'button';
    b.textContent = it.label;
    if (it.cls) b.className = it.cls;
    if (it.a) b.dataset.a = it.a;
    let x = cx + Math.cos(a) * R * (hero ? 1.15 : 1.25),
      y = cy + Math.sin(a) * R;
    if (hero === true) {
      x = Math.min(x, cx - 24);
      y = Math.max(22, Math.min(vh - 22, y));
    } else if (hero === 'full') {
      y = Math.max(22, Math.min(vh - 22, y));
      x = Math.max(50, Math.min(vw - 50, x));
    }
    b.style.left = x + 'px';
    b.style.top = y + 'px';
    b.style.animationDelay = i * 18 + 'ms';
    b.addEventListener('pointerdown', e => e.stopPropagation());
    b.onclick = e => {
      e.stopPropagation();
      const wasHero = hero;
      if (!it.keep) closeRing();
      it.go();
      if (it.keep) {
        openSysRing(cx, cy);
        return;
      }
      if (!wasHero)
        setTimeout(() => {
          if (!TUI.on || TUI.ring || S.scene === 'battle') return;
          const open = [...document.querySelectorAll('.sheet')].some(x => !x.hidden);
          if (!open && !S.dlg && cmdEl.querySelector('button.opt[data-a="back"]')) openSysRing(cx, cy);
        }, 40);
    };
    tRing.appendChild(b);
  });
  tRing.hidden = false;
}
// #endregion
// #region v3.82: rings with too many choices split into pages: "More ›" opens the next…
/* v3.82: rings with too many choices split into pages: "More ›" opens the next ring, "‹ Back" returns to the previous one */
hook(
  'layRing',
  'v3.26: v3.82: rings with too many choices split into…',
  lr0 =>
    function (cx, cy, items, hero, page) {
      const POS = S.scene === 'battle' ? 6 : 8,
        bi = items.findIndex(it => /^‹/.test(it.label)),
        back = bi >= 0 ? items[bi] : null,
        rest = items.filter((_, i) => i !== bi);
      if (rest.length + (back ? 1 : 0) <= POS || items.some(it => it.pg)) return lr0(cx, cy, items, hero);
      /* each ring has POS spots: page 1 = items + More (+ the original Back); later pages = items + More + Back one page */
      const firstCap = POS - 1 - (back ? 1 : 0),
        laterCap = POS - 2,
        starts = [0];
      while (true) {
        const p0 = starts.length - 1,
          s0 = starts[p0],
          cap = p0 ? laterCap : firstCap,
          lastFits = rest.length - s0 <= cap + 1;
        if (lastFits) break;
        starts.push(s0 + cap);
      }
      page = Math.min(page || 0, starts.length - 1);
      const pages = starts.length,
        st = {};
      const cap = page < pages - 1 ? (page ? laterCap : firstCap) : rest.length;
      const go = p => () => {
        TUI.ring = st.ring;
        tRing.className = st.cls || '';
        layRing(cx, cy, items, hero, p);
        for (const h of st.hints || []) tRing.appendChild(h.cloneNode(true));
      };
      const L = rest.slice(starts[page], page < pages - 1 ? starts[page + 1] : rest.length);
      if (page < pages - 1) L.push({ label: `More › ${page + 2}/${pages}`, cls: 'sys', pg: 1, go: go(page + 1) });
      if (page > 0) L.push({ label: '‹ Back', cls: 'sys', pg: 1, go: go(page - 1) });
      else if (back) L.push(back);
      lr0(
        cx,
        cy,
        L.map(it => (it.pg ? it : Object.assign({}, it, { pg: 1 }))),
        hero
      );
      setTimeout(() => {
        st.ring = TUI.ring;
        st.cls = tRing.className;
        st.hints = [...tRing.querySelectorAll('.thint')].map(n => n.cloneNode(true));
      }, 0);
    }
);
// #endregion
// #region v3.84: in battle the heroes are drawn again on a see-through layer above the…
/* v3.84: in battle the heroes are drawn again on a see-through layer above the command ring, so the ring sits behind them */
const actorCv = document.createElement('canvas');
actorCv.id = 'actorCv';
document.body.appendChild(actorCv);
const actx = actorCv.getContext('2d');
actx.imageSmoothingEnabled = false;
let actorOn = false,
  actorSet = null;
hook(
  'drawSprite',
  'v3.26: v3.84: in battle the heroes are drawn again on a…',
  ds9 =>
    function (c, spr, x, y, o) {
      ds9(c, spr, x, y, o);
      if (actorOn && c === ctx && actorSet && actorSet.has(spr)) {
        actx.setTransform(ctx.getTransform());
        ds9(actx, spr, x, y, o);
      }
    }
);
hook(
  'battleRender',
  'v3.26: v3.84: in battle the heroes are drawn again on a…',
  br9 =>
    function (dt) {
      const show = false; /* v3.86: buttons now sit beside the party, so the hero overlay is off */
      if (show) {
        const r = cv.getBoundingClientRect();
        if (actorCv.width !== cv.width || actorCv.height !== cv.height) {
          actorCv.width = cv.width;
          actorCv.height = cv.height;
          actx.imageSmoothingEnabled = false;
        }
        Object.assign(actorCv.style, {
          left: r.left + 'px',
          top: r.top + 'px',
          width: r.width + 'px',
          height: r.height + 'px',
          display: 'block',
        });
        actx.setTransform(1, 0, 0, 1, 0, 0);
        actx.clearRect(0, 0, actorCv.width, actorCv.height);
        actorSet = new Set(
          S.heroes.map(h => {
            try {
              return heroSpr(h);
            } catch (e) {
              return null;
            }
          })
        );
        actorOn = true;
      } else if (actorCv.style.display !== 'none') actorCv.style.display = 'none';
      try {
        return br9(dt);
      } finally {
        actorOn = false;
      }
    }
);
// #endregion
// #region v3.74: Warp from the touch ring: a second ring of towns, with Back to the…
/* v3.74: Warp from the touch ring: a second ring of towns, with Back to the command ring */
function openWarpRing(h) {
  const p = TUI.lastSys || { x: innerWidth / 2, y: innerHeight / 2 },
    L = warpDest(),
    why =
      h.ko || h.stone
        ? `${h.name} can’t cast right now`
        : h.mp < mpCost(h, SK.warp)
          ? `Not enough MP (${mpCost(h, SK.warp)} needed)`
          : '';
  if (why) {
    say(why + '.');
    return openSysRing(p.x, p.y);
  }
  const items = L.map(d => ({ label: d.name, go: () => castWarp(h, d.id) })).concat([
    { label: '‹ Back', cls: 'sys', go: () => openSysRing(p.x, p.y) },
  ]);
  TUI.ring = { kind: 'sys', x: p.x, y: p.y, sub: 'warp' };
  tRing.className = '';
  layRing(p.x, p.y, items, false);
  const t = document.createElement('div');
  t.className = 'thint';
  t.textContent = `${h.name} · Warp · ${mpCost(h, SK.warp)} MP (has ${h.mp})`;
  tRing.appendChild(t);
}
function openSysRing(x, y) {
  TUI.lastSys = { x, y };
  const items = (S.scene === 'battle' ? [] : optList()).concat(sysChips());
  TUI.ring = { kind: 'sys', x, y };
  tRing.className = '';
  layRing(x, y, items, false);
}
tRing.addEventListener('pointerdown', e => {
  if (e.target === tRing && TUI.ring && TUI.ring.kind === 'sys') {
    e.preventDefault();
    closeRing();
  }
});
function heroScreen(h) {
  const r = cv.getBoundingClientRect();
  return {
    x: r.left + ((h.x + h.dx + (h.mx || 0)) / W) * r.width,
    y: r.top + ((h.y + (h.my || 0) - 8) / H) * r.height,
    r,
  };
}
const SPOT = { x: 174, y: 93 };
function spotScreen() {
  const r = cv.getBoundingClientRect();
  return { x: r.left + (SPOT.x / W) * r.width, y: r.top + ((SPOT.y - 8) / H) * r.height };
}
function touchSync() {
  if (!TUI.on) {
    document.body.classList.remove('tsub');
    tBars.hidden = true;
    if (TUI.ring) closeRing();
    return;
  }
  const m = S.scene === 'battle' && !S.over ? S.menu : null;
  document.body.classList.remove('tsub');
  if (m && (m.view === 'root' || m.view === 'foe' || m.view === 'target')) {
    const foe = m.view !== 'root',
      items = foe ? optList().filter(o => o.a === 'back') : optList(),
      p = spotScreen();
    TUI.ring = { kind: 'hero', h: m.hero, n: items.length };
    tRing.className = 'hero';
    if (foe) layRing(p.x, p.y, items, true);
    else layList(p, [], items);
    if (foe) {
      const t = document.createElement('div');
      t.className = 'thint';
      t.textContent = canSpread(m)
        ? 'Tap an enemy · triple-tap empty space to hit all'
        : m.view === 'target'
          ? m.pending.kind === 'item'
            ? 'Tap a hero to use ' + ITEMS[m.pending.id].name + ' on'
            : 'Tap a hero to cast ' + SK[m.pending.id].name + ' on'
          : 'Tap an enemy to target it';
      tRing.appendChild(t);
    }
  } else if (m) {
    const all = optList(true).filter(o => !(o.dis && m.view === 'items'));
    let back = all.filter(o => o.a === 'back'),
      rest = all.filter(o => o.a !== 'back');
    TUI.ring = { kind: 'hero', h: m.hero, list: true };
    tRing.className = 'hero';
    const cats = m.view === 'skills' ? spellCats(m.hero, rest) : null;
    if (TUI.catFor !== m || m.view !== 'skills') {
      TUI.cat = null;
      TUI.catFor = m.view === 'skills' ? m : null;
    }
    if (cats && cats.length > 1) {
      if (!TUI.cat || !cats.some(c => c.name === TUI.cat)) {
        rest = cats.map(c => ({
          label: c.name,
          right: String(c.list.length),
          cls: 'cat',
          go: () => {
            TUI.cat = c.name;
            touchSync();
          },
          keepRing: true,
        }));
      } else {
        rest = cats.find(c => c.name === TUI.cat).list;
        back = [
          {
            label: '‹ Back',
            a: 'back',
            go: () => {
              TUI.cat = null;
              touchSync();
            },
            keepRing: true,
          },
        ];
      }
    }
    layList(spotScreen(), back, rest);
  } else if (TUI.ring && TUI.ring.kind === 'hero') closeRing();
}
// #endregion
// #region v3.56: Ilse's and Morrow's spells open in groups: a ring of groups, then the…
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
// #endregion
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
    rows = Math.max(3, Math.min(6, Math.floor((vh - 30) / gap))),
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
// #region v3.54: auto heroes can spread single-target attack spells across all enemies
/* v3.54: auto heroes can spread single-target attack spells across all enemies */
hook(
  'aiChoose',
  'v3.26: v3.54: auto heroes can spread single-target…',
  aiS =>
    function (h) {
      const c = aiS(h);
      try {
        const need = +(S.auto && S.auto.spread) || 0,
          sk = c && c.kind === 'skill' && SK[c.id];
        if (need && sk && sk.t === 'enemy' && !sk.all && (sk.mp || 0) > 0 && liveFoes().length >= need)
          h._spread = true;
      } catch (e) {
        errNote(e, 18);
      }
      return c;
    }
);
// #endregion
// #region while a spell is spread, its animation plays on every enemy
/* while a spell is spread, its animation plays on every enemy */
const spreadFoes = () => (S.spread ? S.spread.filter(f => !f.dead) : null);
const spreadWrap = f0 => {
  let inner = false;
  return function (x, y, ...a) {
    const L = spreadFoes();
    if (!L || inner || L.length < 2) return f0(x, y, ...a);
    const ox = x - DX,
      oy = y - DY;
    inner = true;
    try {
      return Promise.all(L.map(f => f0(f.ax + ox, f.ay + oy, ...a)));
    } finally {
      inner = false;
    }
  };
};
fireFx = spreadWrap(fireFx);
frostFx = spreadWrap(frostFx);
boltFx = spreadWrap(boltFx);
punchFx = spreadWrap(punchFx);
slashFx = spreadWrap(slashFx);
hook(
  'addFx',
  'v3.26: while a spell is spread, its animation plays on…',
  af =>
    function (dur, draw) {
      const L = spreadFoes();
      if (!L || L.length < 2 || typeof draw !== 'function' || !/\bD[XY]\b/.test(String(draw))) return af(dur, draw);
      const foes = L.slice();
      return af(dur, (c, p) => {
        const sx = DX,
          sy = DY;
        try {
          for (const f of foes) {
            DX = f.ax;
            DY = f.ay;
            draw(c, p);
          }
        } finally {
          DX = sx;
          DY = sy;
        }
      });
    }
);
{
  const hd = hitDragon;
  let inSp = false;
  hitDragon = function (v, elem, crit) {
    if (!S.spread || inSp) return hd(v, elem, crit);
    const L = S.spread.filter(f => !f.dead);
    if (!L.length) return hd(v, elem, crit);
    const keep = S.dragon;
    inSp = true;
    try {
      for (const f of L) {
        setTarget(f);
        hd(v / L.length, elem, crit);
      }
    } finally {
      inSp = false;
      setTarget(keep && !keep.dead ? keep : L.find(f => !f.dead) || keep);
    }
  };
}
function tapFoe(e) {
  if (!S.menu || S.over) return false;
  if (S.menu.view === 'root') {
    const { fx, fy } = stageXY(e),
      i = foeAt(fx * W, fy * H);
    if (i < 0) return false;
    const h = S.menu.hero,
      fb = cmdEl.querySelector('button.opt[data-a="fight"]');
    if (!fb || fb.disabled) return false;
    queueHero(h, 'fight', null, null, S.foes[i]);
    return true;
  }
  if (S.menu.view !== 'foe') return false;
  const { fx, fy } = stageXY(e),
    i = foeAt(fx * W, fy * H);
  if (i < 0) return false;
  S.menu.hl = i;
  const b = cmdEl.querySelector(`button.opt[data-a="fo:${i}"]`);
  if (b && !b.disabled) {
    b.click();
    return true;
  }
  return false;
}
stage.addEventListener(
  'pointerdown',
  e => {
    if (TUI.on || !S || S.scene !== 'battle' || e.target.closest('button,.overlay,.sheet')) return;
    if (tapFoe(e) || tapHero(e) || spreadTap()) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },
  true
);
function endJoy() {
  if (TUI.joy) {
    TUI.joy = null;
    steer = null;
  }
  tJoy.hidden = true;
}
stage.addEventListener(
  'pointerdown',
  e => {
    if (!TUI.on || !S) return;
    if (e.target.closest('button,.overlay,.sheet') || e.target === miniEl) return;
    if (S.dlg) {
      e.preventDefault();
      e.stopImmediatePropagation();
      advanceDlg();
      return;
    }
    const { fx, fy } = stageXY(e);
    if (S.scene === 'battle') {
      e.stopImmediatePropagation();
      if (S.over) return;
      if (tapFoe(e) || tapHero(e)) return;
      if (S.menu && S.menu.view === 'target') return;
      if (S.menu && S.menu.view === 'foe') {
        spreadTap();
        return;
      }
      const x = fx * W,
        y = fy * H;
      const h = S.heroes.find(
        q => Math.abs(x - (q.x + q.dx + (q.mx || 0))) <= 11 && y >= q.y + (q.my || 0) - 20 && y <= q.y + (q.my || 0) + 4
      );
      if (h && h.ready && !h.ko && !h.stone) {
        S.readyQ = [h, ...S.readyQ.filter(q => q !== h)];
        openMenu(h);
        return;
      }
      return;
    }
    if ((S.scene !== 'map' && S.scene !== 'castle') || S.lock || S.cut || S.paused) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (fx < 0.5) {
      closeRing();
      TUI.joy = { id: e.pointerId, x: e.clientX, y: e.clientY };
      tJoy.style.left = e.clientX + 'px';
      tJoy.style.top = e.clientY + 'px';
      tJoy.firstChild.style.transform = '';
      tJoy.hidden = false;
      steer = { x: 0, y: 0 };
      try {
        stage.setPointerCapture(e.pointerId);
      } catch (_) {
        errNote(_, 19);
      }
      return;
    }
    openSysRing(e.clientX, e.clientY);
  },
  true
);
addEventListener(
  'pointermove',
  e => {
    const j = TUI.joy;
    if (!j || e.pointerId !== j.id) return;
    let dx = e.clientX - j.x,
      dy = e.clientY - j.y;
    const L = Math.hypot(dx, dy),
      M = 46;
    if (L > M) {
      dx *= M / L;
      dy *= M / L;
    }
    tJoy.firstChild.style.transform = `translate(${dx}px,${dy}px)`;
    steer = L > 10 ? { x: dx, y: dy } : { x: 0, y: 0 };
  },
  { passive: true }
);
const joyEnd = e => {
  if (TUI.joy && e.pointerId === TUI.joy.id) endJoy();
};
addEventListener('pointerup', joyEnd);
addEventListener('pointercancel', joyEnd);
// #endregion
// #region the battle bars under each hero: HP, MP, Fury and the turn gauge
/* the battle bars under each hero: HP, MP, Fury and the turn gauge */
function touchFrame() {
  if (!TUI.on) {
    return;
  }
  if (TUI.joy && ((S.scene !== 'map' && S.scene !== 'castle') || S.dlg || S.cut)) endJoy();
  else if (TUI.joy && !steer) steer = { x: 0, y: 0 };
  const bt = S.scene === 'battle';
  tBars.hidden = !bt || !!S.over || (typeof sumSkip !== 'undefined' && !!sumSkip);
  if (TUI.ring && !bt && TUI.ring.kind === 'hero') closeRing();
  if (TUI.ring && TUI.ring.kind === 'sys' && S.scene !== 'battle' && S.scene !== 'map' && S.scene !== 'castle')
    closeRing();
  if (!bt) return;
  if (tBars.childElementCount !== S.heroes.length)
    tBars.innerHTML = S.heroes
      .map(
        h =>
          `<div class="tbar"><span class="xh"><i></i></span><span class="xm"><i></i></span><span class="xl"><i></i></span><span class="xa"><i></i></span></div>`
      )
      .join('');
  const r = cv.getBoundingClientRect(),
    k = r.width / W,
    mm = S.menu,
    pk =
      mm && mm.view === 'target'
        ? S.heroes.filter(x =>
            validTarget(mm.pending.kind === 'item' ? ITEMS[mm.pending.id].t : SK[mm.pending.id].t, x)
          )
        : [];
  S.heroes.forEach((h, i) => {
    const el = tBars.children[i],
      sp = el.children,
      hp = h.ko ? 0 : h.hp / h.maxhp;
    el.style.left = r.left + (h.x + h.dx + (h.mx || 0) + 4) * k + 'px';
    el.style.top = r.top + (h.y + (h.my || 0) - 1) * k - el.offsetHeight + 'px';
    el.style.width = Math.max(24, 15 * k) + 'px';
    sp[0].className = 'xh' + (hp <= 0.25 ? ' crit' : hp <= 0.5 ? ' warn' : '');
    sp[0].firstChild.style.width = hp * 100 + '%';
    sp[1].hidden = !h.maxmp;
    if (h.maxmp) sp[1].firstChild.style.width = (h.mp / h.maxmp) * 100 + '%';
    sp[2].className = 'xl' + (h.limit >= 100 ? ' full' : '');
    sp[2].firstChild.style.width = Math.min(100, h.limit) + '%';
    sp[3].firstChild.style.width = (h.ko ? 0 : Math.min(100, h.atb)) + '%';
    el.classList.toggle('ready', !!h.ready && !h.ko);
    el.classList.toggle('pick', pk.includes(h));
  });
  {
    const now = performance.now(),
      dt = Math.min(0.05, (now - (TUI.lt || now)) / 1000);
    TUI.lt = now;
    const act = S.menu && !S.over && S.menu.hero;
    for (const h of S.heroes) {
      const on = h === act && !h.ko,
        tx = on ? SPOT.x - h.x : 0,
        ty = on ? SPOT.y - h.y : 0;
      h.mx = (h.mx || 0) + (tx - (h.mx || 0)) * Math.min(1, dt * 12);
      h.my = (h.my || 0) + (ty - (h.my || 0)) * Math.min(1, dt * 12);
      if (Math.abs(h.mx - tx) < 0.3) h.mx = tx;
      if (Math.abs(h.my - ty) < 0.3) h.my = ty;
    }
  }
  if (TUI.ring && TUI.ring.kind === 'hero') {
    const p = heroScreen(TUI.ring.h),
      hub = tRing.querySelector('.hub');
    if (hub) {
      hub.style.left = p.x + 'px';
      hub.style.top = p.y + 'px';
    }
  }
}
{
  const tl = () => {
    try {
      touchFrame();
    } catch (e) {
      errNote(e, 20);
    }
    requestAnimationFrame(tl);
  };
  requestAnimationFrame(tl);
}
addEventListener('resize', () => {
  if (TUI.on && TUI.ring && TUI.ring.kind === 'hero') touchSync();
  else if (TUI.ring) closeRing();
});
{
  let ui = null;
  try {
    ui = localStorage.getItem('ew-ui');
  } catch (e) {
    errNote(e, 21);
  }
  if (ui !== 'classic') {
    TUI.on = true;
    document.body.classList.add('touchui');
    placeOver(true);
  }
}
// #endregion
