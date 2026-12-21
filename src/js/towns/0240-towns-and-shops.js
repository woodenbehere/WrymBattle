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
  /* commands from later features: the Homestead ledger (v3.135), the Storm Isles chasm (v3.21), decorating the
     farmhouse (v3.11), the farm sheets (v3.157), the journal and save slots (v3.5), the big map (v3.4) and the airship deck (v3.3) */
  if (a === 'homestead') return openLedger();
  if (a === 'descend') return chasmGlide().then(umbraDown);
  if (/^hm:/.test(a)) return homeCmd(a);
  if (/^f[pa]:|^farmsheet$/.test(a)) return farmCmd(a);
  if (a === 'journal') return openJournal();
  if (a === 'save') return openSaves();
  if (a === 'big') return setBig(true);
  if (a === 'deck') return enterShip();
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
