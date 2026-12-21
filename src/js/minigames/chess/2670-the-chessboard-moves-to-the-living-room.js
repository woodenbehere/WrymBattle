/* ================= v3.223: the chessboard moves to the living room — Bobby spends his evenings there, and walks to bed at bedtime ================= */
const LR_CHESS = [7, 11],
  LR_BOB = [7, 10],
  BOB_BED = [31, 1],
  FH_DOOR = [6, 14];
let FH_WALK = null;
{
  const M = MAPS.farmhouse,
    fb = M.build;
  M.build = function () {
    const g = fb.call(this);
    if (g[5][25] === 'ɮ') g[5][25] = 'ʊ';
    g[LR_CHESS[1]][LR_CHESS[0]] = 'ɮ';
    /* v3.229.3: a chair on each side of the board */ if ('.uʊ'.includes(g[10][7])) g[10][7] = 'ι';
    if ('.uʊ'.includes(g[12][7])) g[12][7] = 'ο';
    return g;
  };
}
const lrBobTalk = () => [
  pick([
    'Bobby: Evenin’. Board’s set up whenever you want a game.',
    'Bobby: Pull up a chair. Not that one, that one’s mine.',
    'Bobby: Chores are done. Nothing left but a game of chess and a warm fire.',
    'Bobby: My pa taught me on that very board. Fancy a game?',
    'Bobby: Biscuit used to curl up right here by the couch. Best dog in the valley.',
  ]),
];
{
  const M = MAPS.farmhouse,
    d = Object.getOwnPropertyDescriptor(M, 'npcs');
  Object.defineProperty(M, 'npcs', {
    configurable: true,
    get() {
      let L = d.get.call(this);
      if (FH_WALK) return [...L.filter(n => n.spr !== 'bobby'), FH_WALK.n];
      for (const n of L)
        if (n.spr === 'bobby' && !n.sleep && !n._lr) {
          n._lr = 1;
          n.x = LR_BOB[0];
          n.y = LR_BOB[1];
          n.face = 1;
          n.sit = true;
          n.talk = lrBobTalk;
        }
      return L;
    },
  });
}
function fhWalk(from, to, last, done) {
  const p = horsePath(from[0], from[1], to[0], to[1]);
  if (!p) return false;
  if (last) p.push(last);
  FH_WALK = {
    n: {
      x: from[0],
      y: from[1],
      spr: 'bobby',
      ox: 0,
      oy: 0,
      talk: () => [
        bobbyAsleep()
          ? 'Bobby: Gettin’ late. Night, partner. Don’t let the bedbugs bite.'
          : 'Bobby: Evenin’! Let me get my boots off and I’ll be right there.',
      ],
    },
    path: p,
    done,
  };
  NPCS = MAPS.farmhouse.npcs;
  return true;
}
hook(
  'wanderNPCs',
  'v3.223: the chessboard moves to the living room',
  wn =>
    function (dt) {
      wn(dt);
      const W = FH_WALK;
      if (!W) return;
      const n = W.n;
      if (!IM || IM.id !== 'farmhouse' || S.scene !== 'castle') {
        FH_WALK = null;
        return;
      }
      if (!NPCS.includes(n)) NPCS = MAPS.farmhouse.npcs;
      if (n.ox || n.oy) return;
      const nx = W.path[0];
      if (!nx) {
        FH_WALK = null;
        NPCS = MAPS.farmhouse.npcs;
        W.done && W.done();
        return;
      }
      const p = S.cpos;
      if (Math.floor(p.x / CT) === nx[0] && Math.floor(p.y / CT) === nx[1]) return;
      W.path.shift();
      const dx = nx[0] - n.x,
        dy = nx[1] - n.y;
      n.x = nx[0];
      n.y = nx[1];
      n.ox = -dx * CT;
      n.oy = -dy * CT;
      if (dx) n.face = dx;
      n.dir = dy < 0 ? 'b' : dy > 0 ? 'f' : 's';
    }
);
// #region while you're in the house: Bobby comes in the front door and heads for the…
/* while you're in the house: Bobby comes in the front door and heads for the living room, and at bedtime walks back through the house to bed */
{
  let st = null;
  every(
    500,
    () => {
      if (!S || !IM || S.scene !== 'castle' || IM.id !== 'farmhouse') {
        st = null;
        return;
      }
      const k = bobbyIn() ? (bobbyAsleep() ? 'z' : 'in') : 'out';
      if (st === null || k === st) {
        st = k;
        return;
      }
      const was = st;
      st = k;
      if (was === 'in' && k === 'z') {
        if (
          fhWalk(LR_BOB, [BOB_BED[0], BOB_BED[1] + 1], BOB_BED, () =>
            say('Bobby kicks off his boots and climbs under the quilt.')
          )
        )
          say('Bobby stretches and yawns. “That’s me. Night, all.”');
      } else if (was === 'out' && k === 'in') {
        if (fhWalk(FH_DOOR, [6, 10], LR_BOB, () => {}))
          try {
            SND.fx('door');
          } catch (e) {
            errNote(e, 120);
          }
      } else if (was === 'z' && k === 'out') {
        if (
          fhWalk(BOB_BED, FH_DOOR, null, () => {
            try {
              SND.fx('door');
            } catch (e) {
              errNote(e, 121);
            }
            say('Bobby heads out to his chair on the porch.');
          })
        )
          say('Bobby throws off the quilt and pulls on his boots. “Mornin’! Coffee on the porch.”');
      }
    },
    'Bobby to bed (chess room)'
  );
}
// #endregion
