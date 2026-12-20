/* ---------- Adventurers' Guild quests ---------- */
const QUESTS = [
  {
    id: 'goblins',
    name: 'Goblin Trouble',
    desc: 'Goblins harass travelers on the grassland roads. Defeat 5.',
    kind: 'goblin',
    n: 5,
    rank: 0,
    rew: { gil: 400, exp: 300 },
  },
  {
    id: 'slimes',
    name: 'Slime Samples',
    desc: 'The magic shop wants Bog Slime gel. Defeat 4 Bog Slimes.',
    kind: 'slime',
    n: 4,
    rank: 0,
    rew: { gil: 300, items: { hipotion: 3 } },
  },
  {
    id: 'bats',
    name: 'Bat Swarm',
    desc: 'Dusk Bats swarm the forests and deserts. Defeat 6.',
    kind: 'bat',
    n: 6,
    rank: 0,
    rew: { gil: 450, exp: 300 },
  },
  {
    id: 'wolves',
    name: 'Wolf Pack',
    desc: 'Grave Wolves stalk the woodcutters. Defeat 4.',
    kind: 'wolf',
    n: 4,
    rank: 1,
    rew: { gil: 500, gear: 'angelring' },
  },
  {
    id: 'scorpions',
    name: 'Desert Menace',
    desc: 'Dune Scorpions block the caravan routes. Defeat 3.',
    kind: 'scorpion',
    n: 3,
    rank: 1,
    rew: { gil: 600, gear: 'speedband' },
  },
  {
    id: 'salamanders',
    name: 'Salamander Scales',
    desc: 'Bring down 3 Ash Salamanders on the slopes of Ember Peak.',
    kind: 'salamander',
    n: 3,
    rank: 2,
    rew: { gil: 800, items: { elixir: 1 } },
  },
  {
    id: 'ogre',
    name: 'Ogre Bounty',
    desc: 'A standing bounty on the Hill Ogre that raids the hill farms.',
    kind: 'ogre',
    n: 1,
    rank: 2,
    rew: { gil: 1500, exp: 600 },
  },
];
const RANKS = ['Copper', 'Bronze', 'Silver', 'Gold'];
const questsDone = () => Object.values(S.quests).filter(q => q.state === 'done').length;
const rankIx = () => {
  const d = questsDone();
  return d >= 6 ? 3 : d >= 4 ? 2 : d >= 2 ? 1 : 0;
};
const qProg = q => {
  const st = S.quests[q.id];
  return st ? Math.min(q.n, (S.kills[q.kind] || 0) - st.base) : 0;
};
function rewText(r) {
  const a = [];
  if (r.gil) a.push(fmtG(r.gil));
  if (r.exp) a.push(r.exp + ' EXP');
  if (r.items) for (const k in r.items) a.push(`${ITEMS[k].name} ×${r.items[k]}`);
  if (r.gear) a.push(GEAR[r.gear].name);
  return a.join(' · ');
}
function questNotices() {
  const out = [];
  for (const q of QUESTS) {
    const st = S.quests[q.id];
    if (st && st.state === 'active' && !st.ready && qProg(q) >= q.n) {
      st.ready = true;
      out.push(`Quest complete: ${q.name}! Report to the guild.`);
    }
  }
  return out;
}
const guildOv = $('guildOv');
let guildRemote = true,
  guildNote = '';
function openGuild(remote) {
  guildRemote = remote;
  guildNote = remote
    ? 'Visit a guild hall to accept bounties and collect rewards: Valemont Village for the surface board, Ironhold for the deep-tunnel board.'
    : '';
  drawGuild();
  openSheet(guildOv, $('guildClose'));
}
let gTab = null;
const gShow = q => {
  const st = S.quests[q.id];
  return gTab === 'active' ? !!(st && st.state !== 'done') : gTab === 'done' ? !!(st && st.state === 'done') : !st;
};
function drawGuild() {
  if (!gTab) gTab = QUESTS.some(q => S.quests[q.id] && S.quests[q.id].state !== 'done') ? 'active' : 'open';
  $('gTabs').innerHTML = [
    ['active', 'Active'],
    ['open', 'Available'],
    ['done', 'Completed'],
  ]
    .map(([k, n]) => `<button type="button" class="ffm-cmd" data-gt="${k}" aria-pressed="${k === gTab}">${n}</button>`)
    .join('');
  $('guildGil').textContent = fmtG(S.gil);
  $('guildRank').textContent = `Guild rank: ${RANKS[rankIx()]} · ${questsDone()} bounties completed`;
  const gq = QUESTS.filter(gShow).filter(q => gTab !== 'open' || guildRemote || (q.board || 'main') === gBoard());
  $('guildList').innerHTML =
    (gq.length
      ? ''
      : `<p class="tip">${gTab === 'active' ? 'No bounties in progress. Accept one from the Available tab at the guild hall.' : gTab === 'done' ? 'No bounties completed yet.' : 'Every bounty has been taken.'}</p>`) +
    gq
      .map(q => {
        const st = S.quests[q.id],
          p = qProg(q),
          locked = rankIx() < q.rank;
        let status,
          btn = '';
        if (!st) {
          status = locked ? `Requires ${RANKS[q.rank]} rank` : 'Available';
          btn = `<button type="button" class="btn sm" data-q="accept:${q.id}"${locked || guildRemote || (q.board || 'main') !== gBoard() ? ' disabled' : ''}>Accept</button>`;
        } else if (st.state === 'done') {
          status = 'Completed';
        } else {
          status = `Progress ${p} / ${q.n}`;
          btn =
            (p >= q.n
              ? `<button type="button" class="btn sm" data-q="claim:${q.id}"${guildRemote ? ' disabled' : ''}>Claim</button>`
              : '') + trackBtn(q.id);
        }
        return `<div class="srow"><div class="sinfo"><b>${esc(q.name)}${q.board === 'iron' ? ' <em class="qboard">Ironhold</em>' : ''}</b><span>${esc(q.desc)}</span><span class="cmp"><span class="up">Reward: ${esc(rewText(q.rew))}</span></span></div><div class="sbuy"><span class="own">${esc(status)}</span>${btn}</div></div>`;
      })
      .join('');
  $('guildMsg').innerHTML = esc(guildNote);
  if (gTab === 'active') {
    const on = !(S.flags.trk && S.flags.trk.main === false);
    $('guildList').insertAdjacentHTML(
      'afterbegin',
      `<div class="srow trkmain"><div class="sinfo"><b>Main story goal</b><span>${esc(storyGoal()[1])}</span></div><div class="sbuy">${trackBtn('main')}</div></div>`
    );
  }
}
$('guildList').onclick = e => {
  const b = e.target.closest('[data-q]');
  if (!b || b.disabled) return;
  const [act, id] = b.dataset.q.split(':'),
    q = QUESTS.find(x => x.id === id);
  if (act === 'track') {
    const T = S.flags.trk || (S.flags.trk = {});
    T[id] = T[id] === false;
    saveGame();
    drawGuild();
    const f = $('guildList').querySelector(`[data-q="track:${id}"]`);
    if (f) f.focus({ preventScroll: true });
    return;
  }
  if (act === 'accept') {
    S.quests[id] = { state: 'active', base: S.kills[q.kind] || 0 };
    guildNote = `Accepted: ${q.name}. Good hunting.`;
  }
  if (act === 'claim') {
    const r = q.rew,
      before = rankIx();
    S.gil += r.gil || 0;
    if (r.items) for (const k in r.items) S.items[k] = (S.items[k] || 0) + r.items[k];
    if (r.gear) S.bag[r.gear] = (S.bag[r.gear] || 0) + 1;
    const ups = r.exp ? awardBattle(r.exp, 0) : [];
    S.quests[id].state = 'done';
    guildNote =
      `Reward claimed: ${rewText(r)}.` +
      (ups.length ? ' ' + ups.join(' ') : '') +
      (rankIx() > before ? ` Guild rank up: ${RANKS[rankIx()]}!` : '');
  }
  drawGuild();
  renderMenu();
  saveGame();
};
$('guildClose').onclick = () => {
  closeSheet(guildOv);
  renderMenu();
};
$('gTabs').onclick = e => {
  const b = e.target.closest('[data-gt]');
  if (!b) return;
  gTab = b.dataset.gt;
  drawGuild();
  $('gTabs').querySelector(`[data-gt="${gTab}"]`).focus({ preventScroll: true });
};
