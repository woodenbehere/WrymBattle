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
  };
  S.scene = 'fish';
  stage.classList.remove('map', 'castle', 'town');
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
    const sc = F.school;
    sc.fish = F.fish.map(f => f.o);
    if (F.chest && F.chest.got) sc.chest = false;
  }
  S.fishing = null;
  S.scene = 'map';
  stage.classList.remove('fish');
  stage.classList.add('map');
  popsEl.innerHTML = '';
  say('Vesh stows the rod.');
  renderMenu();
  saveGame();
}
function fishCast(x) {
  const F = S.fishing;
  if (!F || F.state !== 'aim') return;
  F.state = 'cast';
  F.castT = 0;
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
  if (F.state === 'land') return;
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
  switch (F.state) {
    case 'cast': {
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
      break;
    }
    case 'lure': {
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
        say(
          F.fish.length || (F.chest && !F.chest.got)
            ? 'Reeled in. Tap the water to cast again.'
            : 'The school has scattered. Stop fishing to sail on.'
        );
        renderMenu();
        break;
      }
      if (F.chest && !F.chest.got && F.ly >= FBOT - 6 && Math.abs(F.lx - F.chest.x) < 9) {
        F.state = 'treasure';
        F.chest.got = true;
        say('Snagged something heavy on the seabed! Reel it in.');
        renderMenu();
        break;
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
              say('!  Tap HOOK now!');
              renderMenu();
            } else f.nibT = 0.6;
          }
        }
      }
      break;
    }
    case 'bite': {
      const f = engaged;
      if (!f) {
        F.state = 'lure';
        renderMenu();
        break;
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
        say(`Hooked! Hold Reel, and ease off when it thrashes.`);
        shake();
        renderMenu();
      } else if (F.biteT <= 0) {
        f.state = 'swim';
        f.cool = 4;
        f.dir = -f.dir;
        F.state = 'lure';
        say('Too slow! It stole a nibble and swam off.');
        renderMenu();
      }
      break;
    }
    case 'fight': {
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
        break;
      }
      if (f.x < 4) {
        fishLose(f, 'The fish ran out all your line and got away.', true);
        break;
      }
      if (f.x >= tx - 6 && f.y <= ty + 6) landFish(f);
      break;
    }
    case 'treasure': {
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
        F.landT = 2.4;
        F.landing = { chest: true, msg: openSeaChest() };
        F.tension = 0;
        banner('Treasure!');
        say(F.landing.msg);
        renderMenu();
        saveGame();
      }
      break;
    }
    case 'land': {
      F.landT -= dt;
      if (F.landT <= 0) {
        F.state = 'aim';
        F.landing = null;
        F.lx = FTIP.x;
        F.ly = FTIP.y;
        if (!F.fish.length && !(F.chest && !F.chest.got)) say('The school has scattered. Stop fishing to sail on.');
        renderMenu();
      }
      break;
    }
  }
}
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
  F.landing = { fish: f, rec, first: e.n === 1 };
  banner(`${f.sp.name} · ${f.size} cm`);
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
function drawFishShape(c, f, x, y, dir, L) {
  const sp = f.sp || f,
    h = L * (sp.round ? 0.7 : sp.flat ? 0.32 : sp.eel ? 0.16 : sp.squid ? 0.36 : 0.42),
    fx = v => x + dir * v;
  if (sp.eel) {
    c.fillStyle = sp.col;
    for (let i = 0; i < L; i += 2) {
      const yy = y + Math.sin(S.t * 6 + i * 0.25) * h * 0.6;
      c.fillRect(
        Math.round(fx(L / 2 - i)) - 1,
        Math.round(yy - h / 2),
        2,
        Math.max(2, Math.round(h * (1 - (i / L) * 0.6)))
      );
    }
    c.fillStyle = sp.belly;
    for (let i = 4; i < L; i += 6)
      c.fillRect(Math.round(fx(L / 2 - i)), Math.round(y + Math.sin(S.t * 6 + i * 0.25) * h * 0.6), 1, 1);
    c.fillStyle = '#ffd34a';
    c.fillRect(Math.round(fx(L / 2 - 2)), Math.round(y - h / 2 + 1), 1, 1);
    return;
  }
  if (sp.squid) {
    c.fillStyle = sp.col;
    c.beginPath();
    c.ellipse(x + dir * L * 0.1, y, L * 0.3, h / 2, 0, 0, 7);
    c.fill();
    c.strokeStyle = sp.col;
    for (let k = -2; k <= 2; k++) {
      c.beginPath();
      c.moveTo(fx(-L * 0.15), y + k * h * 0.15);
      c.lineTo(fx(-L * 0.5), y + k * h * 0.25 + Math.sin(S.t * 8 + k) * 2);
      c.stroke();
    }
    c.fillStyle = '#1b1012';
    c.fillRect(Math.round(fx(L * 0.25)), Math.round(y - 1), 1, 1);
    return;
  }
  c.fillStyle = sp.col;
  c.beginPath();
  c.moveTo(fx(-L * 0.38), y);
  c.lineTo(fx(-L * 0.55), y - h * 0.55);
  c.lineTo(fx(-L * 0.55), y + h * 0.55);
  c.closePath();
  c.fill();
  c.beginPath();
  c.ellipse(x, y, L * 0.42, h / 2, 0, 0, 7);
  c.fill();
  c.fillStyle = sp.belly;
  c.beginPath();
  c.ellipse(x, y + h * 0.18, L * 0.34, h * 0.24, 0, 0, 7);
  c.fill();
  if (sp.stripe) {
    c.fillStyle = sp.stripe;
    c.fillRect(Math.round(Math.min(fx(-L * 0.3), fx(L * 0.3))), Math.round(y - 1), Math.round(L * 0.6), 1);
  }
  if (sp.spots) {
    c.fillStyle = sp.spots;
    for (let k = 0; k < 4; k++)
      c.fillRect(Math.round(fx(-L * 0.2 + k * L * 0.1)), Math.round(y - h * 0.2 + (k % 2) * 2), 1, 1);
  }
  c.fillStyle = sp.col;
  c.beginPath();
  c.moveTo(fx(-L * 0.05), y - h / 2);
  c.lineTo(fx(-L * 0.2), y - h * 0.85);
  c.lineTo(fx(L * 0.12), y - h / 2);
  c.closePath();
  c.fill();
  if (sp.sword) {
    c.fillStyle = '#c8d0e8';
    c.fillRect(Math.round(Math.min(fx(L * 0.4), fx(L * 0.85))), Math.round(y - 1), Math.round(L * 0.45), 1);
  }
  c.fillStyle = '#ffffff';
  c.fillRect(Math.round(fx(L * 0.26)) - 1, Math.round(y - h * 0.15) - 1, 2, 2);
  c.fillStyle = '#1b1012';
  c.fillRect(Math.round(fx(L * 0.27)), Math.round(y - h * 0.15), 1, 1);
}
function fishRender(dt) {
  const F = S.fishing;
  if (!F) return;
  const PD = !!(F.school && F.school.pond);
  const fsk = fishSky();
  let g = ctx.createLinearGradient(0, 0, 0, FSURF);
  g.addColorStop(0, fsk[0]);
  g.addColorStop(1, fsk[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, FSURF);
  ctx.fillStyle = wxType() === 'clear' && !isNight() ? 'rgba(255,255,255,.7)' : 'rgba(0,0,0,0)';
  ctx.fillRect(30, 8, 26, 2);
  ctx.fillRect(36, 6, 12, 2);
  ctx.fillRect(120, 14, 30, 2);
  g = ctx.createLinearGradient(0, FSURF, 0, H);
  g.addColorStop(0, PD ? '#4a8a7a' : '#2a78c8');
  g.addColorStop(0.6, PD ? '#2e5a46' : '#164a8a');
  g.addColorStop(1, PD ? '#1a3024' : '#0a2048');
  ctx.fillStyle = g;
  ctx.fillRect(0, FSURF, W, H - FSURF);
  ctx.fillStyle = 'rgba(191,239,255,.08)';
  for (let k = 0; k < 5; k++) {
    const x = ((k * 61 + S.t * 6) % 300) - 20;
    ctx.beginPath();
    ctx.moveTo(x, FSURF);
    ctx.lineTo(x + 14, FSURF);
    ctx.lineTo(x + 44, H);
    ctx.lineTo(x + 20, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = PD ? '#5a4a30' : '#c8b080';
  ctx.fillRect(0, FBOT, W, H - FBOT);
  ctx.fillStyle = PD ? '#3e3220' : '#a89060';
  for (let x = 0; x < W; x += 7) ctx.fillRect(x, FBOT + 2 + ((x * 7) % 5), 3, 1);
  for (const [x, h] of [
    [18, 22],
    [40, 14],
    [96, 26],
    [150, 18],
    [176, 12],
    [240, 20],
  ]) {
    ctx.strokeStyle = '#2a8a4a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, FBOT);
    for (let k = 1; k <= 4; k++) ctx.lineTo(x + Math.sin(S.t * 1.5 + k + x) * 3, FBOT - (h * k) / 4);
    ctx.stroke();
    ctx.lineWidth = 1;
  }
  for (const [x, w2] of [
    [64, 16],
    [126, 10],
    [208, 20],
  ]) {
    ctx.fillStyle = '#5a5a6a';
    ctx.fillRect(x, FBOT - 6, w2, 6);
    ctx.fillStyle = '#7a7a8a';
    ctx.fillRect(x + 2, FBOT - 6, w2 - 4, 2);
  }
  ctx.fillStyle = 'rgba(232,246,255,.6)';
  for (const b of F.bub) ctx.fillRect(Math.round(b.x + Math.sin(b.y * 0.2) * 2), Math.round(b.y), 1, 1);
  if (F.chest && !F.chest.got) {
    const x = Math.round(F.chest.x) - 5;
    ctx.fillStyle = '#3a2418';
    ctx.fillRect(x, FBOT - 7, 11, 8);
    ctx.fillStyle = '#8a5a2a';
    ctx.fillRect(x + 1, FBOT - 6, 9, 6);
    ctx.fillStyle = '#c8902a';
    ctx.fillRect(x + 1, FBOT - 4, 9, 1);
    ctx.fillStyle = '#ffd34a';
    ctx.fillRect(x + 5, FBOT - 4, 1, 2);
    if (Math.floor(S.t * 3) % 3 === 0) {
      ctx.fillStyle = '#fff3c4';
      ctx.fillRect(x + 8, FBOT - 9, 1, 1);
    }
  }
  for (const f of F.fish) {
    if (f === F.hooked) continue;
    drawFishShape(ctx, f, f.x, f.y, f.dir, f.len);
    if (f.state === 'bite') {
      ctx.fillStyle = '#ffd34a';
      ctx.fillRect(Math.round(f.x) - 1, Math.round(f.y - f.len * 0.4 - 9), 2, 5);
      ctx.fillRect(Math.round(f.x) - 1, Math.round(f.y - f.len * 0.4 - 3), 2, 2);
    }
  }
  // waves on the surface
  ctx.fillStyle = PD ? '#c8e8d0' : '#e8f6ff';
  for (let x = 0; x < W; x += PD ? 9 : 6)
    ctx.fillRect(x, FSURF + Math.round(Math.sin(S.t * (PD ? 1.5 : 3) + x * 0.15) * (PD ? 0.6 : 1)), 3, 1);
  if (PD) pondSurface();
  // the boat and Vesh
  if (PD) pondDock();
  else {
    ctx.fillStyle = '#3a2418';
    ctx.beginPath();
    ctx.moveTo(198, FSURF - 6);
    ctx.lineTo(256, FSURF - 6);
    ctx.lineTo(256, FSURF + 8);
    ctx.lineTo(208, FSURF + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a5a2a';
    ctx.fillRect(201, FSURF - 5, 55, 5);
    ctx.fillStyle = '#a07a48';
    ctx.fillRect(201, FSURF - 5, 55, 1);
    ctx.fillStyle = '#5a3a24';
    ctx.fillRect(244, 0, 2, FSURF - 6);
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(246, 2, 9, 22);
  }
  drawSprite(ctx, heroSpr(thief()), 214, FSURF - 6, {});
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(211, FSURF - 14);
  ctx.lineTo(FTIP.x, FTIP.y);
  ctx.stroke();
  if (F.state !== 'aim' || F.landing) {
    const lx = F.state === 'aim' ? FTIP.x : F.lx,
      ly = F.state === 'aim' ? FTIP.y + 6 : F.ly;
    ctx.strokeStyle = F.tension > 70 ? '#ff8a8a' : 'rgba(240,240,240,.85)';
    ctx.beginPath();
    ctx.moveTo(FTIP.x, FTIP.y);
    const sag = F.state === 'fight' ? Math.max(0, 10 - F.tension / 8) : 8;
    ctx.quadraticCurveTo((FTIP.x + lx) / 2, Math.max(FTIP.y, (FTIP.y + ly) / 2 + sag), lx, ly);
    ctx.stroke();
    if (F.state === 'treasure') {
      ctx.fillStyle = '#3a2418';
      ctx.fillRect(Math.round(lx) - 5, Math.round(ly), 11, 8);
      ctx.fillStyle = '#8a5a2a';
      ctx.fillRect(Math.round(lx) - 4, Math.round(ly) + 1, 9, 6);
      ctx.fillStyle = '#ffd34a';
      ctx.fillRect(Math.round(lx), Math.round(ly) + 3, 1, 2);
    } else if (F.state !== 'fight') {
      ctx.fillStyle = '#e84040';
      ctx.fillRect(Math.round(lx) - 1, Math.round(ly) - 1, 3, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(lx) - 1, Math.round(ly) - 1, 3, 1);
    }
  }
  if (F.hooked) {
    const f = F.hooked;
    drawFishShape(ctx, f, f.x, f.y, f.dir, f.len);
    if (f.pull && Math.floor(S.t * 10) % 2) {
      ctx.fillStyle = '#ff5a5a';
      ctx.fillRect(Math.round(f.x) - 1, Math.round(f.y - f.len * 0.4 - 8), 2, 4);
    }
  }
  if (false) {
    const t = F.tension;
    ctx.fillStyle = 'rgba(10,8,14,.75)';
    ctx.fillRect(6, 5, 92, 13);
    ctx.fillStyle = '#e8e8f0';
    ctx.font = '6px monospace';
    ctx.fillText('LINE', 9, 13);
    ctx.fillStyle = '#2a2a34';
    ctx.fillRect(30, 8, 64, 6);
    ctx.fillStyle = t > 75 ? '#ff4a4a' : t > 45 ? '#ffd34a' : '#5ad06a';
    ctx.fillRect(30, 8, Math.round((64 * t) / 100), 6);
    if (F.hooked && F.hooked.pull) {
      ctx.fillStyle = '#ff8a8a';
      ctx.fillText('THRASHING!', 104, 13);
    }
  }
  if (F.landing && F.landing.fish) {
    const f = F.landing.fish,
      L = Math.min(80, f.len * 2.2);
    ctx.fillStyle = 'rgba(10,8,14,.55)';
    ctx.fillRect(0, FSURF + 10, W, 70);
    drawFishShape(ctx, f, W / 2 - 10, FSURF + 44, 1, L);
    ctx.fillStyle = '#ffd34a';
    ctx.font = '8px monospace';
    const txt = `${f.size} cm` + (F.landing.first ? '  NEW!' : F.landing.rec ? '  RECORD!' : '');
    ctx.fillText(txt, W / 2 - ctx.measureText(txt).width / 2 - 10, FSURF + 76);
  }
}
function renderFishMenu() {
  const F = S.fishing;
  if (!F) return;
  const left = F.fish.length,
    chest = F.chest && !F.chest.got;
  const hint =
    {
      aim: 'Tap the water to cast',
      cast: 'Casting…',
      lure: 'Hold Reel to draw the lure in',
      bite: 'Bite!',
      fight: 'Hold to raise the ring, let go to sink it. Tap a chest to go after it',
      treasure: 'Reel in the treasure',
      land: 'Landed!',
    }[F.state] || '';
  cmdEl.innerHTML =
    `<div class="cmd-h"><span class="who">Fishing</span><span class="cls">Vesh · ${esc(hint)}</span></div>` +
    (F.state === 'aim'
      ? opt(
          'fishcast',
          'Cast',
          '',
          left || chest ? 'Or tap the water where you want the lure to land' : 'Nothing left here',
          !(left || chest)
        )
      : F.state === 'bite'
        ? opt('reel', 'HOOK!', '', 'Tap now!', false, 'armed hook')
        : opt('reel', 'Reel', '', 'Hold to reel in', F.state === 'cast' || F.state === 'land', 'reel')) +
    opt('fishstop', 'Stop fishing') +
    `<div class="log"><p>${esc(`Fish here: ${left}${chest ? ' · a chest on the seabed' : ''}`)}</p><p>${esc(S.log[S.log.length - 1] || '')}</p></div>`;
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
function fishBookSub() {
  const n = Object.keys(fbook()).length;
  return `${n} of ${FISH.length} kinds caught`;
}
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
