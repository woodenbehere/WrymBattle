/* ================= v3.228: a Games page in the journal — records, streaks, bests and little charts for every minigame ================= */
const glog = () => {
  const L = S.flags.glog || (S.flags.glog = {});
  for (const k of ['chess', 'vb', 'poker', 'arch', 'dag', 'fish', 'busk', 'thief']) L[k] = L[k] || [];
  return L;
};
function gLog(k, o) {
  const L = glog()[k];
  L.push(Object.assign({ d: S.flags.day || 1 }, o));
  if (L.length > 300) L.splice(0, L.length - 300);
}
// #region listening in on each game
/* ---- listening in on each game ---- */
hook(
  'chFinish',
  'v3.228: listening in on each game',
  f0 =>
    function (res, msg) {
      try {
        const o = { r: res, mv: Math.ceil(((CHG && CHG.ply) || 0) / 2), lv: CHG && CHG.level };
        if (CHG && CHG.help) o.help = 1; /* with a hint, or a move taken back */
        if (CHG && CHG.you === 'b') o.b = 1;
        gLog('chess', o);
        if (CHG && !CHG.opp) {
          CHP.log.push(o);
          if (CHP.log.length > 300) CHP.log.shift();
        }
      } catch (e) {
        errNote(e, 145);
      }
      return f0.apply(this, arguments);
    }
);
{
  let vb = null;
  every(
    400,
    () => {
      const R = S && S.flags && S.flags.vball;
      if (!R) return;
      const k = R.w + '|' + R.l;
      if (vb === null) {
        vb = k;
        return;
      }
      if (k !== vb) {
        const [w0] = vb.split('|').map(Number);
        vb = k;
        const sc = typeof VB !== 'undefined' && VB && VB.sc ? VB.sc.slice() : [0, 0];
        gLog('vb', { r: R.w > w0 ? 'w' : 'l', me: sc[0], bob: sc[1] });
      }
    },
    'volleyball log'
  );
}
hook(
  'pkLeave',
  'v3.228: listening in on each game',
  f0 =>
    function () {
      try {
        if (PK) {
          const you = PK.players[0];
          let chips = you.out ? 0 : you.chips;
          gLog('poker', { net: chips - 1000, hands: PK.hand || 0 });
        }
      } catch (e) {
        errNote(e, 146);
      }
      return f0.apply(this, arguments);
    }
);
hook(
  'arFinish',
  'v3.228: listening in on each game',
  f0 =>
    function () {
      try {
        gLog('arch', { s: AG.score });
      } catch (e) {
        errNote(e, 147);
      }
      return f0.apply(this, arguments);
    }
);
hook(
  'dgFinish',
  'v3.228: listening in on each game',
  f0 =>
    function () {
      const r = f0.apply(this, arguments);
      try {
        gLog('dag', {
          m: DG.mode,
          s: DG.score,
          o: DG.mscore,
          t: DG.town,
          r: DG.mode === 'duel' ? (DG.win ? 'w' : 'l') : null,
        });
      } catch (e) {
        errNote(e, 148);
      }
      return r;
    }
);
hook(
  'landFish',
  'v3.228: listening in on each game',
  f0 =>
    function (f) {
      try {
        gLog('fish', {
          r: 'w',
          sp: f.sp.id,
          cm: f.size,
          pf: !!f._pf,
          pond: !!(S.fishing && S.fishing.school && S.fishing.school.pond),
        });
      } catch (e) {
        errNote(e, 149);
      }
      return f0.apply(this, arguments);
    }
);
hook(
  'fishLose',
  'v3.228: listening in on each game',
  f0 =>
    function (f, msg, remove) {
      try {
        gLog('fish', { r: 'l', sp: f.sp.id });
      } catch (e) {
        errNote(e, 150);
      }
      return f0.apply(this, arguments);
    }
);
hook(
  'caughtByGuard',
  'v3.228: listening in on each game',
  f0 =>
    function () {
      try {
        const b = S.flags.lootBag || [];
        S._thiefEnd = { caught: true, n: b.length, v: b.reduce((a, x) => a + x.v, 0) };
      } catch (e) {
        errNote(e, 151);
      }
      return f0.apply(this, arguments);
    }
);
hook(
  'endSolo',
  'v3.228: listening in on each game',
  f0 =>
    function (msg) {
      try {
        if (S.flags.solo) {
          const E =
            S._thiefEnd ||
            (() => {
              const b = S.flags.lootBag || [];
              return { caught: false, n: b.length, v: b.reduce((a, x) => a + x.v, 0) };
            })();
          gLog('thief', { r: E.caught ? 'l' : 'w', n: E.n, v: E.v, t: S.flags.solo.town });
        }
      } catch (e) {
        errNote(e, 152);
      }
      S._thiefEnd = null;
      return f0.apply(this, arguments);
    }
);
// #endregion
// #region the page
/* ---- the page ---- */
const gStreak = (L, win = 'w') => {
  let cur = 0,
    best = 0,
    run = 0;
  for (const e of L) {
    if (e.r === win) {
      run++;
      best = Math.max(best, run);
    } else run = 0;
  }
  for (let i = L.length - 1; i >= 0 && L[i].r === win; i--) cur++;
  return { cur, best };
};
const gPct = (w, n) => (n ? Math.round((w / n) * 100) + '%' : '—');
const gChart = (type, data, o) => {
    if (type === 'strip') o = Object.assign({ h: 44 }, o || {});
    return gChart0(type, data, o);
  },
  gChart0 = (type, data, o) =>
    `<canvas class="gch" data-ch='${JSON.stringify({ type, data, o: o || {} }).replace(/'/g, '&#39;')}' width="300" height="${(o && o.h) || 54}" style="width:100%;height:auto;display:block;margin:4px 0 2px;image-rendering:pixelated;background:var(--panel-2);border:2px solid var(--line)"></canvas>`;
function gamesJournal() {
  const f = S.flags,
    L = glog(),
    jr = jRow;
  let h = '';
  const ch = CHP.rec,
    vb = f.vball || { w: 0, l: 0 },
    pk = f.poker || { nights: 0, net: 0, best: 0 },
    ar = f.archery || { best: 0, plays: 0 },
    dg = (typeof dgRec === 'function' ? dgRec() : f.dgRec) || { best: 0, plays: 0, beat: {}, wins: {} };
  const fb = fbook(),
    fishN = Object.values(fb).reduce((a, b) => a + (b.n || 0), 0),
    busk = L.busk,
    thief = L.thief;
  let duels, dW;
  ({ duels, dW, h } = gamesJournalDaggers(f, L, jr, h, ch, vb, pk, ar, dg, fishN, busk, thief));
  /* volleyball */ h = gamesJournalVolleyball(L, jr, h, vb, pk, ar, dg, fb, fishN, duels, dW);
  /* busking */ h = gamesJournalBusking(f, L, jr, h, ar, dg, busk, thief);
  return h;
}
/* part of gamesJournal */
function gamesJournalDaggers(f, L, jr, h, ch, vb, pk, ar, dg, fishN, busk, thief) {
  const duels = L.dag.filter(e => e.m === 'duel'),
    dW = duels.filter(e => e.r === 'w').length;
  const played =
    ch.w +
    ch.l +
    ch.d +
    vb.w +
    vb.l +
    pk.nights +
    ar.plays +
    dg.plays +
    duels.length +
    fishN +
    busk.length +
    thief.length;
  const wins = ch.w + vb.w + dW,
    decided = ch.w + ch.l + vb.w + vb.l + duels.length;
  const gold = pk.net + busk.reduce((a, b) => a + b.tips, 0) + thief.reduce((a, b) => a + (b.r === 'w' ? b.v : 0), 0);
  const counts = [
    ['Chess', ch.w + ch.l + ch.d],
    ['Volleyball', vb.w + vb.l],
    ['Poker', pk.nights],
    ['Archery', ar.plays],
    ['Dagger board', dg.plays + duels.length],
    ['Fishing', fishN],
    ['Busking', busk.length],
    ['Thief nights', thief.length],
  ].sort((a, b) => b[1] - a[1]);
  h +=
    '<div class="slist">' +
    [
      ['Games played', played.toLocaleString()],
      ['Win rate', gPct(wins, decided)],
      ['Gold won at games', `${gold >= 0 ? '+' : '−'}${fmtG(Math.abs(gold))}`],
      ['Favorite game', counts[0][1] ? `${counts[0][0]} · ${counts[0][1]} played` : '—'],
    ]
      .map(([a, b]) => jr(a, b))
      .join('') +
    '</div>';
  /* games per week, wins in green */ const all = [
      ...L.chess,
      ...L.vb,
      ...L.poker,
      ...L.arch,
      ...L.dag,
      ...L.fish,
      ...L.busk,
      ...L.thief,
    ],
    day = f.day || 1,
    wk = [];
  for (let i = 7; i >= 0; i--) {
    const lo = day - i * 7 - 6,
      hi = day - i * 7,
      E = all.filter(e => e.d >= lo && e.d <= hi);
    wk.push([E.length, E.filter(e => e.r === 'w').length]);
  }
  h +=
    '<p class="lab">Games per week · wins in green</p>' +
    (all.length
      ? gChart('stack', wk, { h: 64 })
      : '<p class="tip">Every game you play from now on is logged here, week by week.</p>');
  /* chess */ {
    const log = CHP.log /* every slot's games, and the title screen's (v3.286) */,
      S2 = gStreak(log),
      mv = log.map(e => e.mv).filter(Boolean);
    h +=
      '<p class="lab">Chess vs Bobby</p><div class="slist">' +
      [
        ['Won · lost · drawn', `${ch.w} · ${ch.l} · ${ch.d}`],
        ['Win rate', gPct(ch.w, ch.w + ch.l + ch.d)],
        ['Streak', `${S2.cur} now · best ${S2.best}`],
        ['Longest game', mv.length ? Math.max(...mv) + ' moves' : '—'],
        [
          'Quickest win',
          (() => {
            const w = log.filter(e => e.r === 'w' && e.mv);
            return w.length ? Math.min(...w.map(e => e.mv)) + ' moves' : '—';
          })(),
        ],
      ]
        .map(([a, b]) => jr(a, b))
        .join('') +
      '</div>' +
      (log.length
        ? gChart(
            'strip',
            log.slice(-30).map(e => e.r)
          )
        : '') +
      '<p class="chjr"><button type="button" class="btn" data-chess="games">Your games, move by move</button> <button type="button" class="btn" data-chess="guide">How to play chess</button> <button type="button" class="btn" data-chess="school">Bobby’s chess school</button> <button type="button" class="btn" data-chess="library">Bobby’s chess library</button></p>';
  }
  return { duels, dW, h };
}
/* part of gamesJournal */
function gamesJournalVolleyball(L, jr, h, vb, pk, ar, dg, fb, fishN, duels, dW) {
  {
    const S2 = gStreak(L.vb),
      pf = L.vb.reduce((a, e) => a + e.me, 0),
      pa = L.vb.reduce((a, e) => a + e.bob, 0),
      mg = L.vb.filter(e => e.r === 'w').map(e => e.me - e.bob);
    h +=
      '<p class="lab">Volleyball</p><div class="slist">' +
      [
        ['Won · lost', `${vb.w} · ${vb.l}`],
        ['Win rate', gPct(vb.w, vb.w + vb.l)],
        ['Streak', `${S2.cur} now · best ${S2.best}`],
        ['Points for · against', L.vb.length ? `${pf} · ${pa}` : '—'],
        ['Biggest win', mg.length ? `by ${Math.max(...mg)}` : '—'],
      ]
        .map(([a, b]) => jr(a, b))
        .join('') +
      '</div>' +
      (L.vb.length
        ? gChart(
            'strip',
            L.vb.slice(-30).map(e => e.r)
          )
        : '');
  }
  /* poker */ {
    let run = 0;
    const cum = L.poker.map(e => (run += e.net)),
      bw = L.poker.length ? Math.max(...L.poker.map(e => e.net)) : 0;
    h +=
      '<p class="lab">Poker night</p><div class="slist">' +
      [
        ['Nights played', pk.nights + ''],
        ['Net winnings', `${pk.net >= 0 ? '+' : '−'}${fmtG(Math.abs(pk.net))}`],
        ['Best night', L.poker.length ? `${bw >= 0 ? '+' : '−'}${fmtG(Math.abs(bw))}` : '—'],
        ['Nights in profit', L.poker.length ? `${L.poker.filter(e => e.net > 0).length} of ${L.poker.length}` : '—'],
        ['Hands played', L.poker.length ? L.poker.reduce((a, e) => a + e.hands, 0) + '' : '—'],
      ]
        .map(([a, b]) => jr(a, b))
        .join('') +
      '</div>' +
      (cum.length > 1 ? gChart('line', cum, { zero: 1 }) : '');
  }
  /* archery */ {
    const sc = L.arch.map(e => e.s);
    h +=
      '<p class="lab">Archery</p><div class="slist">' +
      [
        ['Rounds shot', ar.plays + ''],
        ['Best score', ar.best + ''],
        ['Average', sc.length ? Math.round(sc.reduce((a, b) => a + b, 0) / sc.length) + '' : '—'],
        ['Last round', sc.length ? sc[sc.length - 1] + '' : '—'],
      ]
        .map(([a, b]) => jr(a, b))
        .join('') +
      '</div>' +
      (sc.length > 1 ? gChart('line', sc.slice(-30)) : '');
  }
  /* dagger board */ {
    const pr = L.dag.filter(e => e.m !== 'duel').map(e => e.s),
      beat = Object.keys(dg.beat || {}).length;
    h +=
      '<p class="lab">Dagger board</p><div class="slist">' +
      [
        ['Practice rounds', dg.plays + ''],
        ['Best practice score', `${dg.best} of 90`],
        ['Duels won · lost', `${dW} · ${duels.length - dW}`],
        ['Guild masters beaten', `${beat} of 4`],
      ]
        .map(([a, b]) => jr(a, b))
        .join('') +
      '</div>' +
      (pr.length > 1 ? gChart('line', pr.slice(-30), { max: 90 }) : '');
  }
  /* fishing */ {
    const land = L.fish.filter(e => e.r === 'w'),
      lost = L.fish.filter(e => e.r === 'l').length,
      pf = land.filter(e => e.pf).length,
      big = Object.entries(fb).sort((a, b) => b[1].best - a[1].best)[0];
    const top = Object.entries(fb)
      .sort((a, b) => (b[1].n || 0) - (a[1].n || 0))
      .slice(0, 6)
      .map(([id, e]) => [((FISH.find(x => x.id === id) || {}).name || id).split(' ').pop(), e.n || 0]);
    h +=
      '<p class="lab">Fishing</p><div class="slist">' +
      [
        ['Fish caught', `${fishN} · ${Object.keys(fb).length} of ${FISH.length} kinds`],
        [
          'Landed · got away',
          L.fish.length ? `${land.length} · ${lost} (${gPct(land.length, land.length + lost)})` : '—',
        ],
        ['Perfect catches', L.fish.length ? pf + '' : '—'],
        [
          'At sea · at the pond',
          L.fish.length ? `${land.filter(e => !e.pond).length} · ${land.filter(e => e.pond).length}` : '—',
        ],
        ['Biggest fish', big ? `${FISH.find(x => x.id === big[0]).name}, ${big[1].best} cm` : '—'],
      ]
        .map(([a, b]) => jr(a, b))
        .join('') +
      '</div>' +
      (top.length ? gChart('bars', top, { h: 64 }) : '');
  }
  return h;
}
/* part of gamesJournal */
function gamesJournalBusking(f, L, jr, h, ar, dg, busk, thief) {
  {
    const tot = busk.reduce((a, b) => a + b.tips, 0),
      by = {};
    for (const e of busk) by[e.town] = (by[e.town] || 0) + e.tips;
    const songs = {};
    for (const e of busk) songs[e.song] = (songs[e.song] || 0) + 1;
    const fav = Object.entries(songs).sort((a, b) => b[1] - a[1])[0];
    h +=
      '<p class="lab">Busking</p><div class="slist">' +
      [
        ['Shows played', busk.length + ''],
        ['Tips earned', fmtG(tot)],
        ['Best show', busk.length ? fmtG(Math.max(...busk.map(e => e.tips))) : '—'],
        ['Most-played song', fav ? esc(fav[0]) : '—'],
      ]
        .map(([a, b]) => jr(a, b))
        .join('') +
      '</div>' +
      (Object.keys(by).length
        ? gChart(
            'bars',
            Object.entries(by).map(([k, v]) => [k, v]),
            { h: 56, gold: 1 }
          )
        : '');
  }
  /* thief nights */ {
    const ok = thief.filter(e => e.r === 'w');
    h +=
      '<p class="lab">Vesh’s nights out</p><div class="slist">' +
      [
        ['Nights out', thief.length + ''],
        ['Clean getaways · caught', thief.length ? `${ok.length} · ${thief.length - ok.length}` : '—'],
        [
          'Loot carried home',
          thief.length ? `${ok.reduce((a, b) => a + b.n, 0)} pieces · ${fmtG(ok.reduce((a, b) => a + b.v, 0))}` : '—',
        ],
        ['Best night', ok.length ? fmtG(Math.max(...ok.map(e => e.v))) : '—'],
        ['Pieces fenced', (f.fenced || 0) + ''],
      ]
        .map(([a, b]) => jr(a, b))
        .join('') +
      '</div>' +
      (thief.length
        ? gChart(
            'strip',
            thief.slice(-30).map(e => e.r)
          )
        : '');
  }
  /* personal bests */ {
    const B = [];
    const cs = gStreak(CHP.log).best;
    if (cs > 1) B.push(['Chess win streak', cs + '']);
    if (ar.best) B.push(['Archery', ar.best + ' points']);
    if (dg.best) B.push(['Dagger board', dg.best + ' of 90']);
    const pff = L.fish.filter(e => e.r === 'w' && e.pf).sort((a, b) => b.cm - a.cm)[0];
    if (pff) B.push(['Perfect catch', `${(FISH.find(x => x.id === pff.sp) || {}).name || pff.sp}, ${pff.cm} cm`]);
    if (L.poker.length) B.push(['Poker night', `+${fmtG(Math.max(0, ...L.poker.map(e => e.net)))}`]);
    if (busk.length) B.push(['Busking tips', fmtG(Math.max(...busk.map(e => e.tips)))]);
    if (B.length)
      h +=
        '<p class="lab">Personal bests</p><div class="slist">' + B.map(([a, b]) => jr('★ ' + a, b)).join('') + '</div>';
  }
  return h;
}
function gDraw() {
  for (const cv of document.querySelectorAll('#jBody canvas.gch')) {
    let C;
    try {
      C = JSON.parse(cv.dataset.ch);
    } catch (e) {
      continue;
    }
    const g = cv.getContext('2d'),
      W2 = cv.width,
      H2 = cv.height,
      { type, data, o } = C;
    g.clearRect(0, 0, W2, H2);
    g.imageSmoothingEnabled = false;
    const GOLD = '#f2b544',
      GRN = '#5ad06a',
      RED = '#e8604a',
      DIM = '#5a4636',
      TXT = '#c8b090';
    g.font = '9px monospace';
    if (type === 'strip') {
      const n = data.length,
        w = Math.min(10, Math.floor((W2 - 8) / Math.max(1, n)));
      data.forEach((r, i) => {
        g.fillStyle = r === 'w' ? GRN : r === 'l' ? RED : DIM;
        g.fillRect(4 + i * w, 8, w - 2, 22);
      });
      g.fillStyle = TXT;
      g.fillText('oldest', 4, H2 - 3);
      g.fillText('latest', W2 - 36, H2 - 3);
    }
    if (type === 'stack') {
      const n = data.length,
        bw = Math.floor((W2 - 8) / n),
        mx = Math.max(1, ...data.map(d => d[0]));
      data.forEach(([t, w], i) => {
        const x = 4 + i * bw,
          hT = Math.round(((H2 - 16) * t) / mx),
          hW = Math.round(((H2 - 16) * w) / mx);
        g.fillStyle = DIM;
        g.fillRect(x, H2 - 12 - hT, bw - 4, hT);
        g.fillStyle = GRN;
        g.fillRect(x, H2 - 12 - hW, bw - 4, hW);
        if (t) {
          g.fillStyle = TXT;
          g.fillText(t, x + 1, H2 - 14 - hT);
        }
      });
      g.fillStyle = TXT;
      g.fillText('8 weeks ago', 4, H2 - 2);
      g.fillText('this week', W2 - 52, H2 - 2);
    }
    if (type === 'line') {
      const mx = o.max || Math.max(...data),
        mn = o.zero ? Math.min(0, ...data) : Math.min(...data),
        rg = Math.max(1, mx - mn),
        X = i => 6 + (i * (W2 - 12)) / Math.max(1, data.length - 1),
        Y = v => H2 - 6 - ((v - mn) / rg) * (H2 - 12);
      if (o.zero && mn < 0) {
        g.fillStyle = DIM;
        g.fillRect(4, Math.round(Y(0)), W2 - 8, 1);
      }
      g.strokeStyle = GOLD;
      g.lineWidth = 2;
      g.beginPath();
      data.forEach((v, i) => (i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v))));
      g.stroke();
      data.forEach((v, i) => {
        g.fillStyle = o.zero ? (v >= 0 ? GRN : RED) : GOLD;
        g.fillRect(X(i) - 2, Y(v) - 2, 4, 4);
      });
      g.fillStyle = TXT;
      g.fillText(String(Math.round(mx)), W2 - 30, 10);
    }
    if (type === 'bars') {
      const n = data.length,
        bw = Math.floor((W2 - 8) / n),
        mx = Math.max(1, ...data.map(d => d[1]));
      data.forEach(([k, v], i) => {
        const x = 4 + i * bw,
          hh = Math.round(((H2 - 24) * v) / mx);
        g.fillStyle = o.gold ? GOLD : GRN;
        g.fillRect(x + 2, H2 - 14 - hh, bw - 8, hh);
        g.fillStyle = TXT;
        g.fillText(String(v), x + 2, H2 - 16 - hh);
        g.fillText(String(k).slice(0, 8), x + 2, H2 - 3);
      });
    }
  }
}
hook(
  'drawJournal',
  'v3.228: the page',
  dj =>
    function () {
      dj.apply(this, arguments);
      if (jTab === 'diners') return;
      const T = $('jTabs');
      if (T && !T.querySelector('[data-jt="games"]')) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ffm-cmd';
        b.dataset.jt = 'games';
        b.textContent = 'Games';
        b.setAttribute('aria-pressed', String(jTab === 'games'));
        const fb = T.querySelector('[data-jt="fish"]');
        T.insertBefore(b, fb ? fb.nextSibling : null);
      }
      if (jTab === 'games') {
        $('jBody').innerHTML = gamesJournal();
        gDraw();
      }
    }
);
// #endregion
