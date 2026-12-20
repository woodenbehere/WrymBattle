/* ---------- v3.21: Gloamhollow, the sorcerers' city under the Storm Isles, and the Depths below it ---------- */
// #region spells for every magic user: Mana Siphon and Wall
/* spells for every magic user: Mana Siphon and Wall */
Object.assign(SK, {
  osmose: { name: 'Mana Siphon', mp: 0, t: 'enemy', d: 'Drain MP from an enemy' },
  wall: { name: 'Wall', mp: 24, t: 'party', d: 'Each ally reflects the next three spells back at the caster' },
});
for (const k of MAGES) {
  for (const s of ['osmose', 'wall']) {
    const id = s + '_' + k;
    SK[id] = SK[s];
    TOMES[id] = { who: k, price: s === 'osmose' ? 24000 : 32000, lv: s === 'osmose' ? 30 : 35, teach: s };
  }
}
function mpCost(h, sk) {
  if (typeof sk === 'string') sk = SK[sk];
  return h && h.eco && sk.mp > 1 ? 1 : sk.mp;
}
hook(
  'startBattle',
  'v3.21: spells for every magic user: Mana Siphon and Wall',
  sb7 =>
    function (k) {
      if (S && S.heroes) for (const h of S.heroes) h.wall = 0;
      return sb7(k);
    }
);
hook(
  'hurt',
  'v3.21: spells for every magic user: Mana Siphon and Wall',
  hu7 =>
    function (h, n, type, elem) {
      if (type === 'mag' && h.wall > 0 && !h.ko && !h.stone && S.scene === 'battle') {
        h.wall--;
        const d = S.dragon;
        for (let k = 0; k < 10; k++)
          part(h.x + rnd(-8, 8), h.y - rnd(0, 18), {
            vx: rnd(-60, -20),
            vy: rnd(-20, 20),
            life: 0.5,
            c: pick(['#b48cff', '#e8d8ff', '#86e0ff']),
          });
        addFx(380, (c, p) => {
          c.strokeStyle = `rgba(200,170,255,${1 - p})`;
          c.lineWidth = 1;
          c.beginPath();
          c.arc(h.x, h.y - 8, 8 + p * 6, 0, Math.PI * 2);
          c.stroke();
        });
        pop(h.x, h.y - 16, 'Reflect', 'heal');
        if (d && !d.dead) hitDragon(n * 0.8, elem || null);
        return;
      }
      return hu7(h, n, type, elem);
    }
);
{
  const dh5 = doHero4;
  doHero4 = async function (h, id, tg) {
    const d = S.dragon;
    if (id === 'osmose') {
      await castPose(h, '#b48cff', 300);
      for (let k = 0; k < 14; k++) {
        const t0 = k * 0.05;
        addFx(600, (c, p) => {
          const q = Math.max(0, Math.min(1, (p - t0) / 0.6));
          if (q <= 0 || q >= 1) return;
          c.fillStyle = '#c8a0ff';
          c.fillRect(
            Math.round(DX + (h.x - DX) * q),
            Math.round(DY + (h.y - 10 - DY) * q + Math.sin(q * 9 + k) * 4),
            2,
            2
          );
        });
      }
      hitDragon(h.mag * 3.2 * rnd(0.9, 1.1), null);
      await sleep(520);
      let gain = Math.round((24 + h.mag * 0.32) * rnd(0.9, 1.1));
      {
        const dd = S.dragon;
        if (dd && dd.maxmp) {
          gain = Math.min(gain, dd.mp || 0);
          dd.mp = Math.max(0, (dd.mp || 0) - gain);
        }
      }
      const got = Math.min(gain, h.maxmp - h.mp);
      h.mp += got;
      pop(h.x, h.y - 12, got + ' MP', 'heal');
      say(`${h.name} drains ${got} MP!`);
      await sleep(250);
      return;
    }
    if (id === 'wall') {
      await castPose(h, '#e8d8ff', 360);
      banner('Wall');
      for (const x of S.heroes) {
        if (x.ko || x.stone) continue;
        x.wall = 3;
        addFx(700, (c, p) => {
          c.fillStyle = `rgba(200,180,255,${0.45 * Math.sin(p * Math.PI)})`;
          c.fillRect(x.x - 9, x.y - 22, 18, 24);
          c.fillStyle = `rgba(255,255,255,${0.6 * Math.sin(p * Math.PI)})`;
          c.fillRect(x.x - 9, x.y - 22, 18, 1);
        });
      }
      say('A shimmering wall surrounds the party. Spells will rebound.');
      await sleep(480);
      return;
    }
    return dh5(h, id, tg);
  };
}
hook(
  'aiChoose',
  'v3.21: spells for every magic user: Mana Siphon and Wall',
  ai7 =>
    function (h) {
      if (MAGES.includes(h.key) && !h.ko && !h.stone && !h.confuse && S.foes) {
        if (
          h.skills.includes('wall') &&
          h.mp >= mpCost(h, SK.wall) &&
          !S.heroes.some(x => !x.ko && x.wall > 0) &&
          liveFoes().some(f => MON[f.kind] && (MON[f.kind].atk || []).some(a => a.type === 'mag' && a.lo > 0))
        )
          return { kind: 'skill', id: 'wall' };
        if (h.skills.includes('osmose') && !h.eco && h.mp < h.maxmp * 0.3) return { kind: 'skill', id: 'osmose' };
      }
      return ai7(h);
    }
);

// #endregion
// #region gear: wood and cloth for magic users, and the Thrift Ring
/* gear: wood and cloth for magic users, and the Thrift Ring */
Object.assign(GEAR, {
  witchwood: { name: 'Witchwood Rod', slot: 'weapon', who: ['black'], atk: 10, mag: 50, price: 58000 },
  ebonystaff: { name: 'Ebony Staff', slot: 'weapon', who: ['white', 'summoner'], atk: 16, mag: 44, price: 54000 },
  gnarlwand: { name: 'Gnarled Wand', slot: 'weapon', who: ['summoner', 'black'], atk: 20, mag: 46, price: 56000 },
  nightrobe: { name: 'Nightweave Robe', slot: 'body', who: MAGES, def: 34, mdef: 46, mag: 12, price: 52000 },
  pointhat: { name: 'Pointed Hat', slot: 'head', who: MAGES, def: 18, mdef: 32, mag: 12, price: 38000 },
  shadowsash: { name: 'Shadow Sash', slot: 'acc', who: MAGES, mdef: 16, mag: 8, price: 30000 },
  economizer: { name: 'Thrift Ring', slot: 'acc', who: ALLC, eco: true, price: 0 },
  nighthat: { name: 'Night King’s Hat', slot: 'head', who: MAGES, def: 24, mdef: 48, mag: 22, price: 0 },
});
const METAL = new Set([
  'rimecrown',
  'sagecrown',
  'stormcrown',
  'pearlcrown',
  'ironhelm',
  'mythrilhelm',
  'dwarfhelm',
  'crystalhelm',
  'genjihelm',
  'nautilushelm',
  'ironarmor',
  'chainvest',
  'mythrilmail',
  'adamantarmor',
  'wyrmscale',
  'crystalmail',
  'coralmail',
  'bronzeshield',
  'ironshield',
  'mythrilshield',
  'adamantshield',
  'crystalshield',
  'thundershield',
]);
hook(
  'recalc',
  'v3.21: gear: wood and cloth for magic users, and the…',
  rc7 =>
    function (h) {
      const r = rc7(h);
      h.eco = SLOTS.some(s => GEAR[h.eq[s]] && GEAR[h.eq[s]].eco);
      return r;
    }
);
hook(
  'gearLine',
  'v3.21: gear: wood and cloth for magic users, and the…',
  gl7 =>
    function (it) {
      const s = gl7(it);
      return it.eco ? (s ? s + ' · ' : '') + 'Every spell costs 1 MP' : s;
    }
);
Object.assign(SHOPS, {
  gweapon: {
    name: 'The Whittled Wand',
    hello: 'Wood remembers the tree it was. Metal remembers only the fire.',
    stock: ['witchwood', 'ebonystaff', 'gnarlwand', 'wizardrod', 'seraphstaff'],
  },
  garmor: {
    name: 'Threads of Night',
    hello: 'Cloth, felt and shadow-silk. Nothing that rings when you walk.',
    stock: ['nightrobe', 'pointhat', 'shadowsash', 'arcanerobe', 'wizardhat'],
  },
  gitem: {
    name: 'Gloamhollow Stores',
    hello: 'Mana Tonics by the crate. Everyone down here runs dry eventually.',
    stock: ['ether', 'hiether', 'megalixir', 'elixir', 'remedy', 'feather', 'tent', 'xpotion'],
  },
  gmagic: {
    name: 'Hall of Whispers',
    hello: 'Two spells every magic user should know before the Depths. Learn them well.',
    stock: [
      'osmose_white',
      'osmose_black',
      'osmose_summoner',
      'wall_white',
      'wall_black',
      'wall_summoner',
      'flare',
      'meteor',
    ],
  },
});
for (const k of ['gweapon', 'garmor', 'gitem', 'gmagic']) NIGHT_SHOPS.add(k);

// #endregion
// #region the townsfolk: nothing but sorcerers
/* the townsfolk: nothing but sorcerers */
{
  const B = SPR.black,
    mk = o => ({ map: B.map, pal: { ...B.pal, ...o } });
  Object.assign(NPCSPR, {
    bwiz1: mk({ h: '#3a2a5a', H: '#241a3a', b: '#4a3a6a', B: '#2e2448' }),
    bwiz2: mk({ h: '#1e1828', H: '#120e1a', b: '#2e2840', B: '#1e1a2e', f: '#c8946a', s: '#c8946a', g: '#5a4a3a' }),
    bwiz3: mk({ h: '#4a2a6a', H: '#2e1a46', b: '#5a3a7a', B: '#3a2456', f: '#f0d0b0', s: '#f0d0b0', g: '#f0d0b0' }),
    bwiz4: mk({ h: '#2a2a3a', H: '#1a1a26', b: '#6a6a7a', B: '#4a4a5a', f: '#8a5a3a', s: '#8a5a3a', g: '#e8e8f0' }),
    bwgate: mk({ h: '#3a0e1a', H: '#24060e', b: '#6a1a2a', B: '#4a0e1a', f: '#d8a880', s: '#d8a880', g: '#3a2a1e' }),
  });
}

// #endregion
// #region the world: a chasm on the Storm Isles that only the Aurora can descend
/* the world: a chasm on the Storm Isles that only the Aurora can descend */
hook(
  'genWorld',
  'v3.21: the world: a chasm on the Storm Isles that only…',
  gw7 =>
    function (seed, opt) {
      const Wd = gw7(seed, opt);
      try {
        const I = Wd.isles2 && Wd.isles2.ne;
        if (I) {
          const T = Wd.tiles,
            ok = k => I.set.has(k) && [T_GRASS, T_FOREST, T_HILLS].includes(T[k]);
          let best = null;
          for (let y = I.cy - 6; y <= I.cy + 6; y++)
            for (let x = I.cx - 9; x <= I.cx + 9; x++) {
              const d = Math.hypot(x - I.cx, y - I.cy);
              if (d < 3.5 || d > 7) continue;
              const k = y * WT + x;
              if (
                !ok(k) ||
                ![
                  [1, 0],
                  [-1, 0],
                  [0, 1],
                  [0, -1],
                ].every(([a, b]) => I.set.has((y + b) * WT + x + a))
              )
                continue;
              const sc = Math.abs(d - 4.5) + (x < I.cx ? 0.5 : 0);
              if (!best || sc < best.sc) best = { x, y, sc };
            }
          if (best) {
            T[best.y * WT + best.x] = T_HILLS;
            Wd.chasm = { x: best.x, y: best.y };
          }
        }
      } catch (e) {
        console.warn(e);
      }
      return Wd;
    }
);
const onChasm = (px, py) =>
  !!(WORLD && WORLD.chasm && Math.floor(px / TS) === WORLD.chasm.x && Math.floor(py / TS) === WORLD.chasm.y);
hook(
  'buildWorld',
  'v3.21: the world: a chasm on the Storm Isles that only…',
  bw7 =>
    function () {
      bw7();
      const C = WORLD.chasm;
      if (!C) return;
      const P = PAD / TS;
      for (const cv of [tex, tex2]) {
        const c = cv.getContext('2d'),
          X = (C.x + P) * TS,
          Y = (C.y + P) * TS,
          f = (col, x, y, w = 1, h = 1) => {
            c.fillStyle = col;
            c.fillRect(X + x, Y + y, w, h);
          };
        for (let dy = -7; dy <= 7; dy++) {
          const hw = Math.round(8.5 * Math.sqrt(1 - (dy / 7.6) ** 2));
          f('#2a2030', 8 - hw - 1, 8 + dy, hw * 2 + 2, 1);
        }
        for (let dy = -6; dy <= 6; dy++) {
          const hw = Math.round(7.5 * Math.sqrt(1 - (dy / 6.6) ** 2));
          f('#120c18', 8 - hw, 8 + dy, hw * 2, 1);
        }
        for (let dy = -4; dy <= 5; dy++) {
          const hw = Math.round(5 * Math.sqrt(1 - (dy / 5.6) ** 2));
          f('#06040a', 8 - hw, 8 + dy, hw * 2, 1);
        }
        f('#6a3a9a', 3, 4, 1, 1);
        f('#b48cff', 12, 6, 1, 1);
        f('#6a3a9a', 10, 12, 1, 1);
        f(cv === tex2 ? '#e8d8ff' : '#8a5ab8', 7, 9, 1, 1);
        f('#3a2a4a', 1, 8, 2, 1);
        f('#3a2a4a', 13, 9, 2, 1);
      }
    }
);
hook(
  'bloodShut',
  'v3.21: the world: a chasm on the Storm Isles that only…',
  bs7 =>
    function (px, py) {
      if (onChasm(px, py)) {
        if (performance.now() - (S.chasmSayT || 0) > 3000) {
          S.chasmSayT = performance.now();
          say(
            'A chasm drops away into darkness. Violet lights flicker far below. Only something that flies could go down there.'
          );
        }
        return true;
      }
      return bs7(px, py);
    }
);
hook(
  'canLand',
  'v3.21: the world: a chasm on the Storm Isles that only…',
  cl7 =>
    function () {
      return !onChasm(S.world.x, S.world.y) && cl7();
    }
);
hook(
  'renderMapMenu',
  'v3.21: the world: a chasm on the Storm Isles that only…',
  rm7 =>
    function () {
      rm7();
      const sh = S.flags.ship;
      if (sh && sh.boarded && S.scene === 'map') {
        const near =
          WORLD.chasm && Math.hypot(S.world.x / TS - (WORLD.chasm.x + 0.5), S.world.y / TS - (WORLD.chasm.y + 0.5)) < 3;
        if (near) {
          const hd = cmdEl.querySelector('.cmd-h');
          if (hd)
            hd.insertAdjacentHTML('afterend', opt('descend', 'Descend', '', 'Fly the Aurora down into the chasm'));
        }
      }
    }
);
hook(
  'mapCmd',
  'v3.21: the world: a chasm on the Storm Isles that only…',
  mc7 =>
    function (a) {
      if (a === 'descend') return chasmGlide().then(umbraDown);
      return mc7(a);
    }
);
// #endregion
