/* ================= v3.169: poker night at the homestead =================
   Every tenth day, from 6:30 PM, Bobby's friends Josh, Billy, Darin and Jason come round for no-limit Texas hold 'em
   at the kitchen table. Buy-in is 1,000 gold for 1,000 chips; whatever you have when you leave is paid back in gold.
   The clock stands still while you play. */
Object.assign(NPCSPR, {
  pk_josh: { pal: VPAL({ h: '#6a3a1e', t: '#c84a3a', p: '#3a3a58' }), map: VMAP.man },
  pk_billy: { pal: VPAL({ h: '#d8783a', t: '#4a7a3a', p: '#5a4a3a', s: '#f0c8a0' }), map: VMAP.man },
  pk_darin: { pal: VPAL({ h: '#8a8a90', t: '#3a5a9a', p: '#2a2a3a' }), map: VMAP.man },
  pk_jason: { pal: VPAL({ h: '#e8d070', t: '#2a2a30', p: '#4a4a5a', s: '#d8a478' }), map: VMAP.man },
});
// #region each friend plays differently: loose = how many hands they'll play, aggr =…
/* each friend plays differently: loose = how many hands they'll play, aggr = how often they raise, bluff = how often they fire with nothing */
const PK_CAST = [
  {
    name: 'Bobby',
    spr: 'bobby',
    style: { loose: 0.45, aggr: 0.5, bluff: 0.08 },
    hi: ['Bobby: Ante up, boys!', 'Bobby: House rules: no crying, no IOUs.'],
    win: ['Bobby: Heh. The house always wins.', 'Bobby: Forty years of poker nights, partner.'],
  },
  {
    name: 'Josh',
    spr: 'pk_josh',
    style: { loose: 0.55, aggr: 0.82, bluff: 0.14 },
    hi: ['Josh: Shuffle up and deal!', 'Josh: Hope you brought a lot of gold.'],
    win: ['Josh: Too strong! Too strong!', 'Josh: Pay the man. That’s me. I’m the man.'],
  },
  {
    name: 'Billy',
    spr: 'pk_billy',
    style: { loose: 0.88, aggr: 0.2, bluff: 0.05 },
    hi: ['Billy: I call. I always call. Ha!', 'Billy: Who brought the pretzels?'],
    win: ['Billy: See? Calling works!', 'Billy: I had no idea that was good.'],
  },
  {
    name: 'Darin',
    spr: 'pk_darin',
    style: { loose: 0.22, aggr: 0.5, bluff: 0.03 },
    hi: ['Darin: Only premium hands tonight. I mean it this time.', 'Darin: Patience is a strategy.'],
    win: ['Darin: Told you. Premium hands.', 'Darin: Patience pays.'],
  },
  {
    name: 'Jason',
    spr: 'pk_jason',
    style: { loose: 0.6, aggr: 0.66, bluff: 0.28 },
    hi: ['Jason: You’ll never know when I’m bluffing.', 'Jason: Read my face. Go on.'],
    win: ['Jason: Was I bluffing? Wouldn’t you like to know.', 'Jason: Read ’em and weep.'],
  },
];
const PK_SPOT = { Bobby: [15, 13], Josh: [13, 10], Billy: [13, 11], Darin: [17, 10], Jason: [17, 11] };
function pkDay() {
  return ((S.flags && S.flags.day) || 1) % 10 === 0;
}
function pokerNight() {
  const m = ((S.flags && S.flags.clock) || 0) % 1440;
  return pkDay() && m >= 18 * 60 + 30;
}
hook(
  'bobbyAsleep',
  'v3.169: each friend plays differently: loose = how many…',
  ba =>
    function () {
      return pokerNight() ? false : ba();
    }
);
// #endregion
// #region the friends gather round the table, and Bobby sits in with them
/* the friends gather round the table, and Bobby sits in with them */
{
  const d = Object.getOwnPropertyDescriptor(MAPS.farmhouse, 'npcs');
  Object.defineProperty(MAPS.farmhouse, 'npcs', {
    configurable: true,
    get() {
      let L = d.get.call(this);
      if (!pokerNight()) return L;
      L = L.filter(n => n.spr !== 'bobby');
      return [
        ...L,
        ...PK_CAST.map(c => ({
          x: PK_SPOT[c.name][0],
          y: PK_SPOT[c.name][1],
          spr: c.spr,
          talk: () => {
            pkOffer(pick(c.hi));
            return null;
          },
        })),
      ];
    },
  });
}
BUMP_EXTRA.add('θ');
{
  layer('interact', 'farmhouse@9869', function (ia12, tx, ty) {
    if (IM && IM.id === 'farmhouse' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'θ' && pokerNight()) {
      pkOffer();
      return;
    }
    return ia12(tx, ty);
  });
}
// #endregion
// #region the night they arrive, and Bobby's reminder during the day
/* the night they arrive, and Bobby's reminder during the day */
{
  let was = null;
  every(
    1000,
    () => {
      if (!S || !S.flags || !IM || S.scene !== 'castle') return;
      const k = pokerNight();
      if (k === was) return;
      const first = was === null;
      was = k;
      if (IM.id === 'farmhouse' && !BOB_WALK) NPCS = MAPS.farmhouse.npcs;
      if (k && !first && (IM.id === 'farm' || IM.id === 'farmhouse'))
        say('Wagon wheels on the lane: Bobby’s poker buddies have arrived! They’re at the kitchen table.');
    },
    'poker night'
  );
}
hook(
  'farmNpcs',
  'v3.169: the night they arrive, and Bobby’s reminder…',
  fn3 =>
    function () {
      const L = fn3();
      if (pkDay() && !bobbyIn())
        for (const n of L)
          if (n.spr === 'bobby' && !n._pk) {
            n._pk = 1;
            const t0 = n.talk;
            n.talk = () =>
              pkDay() && !bobbyIn()
                ? ['Bobby: Poker night tonight! The boys come by at sundown. Buy-in’s a thousand gold.']
                : t0();
          }
      return L;
    }
);
function pkOffer(line) {
  if (S.pkOn) return;
  askChoice(
    `${line ? line + '\n' : ''}Bobby: “Pull up a chair! Buy-in’s 1,000 gold.” (You have ${S.gil.toLocaleString()} G.)`,
    ['Buy in (1,000 G)', 'Not tonight']
  ).then(c => {
    if (c !== 0) return;
    if (S.gil < 1000) {
      showDialog(['Bobby: Come back when your purse is a little heavier, partner.']);
      return;
    }
    S.gil -= 1000;
    saveGame();
    pkStart();
  });
}

// #endregion
// #region cards and hand ranking
/* ---- cards and hand ranking ---- */
const PK_R = '23456789TJQKA',
  PK_SU = ['♠', '♥', '♦', '♣'];
const PK_CAT = [
  'High card',
  'Pair',
  'Two pair',
  'Three of a kind',
  'Straight',
  'Flush',
  'Full house',
  'Four of a kind',
  'Straight flush',
];
function pkEval5(cs) {
  const r = cs.map(c => c % 13).sort((a, b) => b - a),
    fl = cs.every(c => ((c / 13) | 0) === ((cs[0] / 13) | 0));
  const cnt = {};
  for (const x of r) cnt[x] = (cnt[x] || 0) + 1;
  const g = Object.keys(cnt)
      .map(Number)
      .sort((a, b) => cnt[b] - cnt[a] || b - a),
    u = g.length;
  let st = -1;
  if (u === 5) {
    if (r[0] - r[4] === 4) st = r[0];
    else if (r[0] === 12 && r[1] === 3) st = 3;
  }
  let cat, tb;
  if (st >= 0 && fl) {
    cat = 8;
    tb = [st];
  } else if (cnt[g[0]] === 4) {
    cat = 7;
    tb = g;
  } else if (cnt[g[0]] === 3 && cnt[g[1]] === 2) {
    cat = 6;
    tb = g;
  } else if (fl) {
    cat = 5;
    tb = r;
  } else if (st >= 0) {
    cat = 4;
    tb = [st];
  } else if (cnt[g[0]] === 3) {
    cat = 3;
    tb = g;
  } else if (cnt[g[0]] === 2 && cnt[g[1]] === 2) {
    cat = 2;
    tb = g;
  } else if (cnt[g[0]] === 2) {
    cat = 1;
    tb = g;
  } else {
    cat = 0;
    tb = r;
  }
  let s = cat;
  for (let i = 0; i < 5; i++) s = s * 15 + (tb[i] != null ? tb[i] + 1 : 0);
  return s;
}
function pkBest(cs) {
  let b = -1;
  const n = cs.length;
  for (let a = 0; a < n; a++)
    for (let c = a + 1; c < n; c++) {
      if (n === 7 || true) {
        const h = cs.filter((_, i) => i !== a && i !== c);
        if (h.length === 5) {
          const v = pkEval5(h);
          if (v > b) b = v;
        }
      }
    }
  if (n === 5) b = pkEval5(cs);
  if (n === 6)
    for (let a = 0; a < 6; a++) {
      const v = pkEval5(cs.filter((_, i) => i !== a));
      if (v > b) b = v;
    }
  return b;
}
const pkCatOf = v => Math.floor(v / 15 ** 5);
// #endregion
// #region how often this hand wins against n random hands, by simulation
/* how often this hand wins against n random hands, by simulation */
function pkEquity(hole, board, n, sims) {
  const used = new Set([...hole, ...board]),
    deck = [];
  for (let c = 0; c < 52; c++) if (!used.has(c)) deck.push(c);
  let w = 0;
  for (let s = 0; s < sims; s++) {
    const d = deck.slice();
    const draw = () => {
      const i = Math.floor(Math.random() * d.length);
      const c = d[i];
      d[i] = d[d.length - 1];
      d.pop();
      return c;
    };
    const B = board.slice();
    while (B.length < 5) B.push(draw());
    const me = pkBest([...hole, ...B]);
    let best = 0,
      tie = 0;
    for (let k = 0; k < n; k++) {
      const v = pkBest([draw(), draw(), ...B]);
      if (v > best) {
        best = v;
        tie = 0;
      } else if (v === best) tie++;
    }
    if (me > best) w++;
    else if (me === best) w += 1 / (tie + 2);
  }
  return w / sims;
}

// #endregion
// #region the game
/* ---- the game ---- */
let PK = null;
function pkStart() {
  const lead = S.heroes.find(h => h.hp > 0 && !h.ko) || S.heroes[0];
  const R = (S.flags.poker = S.flags.poker || { nights: 0, net: 0, best: 0 });
  R.nights++;
  PK = {
    players: [
      { name: lead.name, you: true, hero: lead, chips: 1000 },
      ...PK_CAST.map(c => ({ name: c.name, spr: c.spr, style: c.style, cast: c, chips: 1000 })),
    ],
    dealer: Math.floor(Math.random() * 6),
    hand: 0,
    sb: 10,
    bb: 20,
    board: [],
    deck: [],
    bet: 0,
    minRaise: 20,
    need: new Set(),
    turn: -1,
    state: 'idle',
    msg: '',
    timer: 0,
    raise: 0,
  };
  for (const p of PK.players)
    Object.assign(p, { cards: [], folded: false, allin: false, bet: 0, put: 0, out: false, act: '', show: false });
  S.pkOn = true;
  pkBuildUI();
  pkDeal();
}
const pkLive = () => PK.players.filter(p => !p.out);
const pkIn = () => PK.players.filter(p => !p.out && !p.folded);
const pkCanAct = p => !p.out && !p.folded && !p.allin;
/* v3.255: an all-in for less than a full raise doesn't reopen the betting. p.saw is the bet this player last acted at
   (null if they haven't acted this round, 0 if they checked). They may raise again only if they haven't acted yet,
   or if the bet has gone up by at least a full raise since (two short all-ins can add up to one). */
const pkCanRaise = p => p.saw == null || p.saw === 0 || PK.bet - p.saw >= PK.minRaise;
function pkNext(i, f) {
  const n = PK.players.length;
  for (let k = 1; k <= n; k++) {
    const j = (i + k) % n;
    if (f(PK.players[j])) return j;
  }
  return -1;
}
function pkPot() {
  return PK.players.reduce((s, p) => s + p.put, 0);
}
function pkPut(p, amt) {
  amt = Math.min(amt, p.chips);
  p.chips -= amt;
  p.bet += amt;
  p.put += amt;
  if (p.chips === 0) p.allin = true;
  return amt;
}
function pkDeal() {
  if (!PK) return;
  PK.hand++;
  if (PK.hand > 1 && (PK.hand - 1) % 10 === 0) {
    const L = [
        [10, 20],
        [15, 30],
        [25, 50],
        [50, 100],
        [75, 150],
        [100, 200],
        [150, 300],
        [200, 400],
      ],
      k = Math.min(L.length - 1, ((PK.hand - 1) / 10) | 0);
    [PK.sb, PK.bb] = L[k];
    PK.msg = `Blinds go up to ${PK.sb}/${PK.bb}.`;
  }
  for (const p of PK.players)
    Object.assign(p, { cards: [], folded: p.out, allin: false, bet: 0, put: 0, act: '', show: false, saw: null });
  PK.deck = [...Array(52).keys()];
  for (let i = 51; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [PK.deck[i], PK.deck[j]] = [PK.deck[j], PK.deck[i]];
  }
  PK.board = [];
  PK.dealer = pkNext(PK.dealer, p => !p.out);
  const heads = pkLive().length === 2,
    sbI = heads ? PK.dealer : pkNext(PK.dealer, p => !p.out),
    bbI = pkNext(sbI, p => !p.out);
  const sbP = PK.players[sbI],
    bbP = PK.players[bbI];
  pkPut(sbP, PK.sb);
  sbP.act = `Small blind ${sbP.bet}`;
  pkPut(bbP, PK.bb);
  bbP.act = `Big blind ${bbP.bet}`;
  for (let r = 0; r < 2; r++) for (const p of PK.players) if (!p.out) p.cards.push(PK.deck.pop());
  PK.bet = Math.max(sbP.bet, bbP.bet);
  PK.minRaise = PK.bb;
  PK.street = 0;
  PK.state = 'bet';
  PK.need = new Set(PK.players.filter(pkCanAct));
  PK.turn = bbI;
  if (!PK.msg) PK.msg = `Hand ${PK.hand}. ${PK.players[PK.dealer].name} deals.`;
  SND.fx('tick');
  pkRender();
  setTimeout(pkStep, 500);
}
function pkStep() {
  if (!PK || PK.state !== 'bet') return;
  const inn = pkIn();
  if (inn.length === 1) return pkFinish([inn[0]]);
  if (!PK.need.size) return pkStreet();
  const j = pkNext(PK.turn, p => PK.need.has(p));
  if (j < 0) return pkStreet();
  PK.turn = j;
  const p = PK.players[j];
  pkRender();
  if (p.you) return; /* waits for your buttons */
  PK.timer = setTimeout(
    () => {
      if (!PK || PK.state !== 'bet') return;
      pkAI(p);
      pkStep();
    },
    650 + Math.random() * 700
  );
}
function pkAct(p, kind, to) {
  const toCall = PK.bet - p.bet;
  if (kind === 'raise' && !pkCanRaise(p)) kind = 'call'; /* betting not reopened: call or fold only */
  p.saw = PK.bet;
  if (kind === 'fold') {
    p.folded = true;
    p.act = 'Fold';
    PK.need.delete(p);
    SND.fx('back');
  } else if (kind === 'call') {
    if (toCall <= 0) {
      p.act = 'Check';
    } else {
      const a = pkPut(p, toCall);
      p.act = p.allin ? `All-in ${p.bet}` : `Call ${a}`;
    }
    PK.need.delete(p);
    SND.fx('tick');
  } else {
    to = Math.min(to, p.chips + p.bet);
    if (to <= PK.bet) {
      return pkAct(p, 'call');
    }
    const inc = to - PK.bet;
    pkPut(p, to - p.bet);
    if (inc >= PK.minRaise) PK.minRaise = inc;
    const was = PK.bet;
    PK.bet = to;
    p.saw = to;
    p.act = p.allin ? `All-in ${p.bet}` : was === 0 ? `Bet ${to}` : `Raise to ${to}`;
    /* everyone still able to bet owes chips now, so they all act again; pkCanRaise decides whether they may re-raise */
    PK.need = new Set(PK.players.filter(q => q !== p && pkCanAct(q)));
    SND.fx('confirm');
  }
  PK.msg = `${p.name}: ${p.act}`;
}
function pkAI(p) {
  const st = p.style,
    toCall = PK.bet - p.bet,
    pot = pkPot(),
    opp = pkIn().length - 1,
    r = Math.random();
  const eq = pkEquity(p.cards, PK.board, Math.max(1, opp), PK.board.length ? 140 : 110) + (st.loose - 0.5) * 0.12,
    fair = 1 / (opp + 1);
  const size = f => Math.max(PK.bet + PK.minRaise, PK.bet + Math.round((pot * f) / 5) * 5);
  if (toCall <= 0) {
    if (eq > fair * 1.5 + 0.04 && r < 0.35 + st.aggr * 0.55) return pkAct(p, 'raise', size(0.5 + 0.45 * Math.random()));
    if (r < st.bluff * 0.8) return pkAct(p, 'raise', size(0.55));
    return pkAct(p, 'call');
  }
  const odds = toCall / (pot + toCall),
    need = odds * (1.15 - (st.loose - 0.5) * 0.7);
  const mayR = pkCanRaise(p); /* v3.255: no re-raising after a short all-in */
  if (mayR && eq > Math.max(0.5, fair * 2.1) && r < st.aggr) return pkAct(p, 'raise', size(0.7 + 0.5 * Math.random()));
  if (eq >= need || (toCall <= PK.bb && r < st.loose)) return pkAct(p, 'call');
  if (mayR && r < st.bluff * 0.35 && p.chips > toCall * 3) return pkAct(p, 'raise', size(0.9));
  return pkAct(p, 'fold');
}
function pkStreet() {
  for (const p of PK.players) {
    p.bet = 0;
    p.saw = null;
  }
  PK.bet = 0;
  PK.minRaise = PK.bb;
  if (PK.board.length === 5) return pkShowdown();
  const n = PK.board.length === 0 ? 3 : 1;
  PK.deck.pop();
  for (let i = 0; i < n; i++) PK.board.push(PK.deck.pop());
  PK.street++;
  for (const p of PK.players) if (!p.folded && !p.out && !p.allin) p.act = '';
  PK.msg = ['', 'The flop.', 'The turn.', 'The river.'][PK.street];
  SND.fx('tick');
  const actors = PK.players.filter(pkCanAct);
  if (actors.length <= 1) {
    for (const p of pkIn()) p.show = true;
    pkRender();
    PK.timer = setTimeout(pkStreet, 1100);
    return;
  } /* everyone's all-in: run it out */
  PK.need = new Set(actors);
  PK.turn = PK.dealer;
  pkRender();
  PK.timer = setTimeout(pkStep, 500);
}
function pkSeatFromButton(p) {
  const n = PK.players.length;
  return (PK.players.indexOf(p) - PK.dealer - 1 + n) % n;
}
function pkShowdown() {
  const inn = pkIn();
  for (const p of inn) p.show = true;
  const score = new Map(inn.map(p => [p, pkBest([...p.cards, ...PK.board])]));
  /* main pot and side pots, layered by how much each player put in */
  const levels = [...new Set(PK.players.map(p => p.put).filter(v => v > 0))].sort((a, b) => a - b);
  let prev = 0;
  const won = new Map();
  for (const L of levels) {
    let amt = 0;
    for (const p of PK.players) amt += Math.min(p.put, L) - Math.min(p.put, prev);
    const el = inn.filter(p => p.put >= L);
    prev = L;
    if (!el.length || !amt) continue;
    const top = Math.max(...el.map(p => score.get(p))),
      W = el
        .filter(p => score.get(p) === top)
        .sort((a, b) => pkSeatFromButton(a) - pkSeatFromButton(b)); /* odd chip: first winner left of the button */
    const share = Math.floor(amt / W.length);
    W.forEach((p, i) => won.set(p, (won.get(p) || 0) + share + (i === 0 ? amt - share * W.length : 0)));
  }
  pkFinish([...won.keys()], won, score);
}
function pkFinish(winners, won, score) {
  clearTimeout(PK.timer);
  PK.state = 'done';
  if (!won) {
    won = new Map([[winners[0], pkPot()]]);
  }
  for (const [p, a] of won) p.chips += a;
  const top = [...won].sort((a, b) => b[1] - b[0].put - (a[1] - a[0].put))[0];
  const w = top[0];
  const what = score && score.get(w) != null ? ` with ${PK_CAT[pkCatOf(score.get(w))].toLowerCase()}` : '';
  PK.msg =
    `${w.name} win${w.you ? '' : 's'} ${top[1].toLocaleString()}${what}!` +
    (w.cast && Math.random() < 0.6 ? '  ' + pick(w.cast.win) : '');
  if (w.you) {
    SND.fx('catch');
  } else SND.fx('sell');
  for (const p of PK.players)
    if (!p.out && p.chips <= 0) {
      p.out = true;
      p.act = 'Busted';
    }
  const you = PK.players[0];
  const R = S.flags.poker;
  if (you.chips > R.best) R.best = you.chips;
  if (you.out) {
    PK.state = 'over';
    PK.msg += ` You’re out of chips. Bobby: “Better luck next poker night, partner.”`;
  } else if (pkLive().length === 1) {
    PK.state = 'over';
    PK.msg = `You cleaned out the whole table! ${you.chips.toLocaleString()} chips. Bobby: “Well, I’ll be. Remind me never to play you again.”`;
    SND.jingle('victory', 5600);
  }
  pkRender();
}
function pkLeave() {
  if (!PK) return;
  clearTimeout(PK.timer);
  const you = PK.players[0];
  let chips = you.out ? 0 : you.chips;
  if (PK.state === 'bet' && !you.folded && !you.out) {
    chips = you.chips;
  } /* leaving mid-hand forfeits what's in the pot */
  S.gil += chips;
  const R = S.flags.poker;
  R.net += chips - 1000;
  PK.wrap.remove();
  PK = null;
  S.pkOn = false;
  saveGame();
  const d = chips - 1000;
  say(
    chips
      ? `You cash out ${chips.toLocaleString()} G (${d >= 0 ? '+' : '−'}${Math.abs(d).toLocaleString()} for the night).`
      : 'You leave the table with empty pockets.'
  );
  renderMenu();
  try {
    repaintLost();
  } catch (e) {
    errNote(e, 93);
  }
}

// #endregion
// #region the table on screen
/* ---- the table on screen ---- */
const PK_SEAT = [
  [50, 73],
  [14, 60],
  [14, 26],
  [37, 11],
  [63, 11],
  [86, 26],
];
function pkCardHTML(c, hide, big) {
  if (c == null) return `<span class="pkcard empty${big ? ' big' : ''}"></span>`;
  if (hide) return `<span class="pkcard back${big ? ' big' : ''}"></span>`;
  const s = (c / 13) | 0;
  return `<span class="pkcard${s === 1 || s === 2 ? ' red' : ''}${big ? ' big' : ''}">${PK_R[c % 13].replace('T', '10')}<b>${PK_SU[s]}︎</b></span>`;
}
function pkSprite(p) {
  const c = document.createElement('canvas');
  c.width = 18;
  c.height = 20;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  drawSprite(x, p.you ? heroSpr(p.hero) : NPCSPR[p.spr], 9, 19, {});
  return c.toDataURL();
}
function pkBuildUI() {
  const w = document.createElement('div');
  w.id = 'pkOv';
  w.innerHTML = `<div class="pkfelt"></div>${PK.players.map((p, i) => `<div class="pks" data-i="${i}" style="left:${PK_SEAT[i][0]}%;top:${PK_SEAT[i][1]}%"><div class="pka" hidden></div><img src="${pkSprite(p)}" alt=""><div class="pkcol"><div class="pkinfo"><span class="pkn">${p.name}</span> <span class="pkc"></span><span class="pkd" hidden>D</span></div><div class="pkh"></div></div></div>`).join('')}
   <div class="pkmid"><div class="pkboard"></div><div class="pkpot"></div><div class="pkmsg"></div></div>
   <div class="pkinfo2"></div><div class="pkbar"></div><button type="button" class="pkx" aria-label="Cash out and leave">Cash out ✕</button>`;
  document.body.appendChild(w);
  PK.wrap = w;
  const place = () => {
    if (!PK) return;
    const r = cv.getBoundingClientRect();
    Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  };
  place();
  PK.place = place;
  addEventListener('resize', place);
  w.querySelector('.pkx').onclick = () => {
    if (PK.state === 'bet' && !PK.players[0].folded && !PK.players[0].out) {
      if (!PK.leaveArm) {
        PK.leaveArm = 1;
        w.querySelector('.pkx').textContent = 'Tap again to fold and leave';
        setTimeout(() => {
          if (PK) {
            PK.leaveArm = 0;
            w.querySelector('.pkx').textContent = 'Cash out ✕';
          }
        }, 3000);
        return;
      }
    }
    pkLeave();
  };
  w.addEventListener('click', e => {
    const b = e.target.closest('[data-pk]');
    if (!b || !PK) return;
    const k = b.dataset.pk,
      you = PK.players[0];
    if (k === 'next') {
      PK.msg = '';
      pkDeal();
      return;
    }
    if (k === 'leave') {
      pkLeave();
      return;
    }
    if (PK.state !== 'bet' || PK.players[PK.turn] !== you || !PK.need.has(you)) return;
    if (k === 'fold') pkAct(you, 'fold');
    else if (k === 'call') pkAct(you, 'call');
    else if (k === 'raise') pkAct(you, 'raise', PK.raise);
    else if (k === 'allin') pkAct(you, 'raise', you.chips + you.bet);
    else if (k === 'half' || k === 'pot') {
      const pot = pkPot() + (PK.bet - you.bet);
      PK.raise = Math.max(PK.bet + PK.minRaise, PK.bet + Math.round(pot * (k === 'half' ? 0.5 : 1)));
      pkRender();
      return;
    }
    pkRender();
    setTimeout(pkStep, 250);
  });
  w.addEventListener('input', e => {
    if (e.target.matches('.pkslide') && PK) {
      PK.raise = +e.target.value;
      const b = w.querySelector('[data-pk="raise"]');
      if (b) b.textContent = `${PK.bet ? 'Raise to' : 'Bet'} ${PK.raise}`;
    }
  });
}
function pkRender() {
  if (!PK) return;
  const w = PK.wrap,
    you = PK.players[0];
  PK.place();
  PK.players.forEach((p, i) => {
    const s = w.querySelector(`.pks[data-i="${i}"]`);
    s.classList.toggle('fold', p.folded || p.out);
    s.classList.toggle('turn', PK.state === 'bet' && PK.turn === i);
    s.querySelector('.pkc').textContent = p.out ? 'out' : p.chips.toLocaleString();
    s.querySelector('.pkh').innerHTML =
      p.out || !p.cards.length
        ? ''
        : p.cards.map(c => pkCardHTML(c, !(p.you || p.show) || (p.folded && !p.you))).join('');
    const a = s.querySelector('.pka');
    a.textContent = p.act;
    a.hidden = !p.act;
    s.querySelector('.pkd').hidden = PK.dealer !== i;
  });
  w.querySelector('.pkboard').innerHTML = [0, 1, 2, 3, 4].map(i => pkCardHTML(PK.board[i], false, true)).join('');
  w.querySelector('.pkpot').textContent = `Pot ${pkPot().toLocaleString()}`;
  w.querySelector('.pkmsg').textContent = PK.msg;
  w.querySelector('.pkinfo2').innerHTML = `Hand ${PK.hand}<br>Blinds ${PK.sb}/${PK.bb}`;
  const bar = w.querySelector('.pkbar');
  if (PK.state !== 'bet') {
    bar.innerHTML =
      PK.state === 'over'
        ? `<button type="button" data-pk="leave" class="pkgo">Cash out</button>`
        : `<button type="button" data-pk="next" class="pkgo">Deal next hand</button><button type="button" data-pk="leave">Cash out</button>`;
    return;
  }
  const mine = PK.players[PK.turn] === you && PK.need.has(you);
  if (!mine) {
    bar.innerHTML = `<span class="pkwait">${you.folded ? 'You folded. ' : ''}${PK.players[PK.turn].name} is thinking…</span>`;
    return;
  }
  const toCall = PK.bet - you.bet,
    max = you.chips + you.bet,
    min = Math.min(max, PK.bet + PK.minRaise);
  if (!(PK.raise >= min && PK.raise <= max)) PK.raise = min;
  const canRaise = max > PK.bet && pkCanRaise(you);
  bar.innerHTML =
    (max > PK.bet && !canRaise
      ? '<span class="pkwait">No re-raise: that all-in was short of a full raise.</span>'
      : '') +
    `${toCall > 0 ? '<button type="button" data-pk="fold">Fold</button>' : ''}<button type="button" data-pk="call" class="pkgo">${toCall > 0 ? (toCall >= you.chips ? `Call all-in ${you.chips}` : `Call ${toCall}`) : 'Check'}</button>` +
    (canRaise && max > min
      ? `<span class="pkraise"><input class="pkslide" type="range" min="${min}" max="${max}" step="5" value="${PK.raise}" aria-label="Raise amount"><button type="button" data-pk="half">½ pot</button><button type="button" data-pk="pot">Pot</button><button type="button" data-pk="raise">${PK.bet ? 'Raise to' : 'Bet'} ${PK.raise}</button></span>`
      : '') +
    (canRaise ? `<button type="button" data-pk="allin" class="pkall">All-in ${max}</button>` : '');
}
// #endregion
// #region time stands still at the table
/* time stands still at the table */
{
  layer('tickClock', 'any@10024', function (tk10, dt) {
    if (S.pkOn) return;
    return tk10(dt);
  });
}
// #endregion
