/* v3.172.1: the simulator list sorts like the Bestiary */
const SIM_REG = {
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
function drawSim() {
  const ks = simKinds(),
    so = S.flags.simSort || 'easy';
  $('simCount').textContent = ks.length + ' known';
  $('simTabs').innerHTML = [1, 2, 3]
    .map(n => `<button type="button" class="chip" data-n="${n}" aria-pressed="${n === simN}">×${n}</button>`)
    .join('');
  const nm = k => MON[k].name,
    reg = k => SIM_REG[MON[k].bg] || 'Elsewhere',
    wk = k => {
      const w = MON[k].weak || [];
      return w.length ? 'Weak to ' + w[0] : 'No weakness';
    },
    kl = k => S.kills[k] || 0;
  const cmp = {
    easy: (a, b) => MON[a].hp - MON[b].hp,
    hard: (a, b) => MON[b].hp - MON[a].hp,
    name: (a, b) => nm(a).localeCompare(nm(b)),
    kills: (a, b) => kl(b) - kl(a),
    exp: (a, b) => (MON[b].exp || 0) - (MON[a].exp || 0),
    gil: (a, b) => (MON[b].gil || 0) - (MON[a].gil || 0),
    region: (a, b) => reg(a).localeCompare(reg(b)),
    weak: (a, b) => wk(a).localeCompare(wk(b)),
  }[so];
  ks.sort((a, b) => cmp(a, b) || nm(a).localeCompare(nm(b)));
  const grp = so === 'region' ? reg : so === 'weak' ? wk : null;
  const SO = [
    ['easy', 'Weakest'],
    ['hard', 'Toughest'],
    ['name', 'Name'],
    ['kills', 'Most defeated'],
    ['exp', 'EXP'],
    ['gil', 'Gold'],
    ['region', 'Region'],
    ['weak', 'Weakness'],
  ];
  let last = null;
  $('simList').innerHTML =
    `<div class="bsort" role="group" aria-label="Sort the simulator list"><span>Sort:</span>${SO.map(([k, n]) => `<button type="button" data-ss="${k}" aria-pressed="${k === so}">${n}</button>`).join('')}</div>` +
    (ks.length
      ? ks
          .map(k => {
            const m = MON[k],
              w = (m.weak || []).join(', '),
              g = grp && grp(k);
            const head =
              g && g !== last
                ? ((last = g), `<p class="lab">${esc(g)} · ${ks.filter(x => grp(x) === g).length}</p>`)
                : '';
            const extra =
              so === 'exp'
                ? ` · ${(m.exp || 0).toLocaleString()} EXP`
                : so === 'gil'
                  ? ` · ${(m.gil || 0).toLocaleString()} G`
                  : '';
            return (
              head +
              `<div class="srow"><div class="sinfo"><b>${esc(m.name)}</b><span>${m.hp.toLocaleString()} HP${extra}${w ? ' · weak to ' + esc(w) : ''}${m.absorb ? ' · absorbs ' + esc(m.absorb) : ''} · defeated ${kl(k)}</span></div><div class="sbuy"><button type="button" class="btn sm" data-sim="${k}">Fight</button></div></div>`
            );
          })
          .join('')
      : '<p class="tip">The crystal is empty. Fight some monsters out in the world first.</p>');
}
simOv.addEventListener('click', e => {
  const c = e.target.closest('[data-n]');
  if (c) {
    simN = +c.dataset.n;
    drawSim();
    return;
  }
  const s = e.target.closest('[data-ss]');
  if (s) {
    S.flags.simSort = s.dataset.ss;
    SND.fx('tick');
    drawSim();
    return;
  }
  const b = e.target.closest('[data-sim]');
  if (b) {
    closeSheet(simOv);
    simStart(Array(simN).fill(b.dataset.sim));
  }
});
function openSim() {
  drawSim();
  openSheet(simOv, $('simClose'));
}
const simPrim = h => {
  const o = {};
  for (const k in h) {
    const v = h[k];
    if (v === null || ['number', 'boolean', 'string'].includes(typeof v)) o[k] = v;
  }
  return o;
};
function simStart(kinds) {
  S.sim = {
    heroes: Object.fromEntries(S.heroes.map(h => [h.key, simPrim(h)])),
    items: { ...S.items },
    bag: { ...S.bag },
    gil: S.gil,
    kills: { ...S.kills },
  };
  S.battleReturn = 'castle';
  flash('#86e0ff', 500);
  startBattle(kinds);
  const b2 = bg.getContext('2d');
  b2.fillStyle = 'rgba(30,90,180,.28)';
  b2.fillRect(0, 0, W, H);
  b2.fillStyle = 'rgba(134,224,255,.16)';
  for (let x = 0; x < W; x += 16) b2.fillRect(x, 0, 1, H);
  for (let y = 0; y < H; y += 16) b2.fillRect(0, y, W, 1);
  say('The crystal flares. Simulation begins!');
}
function simRestore() {
  const q = S.sim;
  if (!q) return;
  S.sim = null;
  for (const h of S.heroes) if (q.heroes[h.key]) Object.assign(h, q.heroes[h.key]);
  const put = (o, src) => {
    for (const k in o) delete o[k];
    Object.assign(o, src);
  };
  put(S.items, q.items);
  put(S.bag, q.bag);
  put(S.kills, q.kills);
  S.gil = q.gil;
}
hook(
  'startBattle',
  'v3.3: v3.172.1: the simulator list sorts like the…',
  sb0 =>
    function (kind) {
      if (!S.sim) {
        const ks = Array.isArray(kind) ? kind : [kind];
        const seen = S.flags.seen || (S.flags.seen = {});
        for (const k of ks) if (MON[k]) seen[k] = 1;
      }
      return sb0(kind);
    }
);
hook(
  'showOver',
  'v3.3: v3.172.1: the simulator list sorts like the…',
  so0 =>
    function (win) {
      if (!S.sim) return so0(win);
      $('overT').textContent = win ? 'Simulation complete' : 'Simulation ended';
      $('overP').textContent = win
        ? `All foes down in ${fmt(S.clock)}. The simulator grants no EXP, gold or items. The party will be restored to how it stood before the fight.`
        : `The party fell after ${fmt(S.clock)}. No harm done: the crystal restores everyone to how they stood before the fight.`;
      $('again').textContent = 'Back to the ship';
      S.onContinue = () => toCastle();
      $('over').hidden = false;
      $('again').focus({ preventScroll: true });
    }
);
hook(
  'toCastle',
  'v3.3: v3.172.1: the simulator list sorts like the…',
  tc0 =>
    function (msg) {
      if (S.sim) {
        const ran = msg === 'The party fell back.',
          tr = S.sim.trial;
        simRestore();
        msg = tr
          ? ran
            ? 'You step away from the trial. Everyone is restored.'
            : 'The trial is over. Everyone is restored.'
          : ran
            ? 'You step out of the simulation. The crystal restores the party.'
            : 'The crystal dims. The party is just as it was before the fight.';
      }
      return tc0(msg);
    }
);
