/* ---------- towns and shops ---------- */
const SHOPS = {
  weapon: {
    name: 'Weapon Shop',
    hello: 'Steel for every hand. Have a look.',
    stock: [
      'ironsword',
      'mythrilknife',
      'mythrilsword',
      'maingauche',
      'knightsword',
      'assassin',
      'mythrilstaff',
      'healstaff',
      'mythrilrod',
      'flamerod',
      'chainwhip',
      'dragonwhip',
    ],
  },
  armor: {
    name: 'Armor Shop',
    hello: 'Shields, helms, armor and charms.',
    stock: [
      'buckler',
      'ironshield',
      'mythrilshield',
      'ironhelm',
      'bandana',
      'feathercap',
      'mythrilhelm',
      'wizardhat',
      'ironarmor',
      'chainvest',
      'silkrobe',
      'mythrilmail',
      'whiterobe',
      'blackrobe',
      'sagerobe',
      'ironarmlet',
      'powerring',
      'runebracer',
      'speedband',
      'angelring',
    ],
  },
  item: {
    name: 'Item Shop',
    hello: 'Potions, feathers and tents for the road.',
    stock: ['potion', 'hipotion', 'ether', 'feather', 'tent'],
  },
  magic: {
    name: 'Magic Shop',
    hello: 'Spellbooks, if you have the gift to read them.',
    stock: ['cura', 'holy', 'fira', 'blizzara', 'thundara', 'glacia', 'raijin'],
  },
};
const PLACE_NAME = { weapon: 'Weapon Shop', armor: 'Armor Shop', item: 'Item Shop', magic: 'Magic Shop', inn: 'Inn' };
const TOWNS = {
  village: {
    name: 'Valemont Village',
    shops: ['weapon', 'armor', 'item', 'magic', 'inn'],
    castle: true,
    hello: 'Valemont Village. Shops line the main street below the castle.',
  },
  town: {
    name: 'Thornwick',
    shops: ['item', 'inn'],
    castle: false,
    hello: 'Thornwick. A quiet farming town with an inn and a general store.',
  },
};
const INN_COST = 80;
const townBg = document.createElement('canvas');
townBg.width = W;
townBg.height = H;
function makeTownBg(id) {
  const T = TOWNS[id],
    c = townBg.getContext('2d'),
    f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(Math.round(x), Math.round(y), w, h);
    };
  let g = c.createLinearGradient(0, 0, 0, 70);
  g.addColorStop(0, '#3f6fc8');
  g.addColorStop(1, '#bfe0f8');
  c.fillStyle = g;
  c.fillRect(0, 0, W, 70);
  f('rgba(255,255,255,.7)', 30, 12, 30, 2);
  f('rgba(255,255,255,.7)', 38, 10, 14, 2);
  f('rgba(255,255,255,.7)', 180, 18, 36, 2);
  f('rgba(255,255,255,.7)', 190, 16, 16, 2);
  c.fillStyle = '#5f8f58';
  c.beginPath();
  c.moveTo(0, 62);
  for (let x = 0; x <= W; x += 8) c.lineTo(x, 54 - Math.abs(Math.sin(x * 0.03 + 1)) * 10);
  c.lineTo(W, 62);
  c.closePath();
  c.fill();
  if (T.castle) {
    f('#8a8a9a', 96, 18, 64, 44);
    f('#6e6e80', 96, 18, 64, 3);
    for (let x = 96; x < 160; x += 6) f('#8a8a9a', x, 14, 3, 4);
    for (const x of [86, 156]) {
      f('#9a9aac', x, 8, 14, 54);
      f('#3858c0', x - 2, 2, 18, 7);
      f('#6888e8', x, 2, 6, 2);
    }
    f('#9a9aac', 120, 0, 16, 30);
    f('#3858c0', 118, -4, 20, 6);
    f('#e84040', 128, -12, 1, 8);
    f('#e84040', 129, -12, 5, 3);
    f('#2a2a34', 122, 46, 12, 16);
  }
  f('#4f8f42', 0, 62, W, 8);
  g = c.createLinearGradient(0, 104, 0, H);
  g.addColorStop(0, '#a89478');
  g.addColorStop(1, '#6e5e4a');
  c.fillStyle = g;
  c.fillRect(0, 104, W, H - 104);
  for (let y = 106; y < H; y += 6)
    for (let x = ((y / 6) % 2) * 6; x < W; x += 12) {
      f('#8e7c62', x, y, 10, 1);
      f('#bca888', x + 1, y - 1, 7, 1);
    }
  const n = T.shops.length,
    bw = 42,
    gap = n > 2 ? (W - n * bw) / (n + 1) : 40,
    x0 = n > 2 ? gap : (W - (n * bw + gap)) / 2;
  const ROOF = {
    weapon: ['#a8402a', '#6e2418'],
    armor: ['#3a5ab0', '#22346e'],
    item: ['#3e8a46', '#1f5226'],
    magic: ['#7a48b0', '#46286e'],
    inn: ['#c8902a', '#7a5418'],
  };
  S.townHits = [];
  T.shops.forEach((id, i) => {
    const x = Math.round(x0 + i * (bw + gap)),
      hh = id === 'inn' ? 44 : 38,
      y = 104 - hh;
    const [r1, r2] = ROOF[id];
    f('#3a2a1e', x - 1, y + 9, bw + 2, hh - 9);
    f('#e8d8b0', x, y + 10, bw, hh - 10);
    f('#cbb890', x, y + 10, bw, 2);
    c.fillStyle = r1;
    c.beginPath();
    c.moveTo(x - 4, y + 11);
    c.lineTo(x + bw / 2, y - 1);
    c.lineTo(x + bw + 4, y + 11);
    c.closePath();
    c.fill();
    c.fillStyle = r2;
    c.beginPath();
    c.moveTo(x + bw / 2, y - 1);
    c.lineTo(x + bw + 4, y + 11);
    c.lineTo(x + bw / 2, y + 11);
    c.closePath();
    c.fill();
    f('#2a1a12', x + bw / 2 - 5, 104 - 14, 10, 14);
    f('#5a3a24', x + bw / 2 - 4, 104 - 13, 8, 13);
    f('#ffd34a', x + bw / 2 + 2, 104 - 7, 1, 1);
    f('#7ab0e0', x + 4, y + 15, 7, 6);
    f('#7ab0e0', x + bw - 11, y + 15, 7, 6);
    f('#3a2a1e', x + 7, y + 15, 1, 6);
    f('#3a2a1e', x + bw - 8, y + 15, 1, 6);
    const sx = x + bw / 2,
      sy = y + 27;
    f('#5a3a24', sx - 7, sy - 5, 14, 10);
    f('#e8d0a0', sx - 6, sy - 4, 12, 8);
    drawSign(f, id, sx, sy);
    if (i % 2 === 0) {
      f('#5a4a44', x + bw - 9, y - 2, 5, 7);
    }
    S.townHits.push({ id, x: x - 4, y: y - 2, w: bw + 8, h: hh + 4 });
  });
  S.townSmoke = T.shops
    .map((id, i) =>
      i % 2 === 0 ? { x: Math.round(x0 + i * (bw + gap)) + bw - 7, y: 104 - (id === 'inn' ? 44 : 38) - 3 } : null
    )
    .filter(Boolean);
}
function drawSign(f, id, x, y) {
  if (id === 'weapon') {
    f('#c8c8d8', x - 1, y - 3, 2, 6);
    f('#e8e8f0', x - 1, y - 3, 1, 5);
    f('#c8902a', x - 3, y + 2, 6, 1);
    f('#6e4a2a', x - 1, y + 3, 2, 1);
  } else if (id === 'armor') {
    f('#3a5ab0', x - 3, y - 3, 6, 4);
    f('#3a5ab0', x - 2, y + 1, 4, 1);
    f('#3a5ab0', x - 1, y + 2, 2, 1);
    f('#ffd34a', x - 1, y - 2, 2, 3);
  } else if (id === 'item') {
    f('#bfe8ff', x - 1, y - 3, 2, 1);
    f('#bfe8ff', x - 2, y - 2, 4, 1);
    f('#9a3a3a', x - 3, y - 1, 6, 4);
    f('#d85a5a', x - 2, y, 2, 2);
  } else if (id === 'magic') {
    f('#b48cff', x - 1, y - 3, 2, 6);
    f('#b48cff', x - 3, y - 1, 6, 2);
    f('#ffffff', x, y - 1, 1, 1);
    f('#ffd34a', x + 3, y - 3, 1, 1);
  } else if (id === 'dojo') {
    f('#eabf98', x - 3, y - 2, 6, 4);
    f('#c8987a', x - 3, y - 2, 6, 1);
    f('#c8987a', x - 1, y - 2, 1, 4);
    f('#c8987a', x + 1, y - 2, 1, 4);
    f('#eabf98', x + 3, y - 1, 1, 2);
    f('#a82a2a', x - 3, y + 2, 6, 1);
  } else {
    f('#e84040', x - 4, y - 1, 8, 3);
    f('#ffffff', x - 4, y - 2, 3, 2);
    f('#5a3a24', x - 4, y + 2, 1, 2);
    f('#5a3a24', x + 3, y + 2, 1, 2);
  }
}
function townRender(dt) {
  ctx.drawImage(townBg, 0, 0);
  if (S.townSmoke && Math.random() < dt * 8) {
    const s = pick(S.townSmoke);
    part(s.x + rnd(0, 3), s.y, { vx: rnd(-3, 3), vy: rnd(-10, -5), life: rnd(1, 2), c: 'rgba(220,220,220,.7)', s: 2 });
  }
  const lead = S.heroes.find(h => !h.ko) || S.heroes[0];
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ell(ctx, W / 2, 126, 5, 1.5);
  drawSprite(ctx, heroSpr(lead), W / 2, 126, {});
}
function enterTown(id) {
  const T = TOWNS[id];
  S.scene = 'town';
  S.town = id;
  S.world.townLock = true;
  S.world.moving = false;
  for (const k in keys) keys[k] = false;
  steer = null;
  makeTownBg(id);
  stage.classList.remove('map');
  stage.classList.add('town');
  S.parts = [];
  say(T.hello);
  renderMenu();
  saveGame();
}
function leaveTown() {
  S.scene = 'map';
  S.town = null;
  stage.classList.remove('town');
  stage.classList.add('map');
  say('Back on the road.');
  renderMenu();
  saveGame();
}
async function innRest() {
  if (S.resting) return;
  if (S.gil < INN_COST) {
    say(`The inn costs ${INN_COST} G. You have ${fmtG(S.gil)}.`);
    return;
  }
  const night = isNight(),
    rw = await restWhen('The innkeeper hands over a key.');
  if (!rw) return;
  let solo = false;
  if (rw === 'morning' && thiefNightOk()) {
    const c = await askChoice(`The party turns in for the night (${INN_COST} G). Vesh lies awake, restless…`, [
      'Let Vesh slip out alone',
      'Everyone sleeps till morning',
      'Not now',
    ]);
    if (c === 2 || c == null) return;
    solo = c === 0;
  } else if (night) {
    const c = await askChoice(`The innkeeper hands over a key. Sleep until morning for ${INN_COST} G?`, [
      'Sleep till morning',
      'Not now',
    ]);
    if (c !== 0) return;
  }
  if (S.gil < INN_COST) return;
  S.gil -= INN_COST;
  if (rw === 'night') toNightfall();
  if (solo) return startSolo();
  S.resting = true;
  renderMenu();
  say('The party rests at the inn…');
  await addFx(1800, (c, p) => {
    const a = p < 0.3 ? p / 0.3 : p > 0.75 ? (1 - p) / 0.25 : 1;
    c.fillStyle = `rgba(6,6,24,${a * 0.85})`;
    c.fillRect(0, 0, W, H);
  });
  for (const h of S.heroes) {
    h.ko = false;
    h.hp = h.maxhp;
    h.mp = h.maxmp;
    h.poison = h.stone = h.confuse = false;
  }
  if (rw === 'morning') toMorning();
  S.resting = false;
  say(
    rw === 'night'
      ? 'The party wakes as the sun goes down. HP and MP fully restored.'
      : "A good night's sleep. HP and MP fully restored."
  );
  renderMenu();
  saveGame();
}
function renderTownMenu() {
  const T = TOWNS[S.town];
  cmdEl.innerHTML =
    `<div class="cmd-h"><span class="who">${esc(T.name)}</span><span class="cls">${fmtG(S.gil)}</span></div>` +
    T.shops
      .map(id =>
        id === 'inn'
          ? opt('inn', 'Inn', INN_COST + ' G', 'Rest to restore all HP and MP', S.resting)
          : opt('shop:' + id, PLACE_NAME[id])
      )
      .join('') +
    opt('party', 'Party', '', 'Status and equipment') +
    hsOpt() +
    opt('journal', 'Journal', '', 'Stats, records, the Fish Book and your notes') +
    opt('leave', 'Leave town');
}
function renderMapMenu() {
  const w = S.world;
  cmdEl.innerHTML =
    `<div class="cmd-h"><span class="who">${S.flags.ship && S.flags.ship.boarded ? 'Airship Aurora' : S.flags.boat && S.flags.boat.boarded ? 'At sea' : 'World map'}</span><span class="cls">${esc(w.place || placeName())} · ${fmtG(S.gil)} · <span class="clk">${clkText()}</span></span></div>` +
    ((S.flags.boat && S.flags.boat.boarded) || onPondDock()
      ? opt(
          'fish',
          'Fish',
          '',
          onPondDock()
            ? nearSchool()
              ? 'Cast a line from the dock'
              : 'Fished out until tomorrow'
            : nearSchool()
              ? 'A school of fish is right below!'
              : 'Sail up to a school of fish',
          !nearSchool()
        )
      : '') +
    opt('big', 'Full view', '', 'Hide the menus while you walk, sail or fly') +
    (S.flags.ship && S.flags.ship.boarded
      ? opt('deck', 'Explore the ship', '', 'Walk the top deck, or head below to rest, shop and train')
      : '') +
    (S.flags.ship && S.flags.ship.boarded
      ? opt(
          'land',
          'Land',
          '',
          canLand()
            ? 'Set the Aurora down here'
            : overIsle()
              ? 'The tower’s winds won’t let her land'
              : 'Fly over open ground to land',
          !canLand()
        )
      : '') +
    opt('party', 'Party', '', 'Status and equipment') +
    hsOpt() +
    opt('journal', 'Journal', '', 'Stats, records, the Fish Book and your notes') +
    opt('enc', 'Encounters', w.enc ? 'on' : 'off', w.enc ? 'Random battles while walking' : 'Walk in peace') +
    `<div class="log"><p>${esc(w.steps ? S.log[S.log.length - 1] : 'Walk with the arrow keys or WASD, or press and hold on the map.')}</p></div>`;
}
function mapCmd(a) {
  const w = S.world;
  if (a === 'fishbook') return openFishBook();
  if (S.scene === 'fish') {
    if (a === 'fishcast') fishCast(rnd(50, 160));
    if (a === 'fishstop') stopFishing();
    return;
  }
  if (a === 'fish') return startFishing();
  if (a === 'party') return openParty();
  if (a === 'quests') return openGuild(!(S.scene === 'castle' && IM && (IM.id === 'guild' || IM.id === 'ironguild')));
  if (S.scene === 'castle') {
    if (a === 'stone') return throwStone();
    if (a === 'sneak') {
      S.sneak = !S.sneak;
      say(S.sneak ? 'Vesh drops into a silent crouch.' : 'Vesh straightens up.');
      return renderMenu();
    }
    if (a === 'pick') return lockTap();
    if (a === 'pickstop') {
      S.lock = null;
      say('Vesh slips the pick back into a pocket.');
      return renderMenu();
    }
    if (a === 'endnight') {
      askChoice('Head back to the inn and end the night?', ['Return to bed', 'Not yet']).then(c => {
        if (c === 0) endSolo('Vesh slips back to the inn and under the covers.');
      });
      return;
    }
    if (a === 'leave') return leaveCastle();
    if (a === 'exit') {
      if (!exitArmed()) {
        armExit();
        renderMenu();
        const b = cmdEl.querySelector('[data-a="exit"]');
        if (b && kb) b.focus({ preventScroll: true });
        return;
      }
      return castExit();
    }
    if (a === 'camp') return dungeonCamp();
    return;
  }
  if (S.scene === 'town') {
    if (a === 'leave') return leaveTown();
    if (a === 'inn') return innRest();
    if (a.startsWith('shop:')) return openShop(a.slice(5));
    return;
  }
  if (a === 'land') return landShip();
  if (a === 'camp') {
    if ((S.flags.ship && S.flags.ship.boarded) || (S.flags.boat && S.flags.boat.boarded)) return;
    if (!S.items.tent) {
      say('You need a Tent to camp. Item shops sell them.');
      return;
    }
    S.items.tent--;
    camp().then(saveGame);
    return;
  }
  if (a === 'enc') {
    w.enc = !w.enc;
    say(w.enc ? 'Random encounters on.' : 'Random encounters off.');
    renderMenu();
    saveGame();
  }
}
