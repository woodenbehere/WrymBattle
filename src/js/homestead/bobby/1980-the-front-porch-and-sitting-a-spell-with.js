/* ================= v3.170: the front porch, and sitting a spell with Bobby =================
   The farmhouse gets a front porch with two rocking chairs. Bobby rocks in one through the day. Sit in the other
   (or just talk to him) and a chat screen opens: his portrait, and things you can ask him about. */
const PORCH_Y = 12,
  PORCH_X0 = 17,
  PORCH_X1 = 22,
  BOB_CHAIR = [18, 12],
  YOU_CHAIR = [20, 12];
{
  const fb4 = MAPS.farm.build;
  MAPS.farm.build = function () {
    const g = fb4.call(this);
    for (let x = PORCH_X0; x <= PORCH_X1; x++) g[PORCH_Y][x] = 'ɧ';
    g[BOB_CHAIR[1]][BOB_CHAIR[0]] = 'ɥ';
    g[YOU_CHAIR[1]][YOU_CHAIR[0]] = 'ɥ';
    return g;
  };
}
C_BLOCK.add('ɥ');
BUMP_EXTRA.add('ɥ');
function porchChair(f, tx) {
  /* a rocking chair, in tile space */
  f('#4a2c18', 3, 1, 2, 9);
  f('#4a2c18', 11, 1, 2, 9);
  f('#7a4a26', 3, 1, 10, 2);
  f('#6a4022', 4, 4, 8, 1);
  f('#6a4022', 4, 6, 8, 1);
  f('#8a5a2e', 2, 8, 12, 3);
  f('#a8703a', 2, 8, 12, 1);
  f('#c84a3a', 4, 8, 8, 2); /* seat with a red cushion */
  f('#5a3a1e', 3, 11, 2, 3);
  f('#5a3a1e', 11, 11, 2, 3);
  f('#7a4a26', 1, 13, 14, 1);
  f('#7a4a26', 0, 12, 1, 1);
  f('#7a4a26', 15, 12, 1, 1);
}
/* (v3.170) the front porch — one of the extra tiles (EXTRA_TILES); PASS if the tile isn't one of these */
function porchTiles(t, tx, ty, f, ch) {
  if (!(IM && IM.id === 'farm') || (t !== 'ɧ' && t !== 'ɥ')) return PASS;
  f('#9a6a3e', 0, 0, 16, 16);
  for (const y of [4, 9, 14]) f('#7a4e2a', 0, y, 16, 1);
  f('#b07a46', (tx * 5) % 13, 0, 1, 16);
  f('rgba(20,12,8,.45)', 0, 0, 16, 3); /* shade from the porch roof */
  if (tx === PORCH_X0) {
    f('#5a3a1e', 0, 0, 3, 16);
    f('#7a4a26', 0, 0, 1, 16);
  }
  if (tx === PORCH_X1) {
    f('#5a3a1e', 13, 0, 3, 16);
    f('#7a4a26', 15, 0, 1, 16);
  }
  f('#6a4426', 0, 15, 16, 1);
  if (tx !== 19) {
    for (let x = 1; x < 16; x += 3) f('#5a3a1e', x, 11, 1, 4);
    f('#6a4426', 0, 11, 16, 1);
  } /* railing, open at the steps */
  if (t === 'ɥ') porchChair(f, tx);
}
// #region draw someone sitting in a rocking chair (Bobby during the day, you while you…
/* draw someone sitting in a rocking chair (Bobby during the day, you while you chat) */
function drawRocker(c, sx, sy, spr, flip) {
  const rk = Math.round(Math.sin(S.t * 2.2) * 1),
    y = sy + rk;
  c.save();
  c.beginPath();
  c.rect(sx - 10, y - 34, 20, 30);
  c.clip();
  drawSprite(c, spr, sx, y - 1, { flip });
  c.restore();
  c.fillStyle = '#8a5a2e';
  c.fillRect(sx - 6, y - 5, 12, 2);
  c.fillStyle = '#a8703a';
  c.fillRect(sx - 6, y - 5, 12, 1);
  c.fillStyle = '#4a2c18';
  c.fillRect(sx - 7, y - 9, 2, 7);
  c.fillRect(sx + 5, y - 9, 2, 7);
  c.fillStyle = '#7a4a26';
  c.fillRect(sx - 8, y - 9, 4, 1);
  c.fillRect(sx + 4, y - 9, 4, 1);
  c.fillRect(sx - 8, y - 2, 16, 1);
}
// #endregion
// #region Bobby's home spot is now his porch chair
/* Bobby's home spot is now his porch chair */
/* (v3.170) Bobby's home spot is his porch chair; nobody else stands on the porch; your chair if you sat down */
function bobbyOnPorch(L) {
  for (const n of L)
    if (n.spr === 'bobby') {
      if (!BOB_WALK) {
        n.x = BOB_CHAIR[0];
        n.y = BOB_CHAIR[1];
        n.ox = n.oy = 0;
        n.sit = true;
      }
      if (!n._chat) {
        n._chat = 1;
        n.talk = () => {
          if (pkDay() && !bobbyIn() && Math.random() < 0.15)
            return ['Bobby: Poker night tonight! The boys come by at sundown. Buy-in’s a thousand gold.'];
          bobbyChat();
          return null;
        };
      }
    }
  for (const n of L) if (n.spr !== 'bobby' && n.y === PORCH_Y && n.x >= PORCH_X0 && n.x <= PORCH_X1) n.y = PORCH_Y + 1;
  return S.porchSit ? [...L, { x: YOU_CHAIR[0], y: YOU_CHAIR[1], sit: true, heroSit: true, talk: () => null }] : L;
}
hook(
  'bobbyWalk',
  'v3.170: Bobby’s home spot is now his porch chair',
  bw =>
    function (n, path, done) {
      n.sit = false;
      return bw(n, path, () => {
        if (n.x === BOB_CHAIR[0] && n.y === BOB_CHAIR[1]) n.sit = true;
        done && done();
      });
    }
);
function hobTalk() {
  bobbyChat();
  return null;
}
// #endregion
// #region in the evening, talking to Bobby indoors opens the chat too
/* in the evening, talking to Bobby indoors opens the chat too */
{
  const d = Object.getOwnPropertyDescriptor(MAPS.farmhouse, 'npcs');
  Object.defineProperty(MAPS.farmhouse, 'npcs', {
    configurable: true,
    get() {
      const L = d.get.call(this);
      for (const n of L)
        if (n.spr === 'bobby' && !n.sleep && !pokerNight())
          n.talk = () => {
            bobbyChat();
            return null;
          };
      return L;
    },
  });
}
// #endregion
// #region your chair: sit down and Bobby turns to talk, or rock alone after dark
/* your chair: sit down and Bobby turns to talk, or rock alone after dark */
{
  layer('interact', 'farm@10062', function (ia13, tx, ty) {
    if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'ɥ') {
      const here = !bobbyIn() && !BOB_WALK;
      if (tx === BOB_CHAIR[0] && ty === BOB_CHAIR[1] && here) return bobbyChat();
      if (!here)
        return showDialog([
          pick([
            'You rock a while. Crickets, a few stars, the house creaking as it settles.',
            'You sit and rock. Bobby’s turned in for the night; the porch is all yours.',
          ]),
        ]);
      return bobbyChat(true);
    }
    return ia13(tx, ty);
  });
}

// #endregion
// #region remembering your chess games and poker nights so Bobby can bring them up
/* ---- remembering your chess games and poker nights so Bobby can bring them up ---- */
const CH_FILE = 'abcdefgh',
  chSq = s => CH_FILE[s & 7] + (8 - (s >> 3)),
  CH_PN = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
function chSan(m) {
  if (m.cas != null) return m.t > m.f ? 'O-O' : 'O-O-O';
  const t = m.p.toLowerCase(),
    x = m.x ? 'x' : '';
  return (
    (t === 'p' ? (x ? CH_FILE[m.f & 7] + 'x' : '') : m.p.toUpperCase() + x) +
    chSq(m.t) +
    ((m.p === 'P' && m.t < 8) || (m.p === 'p' && m.t >= 56) ? '=' + (m.pro || 'Q').toUpperCase() : '')
  );
}
hook(
  'chStart',
  'v3.170: remembering your chess games and poker nights…',
  cs =>
    function (lv) {
      const r = cs.apply(this, arguments);
      if (CHG) CHG.rec = { you: [], took: [], lost: [], castled: false, checks: 0, level: lv };
      return r;
    }
);
hook(
  'chPlay',
  'v3.170: remembering your chess games and poker nights…',
  cp =>
    function (m) {
      const H = CHG;
      if (H && H.rec) {
        const you = chW(m.p) === (H.you !== 'b'),
          n = Math.floor(H.ply / 2) + 1,
          san = chSan(m);
        if (you) {
          H.rec.you.push(san);
          if (m.x) H.rec.took.push({ n, san, pc: m.x.toLowerCase() });
          if (m.cas != null) H.rec.castled = n;
        } else if (m.x) H.rec.lost.push({ n, san, pc: m.x.toLowerCase() });
      }
      return cp.apply(this, arguments);
    }
);
hook(
  'chFinish',
  'v3.170: remembering your chess games and poker nights…',
  cf =>
    function (res, msg) {
      const H = CHG;
      if (H && H.rec) {
        const R = H.rec,
          L = (S.flags.chessLog = S.flags.chessLog || []);
        L.unshift({
          day: S.flags.day || 1,
          res,
          level: R.level,
          you: H.you,
          moves: R.you.length,
          open: R.you.slice(0, 3),
          castled: R.castled,
          took: R.took.slice(0, 12),
          lost: R.lost.slice(0, 12),
        });
        L.length = Math.min(L.length, 5);
      }
      return cf.apply(this, arguments);
    }
);
hook(
  'pkFinish',
  'v3.170: remembering your chess games and poker nights…',
  pf =>
    function (winners, won, score) {
      const r = pf.apply(this, arguments);
      try {
        const you = PK.players[0],
          a = won ? won.get(you) : winners[0] === you ? pkPot() : 0;
        if (a && a > you.put) {
          const net = a - you.put;
          if (!PK.big || net > PK.big.amt)
            PK.big = { amt: net, hand: score && score.get(you) != null ? PK_CAT[pkCatOf(score.get(you))] : null };
        }
        PK.busted = PK.players.filter(p => p.out && !p.you).map(p => p.name);
      } catch (e) {
        errNote(e, 94);
      }
      return r;
    }
);
hook(
  'pkLeave',
  'v3.170: remembering your chess games and poker nights…',
  pl =>
    function () {
      try {
        if (PK) {
          const you = PK.players[0];
          S.flags.pokerLog = {
            day: S.flags.day || 1,
            chips: you.out ? 0 : you.chips,
            hands: PK.hand,
            big: PK.big || null,
            busted: PK.busted || [],
          };
        }
      } catch (e) {
        errNote(e, 95);
      }
      return pl.apply(this, arguments);
    }
);

// #endregion
// #region what Bobby says
/* ---- what Bobby says ---- */
const PCE_V = { p: 1, n: 3, b: 3, r: 5, q: 9 };
function bobNextPoker() {
  const d = S.flags.day || 1,
    m = (S.flags.clock || 0) % 1440;
  if (d % 10 === 0 && m < 18 * 60 + 30) return 'tonight';
  if (d % 10 === 0) return 'right now, at the kitchen table';
  const n = Math.ceil(d / 10) * 10;
  return n - d === 1 ? 'tomorrow night' : `in ${n - d} days, on day ${n}`;
}
function bobChessTalk() {
  const L = S.flags.chessLog || [];
  if (!L.length)
    return ['Bobby: We haven’t had a game yet! Board’s set up on the table in my room. Come find me of an evening.'];
  const g = L[0],
    lv = ['easy', 'friendly', 'serious'][g.level] || 'friendly',
    out = [],
    when =
      g.day === (S.flags.day || 1) ? 'tonight' : g.day === (S.flags.day || 1) - 1 ? 'last night' : 'the other night';
  out.push(
    `Bobby: That ${lv} game ${when}… ${g.res === 'w' ? 'you beat me fair and square. Still chewing on it.' : g.res === 'l' ? 'I got you, but you made me work.' : 'we called it a draw.'}`
  );
  if (g.open && g.open.length)
    out.push(
      g.you === 'b'
        ? `Bobby: You had Black, and met me with ${g.open[0]}${g.open[1] ? `, then ${g.open[1]}` : ''}. Takes nerve, going second.`
        : `Bobby: You opened ${g.open[0]}${g.open[1] ? `, then ${g.open[1]}` : ''}.${g.open[0] === 'e4' || g.open[0] === 'd4' ? ' Center pawn, good habit.' : g.open[0][0] === 'N' ? ' Knight first, eh? Sneaky.' : ' Bit unusual, but it kept me guessing.'}`
    );
  const best = (g.took || []).filter(t => PCE_V[t.pc]).sort((a, b) => PCE_V[b.pc] - PCE_V[a.pc])[0];
  if (best && PCE_V[best.pc] >= 3)
    out.push(`Bobby: And move ${best.n}, ${best.san}… you took my ${CH_PN[best.pc]}. I didn’t see that coming at all.`);
  const q = (g.lost || []).find(t => t.pc === 'q');
  if (q)
    out.push(
      `Bobby: Now, move ${q.n}. I took your queen with ${q.san}. Check what’s attacking a square before you park your queen on it.`
    );
  out.push(
    g.castled
      ? `Bobby: You castled on move ${g.castled}. Smart. A king in the corner sleeps easy.`
      : 'Bobby: You never did castle. Your king was out in the breeze all game. Tuck him in early next time.'
  );
  if (g.moves > 45) out.push(`Bobby: ${g.moves} moves! My tea went cold twice.`);
  else if (g.moves < 15 && g.res !== 'd') out.push(`Bobby: Over in ${g.moves} moves. Quick one.`);
  return out;
}
function bobPokerTalk() {
  const out = [],
    P = S.flags.poker,
    G = S.flags.pokerLog;
  if (!P || !P.nights)
    return [
      `Bobby: You haven’t sat in with the boys yet! Poker night’s every tenth day. Next one’s ${bobNextPoker()}.`,
      'Bobby: Buy-in’s a thousand gold. Josh, Billy, Darin and Jason. Good men, terrible poker faces.',
    ];
  out.push(
    `Bobby: You’ve sat in ${P.nights} time${P.nights > 1 ? 's' : ''}, and you’re ${P.net >= 0 ? 'up' : 'down'} ${Math.abs(P.net).toLocaleString()} gold all told.${P.net >= 0 ? ' The boys are starting to grumble.' : ' Don’t worry, everybody pays tuition.'}`
  );
  if (G) {
    if (G.big)
      out.push(
        `Bobby: Last time you dragged a pot worth ${G.big.amt.toLocaleString()}${G.big.hand ? ` with ${G.big.hand.toLowerCase()}` : ''}. Billy’s still talking about it.`
      );
    if (G.busted && G.busted.length)
      out.push(
        `Bobby: And you sent ${G.busted.join(' and ')} home with empty pockets. ${G.busted.includes('Darin') ? 'Darin hates that.' : 'They’ll want a rematch.'}`
      );
    out.push(
      G.chips > 1000
        ? `Bobby: Walked away with ${G.chips.toLocaleString()} chips. Not bad at all.`
        : G.chips
          ? `Bobby: Left with ${G.chips.toLocaleString()} chips. Some nights the cards just don’t come.`
          : 'Bobby: You went bust last time. Happens to all of us.'
    );
  }
  out.push(`Bobby: Next poker night’s ${bobNextPoker()}.`);
  return out;
}
function bobFarmTalk() {
  const F = farm(),
    B = F.built,
    A = F.animals || {},
    d = S.flags.day || 1,
    se = seasonAt(d),
    left = 45 - ((d - 1) % 45),
    ps = Object.values(F.plots);
  const ready = ps.filter(p => p.st === 'ready').length,
    grow = ps.filter(p => p.st === 'planted').length,
    dead = ps.filter(p => p.st === 'dead').length,
    cr = Object.values(F.crates || {}).reduce((s, n) => s + n, 0);
  const out = [`Bobby: It’s ${se}, ${left} day${left > 1 ? 's' : ''} left in the season.`];
  out.push(
    grow || ready
      ? `Bobby: ${grow} plot${grow === 1 ? '' : 's'} growing${ready ? `, and ${ready} ready to pick. Don’t let ’em sit!` : '.'}`
      : 'Bobby: Nothing in the ground right now. Fields don’t earn sitting empty.'
  );
  if (dead) out.push(`Bobby: ${dead} plot${dead > 1 ? 's' : ''} withered. Clear ’em and replant.`);
  if (cr) out.push(`Bobby: ${cr.toLocaleString()} goods waiting in the crates.`);
  const an = [
    A.chicken && `${A.chicken} chicken${A.chicken > 1 ? 's' : ''}`,
    A.cow && `${A.cow} cow${A.cow > 1 ? 's' : ''}`,
    A.sheep && `${A.sheep} sheep`,
  ].filter(Boolean);
  out.push(
    an.length
      ? `Bobby: The animals are fine: ${an.join(', ')}.`
      : 'Bobby: No animals yet. A coop and a few hens would pay for themselves in no time.'
  );
  if (!B.well) out.push('Bobby: If you can spare 3,000, a well would save us both a lot of watering.');
  else if (!B.scarecrow) out.push('Bobby: The crows are getting bold. A scarecrow is only 800.');
  return out;
}
function bobPlantAdvice() {
  const se = seasonAt(S.flags.day || 1),
    d = S.flags.day || 1,
    left = 45 - ((d - 1) % 45);
  const C = Object.entries(CROPS)
    .filter(([, c]) => c.s === se)
    .map(([k, c]) => ({ k, ...c, ppd: (c.sell - c.seed) / c.days }))
    .sort((a, b) => b.ppd - a.ppd);
  const out = [`Bobby: It’s ${se}, so it’s ${C.map(c => c.n).join(', ')} out in the field.`];
  for (const c of C)
    out.push(
      `Bobby: ${c.n}: ${c.days} days, seed ${c.seed} G, sells for ${c.sell} G. That’s about ${Math.round(c.ppd)} G a day per plot.`
    );
  const fit = C.filter(c => c.days <= left);
  out.push(
    fit.length < C.length
      ? `Bobby: Only ${left} days left this season, so stick to ${fit.map(c => c.n).join(' or ') || 'nothing new'}. Anything slower will wither when the season turns.`
      : `Bobby: With ${left} days left you can grow any of ’em. ${C[0].n} pays best per day; quick crops let you replant more often.`
  );
  out.push('Bobby: In the greenhouse, plant whatever pays best in any season. Nothing withers in there.');
  return out;
}
const BOB_TOPICS = {
  catch: {
    n: 'Catch up',
    qs: [
      ['How’s the farm doing?', bobFarmTalk],
      ['Remember our last chess game?', bobChessTalk],
      [
        'Tell me about your poker buddies.',
        () => [
          'Bobby: Josh is a raiser. Thinks every hand’s a winner. Let him bet into your good hands.',
          'Bobby: Billy calls everything. Don’t bluff him, ever. Just bet your strong hands and he’ll pay you off.',
          'Bobby: Darin only plays premium cards. When Darin raises, believe him and get out of the way.',
          'Bobby: Jason bluffs. A lot. Call him down a little lighter than you would the others.',
          `Bobby: They come by every tenth day. Next poker night’s ${bobNextPoker()}.`,
        ],
      ],
      ['How have I done at poker?', bobPokerTalk],
      [
        'Tell me about yourself.',
        () => [
          'Bobby: Born and raised in this valley. My pa farmed this land, and his pa before him.',
          'Bobby: Grew a pumpkin the size of a wheelbarrow once. Blue ribbon. Picture’s on my nightstand.',
          'Bobby: Had a dog named Biscuit. Best farm dog in the valley. I still put her bed out every night.',
          'Bobby: Played banjo at every barn dance from here to Ironhold. Runner-up in the Harvest Fair volleyball, too. Don’t laugh.',
        ],
      ],
    ],
  },
  farm: {
    n: 'Homestead',
    qs: [
      ['What should I plant right now?', bobPlantAdvice],
      [
        'How do I keep my crops alive?',
        () => [
          'Bobby: Crops grow a day for every day they’re watered. Rain counts.',
          'Bobby: Build the well and it waters every plot each morning, even while you’re off adventuring.',
          'Bobby: Every crop has its season. When the season turns, anything still growing withers. Plan your planting so it’s picked in time.',
          'Bobby: Without a scarecrow, crows will eat a crop now and then. 800 gold puts a stop to that.',
          'Bobby: The greenhouse waters nothing on its own. Get the greenhouse well with it.',
        ],
      ],
      [
        'Which animals are worth buying?',
        () => [
          'Bobby: Chickens. 800 each, and every hen lays three eggs a day. At 45 G an egg she pays herself off in about six days.',
          'Bobby: Cows cost 3,000 and give a jug of milk a day, 160 G. Takes about three weeks to pay back, then it’s all profit.',
          'Bobby: Sheep are 2,500 and give wool every other day, 260 G a bale. Same as a cow, give or take.',
          'Bobby: The coop holds 100 hens (2,000 to build). The barn holds 100 cows and 100 sheep (6,000).',
        ],
      ],
      [
        'How do the rabbits and harpies work?',
        () => [
          'Bobby: Start either one with a breeding pair. They multiply every morning, up to the number of breeders you tell me to keep.',
          'Bobby: The extras go to the larder: Hare Haunch from the rabbitry, Harpy Wing from the aviary. Your diners cook with both.',
          'Bobby: Set how many breeders to keep at the sign by each building. More breeders, more meat, but the hutches and cages only hold so many.',
        ],
      ],
      [
        'What about brewing and wine?',
        () => [
          'Bobby: The brewery makes Ale from barley and hops, or Mead from honey. The winery makes Wine from grapes, or Cider from apples.',
          'Bobby: Bees make honey every day except in winter. Orchard trees fruit in their own season once they’re grown.',
          'Bobby: Grapevines bear in summer and fall, double in the fall. Drinks are worth a good deal more than the fruit that goes in.',
        ],
      ],
      [
        'How do I make the most gold?',
        () => [
          'Bobby: Raw goods are fine. Drop ’em in the shipping bin and I’ll pay you out.',
          'Bobby: But food’s worth more cooked. Keep your diners stocked from the larder and let the cooks turn it into plates.',
          'Bobby: If I were spending, I’d go well and scarecrow first, then a coop full of hens, then clear more field.',
          'Bobby: Then save up for the greenhouse. 288 beds, any seed, any season. That’s where the real money is.',
          'Bobby: And check the Larder in your ledger. It shows what’s coming in, what the diners are eating, and what’s running short.',
        ],
      ],
    ],
  },
  poker: {
    n: 'Hold ’em',
    qs: [
      [
        'How does a hand work?',
        () => [
          'Bobby: Everybody gets two cards face down. Those are yours alone.',
          'Bobby: The two players left of the dealer put in the blinds, a small one and a big one, so there’s something to play for.',
          'Bobby: Then a round of betting. Then three cards face up in the middle (the flop), betting, one more (the turn), betting, and a last one (the river), and a final round.',
          'Bobby: Make your best five cards from your two and the five in the middle. Best hand still in at the end takes the pot. Or bet so big everyone else folds.',
        ],
      ],
      [
        'What beats what?',
        () => [
          'Bobby: From the top: straight flush, four of a kind, full house, flush, straight.',
          'Bobby: Then three of a kind, two pair, one pair, and plain high card.',
          'Bobby: A flush is five of a suit. A straight is five in a row. Ace can be high or low.',
        ],
      ],
      [
        'Which hands should I play?',
        () => [
          'Bobby: Big pairs and big aces are gold: aces, kings, queens, ace-king. Raise with those.',
          'Bobby: Middle pairs and suited cards in a row (like 8 and 9 of hearts) are worth a look when it’s cheap.',
          'Bobby: Junk like 7-2 or 9-3? Fold it and eat a pretzel. Most hands you should fold.',
          'Bobby: Being last to act is a big edge. You can play a few more hands when you’re on the dealer button.',
        ],
      ],
      [
        'When do I call or fold?',
        () => [
          'Bobby: Think pot odds. If it costs 50 to call into a pot of 150, you’re paying 50 to win 200. That’s one in four.',
          'Bobby: So call if you’ll win more often than one time in four. If you won’t, fold, no shame in it.',
          'Bobby: With a strong hand, bet. Make the others pay to see more cards.',
        ],
      ],
      [
        'How do I beat your friends?',
        () => [
          'Bobby: Billy calls with anything, so never bluff him. Bet your good hands big.',
          'Bobby: Josh raises a lot, so trap him: check your monster and let him bet it for you.',
          'Bobby: Darin folds everything but the good stuff. Steal his blinds, and fold when he fights back.',
          'Bobby: Jason bluffs. Call him down with a decent pair.',
          'Bobby: And me? I play it straight. Mostly.',
        ],
      ],
    ],
  },
  chess: {
    n: 'Chess',
    qs: [
      [
        'How do the pieces move?',
        () => [
          'Bobby: Pawns step forward one, or two from their first square, and take one square diagonally.',
          'Bobby: Knights jump in an L, two one way and one across, right over anything in the way.',
          'Bobby: Bishops slide diagonally, rooks slide straight, and the queen does both.',
          'Bobby: The king steps one square any way. Lose him (checkmate) and that’s the game.',
        ],
      ],
      [
        'Any opening advice?',
        () => [
          'Bobby: Put a pawn in the middle first: e4 or d4.',
          'Bobby: Bring the knights and bishops out early, before the rooks and queen.',
          'Bobby: Castle in the first ten moves or so. Tucks the king away and wakes up a rook.',
          'Bobby: Don’t go hunting with your queen early. She just gets chased around.',
        ],
      ],
      [
        'How do I stop losing pieces?',
        () => [
          'Bobby: Before every move, ask: what did their last move attack? Then: what does my move leave undefended?',
          'Bobby: Count it out. If a piece is attacked twice and defended once, it’s lost.',
          'Bobby: When you’re ahead in pieces, trade. When you’re behind, keep it tangled.',
          'Bobby: Rough values: pawn 1, knight 3, bishop 3, rook 5, queen 9.',
        ],
      ],
      [
        'How do I checkmate?',
        () => [
          'Bobby: Checkmate is when the king is attacked and has no safe square to go to.',
          'Bobby: With a queen, push their king to the edge one row at a time, and bring your own king up to help.',
          'Bobby: Watch for the back-rank mate: a king stuck behind its own pawns, and a rook slides in.',
          'Bobby: Careful not to stalemate them, though. No legal moves but not in check is a draw.',
        ],
      ],
      [
        'What are the special moves?',
        () => [
          'Bobby: Castling: king hops two squares toward a rook, and the rook jumps over to his other side. Neither one can have moved, and you can’t castle out of or through check.',
          'Bobby: En passant: if a pawn jumps two squares and lands beside yours, you can take it as if it had moved one. Only right away, though.',
          'Bobby: A pawn that reaches the far side becomes a queen. On my board it’s always a queen.',
        ],
      ],
      [
        'How tough are you to play?',
        () => [
          'Bobby: An easy game, I just look at what I can grab and sometimes miss what you’re up to.',
          'Bobby: A friendly game, I think about your reply, but now and then I nod off.',
          'Bobby: Playing to win? I take my time. You’ll have to earn it.',
        ],
      ],
    ],
  },
};
const BOB_GREET = () => {
  const L = [
    'Bobby: Well, pull up a chair. Not that one. Ha, I’m kidding, sit.',
    'Bobby: Nothing like a porch on a day like this.',
    'Bobby: Rest your feet a spell. What’s on your mind?',
  ];
  const g = (S.flags.chessLog || [])[0];
  if (g) {
    const t = [...(g.took || [])].sort((a, b) => (PCE_V[b.pc] || 0) - (PCE_V[a.pc] || 0))[0];
    if (t && PCE_V[t.pc] >= 3)
      L.push(`Bobby: Still thinking about that ${t.san} of yours. Took my ${CH_PN[t.pc]} clean off the board.`);
    if (g.open && g.open[0]) L.push(`Bobby: You and your ${g.open[0]} opening. I’m ready for it next time.`);
    if (!g.castled) L.push('Bobby: Next game, castle that king of yours. Promise me.');
    if (g.res === 'w') L.push('Bobby: I’ve been studying since you beat me. Watch out.');
  }
  L.push(
    `Bobby: Josh was by earlier bragging about some pot he won. Next poker night’s ${bobNextPoker()}.`,
    'Bobby: Billy called me last night to ask if a flush beats a straight. It does. He still called.',
    'Bobby: Darin swears he’s going to play looser next poker night. He won’t.',
    'Bobby: Jason tried to bluff the mailman yesterday. Didn’t work either.'
  );
  if (pkDay()) L.push('Bobby: Poker night tonight! Bring your gold.');
  return pick(L);
};

// #endregion
// #region the chat screen
/* ---- the chat screen ---- */
let BC = null;
function bobbyChat(sitting) {
  if (BC) return null;
  const fromChair = !!sitting;
  const w = document.createElement('div');
  w.id = 'bcOv';
  w.innerHTML = `<div class="bcp"><img alt="Bobby" src="${drawBobbyPortrait()}"><div class="bcn">Bobby</div></div>
   <div class="bcmain"><div class="bctabs" role="tablist">${Object.entries(BOB_TOPICS)
     .map(([k, t]) => `<button type="button" data-bt="${k}" aria-pressed="false">${t.n}</button>`)
     .join('')}</div>
   <div class="bcsay" aria-live="polite"></div><div class="bcqs"></div></div><button type="button" class="bcx">Back ↩</button>`;
  document.body.appendChild(w);
  BC = { w, topic: 'catch', lines: [BOB_GREET()], i: 0, sitting: fromChair, keep: { x: S.cpos.x, y: S.cpos.y } };
  S.bobChat = true;
  if (fromChair) {
    S.porchSit = true;
    S.cpos = { x: YOU_CHAIR[0] * CT + 8, y: (YOU_CHAIR[1] + 2) * CT + 8 };
    NPCS = MAPS.farm.npcs;
  }
  const place = () => {
    if (!BC) return;
    const r = cv.getBoundingClientRect();
    Object.assign(w.style, {
      left: r.left + 'px',
      top: r.top + r.height * 0.5 + 'px',
      width: r.width + 'px',
      height: r.height * 0.5 + 'px',
    });
  };
  place();
  BC.place = place;
  addEventListener('resize', place);
  w.addEventListener('click', e => {
    const t = e.target.closest('[data-bt]'),
      q = e.target.closest('[data-bq]');
    if (e.target.closest('.bcx')) {
      bcClose();
      return;
    }
    if (t) {
      BC.topic = t.dataset.bt;
      SND.fx('tick');
      bcDraw();
      return;
    }
    if (q) {
      const [, fn] = BOB_TOPICS[BC.topic].qs[+q.dataset.bq];
      BC.lines = fn();
      BC.i = 0;
      BC.asked = q.dataset.bq;
      SND.fx('confirm');
      bcDraw();
      return;
    }
    if (e.target.closest('.bcsay') && BC.i < BC.lines.length - 1) {
      BC.i++;
      SND.fx('tick');
      bcDraw();
    }
  });
  SND.fx('confirm');
  bcDraw();
  renderMenu();
  return null;
}
function bcDraw() {
  const B = BC,
    w = B.w;
  B.place();
  w.querySelectorAll('[data-bt]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bt === B.topic)));
  const ln = B.lines[B.i] || '',
    more = B.i < B.lines.length - 1;
  w.querySelector('.bcsay').innerHTML =
    `${esc(ln.replace(/^Bobby: /, ''))}${more ? ` <span class="bcmore">▸ tap for more (${B.i + 1}/${B.lines.length})</span>` : ''}`;
  w.querySelector('.bcqs').innerHTML = BOB_TOPICS[B.topic].qs
    .map(([q], i) => `<button type="button" data-bq="${i}">${esc(q)}</button>`)
    .join('');
}
function bcClose() {
  if (!BC) return;
  const B = BC;
  B.w.remove();
  removeEventListener('resize', B.place);
  BC = null;
  S.bobChat = false;
  if (B.sitting) {
    S.porchSit = false;
    NPCS = MAPS.farm.npcs;
    S.cpos = { x: YOU_CHAIR[0] * CT + 8, y: (YOU_CHAIR[1] + 1) * CT + 8 };
    S.world.face = 0;
  }
  say(
    pick(['Bobby: Come sit anytime.', 'Bobby: Don’t be a stranger.', 'Bobby: Go on, the fields won’t tend themselves.'])
  );
  renderMenu();
}
// #endregion
// #region time holds still while you chat; the hero is drawn in the chair instead of…
/* time holds still while you chat; the hero is drawn in the chair instead of standing */
{
  layer('tickClock', 'any@10183', function (tk11, dt) {
    if (S.bobChat) return;
    return tk11(dt);
  });
}
window.addEventListener(
  'keydown',
  e => {
    if (!BC) return;
    if (e.code === 'Escape') bcClose();
    else if ((e.code === 'Space' || e.code === 'Enter') && BC.i < BC.lines.length - 1) {
      BC.i++;
      bcDraw();
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true
);
window.addEventListener(
  'keyup',
  e => {
    if (BC) e.stopImmediatePropagation();
  },
  true
);
// #endregion
