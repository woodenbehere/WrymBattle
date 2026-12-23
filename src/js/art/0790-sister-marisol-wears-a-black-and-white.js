/* v3.116.3: Sister Marisol wears a black-and-white habit */
NPCSPR.nun = {
  pal: VPAL({ v: '#16161e', w: '#f4f4f8', b: '#22222c', c: '#ffd34a', k: '#0e0e14' }),
  map: [
    '...vvvvv....',
    '..vvwwwvv...',
    '.vvwesewvv..',
    '.vvwssswvv..',
    '.vvvwwwvvv..',
    '.vvbwwwbvv..',
    '.vsbbcbbsv..',
    '..bbbcbbb...',
    '..bbbbbbb...',
    '.bbbbbbbbb..',
    '.bbbbbbbbb..',
    '..kk...kk...',
  ],
};
const CHAPEL_DAY = [
  {
    x: 6,
    y: 4,
    spr: 'nun',
    talk: () => {
      const w = S.heroes.find(h => h.key === 'white');
      return [
        'Sister Marisol: Welcome to the Chapel of the Tide. Sailors come here to pray before they go out, and again when they come home.',
        ...(promoted('white')
          ? [
              'Sister Marisol: There is a light about you, Ilse. I think you have already met the one who keeps this place.',
            ]
          : w && w.lv >= 20 && w.skills.includes('curaga')
            ? [
                'Sister Marisol: You are a healer, aren’t you? Our old stories say the Seraph of the Tide visits healers in the night.',
                'Sister Marisol: Stay a night at the inn. If you are called, you will know.',
              ]
            : [
                'Sister Marisol: Our old stories say the Seraph of the Tide calls on healers who have mastered Grand Mend. They say she comes in the night.',
              ]),
      ];
    },
  },
  {
    x: 3,
    y: 12,
    spr: 'man',
    talk: () => [
      'Fisherman: I lit a candle for my brother’s boat. Three days late. The Sister says to keep faith, so I am keeping it.',
    ],
  },
];
const CHAPEL_VISION = [
  {
    x: 6,
    y: 4,
    mon: 'seraph',
    sc: 1,
    glow: seraphGlow,
    talk: () => {
      seraphTalk();
      return null;
    },
  },
];

// #region SERAPH_TRIALS: see ../data/0760-seraph-trials.js
/* SERAPH_TRIALS: see ../data/0760-seraph-trials.js */
async function seraphTalk() {
  const f = S.flags,
    h = S.heroes.find(x => x.key === 'white');
  if (!h || f.seraphBusy) return;
  f.seraphBusy = true;
  const say2 = lines => new Promise(r => showDialog(lines, r));
  try {
    await say2([
      'Seraph: Be still, child. You are not dreaming, and you are not in danger.',
      'Seraph: I am the Seraph of the Tide. I keep watch over those who heal.',
      'Seraph: A High Cleric’s magic is not her own. It is lent to her. With it come three duties: to mend what is broken, to shelter the weak, and to speak the truth even when it costs her.',
      'Seraph: A High Cleric heals friend and stranger alike, and sometimes her enemies. She does not choose who deserves the light.',
      'Seraph: Before I give you the light in full, I must see your heart. I will ask you five things. There are no tricks here. Answer as you truly would.',
    ]);
    for (let i = 0; i < SERAPH_TRIALS.length; i++) {
      const t = SERAPH_TRIALS[i],
        c = await askChoice(t.q, t.o);
      if (c !== t.ok) {
        await say2([
          t.why[c] || 'Seraph: That is not the answer of a healer.',
          'Seraph: Not yet, Ilse. There is no shame in it. Rest, and when your heart is ready, I will call you again.',
        ]);
        return seraphWake(false);
      }
      if (i < SERAPH_TRIALS.length - 1)
        await say2([
          [
            'Seraph: Yes. Mercy, and justice beside it.',
            'Seraph: Yes. The light goes where the need is greatest.',
            'Seraph: Yes. The truth, even when it costs you.',
            'Seraph: Yes. Gratitude shared is gratitude doubled.',
          ][i],
        ]);
    }
    await say2([
      'Seraph: Yes. Some sorrow cannot be healed, only shared.',
      'Seraph: You have answered with your whole heart, Ilse.',
      'Seraph: Then receive the light in full. Mend. Shelter. Speak true.',
    ]);
    seraphWake(true);
  } finally {
    f.seraphBusy = false;
  }
}
async function seraphWake(passed) {
  const f = S.flags;
  await addFx(1400, (c, p) => {
    c.fillStyle = `rgba(255,250,235,${Math.min(1, p * 1.4)})`;
    c.fillRect(0, 0, W, H);
  });
  f.vision = false;
  enterInterior('coralhaven', { x: 4 * CT + 8, y: 15 * CT + 8 });
  toMorning();
  for (const h of S.heroes) {
    h.ko = false;
    h.hp = h.maxhp;
    h.mp = h.maxmp;
    h.poison = h.stone = h.confuse = false;
  }
  flash('#ffffff', 700);
  renderMenu();
  if (passed) {
    f.seraphNight = f.day;
    promote('white');
  } else {
    f.seraphFail = (f.seraphFail || 0) + 1;
    saveGame();
    showDialog([
      'Ilse wakes at the inn with a start. Morning light is coming through the window, and the others are still asleep.',
      'Was it a dream? Her hands are warm, as if someone had been holding them.',
    ]);
  }
}
// #endregion
// #region the call: a night at the Coralhaven inn
/* the call: a night at the Coralhaven inn */
/* asleep in Coralhaven: in the town itself (as inns once were) or in its walk-in inn, downstairs or up (v3.272) */
const inCoralhaven = () => !!IM && (IM.id === 'coralhaven' || /^innr?_coralhaven$/.test(IM.id));
{
  const ir7 = innRest;
  innRest = async function () {
    const g0 = S.gil,
      here = inCoralhaven();
    const r = await ir7();
    if (
      here &&
      S.gil < g0 &&
      !S.flags.solo &&
      S.scene === 'castle' &&
      inCoralhaven() &&
      whiteReady()
    )
      await seraphCall();
    return r;
  };
}
async function seraphCall() {
  const f = S.flags,
    h = S.heroes.find(x => x.key === 'white');
  if (!h) return;
  await new Promise(r => showDialog(['That night, Ilse dreams of bells ringing under the sea…'], r));
  await addFx(1200, (c, p) => {
    c.fillStyle = `rgba(6,6,24,${p})`;
    c.fillRect(0, 0, W, H);
  });
  toNightfall();
  S.flags.clock = 2 * 60;
  f.vision = true;
  enterInterior('chapel', { x: 3 * CT + 8, y: 13 * CT + 8 });
  saveGame();
  showDialog([
    `${h.name} wakes on a cold stone floor. The inn is gone.`,
    'She is in the chapel, alone. Moonlight pours through the stained glass, and the others are nowhere to be found.',
    'At the altar, something is shining.',
  ]);
}
hook(
  'leaveCastle',
  'v3.22: the call: a night at the Coralhaven inn',
  lc8 =>
    function () {
      if (IM && IM.id === 'chapel' && S.flags.vision) {
        say('The doors will not open. A soft light draws Ilse back toward the altar.');
        return;
      }
      return lc8();
    }
);
{
  layer('tickClock', 'chapel@5426', function (tk9, dt) {
    if (S.flags && S.flags.vision && IM && IM.id === 'chapel') {
      const c = S.flags.clock;
      tk9(dt);
      S.flags.clock = c;
      return;
    }
    tk9(dt);
  });
}
// #endregion
