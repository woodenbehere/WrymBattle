/* v3.154: Customize: pick the floor for each Hero's Diner */
const DFLOORS = {
  wood: { n: 'Original oak boards', d: 'The plank floor the diner came with.', cost: 0 },
  A: { n: 'Classic checker', d: 'Black and white diner tiles.', cost: 800 },
  B: { n: 'Cherry checker', d: 'Red and cream tiles.', cost: 800 },
  C: { n: 'Terracotta', d: 'Warm clay tiles with pale grout.', cost: 900 },
  D: { n: 'Herringbone oak', d: 'Zig-zag wooden parquet.', cost: 1200 },
  E: { n: 'Harlequin', d: 'Teal and cream diamonds.', cost: 1000 },
  F: { n: 'Flagstone', d: 'Gray stone slabs.', cost: 1000 },
};
function dFloorPaint(k, tx, ty, f) {
  if (k === 'A' || k === 'B') {
    const a = k === 'A' ? ['#1e1e24', '#ecebe4'] : ['#b8323a', '#f2e6cf'];
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) f(a[(x + y) % 2], x * 8, y * 8, 8, 8);
    f('rgba(0,0,0,.12)', 0, 0, 16, 1);
    return true;
  }
  if (k === 'C') {
    f('#d9cdb8', 0, 0, 16, 16);
    for (let y = 0; y < 2; y++)
      for (let x = 0; x < 2; x++) {
        f((tx + ty + x + y) % 3 ? '#b8643c' : '#a85a34', x * 8 + 1, y * 8 + 1, 7, 7);
        f('#c87850', x * 8 + 1, y * 8 + 1, 7, 1);
      }
    return true;
  }
  if (k === 'D') {
    f('#8a5a30', 0, 0, 16, 16);
    for (let i = 0; i < 4; i++) {
      const o = i * 4,
        c = (i + tx) % 2 ? '#b07a44' : '#a06c3a';
      for (let j = 0; j < 8; j++) {
        f(c, (o + j) % 16, j, 1, 1);
        f(c, (o + j + 1) % 16, j, 1, 1);
        f(c, (o + 16 - j) % 16, 8 + j, 1, 1);
        f(c, (o + 15 - j) % 16, 8 + j, 1, 1);
      }
    }
    for (let y = 0; y < 16; y += 4) f('rgba(60,30,10,.25)', 0, y, 16, 1);
    return true;
  }
  if (k === 'E') {
    f('#efe4c8', 0, 0, 16, 16);
    const c = (tx + ty) % 2 ? '#2a8a82' : '#1f6e68';
    for (let j = 0; j < 8; j++) {
      f(c, 8 - j, j, j * 2, 1);
      f(c, 1 + j, 8 + j, 14 - j * 2, 1);
    }
    return true;
  }
  if (k === 'F') {
    f('#5e6066', 0, 0, 16, 16);
    const sh = ['#9a9ca2', '#8a8c92', '#a6a8ae'];
    f(sh[(tx + ty) % 3], 1, 1, tx % 2 ? 9 : 14, 6);
    if (tx % 2) f(sh[(tx + ty + 1) % 3], 11, 1, 4, 6);
    f(sh[(tx + 2 * ty) % 3], 1, 8, 6, 7);
    f(sh[(tx + ty + 2) % 3], 8, 8, 7, 7);
    return true;
  }
  return false;
}
function dinerFloorTile(tx, ty, f) {
  const D = IM && IM.dinerTown && dinerOf(IM.dinerTown);
  return !!(D && D.floor && D.floor !== 'wood' && dFloorPaint(D.floor, tx, ty, f));
}
/* (v3.150: v3.154) each diner's chosen floor — one of the extra tiles (EXTRA_TILES); PASS if the tile isn't one of these */
function dinerFloorTiles(t, tx, ty, f, ch) {
  if (t === 'u' && IM && IM.dinerTown && dinerFloorTile(tx, ty, f)) return;
  return PASS;
}
const dFloorPrev = {};
function dFloorImg(k) {
  if (dFloorPrev[k]) return dFloorPrev[k];
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 32;
  const x = c.getContext('2d');
  for (let ty = 0; ty < 2; ty++)
    for (let tx = 0; tx < 3; tx++) {
      const f = (col, a, b, w, h) => {
        x.fillStyle = col;
        x.fillRect(tx * 16 + a, ty * 16 + b, w, h);
      };
      if (!dFloorPaint(k, tx, ty, f)) {
        f('#a8743e', 0, 0, 16, 16);
        for (const y of [0, 4, 8, 12]) f('#8a5a2e', 0, y + 3, 16, 1);
        f('#6a4422', (tx * 5 + ty * 7) % 16, 0, 1, 16);
      }
    }
  return (dFloorPrev[k] = c.toDataURL());
}
function dinerDecor(t, D) {
  const cur = D.floor || 'wood',
    own = new Set(['wood', ...(D.floors || [])]);
  return (
    '<p class="lab">Floor</p>' +
    Object.entries(DFLOORS)
      .map(([k, o]) => {
        const on = k === cur,
          have = own.has(k);
        const btn = on
          ? '<span class="dfl-on">Installed</span>'
          : `<button type="button" class="btn sm" data-dfloor="${k}"${!have && S.gil < o.cost ? ' disabled' : ''}>${have ? 'Install' : `Buy · ${fmtG(o.cost)}`}</button>`;
        return `<div class="srow dfl${on ? ' sel' : ''}"><img class="dflimg" src="${dFloorImg(k)}" alt=""><div class="sinfo"><b>${esc(o.n)}</b><small>${esc(o.d)}${have && !on && k !== 'wood' ? ' Owned.' : ''}</small></div><div class="sbuy">${btn}</div></div>`;
      })
      .join('') +
    '<p class="tip">Each floor is bought once per diner, and you can switch back and forth for free after that.</p>'
  );
}
hook(
  'drawDiner',
  'v3.150: v3.154: Customize: pick the floor for each…',
  dd =>
    function () {
      dd();
      if (!DUI || DUI.all || DUI.larder || DUI.tab !== 'decor') return;
      const t = DUI.t,
        D = dinerOf(t);
      if (!D) return;
      $('dMsg').textContent = DUI.note || `Choose how the ${MAPS[t].name} diner looks.`;
      $('dList').innerHTML = dinerDecor(t, D);
    }
);
dOv.addEventListener('click', e => {
  const b = e.target.closest('[data-dfloor]');
  if (!b) return;
  const t = DUI.t,
    D = dinerOf(t),
    k = b.dataset.dfloor,
    o = DFLOORS[k];
  if (!D || !o) return;
  const own = new Set(['wood', ...(D.floors || [])]);
  if (!own.has(k)) {
    if (S.gil < o.cost) return;
    S.gil -= o.cost;
    D.floors = [...(D.floors || []), k];
    dinerStats(D).inv.up += o.cost; /* the balance sheet counts it with the upgrades */
  }
  D.floor = k;
  DUI.note = `${o.n} installed in the ${MAPS[t].name} diner.`;
  saveGame();
  if (IM && IM.dinerTown === t) {
    IM.grid = IM.build();
    CASTLE = IM.grid;
    drawCastleTex();
  }
  drawDiner();
  renderMenu();
});
