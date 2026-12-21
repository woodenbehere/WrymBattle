/* ================= v3.253: everyone has something to say — villagers with their own MBTI personality, names and lines; what the town thinks of the heroes; the party chatting around town; watching Morrow play chess ================= */
PTY_LINES.thief.item = [
  'The shopkeeper’s mother is feeling better! I brought her soup. Don’t look at me like that, I paid for the soup.',
  'I’m helping with the stock count. Well, I’m talking while they count. It’s a team effort.',
  'Everybody in here has a story. Ask the shopkeeper about the goat. No, really, ask.',
];
const MBTI_TYPES = [
  'INTJ',
  'INTP',
  'ENTJ',
  'ENTP',
  'INFJ',
  'INFP',
  'ENFJ',
  'ENFP',
  'ISTJ',
  'ISFJ',
  'ESTJ',
  'ESFJ',
  'ISTP',
  'ISFP',
  'ESTP',
  'ESFP',
];
// #region MBTI_LINES: see ../../data/3140-mbti-lines.js
/* MBTI_LINES: see ../../data/3140-mbti-lines.js */
// #endregion
// #region VIL_TOWN_LINES: see ../../data/3130-vil-town-lines.js
/* VIL_TOWN_LINES: see ../../data/3130-vil-town-lines.js */
// #endregion
// #region VIL_JOB_LINES: see ../../data/3120-vil-job-lines.js
/* VIL_JOB_LINES: see ../../data/3120-vil-job-lines.js */
const VIL_JOB = id => {
  id = String(id || '');
  if (/farmer/.test(id)) return 'farmer';
  if (/granny|elder/.test(id)) return 'granny';
  if (/girl|kid/.test(id)) return 'girl';
  if (/sweeper/.test(id)) return 'sweeper';
  if (/vendor/.test(id)) return 'vendor';
  if (/sailor|angler/.test(id)) return 'sailor';
  if (/fisher/.test(id)) return 'fisher';
  if (/miner/.test(id)) return 'miner';
  if (/dwarf/.test(id)) return 'dwarf';
  if (/bwiz|black/.test(id)) return 'bwiz';
  if (/mag|sorc|wiz|apprentice/.test(id)) return 'mage';
  if (/harbor|net|diver/.test(id)) return 'sea';
  return 'any';
};
const VIL_NAMES = {
  any: [
    'Marta',
    'Wim',
    'Hilde',
    'Oskar',
    'Bree',
    'Tobin',
    'Ada',
    'Fenn',
    'Greta',
    'Joss',
    'Mira',
    'Pell',
    'Ruth',
    'Corin',
    'Liesel',
    'Abel',
    'Nell',
    'Bram',
    'Ivy',
    'Otto',
    'Sela',
    'Dunstan',
    'Rosa',
    'Hal',
    'Enid',
    'Piet',
    'Lotte',
    'Ansel',
    'Wren',
    'Gil',
  ],
  dwarf: ['Thrain', 'Brunhild', 'Durik', 'Helga', 'Gimra', 'Borin', 'Kelda', 'Orrin'],
  bwiz: ['Nocturne', 'Vesper', 'Umbriel', 'Corvin', 'Sable', 'Mordant', 'Eventide', 'Hush'],
  mage: ['Aurelio', 'Isadora', 'Thessaly', 'Quillon', 'Merriam', 'Pryce', 'Selwyn', 'Orla'],
};
function vilHash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
// #endregion
// #region each villager keeps one personality for good: picked at random the first…
/* each villager keeps one personality for good: picked at random the first time you meet, then saved */
function vilPersona(key, sprId) {
  const V = S.flags.vil || (S.flags.vil = {});
  let P = V[key];
  const job = VIL_JOB(sprId),
    h = vilHash(key);
  if (!P) {
    P = V[key] = { t: MBTI_TYPES[Math.floor(Math.random() * 16)], k: 0 };
    try {
      saveGame();
    } catch (e) {
      errNote(e, 'f3150');
    }
  }
  const pool =
    VIL_NAMES[job === 'dwarf' || job === 'miner' ? 'dwarf' : job === 'bwiz' ? 'bwiz' : job === 'mage' ? 'mage' : 'any'];
  return { key, t: P.t, job, name: pool[h % pool.length], h, rec: P };
}
// #endregion
// #region their own four things to say: two from their nature, one about their town,…
/* their own four things to say: two from their nature, one about their town, one about their work */
function vilOwnLines(P, town) {
  const M = MBTI_LINES[P.t],
    T = VIL_TOWN_LINES[town] || VIL_TOWN_LINES.village,
    J = VIL_JOB_LINES[P.job] || VIL_JOB_LINES.any,
    h = P.h;
  const a = h % 4,
    b = (a + 1 + ((h >> 3) % 3)) % 4;
  return [M[a], T[(h >> 5) % T.length], M[b], J[(h >> 7) % J.length]];
}
// #endregion
// #region what the town makes of the heroes: each line fits the villager's own type…
/* what the town makes of the heroes: each line fits the villager's own type and what that hero has been up to */
// #endregion
// #region HERO_TALK: see ../../data/3110-hero-talk.js
/* HERO_TALK: see ../../data/3110-hero-talk.js */
const HERO_SAME = { fighter: 'ENTP', white: 'INTJ', black: 'INTP', thief: 'ESFJ', summoner: 'ESTJ' };
function vilHeroLine(P) {
  const hs = (S.heroes || []).filter(h => HERO_TALK[h.key]);
  if (!hs.length) return null;
  const h = hs[Math.floor(Math.random() * hs.length)],
    T = HERO_TALK[h.key];
  if (P.t === HERO_SAME[h.key] && Math.random() < 0.5)
    return `${h.name}? Oh, we get on famously. ${pick(['Same way of thinking, I suppose.', 'Like looking in a mirror, only with better armour.', 'We finish each other’s sentences. It annoys everyone.'])}`;
  const opts = [];
  for (const L of P.t) if (T[L]) opts.push(...T[L]);
  return pick(opts).replace(/%n/g, h.name);
}
function vilSay(P, town) {
  const own = vilOwnLines(P, town),
    i = P.rec.k % own.length,
    nm = P.label || P.name;
  P.rec.k++;
  const lines = [`${nm} (${P.t}): ${own[i]}`];
  if (Math.random() < 0.55) {
    const hl = vilHeroLine(P);
    if (hl) lines.push(`${nm}: ${hl}`);
  }
  return lines;
}
// #endregion
// #region street folk: every one of them talks, with their own personality;…
/* street folk: every one of them talks, with their own personality; quest-givers keep their own words, and share the rest on every other chat */
hook(
  'stFolk',
  'v3.253: street folk: every one of them talks, with…',
  sf =>
    function () {
      const L = sf.apply(this, arguments);
      try {
        const sc = ST.scene,
          town = ST_SCENES[sc] && ST_SCENES[sc].town;
        if (!town) return L;
        /* the key is each person's place in the street's full list (ST.folk), which doesn't change when some go home */
        const all = (ST.folk && ST.folk[sc]) || L;
        L.forEach((f, i) => {
          if (f.pty || f._vt) return;
          f._vt = 1;
          const k = all.indexOf(f),
            t0 = f.talk,
            P = vilPersona(town + '|' + sc + '|' + (k >= 0 ? k : i), f.sp && f.sp.id);
          f.persona = P;
          f.talk = () => {
            f._tc = (f._tc || 0) + 1;
            if (f.npc && t0 && f._tc % 2 === 1) {
              const r = t0();
              if (r) {
                const m = Array.isArray(r) && /^([^:]{1,24}):/.exec(r[0] || '');
                if (m && !P.label) P.label = m[1];
                return r;
              }
            }
            return vilSay(P, town);
          };
        });
      } catch (e) {
        errNote(e, 'vil1');
      }
      return L;
    }
);
// #endregion
// #region indoors: anybody without words gets some, and shopkeepers have opinions…
/* indoors: anybody without words gets some, and shopkeepers have opinions about the heroes in their shop */
layer('interact', 'vil-any', function (next, tx, ty) {
  const n = npcAt(tx, ty);
  if (n && typeof n.talk !== 'function' && !n.mon && IM) {
    const town = vilTownOf(IM.id) || 'village',
      P = vilPersona(IM.id + '|' + n.x + ',' + n.y + '|' + (n.spr || ''), n.spr);
    return showDialog(vilSay(P, town));
  }
  return next(tx, ty);
});
function vilTownOf(id) {
  if (!id) return null;
  if (STOWNS[id]) return id;
  if (id === 'chapel') return 'coralhaven';
  let m = /^(?:shop|diner|tg)_([a-z]+)/.exec(id);
  if (m) return m[1];
  const M = MAPS[id];
  return M && M.parent && STOWNS[M.parent] ? M.parent : null;
}
// #endregion
// #region KEEP_TALK: see ../../data/3100-keep-talk.js
/* KEEP_TALK: see ../../data/3100-keep-talk.js */
for (const id of Object.keys(MAPS)) {
  const M = MAPS[id];
  if (!/^shop_/.test(id) || !M.shopKind) continue;
  const d = Object.getOwnPropertyDescriptor(M, 'npcs');
  let base = null;
  try {
    base = M.npcs;
  } catch (e) {
    errNote(e, 'f3150');
  }
  const keeper = (Array.isArray(base) ? base : []).find(n => n && !n.pty && typeof n.talk === 'function');
  if (!keeper || keeper._kt) continue;
  keeper._kt = 1;
  const t0 = keeper.talk;
  keeper.talk = function () {
    try {
      const K = KEEP_TALK[M.shopKind] || {},
        here = ptyFor(id)
          .map(n => S.heroes.find(h => h.key === n.pty))
          .filter(h => h && K[h.key]);
      if (here.length && Math.random() < 0.5) {
        const h = pick(here);
        showDialog([`Shopkeeper: ${pick(K[h.key])}`], () => {
          const r = t0.call(keeper);
          if (r) showDialog(r);
        });
        return null;
      }
    } catch (e) {
      errNote(e, 'vil2');
    }
    return t0.apply(this, arguments);
  };
}
// #endregion
// #region the party, chatting where they stand: a speech bubble for the hero, then…
/* ---- the party, chatting where they stand: a speech bubble for the hero, then whoever they're talking to answers ---- */
// #endregion
// #region PTY_BARK: see ../../data/3090-pty-bark.js
/* PTY_BARK: see ../../data/3090-pty-bark.js */
const PTY_SCR = new Map();
hook(
  'isoPerson',
  'v3.253: the party, chatting where they stand: a speech…',
  ip =>
    function (c, v, spr, X, Y, Z, o) {
      const r = ip.apply(this, arguments);
      try {
        if (spr && r) PTY_SCR.set(spr, { x: r[0], y: r[1] - 15 * (v.s || 1), t: S.t });
      } catch (e) {
        errNote(e, 'f3150');
      }
      return r;
    }
);
hook(
  'drawSprite',
  'v3.253: the party, chatting where they stand: a speech…',
  ds =>
    function (c, spr, x, y, o) {
      const r = ds.apply(this, arguments);
      try {
        if (spr && spr._pty && c === ctx) PTY_SCR.set(spr, { x, y: y - 17, t: S.t });
      } catch (e) {
        errNote(e, 'f3150');
      }
      return r;
    }
);
function barkBubble(c, x, y, txt) {
  const px = 15;
  c.save();
  c.font = FFONT(px);
  const w = Math.min(120, c.measureText(txt).width) + 6,
    h = 8,
    bx = Math.round(Math.max(2, Math.min(254 - w, x - w / 2))),
    by = Math.round(y - h - 4);
  c.fillStyle = '#1b1012';
  c.fillRect(bx - 1, by - 1, w + 2, h + 2);
  c.fillStyle = '#fbf6ea';
  c.fillRect(bx, by, w, h);
  c.beginPath();
  c.moveTo(x - 2, by + h);
  c.lineTo(x + 2, by + h);
  c.lineTo(x, by + h + 3);
  c.closePath();
  c.fillStyle = '#1b1012';
  c.fill();
  c.fillStyle = '#fbf6ea';
  c.fillRect(x - 1, by + h - 0.5, 2, 1.5);
  c.fillStyle = '#2a1c24';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(txt, bx + w / 2, by + h / 2 + 0.5, w - 4);
  c.restore();
}
function barkCtx(n) {
  if (!n) return null;
  const W = n.W || {};
  if (n.pty) {
    const sp = NPCSPR[n.spr],
      kind = IM && MAPS[IM.id] && MAPS[IM.id].shopKind;
    if (IM.id === 'farm') return 'farm';
    if (/_mm/.test(n.spr)) return 'mm';
    if (/^diner_/.test(IM.id)) return 'chess';
    if (IM.id === 'chapel') return 'pray';
    if (kind === 'dojo') return 'dojo';
    if (kind === 'weapon') return 'weapon';
    if (kind === 'armor') return 'armor';
    return 'item';
  }
  return null;
}
layer('castleRender', 'pty-barks', function (next) {
  const r = next();
  try {
    if (!S || S.dlg || S.scene !== 'castle' || !IM || S.flags.solo) return r;
    const c = ctx,
      t = S.t,
      now = S.t;
    const pairs = [];
    if (typeof stActive === 'function' && stActive()) {
      for (const f of ptyStreetFolk(ST.scene)) {
        const s = stScale(f.y);
        let best = null,
          bd = 46;
        for (const o of stFolk()) {
          if (o.pty) continue;
          const d = Math.abs(o.x - f.x) + Math.abs(o.y - f.y);
          if (d < bd) {
            bd = d;
            best = o;
          }
        }
        pairs.push({
          key: f.pty,
          ctx: f.W && f.W.act === 'mm' ? 'mm' : f.W && f.W.act === 'street' ? 'street' : 'street',
          a: { x: f.x, y: f.y - 17 * s },
          b: best ? { x: best.x, y: best.y - 17 * stScale(best.y) } : null,
          seed: f.x * 0.13,
        });
      }
    } else
      for (const n of NPCS || []) {
        if (!n.pty) continue;
        const sp = NPCSPR[n.spr],
          A = PTY_SCR.get(sp);
        if (!A || now - A.t > 0.2) continue;
        let best = null,
          bd = 4;
        for (const o of NPCS) {
          if (o === n || o.pty || !o.spr || o.mon) continue;
          const d = Math.abs(o.x - n.x) + Math.abs(o.y - n.y);
          if (d < bd) {
            bd = d;
            best = o;
          }
        }
        const B = best ? PTY_SCR.get(NPCSPR[best.spr]) : null;
        let cx = barkCtx(n);
        if (n.pty === 'white' && IM.id === 'farm') cx = 'archery';
        pairs.push({ key: n.pty, ctx: cx, a: A, b: B && now - B.t < 0.2 ? B : null, seed: n.x * 1.7 + n.y });
      }
    for (const P of pairs) {
      const L = (PTY_BARK[P.key] || {})[P.ctx] || (PTY_BARK[P.key] || {}).street;
      if (!L) continue;
      const per = 9,
        u = (t + P.seed) % per,
        i = Math.floor((t + P.seed) / per) % L.length,
        [ha, hb] = L[i];
      if (u < 3) barkBubble(c, P.a.x, P.a.y - (P.key === 'black' && IM && /^diner_/.test(IM.id) ? -2 : 0), ha);
      else if (u > 3.6 && u < 6.4 && P.b && hb) barkBubble(c, P.b.x, P.b.y, hb);
    }
  } catch (e) {
    errNote(e, 'vil3');
  }
  return r;
});
// #endregion
// #region watching Morrow play a regular: both sides play themselves; you just watch
/* ---- watching Morrow play a regular: both sides play themselves; you just watch ---- */
const MRW_WATCH_THINK = [
  'Morrow writes something on a napkin…',
  'Morrow stares at the board without blinking…',
  'Morrow mutters about probabilities…',
  'Morrow rests his chin on his hand…',
];
function mrwWatch(t) {
  const h = S.heroes.find(x => x.key === 'black'),
    O = DCH_OPP[t];
  if (!h || !O) return;
  CH_OPP = Object.assign({ t }, O);
  chStart(1);
  const H = CHG;
  if (!H) return;
  H.watch = true;
  H.lead = h;
  H.state = 'watch';
  H.pH = new Image();
  H.pH.src = drawPortrait(h);
  if (H.nm && H.nm[1]) H.nm[1].textContent = h.name;
  H.msg = `${h.name} plays White against ${O.n}. ${pick(['The cook stops pretending to wipe the table.', 'Someone pulls up a chair to watch.', 'Quiet, please.'])}`;
  const rb = H.wrap.querySelector('.chres');
  if (rb) rb.hidden = true;
  const step = () => {
    const G = CHG;
    if (!G || G !== H || G.over) return;
    if (G.G.turn === 'w' && G.state !== 'bobby') {
      G.state = 'you';
      const m = chBobby(G.G, Math.random() < 0.5 ? 2 : 1);
      if (m) {
        chPlay(m);
        if (!G.over && G.state === 'bobby') G.msg = pick(O.lines.think);
      }
    }
    if (!G.over && G.G.turn === 'w') G.msg = G.msg === 'Your move.' ? pick(MRW_WATCH_THINK) : G.msg;
    H.wt = setTimeout(step, 1300 + Math.random() * 900);
  };
  H.wt = setTimeout(step, 1600);
}
hook(
  'chTap',
  'v3.253: watching Morrow play a regular: both sides play…',
  ct =>
    function () {
      if (CHG && CHG.watch) return;
      return ct.apply(this, arguments);
    }
);
hook(
  'chFinish',
  'v3.253: watching Morrow play a regular: both sides play…',
  cf =>
    function (res, msg) {
      const H = CHG;
      if (!H || !H.watch) return cf.apply(this, arguments);
      const g0 = S.gil,
        c0 = JSON.stringify(S.flags.chessOpp || {}),
        b0 = JSON.stringify(S.flags.chess || {});
      const r = cf.apply(this, arguments);
      S.gil = g0;
      S.flags.chessOpp = JSON.parse(c0);
      S.flags.chess = JSON.parse(b0);
      const W = (S.flags.mrwVs = S.flags.mrwVs || { w: 0, l: 0, d: 0 });
      W[res] = (W[res] || 0) + 1;
      const nm = H.lead.name,
        on = H.opp ? H.opp.n : 'the regular';
      H.msg =
        (res === 'w'
          ? `Checkmate. ${nm} wins! ${on} shakes his hand and asks for a rematch.`
          : res === 'l'
            ? `Checkmate. ${on} beats ${nm}! ${nm} looks delighted: “I need to know how.”`
            : `A draw. ${nm} and ${on} nod at each other, satisfied.`) +
        ` (${nm} is ${W.w}–${W.l}${W.d ? `–${W.d}` : ''} at the diners.) Tap to finish.`;
      saveGame();
      return r;
    }
);
hook(
  'chEnd',
  'v3.253: watching Morrow play a regular: both sides play…',
  ce =>
    function (quit) {
      const H = CHG;
      if (H && H.wt) clearTimeout(H.wt);
      if (H && H.watch) {
        const sy = say;
        say = function () {};
        try {
          return ce.apply(this, arguments);
        } finally {
          say = sy;
        }
      }
      return ce.apply(this, arguments);
    }
);
hook(
  'chDraw',
  'v3.253: watching Morrow play a regular: both sides play…',
  cd =>
    function () {
      const r = cd.apply(this, arguments);
      const H = CHG;
      if (H && H.watch) {
        const e = H.wrap.querySelector('.vbsc');
        if (e && e.textContent !== 'Watching') e.textContent = 'Watching';
        H._sc = 'Watching';
      }
      return r;
    }
);
// #endregion
