/* ---------- v3.0: day and night, Vesh's night work, the thieves' guilds ---------- */
const OUTDOOR = new Set(['village', 'town', 'highmere']),
  THIEF_TOWNS = ['village', 'town', 'ironhold', 'highmere'];
const clockMin = () => (S.flags.clock == null ? 8 * 60 : S.flags.clock);
const isNight = () => {
  const m = clockMin();
  return m >= 20 * 60 || m < 5 * 60;
};
function clockText() {
  const m = Math.floor(clockMin()),
    h = Math.floor(m / 60),
    mm = String(m % 60).padStart(2, '0');
  return `${m >= 20 * 60 || m < 5 * 60 ? 'Night' : m >= 18 * 60 ? 'Dusk' : m < 7 * 60 ? 'Dawn' : 'Day'} ${String(h).padStart(2, '0')}:${mm}`;
}
function toMorning() {
  if (clockMin() >= 6 * 60) S.flags.day = (S.flags.day || 1) + 1;
  S.flags.clock = 6 * 60;
}
function tickClock(dt) {
  const f = S.flags,
    dm = dt * (f.solo ? 1.5 : 4);
  wxAdvance(dm);
  let m = clockMin() + dm;
  if (m >= 1440) {
    m -= 1440;
    f.day = (f.day || 1) + 1;
  }
  f.clock = m;
  const el = cmdEl.querySelector('.clk');
  if (el) el.textContent = clkText();
  if (f.solo && m >= 5 * 60 && m < 12 * 60 && !S.dlg)
    endSolo('Dawn is breaking! Vesh hurries back to the inn before anyone wakes.');
}
const wxName = () => {
  const t = wxType();
  return typeof season === 'function' && season() === 'Winter'
    ? { rain: 'Snow', storm: 'Blizzard' }[t] || WX_NAME[t]
    : WX_NAME[t];
};
const clkText = () => `${clockText()} · ${wxName()}`;
function nightAmt() {
  const m = clockMin();
  if (m >= 20 * 60 || m < 5 * 60) return 1;
  if (m >= 18 * 60) return (m - 18 * 60) / 120;
  if (m < 7 * 60) return 1 - (m - 5 * 60) / 120;
  return 0;
}
function drawNight() {
  const a = nightAmt();
  if (a <= 0) return;
  let k = 0;
  if (S.scene === 'map' || (S.scene === 'trans' && !S.transIn)) k = 0.55;
  else if (IM && OUTDOOR.has(IM.id)) k = 0.62;
  else if (IM && (/^(castle|arcanum|ironhall)$/.test(IM.id) || IM.id.startsWith('h_') || IM.id.startsWith('tg_')))
    k = 0.3;
  else return;
  ctx.fillStyle = bloodTonight() ? `rgba(72,8,18,${a * k})` : `rgba(8,12,40,${a * k})`;
  ctx.fillRect(0, 0, W, H);
  if (S.scene !== 'castle' || !S.camOff) return;
  if (czActive()) ctx.setTransform(1, 0, 0, 1, 0, 0);
  const glow = (x, y, r, al) => {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, `rgba(255,214,140,${al})`);
    g.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  for (const n of NPCS) {
    if (n.when && !n.when()) continue;
    const sx = n.x * CT + 8 - S.camOff.x + (n.ox || 0),
      sy = n.y * CT + 8 - S.camOff.y + (n.oy || 0);
    if (n.guard) glow(sx, sy, 30 * a, 0.22);
    if (n.mon === 'hatch' && Math.floor(S.t * 2 + n.x) % 5 === 0) {
      ctx.fillStyle = '#fff3c4';
      ctx.fillRect(sx + 3, sy - 2, 1, 3);
      ctx.fillRect(sx + 2, sy - 1, 3, 1);
    }
  }
  if (S.flags.solo && S.pScreen) {
    /* v3.156.1: zoomed out, the castle view draws at full size, so use Vesh's unscaled spot */ const q =
      czActive() && S.pRaw ? S.pRaw : S.pScreen;
    glow(q.x, q.y, 46 * (czActive() ? S.zoom : 1), 0.12);
  }
}

// #region choices
/* choices */
function askChoice(text, options) {
  return new Promise(res => {
    $('choiceText').textContent = text;
    const box = $('choiceBtns');
    box.innerHTML = options
      .map((o, i) => `<button type="button" class="btn${i ? ' ghost' : ''}" data-c="${i}">${esc(o)}</button>`)
      .join('');
    box.onclick = e => {
      const b = e.target.closest('[data-c]');
      if (!b) return;
      closeSheet($('choiceOv'));
      res(+b.dataset.c);
    };
    openSheet($('choiceOv'), box.querySelector('button'));
  });
}

// #endregion
// #region Vesh alone at night
/* Vesh alone at night */
const thief = () => S.heroes.find(h => h.key === 'thief');
const thiefNightOk = () => {
  const m = clockMin(),
    v = thief();
  return IM && THIEF_TOWNS.includes(IM.town || IM.id) && !v.ko && !v.stone && (m >= 18 * 60 || m < 5 * 60);
};
async function startSolo() {
  const innIn = !!(IM.town && IM.id !== IM.town),
    t = innIn ? IM.town : IM.id,
    P0 =
      innIn && MAPS['inn_' + t] && MAPS['inn_' + t].parentPos
        ? { ...MAPS['inn_' + t].parentPos }
        : { x: S.cpos.x, y: S.cpos.y };
  S.cpos = P0;
  for (const h of S.heroes) {
    h.ko = false;
    h.hp = h.maxhp;
    h.mp = h.maxmp;
    h.poison = h.stone = h.confuse = false;
  }
  S.flags.nightNo = (S.flags.nightNo || 0) + 1;
  S.flags.solo = { town: t, x: S.cpos.x, y: S.cpos.y };
  S.sneak = false;
  S.alert = false;
  S.soloLast = null;
  await addFx(1400, (c, p) => {
    const a = p < 0.4 ? p / 0.4 : p > 0.75 ? (1 - p) / 0.25 : 1;
    c.fillStyle = `rgba(6,6,24,${a * 0.9})`;
    c.fillRect(0, 0, W, H);
  });
  S.flags.clock = 23 * 60;
  enterInterior(t, { x: S.cpos.x, y: S.cpos.y });
  showDialog([
    'Midnight. The others are snoring.',
    'Vesh pulls on dark clothes and slips out into the sleeping town.',
    S.flags.sneakLearned
      ? 'Houses are locked and their owners asleep. Sneak to stay quiet, and keep clear of the guards’ lanterns.'
      : 'Houses are locked tight, and guards walk the streets with lanterns. Rumor says a thieves’ guild hides somewhere in this town, under a trapdoor only seen at night…',
  ]);
  saveGame();
}
function endSolo(msg) {
  const s = S.flags.solo;
  if (!s) return;
  S.flags.solo = null;
  S.lock = null;
  S.sneak = false;
  S.alert = false;
  toMorning();
  enterInterior(s.town, { x: s.x, y: s.y });
  showDialog([msg, 'Morning. Vesh is back in bed before the others wake… mostly.']);
  saveGame();
}
function caughtByGuard() {
  const n = (S.flags.lootBag || []).length;
  S.flags.lootBag = [];
  endSolo(
    `Guard: Halt! Thief!` +
      (n
        ? ` (Vesh drops ${n} stolen item${n > 1 ? 's' : ''} as he runs.)`
        : ' (Vesh bolts back to the inn empty-handed.)')
  );
}
function soloTick(dt) {
  const p = S.cpos,
    mv = S.soloLast ? Math.hypot(p.x - S.soloLast.x, p.y - S.soloLast.y) : 0;
  S.soloLast = { x: p.x, y: p.y };
  const px = p.x / CT,
    py = p.y / CT;
  if (!(S.soloGrace > 0))
    for (const n of NPCS)
      if (n.guard && Math.hypot(n.x + 0.5 - px, n.y + 0.5 - py) < (S.sneak ? 1.25 : 2.3) * (S.alert ? 1.3 : 1)) {
        caughtByGuard();
        return true;
      }
  for (const n of NPCS)
    if (n.sleep) {
      const d = Math.hypot(n.x + 0.5 - px, n.y + 0.5 - py);
      if (mv > 0 && d < 3.4)
        n.wake = (n.wake || 0) + (S.sneak ? 0.11 : 0.85) * (IM.light || 1) * ((3.4 - d) / 3.4 + 0.15) * dt;
      else n.wake = Math.max(0, (n.wake || 0) - 0.05 * dt);
      if (n.wake >= 1) {
        n.wake = 0;
        const R = S.flags.barred || (S.flags.barred = {});
        R[IM.id] = S.flags.nightNo;
        S.alert = true;
        const back = IM.parentPos;
        enterInterior(IM.parent, back);
        showDialog([
          '“Who’s there?! THIEF!”',
          'Vesh dives out of the window and rolls into the street. That house is barred for the night, and the watch is on alert.',
        ]);
        return true;
      }
    }
  return false;
}
function noiseBurst(v) {
  for (const n of NPCS) if (n.sleep) n.wake = (n.wake || 0) + v * (S.sneak ? 0.3 : 1) * (IM.light || 1);
}
function renderSoloMenu() {
  const bag = (S.flags.lootBag || []).length;
  if (S.lock) {
    cmdEl.innerHTML =
      `<div class="cmd-h"><span class="who">Lockpicking</span><span class="cls">Pin ${S.lock.done + 1} of ${S.lock.pins} · <span class="clk">${clkText()}</span></span></div>` +
      opt('pick', 'Pick', '', 'Tap when the pick is in the gold zone', false, 'reel') +
      opt('pickstop', 'Give up') +
      `<div class="log"><p>${esc(S.log[S.log.length - 1] || '')}</p></div>`;
    return;
  }
  cmdEl.innerHTML =
    `<div class="cmd-h"><span class="who">Vesh alone</span><span class="cls">${esc(S.croom || IM.name)} · <span class="clk">${clkText()}</span></span></div>` +
    (S.flags.sneakLearned
      ? opt(
          'sneak',
          S.sneak ? 'Sneaking' : 'Sneak',
          S.sneak ? 'on' : 'off',
          S.sneak ? 'Slow and silent' : 'Walk quietly past sleepers and guards',
          false,
          S.sneak ? 'armed' : ''
        )
      : '') +
    opt('stone', 'Throw stone', '', 'Toss a stone the way you face; nearby guards go to check the sound') +
    opt('party', 'Party', '', 'Status and equipment') +
    hsOpt() +
    opt('journal', 'Journal', '', 'Stats, records, the Fish Book and your notes') +
    opt('endnight', 'Return to bed', '', 'End the night and wake the party at dawn') +
    `<div class="log"><p>${esc(`Stolen goods: ${bag}${S.alert ? ' · the watch is on alert' : ''}`)}</p><p>${esc(S.log[S.log.length - 1] || '')}</p></div>`;
}

// #endregion
// #region locked doors
/* locked doors */
function tryHouse(dk) {
  const id = `h_${IM.id}_${dk.replace(',', '_')}`;
  if ((S.flags.barred || {})[id] === S.flags.nightNo) return say('The door is barred from the inside now.');
  const pins = IM.id === 'highmere' ? 3 : 2;
  S.lock = { target: id, pins, done: 0, pos: 0, dir: 1, miss: 0, speed: 0.9, zone: lockZone() };
  say('Vesh kneels at the lock and slides in a pick…');
  renderMenu();
}
function lockZone() {
  const w = 0.16 + 0.05 * ((S.flags.picks || 1) - 1),
    a = 0.08 + Math.random() * (0.84 - w);
  return [a, a + w];
}
function lockTick(dt) {
  const L = S.lock;
  L.pos += L.dir * L.speed * dt;
  if (L.pos >= 1) {
    L.pos = 1;
    L.dir = -1;
  }
  if (L.pos <= 0) {
    L.pos = 0;
    L.dir = 1;
  }
}
function lockTap() {
  const L = S.lock;
  if (!L) return;
  if (L.pos >= L.zone[0] && L.pos <= L.zone[1]) {
    L.done++;
    if (L.done >= L.pins) {
      S.lock = null;
      say('Click. The lock gives.');
      enterInterior(L.target);
      return;
    }
    L.zone = lockZone();
    L.speed *= 1.25;
    say(`Pin ${L.done} set.`);
  } else {
    L.miss++;
    if (L.miss >= 3) {
      S.lock = null;
      const R = S.flags.barred || (S.flags.barred = {});
      R[L.target] = S.flags.nightNo;
      say('Snap! The pick breaks in the lock. That door won’t open tonight.');
      renderMenu();
      return;
    }
    say(`Clink… too loud. (${3 - L.miss} tr${3 - L.miss > 1 ? 'ies' : 'y'} left)`);
  }
  renderMenu();
}
function drawLock() {
  const L = S.lock;
  if (!L) return;
  const x = 58,
    y = 52,
    w = 140;
  ctx.fillStyle = 'rgba(10,8,14,.88)';
  ctx.fillRect(x - 8, y - 14, w + 16, 46);
  ctx.strokeStyle = '#5a4a3a';
  ctx.strokeRect(x - 7.5, y - 13.5, w + 15, 45);
  ctx.fillStyle = '#e8e8f0';
  ctx.font = '7px monospace';
  ctx.fillText(`LOCK  pin ${L.done + 1}/${L.pins}`, x, y - 4);
  ctx.fillStyle = '#2a2a34';
  ctx.fillRect(x, y + 2, w, 10);
  ctx.fillStyle = '#c8902a';
  ctx.fillRect(x + Math.round(w * L.zone[0]), y + 2, Math.round(w * (L.zone[1] - L.zone[0])), 10);
  ctx.fillStyle = '#ffd34a';
  ctx.fillRect(x + Math.round(w * L.zone[0]), y + 2, Math.round(w * (L.zone[1] - L.zone[0])), 2);
  const mx = x + Math.round(w * L.pos);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(mx - 1, y - 1, 2, 16);
  ctx.fillStyle = '#e84040';
  for (let i = 0; i < L.miss; i++) ctx.fillRect(x + w - 6 - i * 7, y - 9, 5, 5);
  ctx.fillStyle = '#9a9aac';
  ctx.fillText(
    document.body.classList.contains('gp') && typeof gpGlyphs === 'function'
      ? `press ${gpGlyphs('confirm').split(' / ')[0]} in the gold`
      : 'tap in the gold',
    x,
    y + 24
  );
}

// #endregion
// #region house interiors at night
/* house interiors at night */
const LOOT = [
  ['Silver Candlestick', 180],
  ['Jeweled Ring', 450],
  ['Pouch of Coins', 300],
  ['Silk Scarf', 220],
  ['Pocket Watch', 380],
  ['Gilded Snuffbox', 520],
  ['Pearl Earrings', 600],
  ['Crystal Decanter', 340],
  ['Brass Spyglass', 410],
  ['Ivory Comb', 260],
];
const QUEST_SPOT = {
  'h_town_5_13': { q: 1, item: 'ledger', name: 'Mayor’s Ledger' },
  'h_village_28_19': { q: 2, item: 'hammer', name: 'Silver Hammer' },
  'h_highmere_4_14': { q: 3, item: 'scroll', name: 'Moonlit Scroll' },
};
function makeHouse(id) {
  const m = id.match(/^h_(\w+?)_(\d+)_(\d+)$/);
  if (!m) return null;
  const town = m[1],
    dx = +m[2],
    dy = +m[3],
    r = k => ((((dx * 73856093) ^ (dy * 19349663) ^ (k * 83492791)) >>> 0) % 1000) / 1000;
  const sleepers = r(1) < 0.5 ? 1 : 2,
    folk = ['man', 'woman', 'farmer', 'elder', 'woman2', 'mage'];
  return {
    id,
    name: 'A sleeping house',
    w: 11,
    h: 8,
    parent: town,
    parentPos: { x: dx * CT + 8, y: (dy + 1) * CT + 8 },
    entry: { x: 5 * CT + 8, y: 6 * CT + 8 },
    hello: 'Inside, someone snores softly in the dark.',
    light: town === 'highmere' ? 1.5 : 1,
    dynamic: true,
    books: [['Shelves of ledgers and old letters. Nothing worth the risk.']],
    chests: {},
    onEnter() {
      for (const n of this.npcs) n.wake = 0;
    },
    build() {
      {
        const R = S.flags.robbed || (S.flags.robbed = {}),
          day = S.flags.day || 1;
        if (R[id] != null && R[id] + 3 <= day) {
          for (const k in S.flags.chests) if (k.startsWith(id + ':')) delete S.flags.chests[k];
          delete R[id];
        }
      }
      const g = gridFill(this.w, this.h, '#'),
        set = (x, y, c) => {
          g[y][x] = c;
        };
      for (let y = 1; y <= 6; y++) for (let x = 1; x <= 9; x++) set(x, y, 'u');
      set(2, 1, 'B');
      set(2, 2, 'b');
      if (sleepers > 1) {
        set(8, 1, 'B');
        set(8, 2, 'b');
      }
      set(5, 3, 't');
      set(1, 3, 'Z');
      set(9, 6, 'p');
      set(5, 7, 'E');
      const spots = [
        [1, 5],
        [9, 4],
        [6, 1],
        [4, 1],
      ];
      for (const k in this.chests) delete this.chests[k];
      const nC = 2 + (r(2) < 0.5 ? 1 : 0);
      for (let i = 0; i < nC; i++) {
        const [x, y] = spots[i];
        this.chests[x + ',' + y] = { loot: true, v: Math.floor(r(10 + i) * LOOT.length) };
        set(x, y, 'c');
      }
      const Q = QUEST_SPOT[id];
      if (Q && S.flags.tq === Q.q && S.flags.qitem !== Q.item) {
        this.chests['3,5'] = { quest: Q.item, name: Q.name };
        set(3, 5, 'c');
        delete S.flags.chests[id + ':3,5'];
      }
      return g;
    },
    npcs: [
      {
        x: 2,
        y: 1,
        spr: folk[Math.floor(r(3) * folk.length)],
        sleep: true,
        talk: () => {
          noiseBurst(0.6);
          return ['Zzz… mmh… who…? …Zzz'];
        },
      },
    ].concat(
      sleepers > 1
        ? [
            {
              x: 8,
              y: 1,
              spr: folk[Math.floor(r(4) * folk.length)],
              sleep: true,
              talk: () => {
                noiseBurst(0.6);
                return ['Zzz…'];
              },
            },
          ]
        : []
    ),
  };
}
function openLootChest(C, ck) {
  S.flags.chests[ck] = true;
  const R = S.flags.robbed || (S.flags.robbed = {});
  if (R[IM.id] == null) R[IM.id] = S.flags.day || 1;
  let msg;
  if (C.quest) {
    S.flags.qitem = C.quest;
    msg = `Found the ${C.name}! Take it to the guild master.`;
  } else {
    const it = LOOT[(C.v + (S.flags.day || 1)) % LOOT.length],
      mul = IM.parent === 'highmere' || IM.parent === 'ironhold' ? 1.5 : 1;
    (S.flags.lootBag = S.flags.lootBag || []).push({ n: it[0], v: Math.round(it[1] * mul) });
    msg = `Pocketed: ${it[0]}.`;
  }
  noiseBurst(0.3);
  drawCastleTex();
  say(msg);
  renderMenu();
  saveGame();
}

// #endregion
// #region the thieves' guilds
/* the thieves' guilds */
SHOPS.tguild = {
  name: 'Thieves’ Trainer',
  hello: 'Rook: Every trick I teach costs gold, and every trick needs the rank to back it.',
  stock: ['backstab', 'pickpocket', 'shuriken', 'shadowbind'],
};
Object.assign(SK, {
  backstab: { name: 'Backstab', mp: 0, t: 'enemy', d: 'A strike from the shadows. Always critical' },
  pickpocket: { name: 'Pickpocket', mp: 0, t: 'enemy', d: 'A sure steal, plus a purse of gold' },
  shuriken: { name: 'Shuriken', mp: 0, t: 'enemy', all: true, d: 'Throw stars at every enemy' },
  shadowbind: { name: 'Shadowbind', mp: 0, t: 'enemy', d: 'Pin the target’s shadow and reset its turn' },
  katon: { name: 'Katon', mp: 0, t: 'enemy', all: true, d: 'Ninjutsu: a blast of fire on all enemies' },
  suiton: { name: 'Suiton', mp: 0, t: 'enemy', all: true, d: 'Ninjutsu: a crushing wave on all enemies' },
  raiton: { name: 'Raiton', mp: 0, t: 'enemy', all: true, d: 'Ninjutsu: lightning on all enemies' },
});
Object.assign(SK_EL, { katon: 'fire', suiton: 'water', raiton: 'thunder' });
Object.assign(TOMES, {
  backstab: { who: 'thief', price: 6000, rank: 1 },
  pickpocket: { who: 'thief', price: 7000, rank: 2 },
  shuriken: { who: 'thief', price: 9000, rank: 2 },
  shadowbind: { who: 'thief', price: 12000, rank: 3 },
});
Object.assign(GEAR, {
  kotetsu: { name: 'Kotetsu', slot: 'weapon', who: ['thief'], atk: 78, str: 6, spd: 4, price: 40000 },
});
const RANK_NAME = ['Recruit', 'Footpad', 'Cutpurse', 'Shadow', 'Ninja'],
  thiefRank = () => S.flags.tq || 0;
Object.assign(NPCSPR, {
  rogue: { pal: VPAL({ h: '#2a2a3a', t: '#3a2a4a', p: '#1e1e26' }), map: VMAP.man },
  rogue2: { pal: VPAL({ h: '#a82a2a', d: '#2a2a3a' }), map: VMAP.woman },
  rogue3: { pal: VPAL({ h: '#6a6a7a', t: '#4a3a2a', p: '#2a2a2a' }), map: VMAP.man },
});
MON.hatch = {
  name: 'Trapdoor',
  hp: 1,
  scale: 1,
  weak: [],
  pal: { w: '#5a3a1e', W: '#7a5a34', k: '#2a1a10', r: '#9a9aac' },
  map: ['kkkkkkkkkk', 'kWwWwWwWwk', 'kWwWwWwWwk', 'kWwWrrwWwk', 'kWwWrrwWwk', 'kWwWwWwWwk', 'kkkkkkkkkk'],
};
MON.hatch.h = 7;
MON.hatch.w = 10;
function fenceTalk() {
  const bag = S.flags.lootBag || [];
  if (!bag.length) return ['Nim the Fence: Nothing to sell? Come back with something shiny.'];
  const g = bag.reduce((a, b) => a + b.v, 0),
    n = bag.length;
  S.gil += g;
  S.flags.fenced = (S.flags.fenced || 0) + n;
  S.flags.lootBag = [];
  saveGame();
  renderMenu();
  return [
    `Nim the Fence: ${n} piece${n > 1 ? 's' : ''}… ${bag
      .slice(0, 3)
      .map(b => b.n)
      .join(', ')}${n > 3 ? ', and the rest' : ''}.`,
    `Nim the Fence: ${fmtG(g)}, and no questions asked.`,
  ];
}
function becomeNinja() {
  const v = thief();
  S.flags.ninja = true;
  for (const id of ['katon', 'suiton', 'raiton']) if (!v.skills.includes(id)) v.skills.push(id);
  S.bag.kotetsu = (S.bag.kotetsu || 0) + 1;
  recalc(v);
}
const GUILD_MASTERS = {
  village: {
    name: 'Silk',
    spr: 'rogue2',
    talk() {
      const f = S.flags;
      if (!f.sneakLearned) {
        f.sneakLearned = true;
        f.picks = f.picks || 1;
        saveGame();
        return [
          'Silk: Well, well. A new face finds my door on the first try. Not bad.',
          'Silk: Welcome to the Valemont thieves’ guild. Lesson one: walk soft.',
          'Vesh learned to Sneak! (Turn it on from the menu at night.)',
          'Silk: Lesson two: every house in town has something worth more than its owner thinks. Pick the lock, slip inside, and don’t wake anyone.',
          'Silk: Bring three pieces to Nim the Fence, then come see me.',
        ];
      }
      if ((f.tq || 0) === 0) {
        if ((f.fenced || 0) >= 3) {
          f.tq = 1;
          saveGame();
          return [
            'Silk: Three pieces fenced and not a whisper from the watch. You’re a Footpad now.',
            'Silk: Rook will teach you to Backstab.',
            'Silk: Next, see Old Mags in Thornwick. Her guild hides under a trapdoor by the east road.',
          ];
        }
        return [
          `Silk: Fenced so far: ${f.fenced || 0} of 3. Houses are locked; pick them. Owners are asleep; don’t wake them.`,
        ];
      }
      return [
        `Silk: ${RANK_NAME[thiefRank()]} ${thief().name}! The other guilds talk about you.`,
        thiefRank() < 4
          ? 'Silk: Keep climbing. There’s a path at the top that few thieves ever walk.'
          : 'Silk: A Ninja. I always knew.',
      ];
    },
  },
  town: {
    name: 'Old Mags',
    spr: 'elder',
    talk() {
      const f = S.flags,
        q = f.tq || 0;
      if (q < 1) return ['Old Mags: Who sent you? Get Silk’s mark in Valemont first, little mouse.'];
      if (q === 1) {
        if (f.qitem === 'ledger') {
          f.qitem = null;
          f.tq = 2;
          f.picks = Math.max(f.picks || 1, 2);
          saveGame();
          return [
            'Old Mags: The mayor’s ledger! Heh. Now we know who owes what to whom.',
            'Old Mags: You’re a Cutpurse now. Have Master Lockpicks. Pins set easier.',
            'Old Mags: Rook will teach you Shuriken and Pickpocket.',
            'Old Mags: Next, Grubb Ironfingers in Ironhold. His door is in the southeast corner of the plaza.',
          ];
        }
        return [
          'Old Mags: Thornwick’s mayor keeps his ledger at the farmer’s cottage by the east fields, south of the road. Don’t ask why.',
          'Old Mags: Fetch it at night. The farmer snores, but his wife doesn’t.',
        ];
      }
      return ['Old Mags: Heh. You’ve come a long way from Valemont’s gutters.'];
    },
  },
  ironhold: {
    name: 'Grubb Ironfingers',
    spr: 'dwarf2',
    talk() {
      const f = S.flags,
        q = f.tq || 0;
      if (q < 2) return ['Grubb Ironfingers: Not yet, surface rat. Earn your Cutpurse mark in Thornwick.'];
      if (q === 2) {
        if (f.qitem === 'hammer') {
          f.qitem = null;
          f.tq = 3;
          f.picks = 3;
          saveGame();
          return [
            'Grubb Ironfingers: The Silver Hammer of the old smiths! Back where it belongs. Underground.',
            'Grubb Ironfingers: You’re a Shadow now. Rook can teach you Shadowbind.',
            'Grubb Ironfingers: There’s one last guild. Whisper, in Highmere. Few ever find it. Fewer come back.',
          ];
        }
        return [
          'Grubb Ironfingers: A surface collector in Valemont Village stole our Silver Hammer. The quiet house, east side, with the cat.',
          'Grubb Ironfingers: Steal it back at night. Steal from a thief, eh? Ha!',
        ];
      }
      return ['Grubb Ironfingers: The forge sings your name, Shadow.'];
    },
  },
  highmere: {
    name: 'Whisper',
    spr: 'rogue',
    talk() {
      const f = S.flags,
        q = f.tq || 0;
      if (q < 3) return ['Whisper: …', '(The figure in the corner does not even look up.)'];
      if (q === 3) {
        if (f.qitem === 'scroll') {
          f.qitem = null;
          f.tq = 4;
          becomeNinja();
          saveGame();
          renderMenu();
          return [
            'Whisper: The Moonlit Scroll. Taken from a sleeping magus without a single spark of magic waking him.',
            'Whisper: Then you are ready. Read it.',
            'Vesh studies the scroll until dawn…',
            `${thief().name} became a Ninja! Learned Katon, Suiton and Raiton.`,
            'Received the Kotetsu!',
          ];
        }
        return [
          'Whisper: The path of the Ninja is written in the Moonlit Scroll.',
          'Whisper: A magus in Highmere keeps it in his cottage, west of the square. Magi sleep lightly. Sneak, or don’t bother.',
        ];
      }
      return ['Whisper: Ninja. Walk where no one sees.'];
    },
  },
};
function makeThiefGuild(town, hatch) {
  const G = GUILD_MASTERS[town];
  return {
    id: 'tg_' + town,
    name: `Thieves’ Guild of ${{ village: 'Valemont', town: 'Thornwick', ironhold: 'Ironhold', highmere: 'Highmere' }[town]}`,
    w: 14,
    h: 10,
    parent: town,
    parentPos: { x: hatch[0] * CT + 8, y: hatch[1] * CT + 8 },
    entry: { x: 7 * CT, y: 8 * CT + 8 },
    hello: 'A smoky cellar full of whispers. Every head turns, then turns away.',
    leave: 'Climb out',
    books: [['Shelves of “borrowed” goods, each with a little paper tag.']],
    onEnter() {
      (S.flags.tgFound || (S.flags.tgFound = {}))[town] = true;
    },
    build() {
      const g = gridFill(this.w, this.h, 'u'),
        set = (x, y, c) => {
          g[y][x] = c;
        };
      for (let x = 0; x < this.w; x++) {
        set(x, 0, '#');
        set(x, this.h - 1, '#');
      }
      for (let y = 0; y < this.h; y++) {
        set(0, y, '#');
        set(this.w - 1, y, '#');
      }
      for (let x = 8; x <= 11; x++) set(x, 3, 'x');
      for (const [x, y] of [
        [2, 6],
        [3, 6],
        [5, 5],
      ])
        set(x, y, 't');
      for (const x of [1, 2, 12]) set(x, 1, 'Z');
      set(12, 8, 'p');
      set(6, this.h - 1, 'E');
      set(7, this.h - 1, 'E');
      return g;
    },
    npcs: [
      { x: 3, y: 2, spr: G.spr, talk: () => G.talk() },
      { x: 10, y: 2, spr: 'rogue3', talk: fenceTalk },
      {
        x: 11,
        y: 6,
        spr: 'rogue',
        talk: () => {
          if (thiefRank() < 1) return ['Rook: No rank, no lessons. Prove yourself to a guild master first.'];
          openShop('tguild');
          return null;
        },
      },
      {
        x: 4,
        y: 7,
        spr: 'rogue2',
        wander: [1, 7, 12, 8],
        talk: () => [
          pick([
            'Pickpocket: Never steal from a sleeping dog. Or a sleeping magus.',
            'Lookout: Guards carry lanterns. If you can see the light, they can see you.',
            'Cutpurse: Sneak past sleepers. Walking wakes them faster than you think.',
          ]),
        ],
      },
    ],
  };
}
const GUILD_HATCH = { village: [2, 21], town: [22, 8], ironhold: [31, 23], highmere: [24, 8] };
for (const t in GUILD_HATCH) MAPS['tg_' + t] = makeThiefGuild(t, [GUILD_HATCH[t][0], GUILD_HATCH[t][1] - 1]);
const guard = (x, y, wander) => ({ x, y, spr: 'guard', guard: true, wander, talk: () => null }),
  hatchNpc = t => ({
    x: GUILD_HATCH[t][0],
    y: GUILD_HATCH[t][1],
    mon: 'hatch',
    talk: () => {
      enterInterior('tg_' + t);
      return null;
    },
  });
MAPS.village.night = [
  guard(10, 7, [2, 7, 31, 8]),
  guard(16, 15, [13, 9, 20, 22]),
  guard(26, 21, [19, 20, 31, 22]),
  hatchNpc('village'),
];
MAPS.town.night = [guard(6, 8, [1, 7, 22, 8]), guard(12, 13, [11, 9, 12, 16]), hatchNpc('town')];
MAPS.highmere.night = [guard(20, 7, [1, 7, 24, 8]), guard(12, 13, [12, 9, 13, 16]), hatchNpc('highmere')];
MAPS.ironhold.night = [
  MAPS.ironhold.npcs[0],
  guard(10, 14, [2, 14, 31, 15]),
  guard(22, 22, [18, 21, 30, 23]),
  hatchNpc('ironhold'),
];

// #endregion
// #region thief battle skills and Ninjutsu
/* thief battle skills and Ninjutsu */
async function doHero4(h, id, tg) {
  const d = S.dragon;
  switch (id) {
    case 'backstab': {
      await tween(200, p => {
        h.dx = -(h.x - DX - 22) * p;
        h.dy = -Math.sin(p * Math.PI) * 10;
      });
      slashFx(DX - 6, DY, '#ee7ad6');
      await sleep(80);
      slashFx(DX, DY + 6, '#ffffff');
      shake();
      const keep = Math.random;
      Math.random = () => 0;
      strike(h, 2.6, true);
      Math.random = keep;
      await sleep(220);
      await tween(220, p => (h.dx = -(h.x - DX - 22) * (1 - p)));
      h.dy = 0;
      break;
    }
    case 'pickpocket': {
      await stepIn(h, 22);
      await sleep(120);
      strike(h, 0.5);
      if (d.steals > 0 && !d.dead) trySteal(h, 1);
      const g = Math.round(rnd(80, 200) * (1 + thiefRank() * 0.5));
      S.gil += g;
      pop(h.x, h.y - 22, `+${g} G`, 'lbl');
      say(`${h.name} lifts ${fmtG(g)} as well.`);
      await sleep(250);
      await stepOut(h, 22);
      break;
    }
    case 'shuriken': {
      await castPose(h, '#d8d8e8', 200);
      for (const f of liveFoes()) {
        const x0 = h.x - 8,
          y0 = h.y - 10;
        addFx(320, (c, p) => {
          const x = x0 + (f.ax - x0) * p,
            y = y0 + (f.ay - y0) * p;
          c.fillStyle = '#e8e8f0';
          c.fillRect(Math.round(x) - 1, Math.round(y), 3, 1);
          c.fillRect(Math.round(x), Math.round(y) - 1, 1, 3);
        });
      }
      await sleep(330);
      eachFoe(f => strike(h, 0.95, true));
      await sleep(250);
      break;
    }
    case 'shadowbind': {
      await castPose(h, '#5a4a8a', 300);
      await addFx(500, (c, p) => {
        c.fillStyle = `rgba(40,20,70,${0.6 * (1 - p)})`;
        c.beginPath();
        c.ellipse(DX, DY + 20, 26 * (1 - p * 0.4), 5, 0, 0, 7);
        c.fill();
      });
      strike(h, 1.2, true);
      if (!d.dead) {
        d.atb = 0;
        if (d.queued) {
          d.queued = false;
          S.actQ = S.actQ.filter(a => a.actor !== d);
        }
        pop(DX, DY - 16, 'Bound!', 'lbl');
        say(`${d.label || d.name}’s shadow is pinned!`);
      }
      await sleep(250);
      break;
    }
    case 'katon':
    case 'suiton':
    case 'raiton': {
      const el = SK_EL[id],
        col = { katon: '#ff7a2a', suiton: '#6fb3ff', raiton: '#ffe14a' }[id];
      await castPose(h, col, 300);
      banner(SK[id].name);
      if (id === 'katon') for (const f of liveFoes()) fireFx(f.ax, f.ay);
      else if (id === 'raiton')
        for (const f of liveFoes()) {
          boltFx(f.ax, f.ay);
          await sleep(120);
        }
      else
        await addFx(800, (c, p) => {
          c.fillStyle = 'rgba(30,100,190,.55)';
          c.fillRect(0, H - p * 90, 170, p * 90);
        });
      await sleep(400);
      hitAll(h.str * 8.2 * 1.35, el);
      await sleep(300);
      break;
    }
  }
}

addEventListener(
  'keydown',
  e => {
    if (!S || !S.lock || S.scene !== 'castle') return;
    if (e.key === ' ' || e.key === 'z' || e.key === 'Z') {
      e.preventDefault();
      if (!e.repeat) lockTap();
    }
  },
  true
);
stage.addEventListener('pointerdown', e => {
  if (S && S.lock && S.scene === 'castle' && !e.target.closest('.overlay,.dlg') && e.target !== miniEl) {
    e.preventDefault();
    lockTap();
  }
});
// #endregion
