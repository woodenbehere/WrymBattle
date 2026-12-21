/* ================= v3.227: Stardew-style fishing — once a fish is hooked, keep it inside the green bar until the catch meter fills ================= */
const MGH = 96,
  MGY = 22,
  MGX = 150;
const mgMotion = sp =>
  ({
    pike: 'dart',
    catfish: 'sinker',
    carp: 'sinker',
    koi: 'smooth',
    bluegill: 'smooth',
    crappie: 'floater',
    perch: 'mixed',
    bass: 'mixed',
    trout: 'dart',
  })[sp.id] || (sp.eel ? 'dart' : sp.flat ? 'sinker' : sp.str > 2 ? 'dart' : sp.str < 0.7 ? 'smooth' : 'mixed');
function mgInit(F, f) {
  const diff = Math.max(
      0.05,
      Math.min(1, f.sp.str * 0.32 + f.sp.sta * 0.05 + ((f.size - f.sp.min) / Math.max(1, f.sp.max - f.sp.min)) * 0.15)
    ),
    zh = MGH * (0.3 + (S.flags.fishLine ? 0.08 : 0) + (S.flags.fishReel ? 0.04 : 0));
  F.mg = {
    zy: MGH - zh,
    zv: 0,
    zh,
    fy: MGH * 0.6,
    ft: MGH * 0.6,
    fv: 0,
    prog: 0.3,
    perfect: true,
    diff,
    mot: mgMotion(f.sp),
    t: 0,
    x0: f.x,
    y0: f.y,
    tr: Math.random() < 0.18 ? { at: rnd(1, 3), y: rnd(8, MGH - 8), p: 0, on: false, got: false } : null,
  };
}
function mgUpdate(F, dt) {
  const f = F.hooked,
    M = F.mg;
  if (!f || !M) return;
  M.t += dt;
  if (M.done) {
    /* v3.229.3: the fish is beaten — reel it right in to the dock or boat, then lift it out of the water */ const D =
      M.done;
    D.t += dt;
    const tx = FTIP.x - 5,
      ty = FSURF + 2,
      lx = FTIP.x - 2,
      ly = FTIP.y + 12;
    if (D.ph === 0) {
      const dx = tx - f.x,
        dy = ty - f.y,
        dd = Math.hypot(dx, dy),
        v = Math.min(dd, (60 + D.t * 60) * dt);
      if (dd > 1) {
        f.x += (dx / dd) * v;
        f.y += (dy / dd) * v;
      }
      f.dir = dx >= 0 ? 1 : -1;
      if (dd <= 1.5) {
        D.ph = 1;
        D.t = 0;
        for (let k = 0; k < 10; k++)
          part(f.x, FSURF, { vx: rnd(-25, 25), vy: rnd(-50, -15), g: 120, life: 0.6, c: '#e8f6ff' });
        try {
          SND.fx('catch');
        } catch (e) {
          errNote(e, 137);
        }
      }
    } else {
      const k = Math.min(1, D.t / 0.5);
      f.x = tx + (lx - tx) * k;
      f.y = ty + (ly - ty) * k + Math.sin(D.t * 30) * (1 - k) * 1.5;
      f.dir = 1;
      if (Math.random() < dt * 20)
        part(f.x, f.y + 2, { vx: rnd(-6, 6), vy: rnd(10, 30), g: 80, life: 0.4, c: '#bfe8ff' });
      if (D.t >= 0.75) {
        M.done = null;
        M.fin();
        return;
      }
    }
    F.lx = f.x + (f.dir * f.len) / 2;
    F.ly = f.y;
    F.tension = 8;
    f.pull = false;
    return;
  }
  /* the green bar: hold to rise, let go to fall; it bounces off the bottom */
  const { WY, R, RY, FY, inside, T } = mgUpdateBar(F, dt, f, M);
  mgUpdateTreasure(F, dt, f, M, WY, R, RY, FY, inside, T);
}
/* part of mgUpdate */
function mgUpdateBar(F, dt, f, M) {
  if (F.reel) M.zv -= 330 * dt;
  else M.zv += 250 * dt;
  M.zv = Math.max(-170, Math.min(200, M.zv));
  M.zy += M.zv * dt;
  if (M.zy > MGH - M.zh) {
    M.zy = MGH - M.zh;
    M.zv = M.zv > 40 ? -M.zv * 0.35 : 0;
  }
  if (M.zy < 0) {
    M.zy = 0;
    M.zv = 0;
  }
  /* the fish darts about in its own way */
  const d = M.diff;
  if (Math.random() < dt * (0.5 + d * 2.2)) {
    let t;
    switch (M.mot) {
      case 'dart':
        t = Math.random() < 0.5 ? rnd(0, MGH * 0.3) : rnd(MGH * 0.7, MGH);
        break;
      case 'sinker':
        t = rnd(MGH * 0.45, MGH);
        break;
      case 'floater':
        t = rnd(0, MGH * 0.55);
        break;
      case 'smooth':
        t = M.fy + rnd(-22, 22);
        break;
      default:
        t = rnd(0, MGH);
    }
    M.ft = Math.max(2, Math.min(MGH - 2, t));
  }
  const acc = (M.ft - M.fy) * (3 + d * (M.mot === 'dart' ? 12 : 7));
  M.fv += acc * dt;
  M.fv *= Math.pow(M.mot === 'smooth' ? 0.12 : 0.2, dt);
  M.fv = Math.max(-(22 + d * 62), Math.min(22 + d * 62, M.fv));
  M.fy = Math.max(1, Math.min(MGH - 1, M.fy + M.fv * dt));
  /* v3.229: the chase ring — the fish roams the pond; the ring follows it sideways on its own, you control how deep it sits */
  const WY = v => FSURF + 10 + (v * (FBOT - FSURF - 18)) / MGH,
    R = ((M.zh * (FBOT - FSURF - 18)) / MGH) * 0.5 + 3;
  if (M.fx == null) {
    M.fx = f.x;
    M.rx = f.x;
    M.fxt = f.x;
    M.fxv = 0;
  }
  if (Math.random() < dt * (0.3 + d * 0.9)) {
    const lo = 18 + M.prog * 80,
      hi = FTIP.x - 24;
    M.fxt =
      M.mot === 'dart'
        ? Math.random() < 0.5
          ? rnd(lo, lo + 30)
          : rnd(hi - 30, hi)
        : M.mot === 'smooth'
          ? Math.max(lo, Math.min(hi, M.fx + rnd(-30, 30)))
          : rnd(lo, hi);
  }
  M.fxv += (M.fxt - M.fx) * (1.6 + d * (M.mot === 'dart' ? 6 : 3)) * dt;
  M.fxv *= Math.pow(0.25, dt);
  M.fxv = Math.max(-(12 + d * 32), Math.min(12 + d * 32, M.fxv));
  M.fx = Math.max(10, Math.min(FTIP.x - 12, M.fx + M.fxv * dt + (M.prog > 0.02 ? dt * 3 : 0)));
  M.grow = M.grow || 0;
  const R2 = R + M.grow,
    TT = M.tr;
  if (M.tgt === 'chest' && !(TT && TT.on && !TT.got && TT.x != null)) M.tgt = 'fish';
  const gx = M.tgt === 'chest' ? TT.x : M.fx;
  M.rx += (gx - M.rx) * Math.min(1, dt * (3.2 - d * 0.8) * (M.inside === false || M.tgt === 'chest' ? 1.7 : 1));
  const RY = WY(M.zy + M.zh / 2),
    FY = WY(M.fy);
  M.R = R2;
  M.RY = RY;
  M.FY = FY;
  const dist = Math.hypot(M.rx - M.fx, RY - FY),
    inside = dist <= R2,
    near = !inside && dist <= R2 + 5;
  M.grow = Math.max(0, Math.min(5, M.grow + (inside ? -3 : 2.5) * dt));
  M.near = near;
  if (M.t > 0.35 && !inside) M.perfect = false;
  M.inside = inside;
  M.prog += inside
    ? (dt * 0.34) / 3
    : ((-dt * (0.16 + d * 0.2)) / 3) * (near ? 0.4 : 1) * (M.tgt === 'chest' ? 0.5 : 1);
  M.prog = Math.max(0, Math.min(1, M.prog));
  /* a treasure chest sometimes floats up in the bar: hold it inside the bar to grab it */
  const T = M.tr;
  return { WY, R, RY, FY, inside, T };
}
/* part of mgUpdate */
function mgUpdateTreasure(F, dt, f, M, WY, R, RY, FY, inside, T) {
  if (T && !T.got) {
    if (M.t >= T.at) T.on = true;
    if (T.on) {
      if (T.x == null) T.x = rnd(30, FTIP.x - 30);
      T.wy = WY(T.y) + Math.sin(M.t * 2) * 1.5;
      const tin = Math.hypot(M.rx - T.x, RY - T.wy) <= R;
      T.p = Math.max(0, Math.min(1, T.p + (tin ? dt * (M.tgt === 'chest' ? 0.6 : 0.275) : -dt * 0.12)));
      if (T.p >= 1) {
        T.got = true;
        try {
          SND.fx('buy');
        } catch (e) {
          errNote(e, 138);
        }
        let msg;
        if (F.school && F.school.pond) {
          const g = rnd(60, 200) | 0;
          S.gil += g;
          msg = `Treasure! A little chest bobs up from the bar: ${fmtG(g)}.`;
          if (Math.random() < 0.4) {
            const it = pick(['potion', 'ether', 'hipotion']);
            try {
              if (ITEMS[it]) {
                S.items[it] = (S.items[it] || 0) + 1;
                msg += ` Inside, too: ${ITEMS[it].name}.`;
              }
            } catch (e) {
              errNote(e, 139);
            }
          }
        } else {
          try {
            msg = 'Treasure! ' + openSeaChest();
          } catch (e) {
            const g = rnd(100, 300) | 0;
            S.gil += g;
            msg = `Treasure! ${fmtG(g)}.`;
          }
        }
        T.msg = msg;
        try {
          banner('Treasure!');
        } catch (e) {
          errNote(e, 140);
        }
        say(msg);
        renderMenu();
        saveGame();
      }
    }
  }
  /* the fish in the water: drawn toward the dock as the meter fills */
  f.x = M.fx + (inside ? 0 : Math.sin(M.t * 24) * 1.2);
  f.y = FY + Math.sin(M.t * 9) * 0.8;
  f.dir = M.fxv >= 0 ? 1 : -1;
  f.pull = !inside;
  F.tension = inside ? 15 : 55;
  F.lx = f.x + (f.dir * f.len) / 2;
  F.ly = f.y;
  if (!inside && Math.random() < dt * 8) part(f.x, f.y, { vx: rnd(-20, 20), vy: rnd(-20, 5), life: 0.3, c: '#e8f6ff' });
  if (M.prog >= 1 && !M.fin) {
    M.fin = () => {
      const per = M.perfect,
        tr = T && T.got;
      if (per) {
        f.size = Math.min(Math.round(f.sp.max * 1.12), Math.round(f.size * 1.08) + 1);
      }
      f._pf = per;
      F.mg = null;
      landFish(f);
      const tr0 = tr;
      const extra = [];
      if (per) {
        extra.push('Perfect catch! A bigger fish than it first looked.');
        try {
          banner('Perfect!');
        } catch (e) {
          errNote(e, 141);
        }
      }
      if (tr0 && T.msg) extra.push('(You also kept the treasure.)');
      if (extra.length) setTimeout(() => say(extra.join(' ')), 900);
      renderMenu();
    };
    M.done = { t: 0, ph: 0 };
    say('Got it! Reeling it in…');
  } else if (M.prog <= 0) {
    F.mg = null;
    fishLose(f, `${f.sp.name || 'The fish'} slipped the hook and got away!`, false);
  }
}
hook(
  'fishUpdate',
  'v3.227: stardew style fishing',
  fu =>
    function (dt) {
      const F = S.fishing;
      if (!F || S.paused || F.state !== 'fight' || !F.hooked) return fu.apply(this, arguments);
      if (!F.mg) mgInit(F, F.hooked);
      F.state = 'mgfight';
      try {
        fu.apply(this, arguments);
      } finally {
        if (S.fishing === F && F.state === 'mgfight') F.state = 'fight';
      }
      mgUpdate(F, dt);
    }
);
hook(
  'fishRender',
  'v3.227: stardew style fishing',
  fr =>
    function (dt) {
      const F = S.fishing;
      if (!F || F.state !== 'fight' || !F.mg) return fr.apply(this, arguments);
      F.state = 'mgfight';
      try {
        fr.apply(this, arguments);
      } finally {
        if (F.state === 'mgfight') F.state = 'fight';
      }
      try {
        mgDraw(F);
      } catch (e) {
        errNote(e, 142);
      }
    }
);
