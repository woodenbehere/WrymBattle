/* ---------- v2.9: fishing at sea ---------- */
// #region FISH: see ../../data/0410-fish.js
/* FISH: see ../../data/0410-fish.js */
const FISHD = Object.fromEntries(FISH.map(f => [f.id, f]));
Object.assign(GEAR, {
  tidalrobe: { name: 'Tidecaller Robe', slot: 'body', who: MAGES, def: 40, mdef: 56, mag: 18, price: 90000 },
  pearlcrown: { name: 'Pearl Crown', slot: 'head', who: MAGES, def: 20, mdef: 32, mag: 12, price: 60000 },
  sirenpendant: { name: 'Siren’s Pendant', slot: 'acc', who: MAGES, mag: 18, mdef: 18, spd: 2, price: 60000 },
  kingfisher: {
    name: 'Kingfisher Ring',
    slot: 'acc',
    who: ALLC,
    str: 12,
    mag: 12,
    spd: 3,
    def: 8,
    mdef: 8,
    price: 50000,
  },
});
NPCSPR.angler = { pal: VPAL({ h: '#e8e8f0', t: '#3a6a8a', p: '#5a4a3a' }), map: VMAP.man };
const fbook = () => S.flags.fishbook || (S.flags.fishbook = {}),
  fbasket = () => S.flags.basket || (S.flags.basket = []),
  freg = () => S.flags.fishReg || (S.flags.fishReg = {});
const fishDate = iso => {
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return iso.slice(0, 10);
  }
};

// #endregion
// #region schools of fish on the world map
/* schools of fish on the world map */
function makeSchool(x, y) {
  const I = WORLD.isle,
    nearIsle = I && I.up && Math.hypot(x / TS - I.cx, y / TS - I.cy) < 22,
    deep = tileAt(x, y) === T_DEEP;
  const pool = FISH.filter(f => !f.fresh && (!f.isle || nearIsle)).map(f => ({
      f,
      w: f.w * (f.w <= 3 ? (nearIsle ? 2.2 : 1) * (deep ? 1.5 : 1) : 1),
    })),
    tot = pool.reduce((a, b) => a + b.w, 0);
  const roll = () => {
    let r = Math.random() * tot;
    for (const p of pool) {
      r -= p.w;
      if (r <= 0) return p.f;
    }
    return pool[0].f;
  };
  const fish = [];
  for (let i = 0, n = 2 + Math.floor(Math.random() * 4) + fishBoost() * 2; i < n; i++) {
    const sp = roll();
    fish.push({ id: sp.id, size: Math.round(sp.min + (sp.max - sp.min) * Math.pow(Math.random(), 1.6)) });
  }
  return { x, y, fish, chest: Math.random() < 0.35, ttl: rnd(45, 75), ph: Math.random() * 6 };
}
function schoolsTick(dt) {
  const bt = S.flags && S.flags.boat;
  if (!bt || !bt.boarded) {
    if (S.nearFish) {
      S.nearFish = false;
      renderMenu();
    }
    return;
  }
  const w = S.world;
  S.schools = (S.schools || []).filter(
    s => (s.ttl -= dt) > 0 && Math.hypot(s.x - w.x, s.y - w.y) < 16 * TS && (s.fish.length || s.chest)
  );
  S.schoolT = (S.schoolT == null ? 1.5 : S.schoolT) - dt;
  if (S.schoolT <= 0 && S.schools.length < 3 + fishBoost() * 2) {
    S.schoolT = rnd(4, 9) / (1 + fishBoost());
    for (let k = 0; k < 12; k++) {
      const a = Math.random() * 6.283,
        r = rnd(3, 8) * TS,
        x = w.x + Math.cos(a) * r,
        y = w.y + Math.sin(a) * r,
        t = tileAt(x, y);
      if (x < TS || y < TS || x > (WT - 1) * TS || y > (HT - 1) * TS || (t !== T_DEEP && t !== T_SHAL)) continue;
      if (WORLD.isle && WORLD.isle.set.has(Math.floor(y / TS) * WT + Math.floor(x / TS))) continue;
      S.schools.push(makeSchool(x, y));
      break;
    }
  }
  const nf = !!nearSchool();
  if (nf !== !!S.nearFish) {
    S.nearFish = nf;
    renderMenu();
  }
}
function nearSchool() {
  const w = S.world,
    bt = S.flags && S.flags.boat;
  if (!bt || !bt.boarded) return null;
  return (S.schools || []).find(s => Math.hypot(s.x - w.x, s.y - w.y) < 28) || null;
}
function drawSchools() {
  const w = S.world;
  for (const s of S.schools || []) {
    const sx = Math.round(s.x - w.x + W / 2),
      sy = Math.round(s.y - w.y + PY);
    if (zOff(sx, sy, 20)) continue;
    const fade = Math.min(1, s.ttl / 4);
    ctx.globalAlpha = fade;
    ctx.strokeStyle = 'rgba(232,246,255,.6)';
    const rr = 3 + ((S.t * 7 + s.ph) % 7);
    ctx.beginPath();
    ctx.ellipse(sx, sy, rr * 1.4, rr * 0.7, 0, 0, 7);
    ctx.stroke();
    ctx.fillStyle = 'rgba(8,24,56,.6)';
    for (let i = 0; i < Math.min(6, s.fish.length + 2); i++) {
      const a = S.t * 1.6 + i * 1.1 + s.ph,
        fx = sx + Math.cos(a) * 7,
        fy = sy + Math.sin(a) * 3.5;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 2.6, 1.2, Math.cos(a) > 0 ? -0.3 : 0.3, 0, 7);
      ctx.fill();
    }
    if (s.chest && Math.floor(S.t * 3 + s.ph) % 4 === 0) {
      ctx.fillStyle = '#ffe07a';
      ctx.fillRect(sx + 5, sy - 4, 1, 1);
      ctx.fillRect(sx + 4, sy - 3, 3, 1);
      ctx.fillRect(sx + 5, sy - 2, 1, 1);
    }
    ctx.globalAlpha = 1;
  }
}

// #endregion
// #region the fishing scene: a side view under the surface
/* the fishing scene: a side view under the surface */
const FSURF = 40,
  FBOT = 131,
  FTIP = { x: 194, y: 9 };
async function startFishing() {
  const sc = nearSchool();
  if (!sc || S.scene !== 'map') return;
  S.scene = 'trans';
  S.transIn = false;
  for (const k in keys) keys[k] = false;
  steer = null;
  S.world.moving = false;
  for (let i = 0; i < 2; i++) {
    flash('#bfefff', 140);
    await sleep(170);
  }
  await addFx(500, (c, p) => {
    c.fillStyle = `rgba(10,40,90,${p})`;
    c.fillRect(0, 0, W, H * p);
  });
  const fish = sc.fish.map(o => {
    const sp = FISHD[o.id],
      k = (o.size - sp.min) / Math.max(1, sp.max - sp.min);
    return {
      o,
      sp,
      size: o.size,
      len: Math.round(sp.len * (0.8 + 0.45 * k)),
      x: rnd(20, 176),
      y: rnd(sp.depth[0], sp.depth[1]),
      dir: Math.random() < 0.5 ? -1 : 1,
      spd: rnd(8, 16) / (1 + sp.str * 0.15),
      state: 'swim',
      cool: 0,
      turnT: rnd(1, 4),
    };
  });
  S.fishing = {
    school: sc,
    state: 'aim',
    lx: FTIP.x,
    ly: FTIP.y,
    reel: false,
    lastReel: -9,
    tension: 0,
    fish,
    chest: sc.chest ? { x: rnd(30, 170), got: false } : null,
    hooked: null,
    t: 0,
    bub: [],
    trip: [],
    loot: [],
    had: fishSnap(),
    tip: null,
  };
  S.scene = 'fish';
  stage.classList.remove('map', 'castle');
  stage.classList.add('fish');
  popsEl.innerHTML = '';
  say(
    `Vesh readies a rod. ${fish.length} fish below${sc.chest ? ', and something glints on the seabed' : ''}. Tap the water to cast.`
  );
  renderMenu();
}
function stopFishing() {
  const F = S.fishing;
  if (F) {
    /* a beaten fish on its way out of the water is already yours */
    if (F.mg && F.mg.done && F.mg.fin) F.mg.fin();
    const sc = F.school;
    sc.fish = F.fish.map(f => f.o);
    /* v3.276: a chest still on its way up sinks back, and is there next time */
    if (F.chest && F.chest.got && F.state !== 'treasure') sc.chest = false;
  }
  S.fishing = null;
  S.scene = 'map';
  stage.classList.remove('fish');
  stage.classList.add('map');
  popsEl.innerHTML = '';
  const n = F ? F.trip.length : 0;
  say(n ? `Vesh stows the rod with ${n} fish.` : 'Vesh stows the rod.');
  renderMenu();
  syncFishHud();
  saveGame();
}
function fishCast(x) {
  const F = S.fishing;
  if (!F || F.state !== 'aim') return;
  F.state = 'cast';
  F.castT = 0;
  F.tip = null;
  F.castTo = Math.max(14, Math.min(182, x));
  F.reel = false;
}
function fishPress() {
  const F = S.fishing;
  if (!F) return;
  if (F.state === 'aim') return fishCast(rnd(50, 160));
  if (F.state === 'bite') {
    F.hookPress = true;
    return;
  }
  /* a tap puts the catch card away, once there has been time to see it */
  if (F.state === 'land') {
    if (F.t - F.cardAt > 0.4) F.landT = 0;
    return;
  }
  if (F.state === 'done') {
    /* after this press is over, so it isn't also a step on the map */
    if (F.t - F.cardAt > 0.4) setTimeout(() => S.fishing === F && stopFishing(), 0);
    return;
  }
  F.reel = true;
  F.lastReel = F.t;
}
function fishRelease() {
  if (S.fishing) S.fishing.reel = false;
}
function fishLose(f, msg, remove) {
  const F = S.fishing;
  F.hooked = null;
  F.tension = 0;
  if (remove) {
    const i = F.fish.indexOf(f);
    if (i >= 0) F.fish.splice(i, 1);
  } else {
    f.state = 'swim';
    f.cool = 5;
    f.dir = -1;
  }
  F.state = 'aim';
  say(msg);
  fishTip(msg);
  renderMenu();
}
function fishUpdate(dt) {
  const F = S.fishing;
  if (!F || S.paused) return;
  F.t += dt;
  const reelMul = S.flags.fishReel ? 1.4 : 1,
    lineMul = S.flags.fishLine ? 0.7 : 1;
  if (Math.random() < dt * 3) F.bub.push({ x: rnd(4, 250), y: FBOT, v: rnd(10, 22) });
  F.bub = F.bub.filter(b => (b.y -= b.v * dt) > FSURF);
  for (const f of F.fish) {
    if (f.cool > 0) f.cool -= dt;
    if (f.state === 'swim') {
      f.x += f.dir * f.spd * dt;
      f.turnT -= dt;
      if (f.x < 12 || f.x > 182 || f.turnT <= 0) {
        f.dir = f.x < 12 ? 1 : f.x > 182 ? -1 : -f.dir;
        f.turnT = rnd(1.5, 4);
      }
      f.y += Math.sin(F.t * 1.3 + f.x * 0.05) * 3 * dt;
      f.y = Math.max(f.sp.depth[0], Math.min(f.sp.depth[1], f.y));
    }
  }
  const engaged = F.fish.find(f => f.state === 'approach' || f.state === 'nibble' || f.state === 'bite');
  (Object.prototype.hasOwnProperty.call(FISH_STATE, F.state) ? FISH_STATE[F.state] : FISH_STATE._default)?.({
    F,
    dt,
    engaged,
    lineMul,
    reelMul,
  });
}
const FISH_STATE = {
  cast($k) {
    const { F, dt } = $k;
    F.castT += dt / 0.6;
    const p = Math.min(1, F.castT);
    F.lx = FTIP.x + (F.castTo - FTIP.x) * p;
    F.ly = FTIP.y + (FSURF - FTIP.y) * p - Math.sin(p * Math.PI) * 26;
    if (p >= 1) {
      F.state = 'lure';
      F.ly = FSURF + 1;
      for (let k = 0; k < 8; k++)
        part(F.lx, FSURF, { vx: rnd(-20, 20), vy: rnd(-40, -10), g: 90, life: 0.5, c: '#e8f6ff' });
      renderMenu();
    }
  },
  lure($k) {
    const { F, dt, engaged, reelMul } = $k;
    if (F.reel) {
      const dx = FTIP.x - 4 - F.lx;
      F.lx += Math.sign(dx) * Math.min(Math.abs(dx), 44 * reelMul * dt);
      F.ly = Math.max(FSURF + 1, F.ly - 20 * reelMul * dt);
      F.lastReel = F.t;
    } else F.ly = Math.min(FBOT - 2, F.ly + 13 * dt);
    if (F.lx >= FTIP.x - 6 && F.ly <= FSURF + 3) {
      for (const f of F.fish)
        if (f.state !== 'swim') {
          f.state = 'swim';
          f.cool = 1;
        }
      F.state = 'aim';
      F.lx = FTIP.x;
      F.ly = FTIP.y;
      say('Reeled in. Tap the water to cast again.');
      renderMenu();
      return;
    }
    if (F.chest && !F.chest.got && F.ly >= FBOT - 6 && Math.abs(F.lx - F.chest.x) < 9) {
      F.state = 'treasure';
      F.chest.got = true;
      say('Snagged something heavy on the seabed! Reel it in.');
      renderMenu();
      return;
    }
    const moving = F.t - F.lastReel < 1.1 || F.ly < FBOT - 3;
    if (!engaged && moving)
      for (const f of F.fish) {
        if (f.state !== 'swim' || f.cool > 0) continue;
        const R = (48 / (0.7 + f.sp.str * 0.3)) * (1 + 0.35 * fishBoost());
        if (Math.hypot(f.x - F.lx, f.y - F.ly) < R) {
          f.state = 'approach';
          break;
        }
      }
    for (const f of F.fish) {
      if (f.state === 'approach') {
        const mx = f.x + (f.dir * f.len) / 2,
          dx = F.lx - mx,
          dy = F.ly - f.y;
        f.dir = dx > 0 ? 1 : -1;
        const d = Math.hypot(dx, dy),
          v = f.spd * 1.5 * dt;
        if (d < 3) {
          f.state = 'nibble';
          f.nib = 1 + Math.floor(Math.random() * 3);
          f.nibT = 0.6;
        } else {
          f.x += (dx / d) * v;
          f.y += (dy / d) * v;
        }
      } else if (f.state === 'nibble') {
        f.x = F.lx - (f.dir * f.len) / 2;
        f.y = F.ly;
        if (F.reel) {
          f.state = 'swim';
          f.cool = 3;
          f.dir = -f.dir;
          say('The fish darts away! Keep still while it nibbles.');
          fishTip('It darts away! Keep still while it nibbles');
          continue;
        }
        f.nibT -= dt;
        if (f.nibT <= 0) {
          f.nib--;
          F.ly += 1.5;
          if (f.nib <= 0) {
            f.state = 'bite';
            F.state = 'bite';
            F.biteT = Math.max(0.35, 0.8 - 0.09 * f.sp.str);
            F.hookPress = false;
            say('A bite! Tap now!');
            renderMenu();
          } else f.nibT = 0.6;
        }
      }
    }
  },
  bite($k) {
    const { F, dt, engaged } = $k;
    const f = engaged;
    if (!f) {
      F.state = 'lure';
      renderMenu();
      return;
    }
    f.x = F.lx - (f.dir * f.len) / 2;
    F.ly = Math.min(FBOT - 2, F.ly + 6 * dt);
    f.y = F.ly;
    F.biteT -= dt;
    if (F.hookPress) {
      F.hookPress = false;
      f.state = 'hooked';
      F.hooked = f;
      F.state = 'fight';
      f.stam = f.sp.sta * (0.7 + (0.6 * (f.size - f.sp.min)) / Math.max(1, f.sp.max - f.sp.min));
      f.pull = true;
      f.phaseT = rnd(0.8, 1.6) * (0.8 + f.sp.str * 0.2);
      F.tension = 10;
      say('Hooked! Keep the fish in the ring: hold to raise it, let go to sink it.');
      shake();
      renderMenu();
    } else if (F.biteT <= 0) {
      f.state = 'swim';
      f.cool = 4;
      f.dir = -f.dir;
      F.state = 'lure';
      say('Too slow! It stole a nibble and swam off.');
      fishTip('Too slow! It swam off');
      renderMenu();
    }
  },
  fight($k) {
    const { F, dt, lineMul, reelMul } = $k;
    const f = F.hooked;
    f.phaseT -= dt;
    if (f.phaseT <= 0) {
      if (f.stam <= 0) f.pull = false;
      else f.pull = !f.pull;
      f.phaseT = f.pull ? rnd(0.8, 1.8) * (0.7 + f.sp.str * 0.25) : rnd(0.8, 1.6);
    }
    const tx = FTIP.x - 4,
      ty = FSURF + 3,
      dx = tx - f.x,
      dy = ty - f.y,
      d = Math.max(1, Math.hypot(dx, dy)),
      heavy = 1 / (0.75 + f.sp.str * 0.22);
    if (f.pull) {
      f.dir = dx > 0 ? -1 : 1;
      const ps = (6 + f.sp.str * 7) * dt;
      f.x -= (dx / d) * ps * 0.9;
      f.y = Math.min(FBOT - 4, f.y - (dy / d) * ps * 0.5 + ps * 0.3);
      f.stam -= dt * (F.reel ? 1.6 : 1);
      if (F.reel) {
        F.tension += (14 + f.sp.str * 10) * lineMul * dt;
        f.x += (dx / d) * 12 * reelMul * heavy * dt;
        f.y += (dy / d) * 12 * reelMul * heavy * dt;
      } else F.tension -= 26 * dt;
      if (Math.random() < dt * 10) part(f.x, f.y, { vx: rnd(-20, 20), vy: rnd(-20, 5), life: 0.3, c: '#e8f6ff' });
    } else {
      f.dir = dx > 0 ? 1 : -1;
      if (F.reel) {
        f.x += (dx / d) * 36 * reelMul * heavy * dt;
        f.y += (dy / d) * 36 * reelMul * heavy * dt;
        F.tension -= 8 * dt;
      } else F.tension -= 34 * dt;
    }
    F.tension = Math.max(0, Math.min(100, F.tension));
    F.lx = f.x + (f.dir * f.len) / 2;
    F.ly = f.y;
    if (F.tension >= 100) {
      fishLose(f, 'SNAP! The line broke and the fish got away.', true);
      shake();
      return;
    }
    if (f.x < 4) {
      fishLose(f, 'The fish ran out all your line and got away.', true);
      return;
    }
    if (f.x >= tx - 6 && f.y <= ty + 6) landFish(f);
  },
  treasure($k) {
    const { F, dt, reelMul } = $k;
    if (F.reel) {
      const dx = FTIP.x - 4 - F.lx;
      F.lx += Math.sign(dx) * Math.min(Math.abs(dx), 18 * reelMul * dt);
      F.ly = Math.max(FSURF + 1, F.ly - 14 * reelMul * dt);
      F.tension = Math.min(60, F.tension + 6 * dt);
    } else {
      F.ly = Math.min(FBOT - 2, F.ly + 6 * dt);
      F.tension = Math.max(0, F.tension - 20 * dt);
    }
    if (F.lx >= FTIP.x - 8 && F.ly <= FSURF + 4) {
      F.state = 'land';
      F.landT = 3.6;
      F.cardAt = F.t;
      const was = fishSnap(),
        msg = openSeaChest(),
        loot = fishLoot(was);
      F.landing = { chest: true, msg, loot: [loot] };
      F.loot.push(loot);
      F.tension = 0;
      say(F.landing.msg);
      renderMenu();
      saveGame();
    }
  },
  land($k) {
    const { F, dt } = $k;
    F.landT -= dt;
    if (F.landT <= 0) {
      F.landing = null;
      F.lx = FTIP.x;
      F.ly = FTIP.y;
      /* nothing left below: show the whole trip, then back to the map (v3.276) */
      F.state = F.fish.length || (F.chest && !F.chest.got) ? 'aim' : 'done';
      if (F.state === 'done') {
        F.cardAt = F.t;
        say(`That was the last fish here. ${F.trip.length} caught.`);
      }
      renderMenu();
    }
  },
};
function landFish(f) {
  const F = S.fishing,
    b = fbook(),
    id = f.sp.id,
    e = b[id] || (b[id] = { n: 0, best: 0, date: null, first: null }),
    now = new Date().toISOString(),
    rec = f.size > e.best;
  e.n++;
  if (!e.first) e.first = now;
  if (rec) {
    e.best = f.size;
    e.date = now;
  }
  fbasket().push({ sp: id, size: f.size });
  const i = F.fish.indexOf(f);
  if (i >= 0) F.fish.splice(i, 1);
  F.hooked = null;
  F.tension = 0;
  F.state = 'land';
  F.landT = 2.4;
  F.cardAt = F.t;
  F.landing = { fish: f, rec, first: e.n === 1, per: !!f._pf, loot: f._loot || [] };
  F.trip.push({ sp: f.sp, size: f.size, first: e.n === 1 });
  say(
    `Caught a ${f.size} cm ${f.sp.name}!` + (e.n === 1 ? ' A new kind for the Fish Book!' : rec ? ' A new record!' : '')
  );
  for (let k = 0; k < 20; k++)
    part(FTIP.x - 4, FSURF, { vx: rnd(-40, 40), vy: rnd(-70, -20), g: 120, life: 0.6, c: '#e8f6ff' });
  renderMenu();
  saveGame();
}
function openSeaChest() {
  const f = S.flags,
    arm = ['tidalrobe', 'pearlcrown', 'sirenpendant'].filter(id => !f['sea_' + id]),
    r = Math.random();
  if (arm.length && r < 0.3) {
    const id = pick(arm);
    f['sea_' + id] = true;
    S.bag[id] = (S.bag[id] || 0) + 1;
    return `Inside the chest: the ${GEAR[id].name}! Sea magic hums through it. Equip it from the Party menu.`;
  }
  if (r < 0.62) {
    const g = 500 + Math.floor(Math.random() * 26) * 100;
    S.gil += g;
    return `Inside the chest: ${fmtG(g)} in old coins.`;
  }
  const it = pick(['elixir', 'hiether', 'xpotion', 'megalixir', 'remedy']);
  S.items[it] = (S.items[it] || 0) + 1;
  return `Inside the chest: a ${ITEMS[it].name}.`;
}
function renderFishMenu() {
  const F = S.fishing;
  if (!F) return;
  cmdEl.innerHTML =
    `<div class="cmd-h"><span class="who">Fishing</span><span class="cls">Vesh · ${esc(fishHint(F))}</span></div>` +
    (F.state === 'aim'
      ? opt('fishcast', 'Cast', '', 'Or tap the water where you want the lure to land')
      : F.state === 'bite'
        ? opt('reel', 'HOOK!', '', 'Tap now!', false, 'armed hook')
        : F.state === 'land' || F.state === 'done'
          ? opt('reel', F.state === 'done' ? 'Back to the map' : 'Go on')
          : opt('reel', 'Reel', '', 'Hold to reel in', F.state === 'cast', 'reel')) +
    opt('fishstop', 'Stop fishing') +
    `<div class="log"><p>${esc(`Here: ${fishLeft(F)}`)}</p><p>${esc(S.log[S.log.length - 1] || '')}</p></div>`;
  syncFishHud();
}
cmdEl.addEventListener('pointerdown', e => {
  if (S.scene !== 'fish') return;
  const b = e.target.closest('[data-a="reel"]');
  if (!b || b.disabled) return;
  e.preventDefault();
  fishPress();
});
addEventListener('pointerup', fishRelease);
addEventListener('pointercancel', fishRelease);
stage.addEventListener('pointerdown', e => {
  if (S.scene !== 'fish' || e.target.closest('.overlay,.dlg') || e.target === miniEl) return;
  const r = cv.getBoundingClientRect(),
    x = ((e.clientX - r.left) / r.width) * W,
    y = ((e.clientY - r.top) / r.height) * H;
  const F = S.fishing;
  if (!F) return;
  e.preventDefault();
  if (F.state === 'aim') {
    if (y > FSURF - 24 && x < 190) fishCast(x);
    return;
  }
  fishPress();
});
addEventListener('keydown', e => {
  if (S.scene !== 'fish' || S.dlg || (e.target.closest && e.target.closest('.sheet:not([hidden])'))) return;
  const k = e.key;
  if (k === ' ' || k === 'z' || k === 'Z' || k === 'Enter') {
    e.preventDefault();
    if (!e.repeat) fishPress();
  } else if (k === 'Escape') {
    e.preventDefault();
    stopFishing();
  }
});
addEventListener('keyup', e => {
  if (e.key === ' ' || e.key === 'z' || e.key === 'Z' || e.key === 'Enter') fishRelease();
});

// #endregion
// #region the Fish Book
/* the Fish Book */
function openFishBook() {
  drawFishBook();
  openSheet($('fishOv'), $('fishClose'));
}
function drawFishBook() {
  const b = fbook(),
    reg = freg(),
    bk = fbasket();
  $('fishCount').textContent = `${Object.keys(b).length} / ${FISH.length}`;
  $('fishMsg').textContent = bk.length
    ? `In your basket: ${bk.length} fish. Bring them to Old Gill at the Adventurers’ Guild.`
    : 'Catch fish at sea and bring them to Old Gill at the Adventurers’ Guild in Valemont Village.';
  $('fishList').innerHTML = FISH.map(f => {
    const e = b[f.id];
    if (!e)
      return `<div class="srow"><div class="sinfo"><b>???</b><span>${f.isle ? 'Said to lurk only in the waters around the Isle of Aether.' : f.w <= 3 ? 'A rare catch. Try the deep sea.' : 'Not caught yet.'}</span></div><div class="sbuy"><span class="own">${f.min}–${f.max} cm</span></div></div>`;
    return `<div class="srow"><div class="sinfo"><b>${esc(f.name)}</b><span>Largest: ${e.best} cm · ${esc(fishDate(e.date))}</span><span class="cmp">Caught ${e.n} · first on ${esc(fishDate(e.first))}${reg[f.id] ? ' · <span class="up">registered with Gill</span>' : ''}</span></div><div class="sbuy"><span class="own">${f.min}–${f.max} cm</span></div></div>`;
  }).join('');
}
$('fishClose').onclick = () => {
  closeSheet($('fishOv'));
  renderMenu();
};

// #endregion
// #region Old Gill, the guild's angler
/* Old Gill, the guild's angler */
const FISH_MILES = [
  {
    n: 3,
    give: () => {
      S.flags.fishLine = true;
    },
    lines: [
      'Old Gill: Three kinds already! Take my Sturdy Line. It holds a lot more strain before it snaps.',
      'Received the Sturdy Line!',
    ],
  },
  {
    n: 6,
    give: () => {
      S.flags.fishReel = true;
    },
    lines: [
      'Old Gill: Six kinds! You’ve earned my Master Reel. It pulls in line much faster.',
      'Received the Master Reel!',
    ],
  },
  {
    n: 9,
    give: () => {
      S.items.megalixir = (S.items.megalixir || 0) + 3;
    },
    lines: [
      'Old Gill: Nine kinds… I haven’t seen a collection like this in forty years. Take these Grand Elixirs.',
      'Received 3 Grand Elixirs!',
    ],
  },
  {
    n: 12,
    give: () => {
      S.bag.kingfisher = (S.bag.kingfisher || 0) + 1;
    },
    lines: [
      'Old Gill: Every kind in the sea. Even the Aether Sea Serpent! You’re the finest angler I’ve ever met.',
      'Old Gill: Wear my Kingfisher Ring. It belonged to my teacher.',
      'Received the Kingfisher Ring!',
    ],
  },
];
MAPS.guild.npcs.push({
  x: 11,
  y: 2,
  spr: 'angler',
  talk: () => {
    const f = S.flags,
      reg = freg(),
      bk = fbasket();
    if (!f.port)
      return [
        'Old Gill: Name’s Gill. I fished these waters for fifty years, until my knees gave out.',
        'Old Gill: Get yourselves a ship someday, and bring me what swims out there. I pay well.',
      ];
    if (!bk.length) {
      const n = Object.keys(reg).length,
        next = FISH_MILES.find(m => n < m.n);
      return [
        `Old Gill: You’ve brought me ${n} of the ${FISH.length} kinds in these seas.`,
        next
          ? `Old Gill: Bring me ${next.n - n} more new kind${next.n - n > 1 ? 's' : ''} and I’ll have something for you.`
          : 'Old Gill: There’s nothing left in the sea I haven’t seen. Thanks to you.',
        'Old Gill: Sail near a school of fish and choose Fish. Hold Reel to work the lure, wait out the nibbles, then HOOK when it bites. Ease off when a big one thrashes.',
      ];
    }
    let gil = 0;
    const fresh = [];
    for (const c of bk) {
      const sp = FISHD[c.sp];
      gil += Math.round((sp.price * c.size) / ((sp.min + sp.max) / 2));
      if (!reg[c.sp]) {
        reg[c.sp] = true;
        fresh.push(sp.name);
      }
    }
    const cnt = bk.length;
    f.basket = [];
    S.gil += gil;
    const lines = [`Old Gill: ${cnt} fish! Let’s have a look…`];
    if (fresh.length)
      lines.push(`Old Gill: A ${fresh.join(', and a ')}! I’ll put ${fresh.length > 1 ? 'those' : 'that'} on my wall.`);
    lines.push(`Old Gill: Here’s ${fmtG(gil)} for the lot.`);
    const n = Object.keys(reg).length;
    for (const m of FISH_MILES)
      if (n >= m.n && !f['fm' + m.n]) {
        f['fm' + m.n] = true;
        m.give();
        lines.push(...m.lines);
      }
    saveGame();
    renderMenu();
    return lines;
  },
});
// #endregion
