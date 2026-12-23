/* ================= v3.273: the Dawn Lantern — a quest for a party whose five heroes all hold their new classes =================
   King Nocturne gives them the lantern of the first dawn, unlit. Three embers light it (courage, mercy, patience), the
   Hollow Night has to be beaten (battle/3180), and Sister Marisol blesses it. While it's lit, random battles at night are
   multiplied by 10 instead of 20 (nightMul, battle/2120). Everything is kept in S.flags.lantern:
     st 1 the letter has come · 2 the party has the frame · 3 the Hollow Night is beaten · 4 blessed, and theirs for good
     courage, mercy, patience: the embers found · run: night battles won in a row · md, mn: the Blood Moon and its count
     off: they've closed its shutters */
// #region where the quest stands
const LAN_RUN = 5,
  LAN_DEAD = 40;
const lan = () => (S && S.flags && S.flags.lantern) || null;
const lanStage = () => (lan() && lan().st) || 0;
/* the quest opens when every hero has their new class, Vesh's Ninja included */
const lanternOpen = () => !!(S && S.heroes) && S.heroes.every(h => promoted(h.key));
/* a function, not a constant: battle/2120 loads before this file and asks */
function lanternLit() {
  const L = lan();
  return !!L && L.st >= 4 && !L.off;
}
const lanEmbers = L => ['courage', 'mercy', 'patience'].filter(k => L[k]).length;
/* the night's full moon, which belongs to the evening it rose on: past midnight the calendar has moved on, the moon hasn't */
const nightDay = () => (S.flags.day || 1) - (clockMin() < 5 * 60 ? 1 : 0);
const fullMoonUp = () => isNight() && moonAt(nightDay()) === 7;
function daysToFull() {
  const d = S.flags.day || 1;
  for (let k = clockMin() < 5 * 60 && fullMoonUp() ? -1 : 0; k < 16; k++)
    if (moonAt(d + k) === 7) return Math.max(0, k);
  return 0;
}
const inDays = n => (n ? `in ${n} day${n > 1 ? 's' : ''}` : 'tonight');
/* what to do next: [words, progress] for the tracker */
function lanternGoal() {
  const L = lan();
  if (!L || L.st >= 4) return null;
  if (L.st === 1) return ['See King Nocturne in Gloamhollow', ''];
  if (L.st === 3) return ['Take the lantern to Sister Marisol by day', ''];
  if (lanEmbers(L) === 3) return ['Light the summit beacon at night', ''];
  return ['The Dawn Lantern', `${lanEmbers(L)}/3`];
}
/* one line for each ember, with where it stands */
function lanternTests() {
  const L = lan(),
    dn = L.md === bloodNight() && L.md ? L.mn || 0 : 0;
  return [
    [
      'courage',
      'Ember of Courage',
      `Win ${LAN_RUN} night battles in a row on the main island. Resting, going indoors, running or falling starts the count again.`,
      `${L.run || 0} / ${LAN_RUN}`,
    ],
    [
      'mercy',
      'Ember of Mercy',
      `Lay ${LAN_DEAD} of the dead to rest under one Blood Moon.`,
      `${dn} / ${LAN_DEAD}${bloodTonight() ? '' : ' · Blood Moon ' + inDays(nextBlood(S.flags.day || 1) - (S.flags.day || 1))}`,
    ],
    [
      'patience',
      'Ember of Patience',
      'Climb Frostfang Peak and touch the beacon on the Frozen Summit while a full moon is up.',
      `Full moon ${inDays(daysToFull())}`,
    ],
  ];
}
// #endregion
// #region the letter: it comes once, on the world map, when the last hero has their class
every(
  1200,
  () => {
    if (!S || !S.flags || S.scene !== 'map' || S.sim || lan() || !S.wyrmDone || !lanternOpen()) return;
    if (S.paused || S.dlg || S.cut || S.over || S.flags.solo || S.world.camping || FRAME.sheet || !titleOv.hidden)
      return;
    S.flags.lantern = { st: 1 };
    saveGame();
    showDialog([
      'A raven drops out of the sky and lets go of a letter sealed in black wax.',
      '“To the Paladin, the High Cleric, the Archmage, the Master Summoner and the Ninja. Five callings, and all of them answered. I had begun to think I would not live to see it.”',
      '“You have noticed that the nights are cruel. That is my doing. Come down to Gloamhollow and I will tell you how it might be undone.”',
      '“— Nocturne, who was King of the Depths until you took his hat.”',
      'New quest: The Dawn Lantern',
    ]);
    renderMenu();
  },
  'the Dawn Lantern’s letter'
);
// #endregion
// #region King Nocturne, bareheaded, on Lantern Row
function nocturneTalk() {
  const L = lan();
  if (!L) return ['King Nocturne: Not yet. Come back when all five of you have found what you are.'];
  if (L.st === 1) {
    L.st = 2;
    saveGame();
    renderMenu();
    return [
      'King Nocturne: You came. Sit, if you can find a chair that isn’t whispering.',
      'King Nocturne: The first dawn was kept in a lantern, on the summit of Frostfang Peak. While it burned, night was only the time when people slept.',
      'King Nocturne: Two hundred years ago I wanted a longer night to read by. So I put it out.',
      'King Nocturne: Something moved into the dark I had made. The Hollow Night. Every beast out there after sundown is drunk on it.',
      'Received the Unlit Lantern.',
      `King Nocturne: It wants three embers. Courage: win ${LAN_RUN} battles in the night, one after another, with no bed and no roof between them.`,
      `King Nocturne: Mercy: lay ${LAN_DEAD} of the restless dead back in the ground under a single Blood Moon.`,
      'King Nocturne: And patience. Wait for a full moon, and touch the old beacon on the Frozen Summit. Its keeper is still there. He feels nothing now but fire and holy light.',
      'King Nocturne: Bring all three to that beacon after dark. Then the Hollow Night will come to you.',
    ];
  }
  if (L.st === 2)
    return lanEmbers(L) === 3
      ? [
          'King Nocturne: Three embers. I can feel them from here. Take the lantern to the summit beacon after dark, and light it.',
          'King Nocturne: The Hollow Night cannot be hurt in the dark. It will put the lantern out, over and over. Light it again, over and over.',
        ]
      : [
          'King Nocturne: Still short of three embers. Your quest book has the count.',
          'King Nocturne: If you fall, you keep the embers you have. The dawn is patient. More than I ever was.',
        ];
  if (L.st === 3)
    return [
      'King Nocturne: You beat it. I felt the whole cavern breathe out.',
      'King Nocturne: That flame needs a blessing to last, and it won’t take one from me. Sister Marisol, in Coralhaven. Go by day.',
    ];
  return [
    'King Nocturne: I went up to the surface last night, to look at the stars. Nothing tried to eat me. It was very nearly pleasant.',
    'King Nocturne: The hat suits you, by the way. Don’t tell Morrow I said so.',
  ];
}
UMBRA_NPCS.push({ x: 10, y: 15, spr: 'bwgate', stays: true, when: () => lanStage() > 0, talk: nocturneTalk });
// #endregion
// #region the beacon on the Frozen Summit, and its keeper
for (const [id, cold] of [
  ['beaconcold', true],
  ['beaconlit', false],
])
  MON[id] = {
    name: 'Old Beacon',
    hp: 1,
    scale: 1,
    weak: [],
    drop: [],
    pal: cold
      ? { s: '#4a4658', S: '#2e2a3a', b: '#7a7488', f: '#6a8ab0', F: '#a8c8e8', w: '#e8f4ff' }
      : { s: '#5a5058', S: '#3a3038', b: '#a88a5a', f: '#ff8a2a', F: '#ffd34a', w: '#fff6d0' },
    map: [
      '......w......',
      '.....FwF.....',
      '....fFwFf....',
      '....fFFFf....',
      '..bbbbbbbbb..',
      '...SsssssS...',
      '....SsssS....',
      '.....SsS.....',
      '.....SsS.....',
      '....SsssS....',
      cold ? '...SSSSSSS...' : '...sSSSSSs...',
    ],
    w: 13,
    h: 11,
  };
function beaconTalk() {
  const L = lan();
  if (!L || L.st < 2)
    return [
      'A beacon of black stone, taller than a man. The bowl is full of ice.',
      'Words are cut around the rim: “Here the first dawn was kept.”',
    ];
  if (lanEmbers(L) === 3) {
    if (!isNight())
      return ['Three embers glow in the lantern, too faint to see in the daylight. This has to be done after dark.'];
    askChoice('Three embers glow in the lantern. Set it in the beacon, and call the Hollow Night?', [
      'Light it',
      'Not yet',
    ]).then(c => {
      if (c === 0)
        bossFight(
          [
            'You set the lantern in the beacon’s bowl. Three embers catch, and for a moment it is morning on the summit.',
            'Then every star goes out.',
            'Something stoops over the mountain, as tall as the sky, with nothing inside it.',
            'The Hollow Night: …PUT… IT… OUT…',
          ],
          ['hollownight']
        );
    });
    return null;
  }
  if (L.patience) return ['The ice in the beacon has melted. It waits for the other embers.'];
  if (!fullMoonUp())
    return [
      'You hold the unlit lantern up to the beacon. The ice in the bowl glimmers, and fades.',
      `It wants the light of a full moon. The next one rises ${inDays(daysToFull())}.`,
    ];
  bossFight(
    [
      'Moonlight fills the bowl to the brim. The ice creaks, and something kneeling behind the beacon gets to its feet.',
      'Beacon Keeper: …two hundred winters… I kept… my watch…',
      'His armour is solid ice. Only fire and holy light will reach him.',
    ],
    ['beaconkeeper']
  );
  return null;
}
MAPS.mt3.npcs.push(
  { x: 10, y: 3, mon: 'beaconcold', when: () => lanStage() < 3, talk: beaconTalk },
  {
    x: 10,
    y: 3,
    mon: 'beaconlit',
    when: () => lanStage() >= 3,
    talk: () => ['The beacon burns with a small, steady, early-morning light. Snow melts before it lands here.'],
  }
);
// #endregion
// #region counting: night battles in a row, and the dead under a Blood Moon
const lanTesting = k => {
  const L = lan();
  return !!L && L.st === 2 && !L[k];
};
function lanEmber(k, name) {
  const L = lan();
  L[k] = 1;
  return ` The ${name} settles in the lantern.${lanEmbers(L) === 3 ? ' All three embers are lit: take the lantern to the beacon on the Frozen Summit after dark.' : ''}`;
}
/* the run of night battles is broken */
function lanRunBroken(why) {
  const L = lan();
  if (!lanTesting('courage') || !L.run) return;
  L.run = 0;
  say(`${why} The Ember of Courage gutters: the count of night battles starts again.`);
}
/* does this battle count towards courage? A random battle on foot, at night, on the main island */
BATTLE_START_AFTER.push(() => {
  const f = S.flags;
  S.lanFight =
    !S.sim &&
    S.battleReturn === 'map' &&
    (S.battleNM || 1) > 1 &&
    lanTesting('courage') &&
    !isleOf(S.world.x, S.world.y) &&
    !(f.boat && f.boat.boarded);
});
hook(
  'showOver',
  'v3.273: the Dawn Lantern counts night battles and the dead',
  so =>
    function (win) {
      const r = so.apply(this, arguments);
      if (S.sim) return r;
      const L = lan(),
        fight = S.lanFight;
      S.lanFight = false;
      let t = '';
      if (win && S.foes.some(f => f.kind === 'beaconkeeper') && lanTesting('patience'))
        t += ' The keeper bows his head and lays an ember in your palm.' + lanEmber('patience', 'Ember of Patience');
      if (win && S.foes.some(f => f.kind === 'hollownight') && L && L.st === 2) {
        L.st = 3;
        t +=
          ' The stars come back, one by one. The lantern is burning, but the flame is weak. Take it to Sister Marisol in Coralhaven, by day.';
      }
      if (fight && lanTesting('courage')) {
        if (!win) L.run = 0;
        else if ((L.run = (L.run || 0) + 1) >= LAN_RUN)
          t += ` Night battles won in a row: ${LAN_RUN}.` + lanEmber('courage', 'Ember of Courage');
        else t += ` Night battles won in a row: ${L.run} of ${LAN_RUN}.`;
      }
      const b = bloodNight();
      if (win && b && lanTesting('mercy')) {
        const n = S.foes.filter(f => ZOMBIES.includes(f.kind)).length;
        if (L.md !== b) {
          L.md = b;
          L.mn = 0;
        }
        L.mn += n;
        if (L.mn >= LAN_DEAD) t += ` ${L.mn} of the dead are at rest.` + lanEmber('mercy', 'Ember of Mercy');
        else if (n) t += ` The dead laid to rest tonight: ${L.mn} of ${LAN_DEAD}.`;
      }
      if (t) {
        $('overP').textContent += t;
        saveGame();
      }
      return r;
    }
);
/* back on the map with the battle still unsettled: the party ran */
hook(
  'toMap',
  'v3.273: running from a night battle breaks the run',
  tm =>
    function () {
      if (S.lanFight) {
        S.lanFight = false;
        const r = tm.apply(this, arguments);
        lanRunBroken('You ran.');
        saveGame();
        return r;
      }
      return tm.apply(this, arguments);
    }
);
for (const k of ['toMorning', 'toNightfall'])
  hook(
    k,
    'v3.273: resting breaks the run of night battles',
    rest =>
      function () {
        const r = rest.apply(this, arguments);
        lanRunBroken('You rested.');
        return r;
      }
  );
hook(
  'enterInterior',
  'v3.273: going indoors breaks the run of night battles',
  ei =>
    function () {
      const r = ei.apply(this, arguments);
      lanRunBroken('You went indoors.');
      return r;
    }
);
// #endregion
// #region Sister Marisol's blessing
{
  const sister = CHAPEL_DAY[0],
    t0 = sister.talk;
  sister.talk = () => {
    const L = lan();
    if (!L || L.st !== 3) return t0();
    L.st = 4;
    saveGame();
    flash('#fff3c4', 900);
    renderMenu();
    return [
      'Sister Marisol: What is that you’re carrying? It’s like holding a door open on the morning.',
      'Sister Marisol: Set it here, beside the sanctuary lamp. Let the one light learn from the other.',
      'She bows her head and prays for a long while. When she looks up, the flame is tall and does not flicker.',
      'Sister Marisol: “The light shines in the darkness, and the darkness has not overcome it.” Keep it lit, all of you, and go in peace.',
      'Received the Dawn Lantern!',
      'While it is lit, monsters met at night have half the strength and half the HP the dark used to give them. The Lantern command on the world map closes and opens its shutters.',
    ];
  };
}
// #endregion
// #region the tracker, the quest book, and the Lantern command
hook(
  'trackedQuests',
  'v3.273: the Dawn Lantern on the tracker',
  tq =>
    function () {
      const out = tq.apply(this, arguments),
        g = lanternGoal();
      if (g && !(S.flags.trk && S.flags.trk.lantern === false))
        out.splice(out.length && out[0][0] === 'Main' ? 1 : 0, 0, ['Quest', g[0], g[1], '']);
      return out;
    }
);
hook(
  'drawGuild',
  'v3.273: the Dawn Lantern in the quest book',
  dg =>
    function () {
      const r = dg.apply(this, arguments),
        L = lan();
      if (!L || gTab !== (L.st >= 4 ? 'done' : 'active')) return r;
      const g = lanternGoal();
      const rows =
        L.st === 2
          ? lanternTests()
              .map(
                ([k, n, d, p]) =>
                  `<span>${L[k] ? '✓ ' : ''}<b>${n}</b> · ${L[k] ? 'Found' : esc(d) + ' <em>' + esc(p) + '</em>'}</span>`
              )
              .join('')
          : '';
      const text =
        L.st >= 4
          ? `Yours for good. Random battles at night are half as hard while it’s lit. It is ${L.off ? 'shuttered' : 'lit'} now.`
          : L.st === 2 && lanEmbers(L) < 3
            ? 'Find three embers for the unlit lantern.'
            : g[0] + '.';
      const none = $('guildList').querySelector(':scope > p.tip');
      if (none) none.remove();
      const main = $('guildList').querySelector('.trkmain');
      const html = `<div class="srow lanq"><div class="sinfo"><b>The Dawn Lantern</b><span>${esc(text)}</span>${rows}</div><div class="sbuy">${L.st >= 4 ? '' : trackBtn('lantern')}</div></div>`;
      if (main) main.insertAdjacentHTML('afterend', html);
      else $('guildList').insertAdjacentHTML('afterbegin', html);
      return r;
    }
);
hook(
  'renderMapMenu',
  'v3.273: the Lantern command',
  rm =>
    function () {
      const r = rm.apply(this, arguments);
      if (lanStage() >= 4) {
        const at = cmdEl.querySelector('[data-a="enc"]');
        if (at)
          at.insertAdjacentHTML(
            'beforebegin',
            opt(
              'lantern',
              'Lantern',
              lan().off ? 'shut' : 'lit',
              lan().off ? 'Nights are at full strength' : 'Night battles are half as hard'
            )
          );
      }
      return r;
    }
);
hook(
  'mapCmd',
  'v3.273: the Lantern command',
  mc =>
    function (a) {
      if (a !== 'lantern') return mc.apply(this, arguments);
      const L = lan();
      if (!L || L.st < 4) return;
      L.off = !L.off;
      SND.fx('tick');
      say(
        L.off
          ? 'You close the Dawn Lantern’s shutters. The night leans in again.'
          : 'You open the Dawn Lantern’s shutters. The dark draws back.'
      );
      saveGame();
      return renderMenu();
    }
);
// #endregion
// #region its light around the party on the world map at night
hook(
  'drawBlood',
  'v3.273: the lantern’s light on the world map',
  db =>
    function (dt) {
      const r = db.apply(this, arguments);
      if (S.scene !== 'map' || !lanternLit()) return r;
      const a = nightAmt();
      if (a <= 0.05) return r;
      const fl = 0.92 + 0.08 * Math.sin(S.t * 7) * Math.sin(S.t * 3.1),
        x = W / 2,
        y = PY - 4,
        R = 58 * fl,
        g = ctx.createRadialGradient(x, y, 2, x, y, R);
      g.addColorStop(0, `rgba(255,214,130,${0.42 * a})`);
      g.addColorStop(0.45, `rgba(255,190,96,${0.2 * a})`);
      g.addColorStop(1, 'rgba(255,170,70,0)');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g;
      ctx.fillRect(x - R, y - R, R * 2, R * 2);
      ctx.restore();
      return r;
    }
);
// #endregion
