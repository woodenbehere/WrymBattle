/* ---------- flow ---------- */
function afterAction() {
  renderMenu();
  if (S.over) return;
  if (S.escaped) {
    S.over = true;
    S.menu = null;
    S.fled = true; /* the journal counts escapes by this, not by the message */
    S.battleReturn === 'castle' ? toCastle('The party fell back.') : toMap('The party got away safely.');
    return;
  }
  const w0 = S.foes[0];
  if (w0.kind === 'wyrm') {
    if (w0.dead && w0.phase === 1 && !w0.variant) {
      setTarget(w0);
      S.busy = true;
      phaseTwo().then(() => {
        S.busy = false;
        renderMenu();
      });
      return;
    }
    if (w0.dead) {
      setTarget(w0);
      S.over = true;
      S.menu = null;
      renderMenu();
      deathAnim().then(() => showOver(true));
      return;
    }
  } else {
    const fresh = S.foes.filter(f => f.dead && !f.fading);
    S.actQ = S.actQ.filter(a => !a.actor.dead);
    if (S.foes.every(f => f.dead)) {
      S.over = true;
      S.menu = null;
      renderMenu();
      Promise.all(fresh.map(monDeath)).then(() => showOver(true));
      return;
    }
    if (fresh.length) {
      S.busy = true;
      if (S.menu && S.menu.view === 'foe') {
        S.menu.view = 'root';
        S.menu.hl = null;
      }
      Promise.all(fresh.map(monDeath)).then(() => {
        S.busy = false;
        renderMenu();
      });
    }
  }
  if (!alive().length) {
    S.over = true;
    S.menu = null;
    renderMenu();
    setTimeout(() => showOver(false), 700);
  }
}
async function deathAnim() {
  const d = S.dragon;
  flash('#ffffff', 300);
  banner('');
  say(d.variant ? d.name + ' collapses!' : 'The Ember Dragon collapses!');
  for (let i = 0; i < 24; i++) {
    d.alpha = i % 2 ? 0.25 : 1;
    for (let k = 0; k < 6; k++)
      part(rnd(20, 150), rnd(30, 130), {
        vx: rnd(-10, 10),
        vy: rnd(-30, -8),
        life: rnd(0.6, 1.2),
        c: pick(['#8e2b1f', '#d9a24e', '#ffc34a', '#5b1712']),
        s: 2,
      });
    await sleep(70);
  }
  await tween(500, p => (d.alpha = 1 - p));
  d.gone = true;
}
async function phaseTwo() {
  const d = S.dragon;
  banner('');
  say('The dragon crashes down…');
  S.actQ = S.actQ.filter(a => a.actor !== d);
  d.queued = false;
  d.atb = 0;
  d.charging = false;
  d.jaw = 0;
  await sleep(800);
  shake();
  say('…then its scales split open and magma pours out!');
  for (let i = 0; i < 18; i++) {
    d.look = i % 2 ? 2 : 1;
    for (let k = 0; k < 8; k++)
      part(rnd(30, 150), rnd(40, 130), {
        vx: rnd(-12, 12),
        vy: rnd(-60, -20),
        life: rnd(0.4, 0.9),
        c: pick(FIRE),
        s: 2,
      });
    await sleep(i < 10 ? 110 : 60);
  }
  d.look = 2;
  flash('#ff9a3a', 500);
  shake();
  d.phase = 2;
  d.max = 12000;
  d.dead = false;
  d.turns = 0;
  d.lastInferno = 0;
  d.name = d.label = 'Molten Dragon';
  d.bar = 'var(--gold)';
  await tween(900, p => (d.hp = Math.round(d.max * p)));
  d.hp = d.max;
  banner('Phase 2 · Molten Dragon');
  await sleep(900);
}
function fmt(s) {
  s = Math.round(s);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function showOver(win) {
  /* v3.150: the victory or defeat jingle; after a win with a level-up, its chime */
  SND.jingle(win ? 'victory' : 'defeat', win ? 5200 : 6000);
  SND.music(null);
  if (win && sndLv) setTimeout(() => SND.fx('levelup'), 1900);
  sndLv = false;
  /* v3.21: beating the Black Wizard King opens the Archmage promotion */
  if (win && S.foes && S.foes.some(f => f.kind === 'bwking')) {
    S.flags.bwKing = true;
    S._bwKingNew = true;
  }
  const tr = S.sim && S.sim.trial; /* v3.6: a class trial */
  if (tr && win) S.sim.won = true;
  /* v3.5: wins and losses for the journal */
  if (!S.sim && S.wyrmDone) {
    const st = stObj();
    if (win) st.win++;
    else st.lose++;
  }
  if (S.sim) showSimOver(win);
  else showBattleOver(win);
  if (tr) {
    $('overT').textContent = win ? 'Trial passed!' : 'Trial failed';
    $('overP').textContent = win
      ? 'The party is restored, and a new path opens.'
      : 'Everyone is helped back to their feet. Try again when you’re ready.';
    $('again').textContent = 'Continue';
  }
  dinerRoadFightOver(win); /* v3.70 */
  endingAfterSkyDragon(win); /* v3.97 */
  climbBossesOver(win); /* the climbing dungeons' bosses */
}
/* the result card of an ordinary battle: rewards, story flags and where Continue goes */
function showBattleOver(win) {
  const d = S.foes[0],
    wy = d.kind === 'wyrm',
    ret = () => (S.battleReturn === 'castle' ? toCastle() : toMap());
  let t, p, b;
  if (win && wy && d.variant === 'sky') {
    S.flags.skyWyrm = true;
    const ups = awardBattle(30000, 60000);
    t = 'Victory';
    p =
      'Zephyrion, the Sky Dragon, falls from the storm! Ember, Rime, Earth, Tide and Sky: all five dragons are gone, and the realm is free. Gained 30,000 EXP and 60,000 G.' +
      (ups.length ? ' ' + ups.join(' ') : '');
    b = 'Continue';
    S.onContinue = () => toCastle('The storm breaks, and sunlight pours over the Tower of Aether.');
  } else if (win && wy && d.variant === 'tide') {
    ({ t, p, b } = showBattleOverTide(t, p, b));
  } else if (win && wy && d.variant === 'earth') {
    ({ t, p, b } = showBattleOverEarth(t, p, b));
  } else if (win && wy && d.variant === 'frost') {
    ({ t, p, b } = showBattleOverFrost(t, p, b));
  } else if (win && wy) {
    S.wyrmDone = true;
    const ups = awardBattle(1600, 1500);
    t = 'Victory';
    p = `Both forms felled in ${fmt(S.clock)}. Gained 1,600 EXP and 1,500 G.` + (ups.length ? ' ' + ups.join(' ') : '');
    b = 'Enter the world map';
    S.onContinue = () => toMap('The pass is clear. The world opens up before you.');
  } else if (win) {
    ({ t, p, b } = showBattleOverRewards(ret, t, p, b));
  } else if (wy && !d.variant) {
    t = 'The party has fallen';
    p = `${d.phase === 2 ? 'The Molten Dragon' : 'The Ember Dragon'} still had ${d.hp.toLocaleString()} of ${d.max.toLocaleString()} HP.`;
    b = 'Fight again';
    S.onContinue = newGame;
  } else {
    ({ t, p, b } = showBattleOverOther(t, p, b));
  }
  $('overT').textContent = t;
  $('overP').textContent = p;
  $('again').textContent = b;
  $('over').hidden = false;
  $('again').focus({ preventScroll: true });
}
/* part of showBattleOver */
function showBattleOverTide(t, p, b) {
  S.flags.tideWyrm = true;
  const ups = awardBattle(15000, 30000);
  S.bag.maelstromring = (S.bag.maelstromring || 0) + 1;
  S.items.megalixir = (S.items.megalixir || 0) + 3;
  t = 'Victory';
  p =
    'Maelstrom, the Water Dragon, sinks into the deep! Gained 15,000 EXP and 30,000 G. Found the Maelstrom Ring and 3 Grand Elixirs.' +
    (ups.length ? ' ' + ups.join(' ') : '');
  b = 'Continue';
  S.onContinue = () =>
    toMap('The whirlpool stills. Far to the northwest, the sea wall around the Tower of Aether crashes down.');
  return { t, p, b };
}
/* part of showBattleOver */
function showBattleOverEarth(t, p, b) {
  S.flags.worm = true;
  S.flags.heart = true;
  const ups = awardBattle(4000, 6000);
  S.bag.wyrmscale = (S.bag.wyrmscale || 0) + 1;
  S.items.elixir = (S.items.elixir || 0) + 2;
  t = 'Victory';
  p =
    'Gravemaw is defeated! Gained 4,000 EXP and 6,000 G. Found Dragonscale Mail and 2 Elixirs. From the rubble of its body you pry loose the Earthheart, a stone that thrums like a forge.' +
    (ups.length ? ' ' + ups.join(' ') : '');
  b = 'Continue';
  S.onContinue = () => toCastle('The tunnel ahead is clear. Far below, dwarven horns are sounding.');
  return { t, p, b };
}
/* part of showBattleOver */
function showBattleOverFrost(t, p, b) {
  S.flags.wyrm2 = true;
  const ups = awardBattle(3000, 5000);
  S.bag.frostbrand = (S.bag.frostbrand || 0) + 1;
  S.bag.rimecrown = (S.bag.rimecrown || 0) + 1;
  t = 'Victory';
  p =
    'Frostfang is defeated! Gained 3,000 EXP and 5,000 G. Found the Frostbrand and the Rime Crown.' +
    (ups.length ? ' ' + ups.join(' ') : '');
  b = 'Continue';
  S.onContinue = () => toCastle('The summit falls silent. Snow drifts down over the peak.');
  return { t, p, b };
}
/* part of showBattleOver */
function showBattleOverRewards(ret, t, p, b) {
  let ex = 0,
    gl = 0;
  const got = [];
  for (const f of S.foes) {
    const m = MON[f.kind];
    ex += m.exp;
    gl += m.gil;
    got.push(...rollDrops(f));
  }
  {
    const rm = S.battleRM || 1;
    if (rm !== 1) {
      ex = Math.round(ex * rm);
      gl = Math.round(gl * rm);
    }
  }
  {
    const dr = drinkRew();
    ex = Math.round(ex * dr.e);
    gl = Math.round(gl * dr.g);
  }
  for (const f of S.foes) S.kills[f.kind] = (S.kills[f.kind] || 0) + 1;
  const ups = awardBattle(ex, gl);
  let extra = '';
  if (S.foes.some(f => f.kind === 'ogre') && !S.flags.ogre) {
    S.flags.ogre = true;
    extra += ' The Hill Ogre is slain! King Aldous will want to hear of this.';
  }
  for (const f of S.foes) {
    const tm = MON[f.kind];
    if (tm && tm.towerBoss && !S.flags['tg' + tm.towerBoss]) {
      S.flags['tg' + tm.towerBoss] = true;
      extra += ` The ${tm.name} falls! The stairs above are open.`;
    }
  }
  if (S.foes.some(f => f.kind === 'magmaworm') && !S.flags.worm) {
    S.flags.worm = true;
    S.flags.heart = true;
    extra +=
      ' The Magma Worm is slain! From its molten core you take the Magma Heart, still glowing hot. The way down to Ironhold is open.';
  }
  if (S.foes.some(f => f.kind === 'yetiking') && !S.flags.yeti) {
    S.flags.yeti = true;
    extra += ' The Yeti Chieftain falls! The ledge is clear.';
  }
  if (S.foes.some(f => f.kind === 'sentinel') && !S.flags.sentinel) {
    S.flags.sentinel = true;
    extra += ' The sentinel crumbles. The grand chest is unguarded.';
  }
  for (const n of questNotices()) extra += ' ' + n;
  t = 'Victory';
  p =
    `Gained ${ex} EXP and ${gl} G.` +
    (got.length ? ` Found ${got.join(', ')}.` : '') +
    (ups.length ? ' ' + ups.join(' ') : '') +
    extra;
  b = 'Continue';
  S.onContinue = ret;
  return { t, p, b };
}
/* part of showBattleOver */
function showBattleOverOther(t, p, b) {
  const inC = S.battleReturn === 'castle';
  t = 'The party has fallen';
  p = inC
    ? IM && IM.dungeon
      ? `The party collapses ${IM.id.startsWith('dd') ? 'in the depths' : IM.id.startsWith('tw') ? 'in the tower' : 'on the mountain'}. You wake at the last save circle, fully rested.`
      : 'The sentinel drove you out. You wake in the castle guest rooms, fully rested.'
    : `The monsters drove you off. You wake at camp, fully rested.`;
  b = inC ? 'Wake up' : 'Return to camp';
  S.onContinue = () => {
    for (const h of S.heroes) {
      h.ko = false;
      h.hp = h.maxhp;
      h.mp = h.maxmp;
      h.poison = h.stone = h.confuse = false;
    }
    toMorning();
    if (inC && IM && IM.dungeon) {
      const fb = IM.id.startsWith('dd')
          ? 'dd1'
          : IM.id.startsWith('tw')
            ? 'tw1'
            : IM.id.startsWith('sk')
              ? 'sk1'
              : IM.id.startsWith('rh')
                ? 'rh1'
                : IM.id.startsWith('wd')
                  ? 'wd1'
                  : 'mt1',
        ls =
          S.lastSave && ensureMap(S.lastSave.map)
            ? S.lastSave
            : { map: fb, x: ensureMap(fb).entry.x, y: ensureMap(fb).entry.y };
      toCastle();
      enterInterior(ls.map, { x: ls.x, y: ls.y });
      say('You wake at the save circle.');
    } else if (inC) {
      S.cpos = { x: 5 * CT + 8, y: 11 * CT + 8 };
      toCastle('You wake in a guest bed.');
    } else toMap('You wake at camp, sore but alive.');
  };
  return { t, p, b };
}
function update(dt) {
  if ((S.scene === 'map' || S.scene === 'castle') && !S.paused && !S.dlg && !S.cut && !S.lock && S.wyrmDone)
    tickClock(dt);
  if (S.scene === 'map') {
    mapUpdate(dt);
    schoolsTick(dt);
    return;
  }
  if (S.scene === 'fish') {
    fishUpdate(dt);
    return;
  }
  if (S.scene === 'castle') {
    if (S.lock) lockTick(dt);
    castleUpdate(dt);
    return;
  }
  if (S.scene !== 'battle' || S.over) return;
  const flowing = !S.busy && !S.paused && !(S.mode === 'wait' && S.menu);
  if (!S.paused && !(S.mode === 'wait' && S.menu)) {
    for (const h of S.heroes)
      if (h.poison && !h.ko && !h.stone) {
        h.ptick = (h.ptick || 0) + dt;
        if (h.ptick >= 4) {
          h.ptick = 0;
          poisonTick(h);
        }
      }
    for (const d of S.foes)
      if (d.poison && !d.dead) {
        d.ptick = (d.ptick || 0) + dt;
        if (d.ptick >= 4) {
          d.ptick = 0;
          foePoisonTick(d);
        }
      }
  }
  if (flowing) {
    S.clock += dt;
    for (const h of S.heroes) {
      if (h.ko || h.stone) continue;
      if (h.protect > 0) h.protect = Math.max(0, h.protect - dt);
      if (h.haste > 0) h.haste = Math.max(0, h.haste - dt);
      if (h.shell > 0) h.shell = Math.max(0, h.shell - dt);
      if (h.regen > 0) {
        h.regen = Math.max(0, h.regen - dt);
        h.rtick = (h.rtick || 0) + dt;
        if (h.rtick >= 2 && h.hp < h.maxhp) {
          h.rtick = 0;
          heal(h, Math.max(1, Math.round(h.maxhp * 0.04)));
        }
      }
      if (!h.ready && !h.queued) {
        h.atb += (h.spd + 22) * dt * 1.35 * (h.haste > 0 ? 1.5 : 1) * drinkHaste();
        if (h.atb >= 100) {
          h.atb = 100;
          h.ready = true;
          h.defend = false;
          h.guard = false;
          S.readyQ.push(h);
        }
      }
    }
    for (const d of S.foes) {
      const wy = d.kind === 'wyrm';
      if (d.dead || d.queued) continue;
      d.atb += 36 * dt * (wy ? (d.phase === 2 ? 1.2 : 1) * (d.hp < d.max * 0.3 ? 1.35 : 1) : MON[d.kind].spd);
      if (d.atb >= 100) {
        d.atb = 100;
        d.queued = true;
        S.actQ.push({
          actor: d,
          run: () => {
            setTarget(d);
            return wy ? dragonAct() : monsterAct();
          },
        });
      }
    }
  }
  if (!S.busy && !S.paused && S.actQ.length) {
    const a = S.actQ.shift();
    S.busy = true;
    (async () => {
      try {
        await a.run();
      } catch (e) {
        console.error(e);
      }
      S.busy = false;
      afterAction();
    })();
  }
  if (!S.paused) {
    for (const h of S.readyQ.slice())
      if (h.confuse && !h.ko) {
        queueHero(h, 'confused');
      } else if (isAuto(h) && !h.ko) {
        const c = aiChoose(h);
        queueHero(h, c.kind, c.id, c.tg, c.foe || aiFoe(c));
      }
  }
  if (!S.menu && S.readyQ.length && !S.paused) openMenu(S.readyQ[0]);
}
