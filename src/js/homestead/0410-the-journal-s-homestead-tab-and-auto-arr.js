/* ---------- v3.12: the Journal's Homestead tab, and auto-arranging the farmhouse ---------- */
function farmJournal() {
  const f = S.flags;
  if (!f.farmMet)
    return '<p class="tip">You haven’t found your homestead yet. It lies a few leagues north of Castle Valemont.</p>';
  const F = farm(),
    B = F.built,
    A = F.animals,
    d = f.day || 1,
    left = 45 - ((d - 1) % 45),
    row = (a, b) => jRow(a, b),
    sec = t => `<p class="lab">${t}</p>`;
  const groups = {};
  let tilled = 0,
    dead = 0,
    gt = 0;
  for (const k in F.plots) {
    const p = F.plots[k],
      gh = k.startsWith('g:');
    if (p.st === 'tilled') {
      if (gh) gt++;
      else tilled++;
      continue;
    }
    if (p.st === 'dead') {
      dead++;
      continue;
    }
    const C = CROPS[p.c],
      key = (gh ? 'g' : 'f') + '|' + p.c + '|' + (p.st === 'ready' ? 0 : C.days - (p.g || 0)),
      gq = groups[key] || (groups[key] = { gh, c: p.c, n: 0, rem: p.st === 'ready' ? 0 : C.days - (p.g || 0), dry: 0 });
    gq.n++;
    if (p.st === 'planted' && !p.wet && !(gh ? B.gwell : B.well)) gq.dry++;
  }
  const G = Object.values(groups).sort((a, b) => a.rem - b.rem || a.gh - b.gh);
  const when = r => (r <= 0 ? '<b>Ready now</b>' : r === 1 ? 'Ready tomorrow' : `Ready in ${r} days (day ${d + r})`);
  let h =
    sec('Season') +
    '<div class="slist">' +
    row('Season', esc(seasonText())) +
    row('Days left this season', left + '') +
    row(
      'Next season',
      `${SEASONS[(SEASONS.indexOf(season()) + 1) % 4]}: ${Object.values(CROPS)
        .filter(C => C.s === SEASONS[(SEASONS.indexOf(season()) + 1) % 4])
        .map(C => C.n)
        .join(', ')}`
    ) +
    '</div>';
  h +=
    sec('Harvest schedule') +
    (G.length
      ? '<div class="slist">' +
        G.map(g => {
          const C = CROPS[g.c],
            risk = !g.gh && g.rem >= left && g.rem > 0;
          return row(
            `${C.n} ×${g.n} · ${g.gh ? 'Greenhouse' : 'Field'}`,
            `${when(g.rem)}${g.dry ? ` · ${g.dry} need water today` : ''}${risk ? ' · <b>will wither when the season turns</b>' : ''} · ${fmtG(C.sell * g.n)}+`
          );
        }).join('') +
        '</div>'
      : '<p class="tip">Nothing planted right now.</p>');
  const fieldMax = FIELD_ROWS().length * (FIELD_X1 - FIELD_X0 + 1);
  h +=
    sec('Land') +
    '<div class="slist">' +
    row('Field plots', `${fieldMax} cleared · ${tilled} tilled and empty${dead ? ` · ${dead} withered` : ''}`) +
    (B.greenhouse ? row('Greenhouse beds', `288 · ${gt} tilled and empty`) : '') +
    row(
      'Seeds in storage',
      Object.keys(F.seeds)
        .filter(c => F.seeds[c] > 0)
        .map(c => `${CROPS[c].n} ${F.seeds[c]}`)
        .join(', ') || 'None'
    ) +
    '</div>';
  const daily =
    (B.coop ? A.chicken * 3 * GOODS.egg.sell : 0) +
    (B.barn ? A.cow * GOODS.milk.sell + (A.sheep * GOODS.wool.sell) / 2 : 0);
  h +=
    sec('Animals') +
    '<div class="slist">' +
    (B.coop || B.barn
      ? row('Chickens', B.coop ? `${A.chicken} of ${COOP_CAP} · ${A.chicken * 3} eggs a day` : 'Needs a coop') +
        row('Cows', B.barn ? `${A.cow} · ${A.cow} milk a day` : 'Needs a barn') +
        row('Sheep', B.barn ? `${A.sheep} · wool every other day` : 'Needs a barn') +
        row('Animal income', `about ${fmtG(Math.round(daily))} a day`)
      : row('Animals', 'None yet. Build a coop or barn.')) +
    '</div>';
  const crates = Object.entries(F.crates).filter(([k, q]) => q > 0),
    cv = crates.reduce((a, [k, q]) => a + q * goodPrice(k), 0),
    harv = F.harv || {};
  h +=
    sec('Earnings') +
    '<div class="slist">' +
    row(
      'Waiting in the shipping crates',
      crates.length ? `${crates.map(([k, q]) => `${goodName(k)} ${q}`).join(', ')} · ${fmtG(cv)}` : 'Empty'
    ) +
    row('Earned from the homestead', fmtG(F.earned || 0)) +
    row(
      'Crops harvested',
      Object.keys(harv).length
        ? Object.entries(harv)
            .sort((a, b) => b[1] - a[1])
            .map(([k, q]) => `${CROPS[k].n} ${q}`)
            .join(', ')
        : 'None yet'
    ) +
    '</div>';
  h +=
    sec('Buildings') +
    '<div class="slist">' +
    Object.entries(BUILD)
      .map(([k, b]) => row(b.n, B[k] ? 'Built' : 'Not yet'))
      .join('') +
    '</div>';
  const H = f.home;
  if (H) {
    const inv = Object.values(H.inv).reduce((a, b) => a + (b || 0), 0);
    h +=
      sec('Farmhouse') +
      '<div class="slist">' +
      row('Furniture placed', H.placed.length + '') +
      row('In storage', inv + '') +
      row('On order', H.orders.length ? `${H.orders.length} arriving tomorrow` : 'Nothing') +
      (boxCount() ? row('Boxes by the door', boxCount() + '') : '') +
      '</div>';
  }
  return h;
}

// #region auto-arrange: walls for the tall pieces, a dining corner, plants in the…
/* auto-arrange: walls for the tall pieces, a dining corner, plants in the corners, rugs where people walk, and a clear aisle from the door */
const HOME_SLOTS = {
  wall: [
    [4, 1],
    [5, 1],
    [9, 1],
    [10, 1],
    [12, 1],
    [1, 3],
    [12, 3],
    [1, 5],
    [12, 5],
    [1, 7],
    [12, 7],
    [8, 1],
    [1, 1],
  ],
  corner: [
    [1, 8],
    [12, 8],
    [1, 2],
    [12, 2],
    [3, 1],
  ],
  table: [
    [4, 5],
    [9, 5],
    [4, 7],
  ],
  chair: [
    [3, 5],
    [5, 5],
    [8, 5],
    [10, 5],
    [3, 7],
    [5, 7],
  ],
  rug: [
    [4, 5],
    [9, 5],
    [6, 3],
    [7, 6],
    [6, 7],
  ],
};
const FURN_CAT = {
  shelf: 'wall',
  dresser: 'wall',
  clock: 'wall',
  piano: 'wall',
  armor: 'wall',
  tank: 'wall',
  trophy: 'wall',
  fern: 'corner',
  sunflower: 'corner',
  lamp: 'corner',
  table: 'table',
  chair: 'chair',
  rugr: 'rug',
  rugb: 'rug',
  rugw: 'rug',
};
const WALL_ORDER = ['trophy', 'piano', 'shelf', 'dresser', 'clock', 'tank', 'armor'];
function autoArrange() {
  const h = home(),
    all = [];
  for (const p of h.placed) all.push(p.id);
  for (const k in h.inv) for (let i = 0; i < (h.inv[k] || 0); i++) all.push(k);
  if (!all.length) {
    say('There’s nothing to arrange yet. Order something from the catalog.');
    return;
  }
  const placed = [],
    used = new Set(),
    rugUsed = new Set(),
    fixed = new Set(HOME_FIXED.map(n => n.x + ',' + n.y)),
    aisle = (x, y) => (x === 6 || x === 7) && y >= 2;
  const free = (x, y, walk) =>
    CASTLE[y] &&
    CASTLE[y][x] === 'u' &&
    !fixed.has(x + ',' + y) &&
    !(y >= 8 && x >= 5 && x <= 8) &&
    (walk ? !rugUsed.has(x + ',' + y) : !used.has(x + ',' + y) && !aisle(x, y));
  const put = (id, x, y) => {
    placed.push({ id, x, y });
    (FURN[id].walk ? rugUsed : used).add(x + ',' + y);
  };
  const order = all.slice().sort((a, b) => {
    const ca = FURN_CAT[a],
      cb = FURN_CAT[b],
      r = { table: 0, chair: 1, wall: 2, corner: 3, rug: 4 };
    return r[ca] - r[cb] || WALL_ORDER.indexOf(a) - WALL_ORDER.indexOf(b);
  });
  const left = [];
  for (const id of order) {
    const cat = FURN_CAT[id] || 'corner',
      slot = HOME_SLOTS[cat].find(([x, y]) => free(x, y, FURN[id].walk));
    if (slot) put(id, slot[0], slot[1]);
    else left.push(id);
  }
  const spill = [];
  for (let y = 2; y <= 8; y++) for (let x = 1; x <= 12; x++) spill.push([x, y]);
  spill.sort((a, b) => Math.min(a[0] - 1, 12 - a[0], a[1] - 1) - Math.min(b[0] - 1, 12 - b[0], b[1] - 1));
  const store = {};
  for (const id of left) {
    const s = spill.find(([x, y]) => free(x, y, FURN[id].walk));
    if (s) put(id, s[0], s[1]);
    else store[id] = (store[id] || 0) + 1;
  }
  const px = Math.floor(S.cpos.x / CT),
    py = Math.floor(S.cpos.y / CT);
  const blocked = placed.findIndex(p => !FURN[p.id].walk && p.x === px && p.y === py);
  if (blocked >= 0) {
    const p = placed.splice(blocked, 1)[0];
    store[p.id] = (store[p.id] || 0) + 1;
  }
  h.placed = placed;
  h.inv = store;
  NPCS = MAPS.farmhouse.npcs;
  drawCastleTex();
  saveGame();
  renderMenu();
  const n = Object.values(store).reduce((a, b) => a + b, 0);
  say(
    `Everything finds its place: tall pieces along the walls, a dining corner, plants in the corners, rugs underfoot, and a clear path to the door.${n ? ` (${n} left in storage: no room.)` : ''}`
  );
}
hook(
  'homeMenuOpts',
  'v3.12: auto-arrange: walls for the tall pieces, a…',
  hm0 =>
    function () {
      const h = home(),
        n = h.placed.length + Object.values(h.inv).reduce((a, b) => a + (b || 0), 0);
      return hm0() + (n ? opt('hm:auto', 'Auto-arrange', '', 'Lay out every piece for you') : '');
    }
);
{
  const hc0 = homeCmd;
  homeCmd = async function (a) {
    if (a === 'hm:auto') {
      const c = await askChoice('Rearrange all the furniture (including what’s in storage) into a tidy layout?', [
        'Arrange it',
        'Never mind',
      ]);
      if (c === 0) autoArrange();
      return;
    }
    return hc0(a);
  };
}
// #endregion
