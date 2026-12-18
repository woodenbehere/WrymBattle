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
