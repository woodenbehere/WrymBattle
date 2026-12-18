/* v3.130: four fish-breeding ponds where the animal pen used to be. Stock a pond with a pair of any fish you've caught;
   they breed every morning (up to 30), and anything over six breeders is netted into the larder for your diners' runners. */
const POND_RECTS = [
    [16, 14, 18, 15],
    [21, 14, 23, 15],
    [16, 17, 18, 18],
    [21, 17, 23, 18],
  ],
  POND_CAP = 30,
  POND_KEEP = 15,
  POND_R = 2 / 3;
C_BLOCK.add('ƥ');
function ponds() {
  const F = farm();
  if (!F.ponds) F.ponds = [0, 1, 2, 3].map(() => ({ fish: null, n: 0, auto: true }));
  return F.ponds;
}
const pondIx = (tx, ty) => POND_RECTS.findIndex(P => tx >= P[0] && tx <= P[2] && ty >= P[1] && ty <= P[3]);
// #region the pond the hero is facing, or else any pond right beside them (so it shows…
/* the pond the hero is facing, or else any pond right beside them (so it shows in the action menu) */
function pondNear() {
  if (!(IM && IM.id === 'farm') || !S.cpos) return -1;
  const x = Math.floor(S.cpos.x / CT),
    y = Math.floor(S.cpos.y / CT),
    D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[S.face] || [0, 1];
  const f = pondIx(x + D[0], y + D[1]);
  if (f >= 0) return f;
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const i = pondIx(x + dx, y + dy);
    if (i >= 0) return i;
  }
  return -1;
}
hook(
  'farmDay',
  'v3.8: the pond the hero is facing, or else any pond…',
  fd0 =>
    function (k, last) {
      const r = fd0(k, last);
      try {
        const F = farm(),
          L = larder();
        for (const p of ponds()) {
          if (!p.fish || p.n < 2) continue;
          /* v3.134.1: logistic growth, x' = x + r·x·(1 − x/K): fast while the pond is sparse, slowing as it fills to capacity K */
          let x = p.x != null ? p.x : p.n;
          x += POND_R * x * (1 - x / POND_CAP);
          p.x = x;
          p.n = Math.min(POND_CAP, Math.round(x));
          /* v3.134.2: net down to half capacity each morning, where the S-curve grows fastest: r·K/4 = 5 fish a day per pond */
          if (p.auto && x >= POND_KEEP + 1) {
            const q = Math.floor(x - POND_KEEP + 1e-9);
            p.x = x - q;
            p.n = Math.round(p.x);
            L[p.fish] = (L[p.fish] || 0) + q;
            p.got = (p.got || 0) + q;
            if (last) {
              F.news = F.news || [];
              F.news.push(`I netted ${q} ${FISHD[p.fish].name} from the ponds into the larder.`);
            }
          }
          /* v3.134.3: frogs share every stocked pond and follow the same S-curve, so the ponds give frog legs as well (5 a day each) */
          {
            let y = p.fx != null ? p.fx : 2;
            y += POND_R * y * (1 - y / POND_CAP);
            p.fx = y;
            p.frogs = Math.min(POND_CAP, Math.round(y));
            if (p.auto && y >= POND_KEEP + 1) {
              const q = Math.floor(y - POND_KEEP + 1e-9);
              p.fx = y - q;
              p.frogs = Math.round(p.fx);
              L.m_frog = (L.m_frog || 0) + q;
              p.gotf = (p.gotf || 0) + q;
              if (last) {
                F.news = F.news || [];
                F.news.push(`I caught ${q} frogs in the ponds: ${q} Frog Legs into the larder.`);
              }
            }
          }
        }
      } catch (e) {
        errNote(e, 6);
      }
      return r;
    }
);
function pondRefresh() {
  if (IM && IM.id === 'farm' && S.scene === 'castle') {
    drawCastleTex();
    renderMenu();
  }
}
async function pondMenu(i) {
  const p = ponds()[i],
    nm = ['North-west', 'North-east', 'South-west', 'South-east'][i] + ' pond';
  if (!p.fish) {
    const B = carried(),
      L = larder(),
      have = Object.keys(FISHD)
        .map(id => [id, (B[id] || 0) + (L[id] || 0)])
        .filter(x => x[1] >= 2)
        .sort((a, b) => FISHD[a[0]].name.localeCompare(FISHD[b[0]].name));
    if (!have.length)
      return showDialog([
        `${nm}: clean water, no fish. Bring a pair of any fish you’ve caught (in your basket, pack or the larder) to start breeding them here.`,
      ]);
    const opts = have.slice(0, 7).map(([id, n]) => `${FISHD[id].name} (have ${n})`);
    const c = await askChoice(`${nm}: which fish should breed here? A pair goes in.`, [...opts, 'Not now']);
    if (c == null || c >= opts.length) return;
    const id = have[c][0];
    let need = 2 - takeCarried(id, 2);
    if (need > 0) {
      const t = Math.min(need, L[id] || 0);
      L[id] -= t;
      if (!L[id]) delete L[id];
    }
    Object.assign(p, { fish: id, n: 2, x: 2, fx: p.fx || 2, frogs: p.frogs || 2, auto: p.auto !== false, got: 0 });
    pondRefresh();
    return showDialog([`A pair of ${FISHD[id].name} slips into the ${nm.toLowerCase()}. They’ll breed every morning.`]);
  }
  const fn = FISHD[p.fish].name,
    spare = Math.max(0, p.n - 2),
    fspare = Math.max(0, (p.frogs || 0) - 2);
  const c = await askChoice(
    `${nm} · ${fn} ×${p.n} of ${POND_CAP}. They breed each morning, quickly while the pond is sparse and slower as it fills${p.auto ? `; once it reaches ${POND_KEEP}, Bobby nets the day’s growth into the larder every morning (about 5 a day)` : ''}.${p.got ? ` ${p.got} sent to the larder so far.` : ''} Frogs ×${p.frogs || 0}${p.gotf ? ` (${p.gotf} Frog Legs sent)` : ''}.`,
    [
      spare || fspare ? `Net ${spare} fish and ${fspare} frogs into the larder (keep pairs)` : 'Too few to net yet',
      p.auto ? 'Stop daily netting (let it fill)' : `Net the daily growth (about 5 a day)`,
      'Empty the pond (release them)',
      'Done',
    ]
  );
  if (c === 0 && (spare || fspare)) {
    const L = larder();
    if (spare) {
      L[p.fish] = (L[p.fish] || 0) + spare;
      p.n = 2;
      p.x = 2;
      p.got = (p.got || 0) + spare;
    }
    if (fspare) {
      L.m_frog = (L.m_frog || 0) + fspare;
      p.frogs = 2;
      p.fx = 2;
      p.gotf = (p.gotf || 0) + fspare;
    }
    pondRefresh();
    return showDialog([
      `You net ${spare} ${fn} and ${fspare} frogs (Frog Legs) into the larder. A breeding pair of each stays behind.`,
    ]);
  }
  if (c === 1) {
    p.auto = !p.auto;
    return showDialog([
      p.auto
        ? `Once the pond holds ${POND_KEEP} ${fn}, Bobby will net each day’s new fish into the larder, about 5 a day, keeping it at half full where they breed fastest.`
        : 'The fish will be left to fill the pond.',
    ]);
  }
  if (c === 2) {
    const ok = await askChoice(`Release all ${p.n} ${fn}?`, ['Release them', 'Keep them']);
    if (ok === 0) {
      p.fish = null;
      p.n = 0;
      p.x = 0;
      p.fx = null;
      p.frogs = 0;
      pondRefresh();
      return showDialog(['The pond is empty and ready for new fish.']);
    }
  }
}
{
  layer('interact', 'farm@4243', function (ia4, tx, ty) {
    if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'ƥ') {
      const i = pondIx(tx, ty);
      if (i >= 0) return pondMenu(i);
    }
    return ia4(tx, ty);
  });
}
hook(
  'drawExtraTile',
  'v3.8: the pond the hero is facing, or else any pond…',
  de5 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && IM.id === 'farm' && t === 'ƥ')) return de5(t, tx, ty, f, ch);
      const i = pondIx(tx, ty),
        P = POND_RECTS[i],
        p = S.flags.farm ? ponds()[i] : {},
        L = tx === P[0],
        R = tx === P[2],
        T = ty === P[1],
        Bm = ty === P[3];
      f('#48a838', 0, 0, 16, 16);
      f('#2a5aa8', 0, 0, 16, 16);
      for (let k = 0; k < 3; k++) f('#3a72c0', ((tx * 5 + ty * 3 + k * 7) % 12) + 1, 3 + k * 4, 4, 1);
      const rim = '#8a8a9a',
        rim2 = '#b0b0be';
      if (T) {
        f(rim, 0, 0, 16, 3);
        f(rim2, 0, 0, 16, 1);
      }
      if (Bm) {
        f(rim, 0, 13, 16, 3);
        f('#6a6a7a', 0, 15, 16, 1);
      }
      if (L) {
        f(rim, 0, 0, 3, 16);
        f(rim2, 0, 0, 1, 16);
      }
      if (R) {
        f(rim, 13, 0, 3, 16);
        f('#6a6a7a', 15, 0, 1, 16);
      }
      if ((tx + ty * 2) % 5 === 0) {
        f('#3a8a2a', 7, 6, 5, 4);
        f('#2a6a1e', 9, 6, 1, 2);
        if (p && p.frogs > 0) {
          f('#5ab83a', 8, 5, 3, 2);
          f('#3a8a2a', 7, 6, 1, 1);
          f('#3a8a2a', 11, 6, 1, 1);
          f('#1b1012', 8, 5, 1, 1);
          f('#1b1012', 10, 5, 1, 1);
        } else if (tx % 2) f('#f0a0c0', 8, 7, 2, 2);
      }
      if (p && p.fish) {
        const F = FISHD[p.fish],
          cells = (P[2] - P[0] + 1) * (P[3] - P[1] + 1),
          idx = (ty - P[1]) * (P[2] - P[0] + 1) + (tx - P[0]),
          show = Math.min(12, Math.ceil(p.n / 2.5));
        for (let s = idx; s < show; s += cells) {
          const x = 3 + ((s * 7 + tx) % 8),
            y = 4 + ((s * 5 + ty) % 7),
            dir = (s + tx) % 2;
          f(F.col || '#e8a040', x, y, 5, 2);
          f(F.belly || '#ffffff', x + 1, y + 1, 3, 1);
          f(F.col || '#e8a040', dir ? x - 2 : x + 5, y, 2, 2);
          f('#1b1012', dir ? x + 4 : x, y, 1, 1);
        }
      }
    }
);
// #endregion
