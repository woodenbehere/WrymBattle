/* v3.100: aiming with the controller in battle. After Fight, a spell or an item, the D-pad moves a pointer between the
   enemies (or your heroes, for heals and items) and ✕ confirms. Spreadable single-target spells get an "all enemies" stop. */
GP.aimAll = false;
GP.aimKey = '';
function gpAimList() {
  const m = S.menu;
  if (!m) return [];
  if (m.view === 'foe') {
    const L = S.foes
      .map((f, i) => ({ f, i }))
      .filter(o => !o.f.dead && !o.f.gone && cmdEl.querySelector(`button.opt[data-a="fo:${o.i}"]:not(:disabled)`))
      .sort((a, b) => a.f.ay - b.f.ay || a.f.ax - b.f.ax)
      .map(o => o.i);
    if (canSpread(m) && L.length > 1) L.push('all');
    return L;
  }
  if (m.view === 'target')
    return S.heroes.filter(x => cmdEl.querySelector(`button.opt[data-a="tg:${x.i}"]:not(:disabled)`)).map(x => x.i);
  return [];
}
function gpAimCur() {
  const m = S.menu;
  return m.view === 'foe' ? (GP.aimAll ? 'all' : m.hl) : m.thl;
}
function gpAimSet(v) {
  const m = S.menu;
  if (m.view === 'foe') {
    GP.aimAll = v === 'all';
    if (v !== 'all') m.hl = v;
  } else m.thl = v;
  const b = v === 'all' ? null : cmdEl.querySelector(`button.opt[data-a="${m.view === 'foe' ? 'fo' : 'tg'}:${v}"]`);
  if (b && gpVis(b)) gpFocus(b);
  gpAimHint();
}
function gpAimSync() {
  const m = S.menu,
    key = m.view + ':' + (m.pending ? m.pending.kind + m.pending.id : '') + ':' + (m.hero && m.hero.key);
  const L = gpAimList();
  if (!L.length) return;
  if (key !== GP.aimKey) {
    GP.aimKey = key;
    GP.aimAll = false;
    if (m.view === 'target')
      m.thl =
        L.includes(m.hero.i) &&
        m.pending &&
        /heal|ally|status/.test(String(m.pending.kind === 'item' ? ITEMS[m.pending.id].t : SK[m.pending.id].t))
          ? S.heroes.filter(x => L.includes(x.i)).sort((a, b) => a.hp / a.maxhp - b.hp / b.maxhp)[0].i
          : L[0];
  }
  if (!L.includes(gpAimCur())) gpAimSet(L[0]);
  else if (document.body.classList.contains('gp')) gpAimHint();
}
function gpAim(d) {
  const L = gpAimList();
  if (!L.length) return;
  const i = L.indexOf(gpAimCur());
  gpAimSet(L[((i < 0 ? 0 : i + (d > 0 ? 1 : -1)) + L.length) % L.length]);
  gpRumble(18, 0, 0.12);
}
function gpAimOk() {
  const m = S.menu,
    L = gpAimList();
  if (!L.length) return;
  let v = gpAimCur();
  if (!L.includes(v)) {
    gpAimSet(L[0]);
    return;
  }
  gpRumble(40, 0.2, 0.3);
  if (v === 'all') {
    GP.aimAll = false;
    spT = { n: 2, t: performance.now() };
    spreadTap();
    return;
  }
  if (m.view === 'foe' && S.foes[v]) GP.lastFoe = S.foes[v];
  const b = cmdEl.querySelector(`button.opt[data-a="${m.view === 'foe' ? 'fo' : 'tg'}:${v}"]`);
  m.thl = null;
  if (b && !b.disabled) b.click();
}
function gpAimHint() {
  const t = tRing.querySelector('.thint');
  if (!t || !document.body.classList.contains('gp')) return;
  const m = S.menu,
    v = gpAimCur(),
    c = gpGlyphs('confirm'),
    bk = gpGlyphs('back');
  const who =
    v === 'all'
      ? `All ${liveFoes().length} enemies (damage is split)`
      : m.view === 'foe'
        ? S.foes[v] && S.foes[v].label
        : S.heroes[v] && S.heroes[v].name;
  const s = `${who || ''} · D-pad to change · ${c} confirm · ${bk} back`;
  if (t.textContent !== s) t.textContent = s;
}
// #region the pointer: on every enemy for "all", and beside the hero being aimed at
/* the pointer: on every enemy for "all", and beside the hero being aimed at */
hook(
  'battleRender',
  'v3.111: the pointer: on every enemy for "all", and…',
  br10 =>
    function (dt) {
      const r = br10(dt);
      const m = S.menu;
      if (!m || S.over || !document.body.classList.contains('gp')) return r;
      const bob = Math.round(Math.sin(S.t * 8));
      ctx.fillStyle = '#ffffff';
      if (m.view === 'foe' && GP.aimAll)
        for (const f of liveFoes()) {
          const mm = f.kind === 'wyrm' ? null : MON[f.kind],
            x = Math.round(f.ax + (mm ? (mm.w * f.s) / 2 : 40) + 3),
            y = Math.round(f.ay) + bob;
          for (let k = 0; k < 4; k++)
            (ctx.fillRect(x + k, y - 3 + k, 8 - k, 1), ctx.fillRect(x + k, y + 3 - k, 8 - k, 1));
          ctx.fillRect(x, y, 9, 1);
        }
      if (m.view === 'target' && m.thl != null) {
        const hh = S.heroes[m.thl];
        if (hh) {
          const x = Math.round(hh.x + hh.dx + (hh.mx || 0)) - 12 + bob,
            y = Math.round(hh.y + (hh.my || 0)) - 7;
          for (let k = 0; k < 4; k++)
            (ctx.fillRect(x - 8, y - 3 + k, 8 - k, 1), ctx.fillRect(x - 8, y + 3 - k, 8 - k, 1));
          ctx.fillRect(x - 9, y, 9, 1);
        }
      }
      return r;
    }
);
// #endregion
