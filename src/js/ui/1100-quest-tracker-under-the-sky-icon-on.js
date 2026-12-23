/* ---------- v3.55: quest tracker under the sky icon on the world map ---------- */
function trackBtn(id) {
  const on = !(S.flags.trk && S.flags.trk[id] === false);
  return `<button type="button" class="btn sm trk${on ? ' on' : ''}" data-q="track:${id}" aria-pressed="${on}" title="Show on the map tracker">${on ? '&#10003; Tracked' : 'Track'}</button>`;
}
function storyGoal() {
  const f = S.flags || {};
  if (!S.wyrmDone) return ['Main', 'Defeat the Ember Dragon'];
  if (!f.ogre) return ['Main', 'Slay the Hill Ogre for King Aldous'];
  if (!f.key && f.wyrm2) return ['Main', 'Tell King Aldous the Hill Ogre is slain']; /* the mine stays barred until you do (v3.272) */
  if (!f.wyrm2) return ['Main', 'Climb Frostfang Peak'];
  if (!f.worm) return ['Main', 'Defeat Gravemaw in Deepdelve Mine'];
  if (!f.ship) return ['Main', 'Ironhold: wake the airship Aurora'];
  if (!(WORLD && WORLD.isle && WORLD.isle.up)) return ['Main', 'Fly to Castle Arcanum in the hidden valley'];
  if (!f.port) return ['Main', 'Ask King Aldous to build you a port'];
  if (!f.boat) return ['Main', 'Take the ship at the Eastern Port'];
  if (!f.tideWyrm) return ['Main', 'Defeat Maelstrom in the southeast whirlpool'];
  if (!f.skyWyrm) return ['Main', 'Climb the Tower of Aether to Zephyrion'];
  return ['Main', 'All five dragons are gone'];
}
function trackedQuests() {
  const out = [storyGoal().concat(['', 'main'])];
  if (S.flags.trk && S.flags.trk.main === false) out.shift();
  for (const q of QUESTS) {
    const st = S.quests && S.quests[q.id];
    if (!st || st.state !== 'active' || (S.flags.trk && S.flags.trk[q.id] === false)) continue;
    const p = qProg(q);
    out.push(['Bounty', q.name, p >= q.n ? 'Turn in' : `${p}/${q.n}`, p >= q.n ? 'ready' : '']);
  }
  return out;
}
const qTrk = document.createElement('div');
qTrk.id = 'qTrk';
qTrk.innerHTML =
  '<button type="button" class="qth" aria-expanded="true"><b class="qpm">&minus;</b> Quests <span class="qn"></span></button><ul class="qtl"></ul>';
stage.appendChild(qTrk);
let qOpen = true;
try {
  qOpen = localStorage.getItem('ew-qtrk') !== '0';
} catch (e) {
  errNote(e, 39);
}
qTrk.addEventListener('pointerdown', e => e.stopPropagation(), true);
qTrk.addEventListener('click', e => {
  e.stopPropagation();
  if (e.target.closest('.qth') && !e.target.closest('.qpm')) {
    openGuild(true);
    return;
  }
  if (e.target.closest('.qpm')) {
    qOpen = !qOpen;
    try {
      localStorage.setItem('ew-qtrk', qOpen ? '1' : '0');
    } catch (_) {
      errNote(_, 40);
    }
    qSync(true);
    return;
  }
  if (e.target.closest('li')) openGuild(true);
});
let qKey = '',
  qT = 0;
function qSync(force) {
  const sheetOpen = FRAME.sheet;
  const inDungeon =
    S &&
    S.scene === 'castle' &&
    IM &&
    (IM.dungeon || /^(mt|dd|tw|bw)\d/.test(IM.id || '')) &&
    !S.flags.solo &&
    !S.resting &&
    !S.dlg;
  const on = !!(S && (S.scene === 'map' || inDungeon) && !S.over && !sheetOpen && !S.world.camping);
  qTrk.classList.toggle('on', on);
  if (!on) return;
  const r = FRAME.cv,
    sr = FRAME.stage,
    k = r.width / W;
  qTrk.style.left = Math.round(r.left - sr.left + 4 * k) + 'px';
  qTrk.style.top = Math.round(r.top - sr.top + (SKY_Y + 21) * k) + 'px';
  const now = performance.now();
  if (!force && now - qT < 400) return;
  qT = now;
  const L = trackedQuests(),
    key = qOpen + JSON.stringify(L);
  if (!force && key === qKey) return;
  qKey = key;
  const h = qTrk.querySelector('.qth');
  h.setAttribute('aria-expanded', String(qOpen));
  h.querySelector('.qpm').innerHTML = qOpen ? '&minus;' : '+';
  h.querySelector('.qn').textContent = `(${L.length})`;
  const ul = qTrk.querySelector('.qtl');
  ul.hidden = !qOpen;
  ul.innerHTML =
    (L.length
      ? ''
      : '<li class="main"><span class="qk">—</span><span class="qd">Nothing tracked. Pick quests in the Quests menu.</span></li>') +
    L.map(
      ([kind, txt, st, cls]) =>
        `<li class="${kind === 'Main' ? 'main' : 'bounty'}${cls === 'ready' ? ' ready' : ''}"><span class="qk">${kind}</span><span class="qd">${esc(txt)}</span>${st ? `<span class="qs">${esc(st)}</span>` : ''}</li>`
    ).join('');
}
onFrame(() => qSync(), 'quest tracker');
