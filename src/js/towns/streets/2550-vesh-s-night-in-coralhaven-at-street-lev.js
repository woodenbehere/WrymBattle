/* ================= v3.218: Vesh's night in Coralhaven, at street level — lantern-carrying watchmen, locked doors, thrown stones and the hidden trapdoor ================= */
const ST_GUARDS = [
  { scene: 'v_west', a: 20, b: 236, y: 118 },
  { scene: 'v_square', a: 30, b: 226, y: 126 },
  { scene: 'v_east', a: 20, b: 236, y: 120 },
  { scene: 't_main', a: 20, b: 236, y: 120 },
  { scene: 't_lane', a: 30, b: 200, y: 124 },
  { scene: 'i_west', a: 20, b: 236, y: 118 },
  { scene: 'i_plaza', a: 30, b: 226, y: 126 },
  { scene: 'i_east', a: 20, b: 236, y: 120 },
  { scene: 'h_main', a: 20, b: 236, y: 118 },
  { scene: 'h_lane', a: 30, b: 226, y: 124 },
  { scene: 's_north', a: 20, b: 236, y: 118 },
  { scene: 's_quay', a: 150, b: 250, y: 126 },
  { scene: 's_square', a: 30, b: 226, y: 114 },
  { scene: 'north', a: 20, b: 236, y: 118 },
  { scene: 'south', a: 20, b: 236, y: 124 },
  { scene: 'chapel', a: 30, b: 226, y: 114 },
  { scene: 'quay', a: 150, b: 250, y: 126 },
];
const ST_HATCH = { scene: 'chapel', x: 108, y: 132 };
function stGuards() {
  const no = S.flags.nightNo;
  if (!ST.g || ST.gNo !== no) {
    ST.gNo = no;
    ST.g = ST_GUARDS.map((d, i) => ({
      ...d,
      x: d.a + (d.b - d.a) * ((i * 0.37 + 0.2) % 1),
      dir: i % 2 ? 1 : -1,
      inv: null,
    }));
  }
  return ST.g;
}
function stGuardTick(dt) {
  const alert = S.alert ? 1.35 : 1;
  for (const G of stGuards()) {
    let tx = null;
    if (G.inv) {
      const I = G.inv;
      I.t += dt;
      if (I.ph === 'go') {
        tx = I.x;
        if (Math.abs(G.x - I.x) < 2) {
          I.ph = 'look';
          I.t = 0;
        }
      } else if (I.ph === 'look') {
        if (I.t > 2.6) {
          I.ph = 'back';
        }
        G.dir = Math.sin(I.t * 2.2) > 0 ? 1 : -1;
      } else {
        tx = I.home;
        if (Math.abs(G.x - I.home) < 2) G.inv = null;
      }
    } else {
      tx = G.dir > 0 ? G.b : G.a;
      if (Math.abs(G.x - tx) < 2) G.dir *= -1;
    }
    if (tx != null) {
      const d = Math.sign(tx - G.x);
      G.x += d * Math.min(Math.abs(tx - G.x), (G.inv ? 24 : 13) * alert * dt);
      if (d) G.dir = d;
    }
  }
}
hook(
  'castleUpdate',
  'v3.218: vesh s night in coralhaven at street lev',
  cu =>
    function (dt) {
      if (!(stActive() && S.flags.solo)) return cu.apply(this, arguments);
      if (!S.paused && !S.dlg && !S.cut && !S.lock) stGuardTick(dt);
      const x0 = ST.x,
        y0 = ST.y,
        sc0 = ST.scene;
      /* walk slower while sneaking */ if (S.sneak) {
        const r = cu.apply(this, [dt * 0.5]);
        return stSoloAfter(dt, x0, y0, sc0) || r;
      }
      const r = cu.apply(this, arguments);
      return stSoloAfter(dt, x0, y0, sc0) || r;
    }
);
function stSoloAfter(dt, x0, y0, sc0) {
  if (!stActive() || !S.flags.solo) return;
  S.croom = ST_SCENES[ST.scene].name;
  if (S.soloGrace > 0) S.soloGrace -= dt;
  /* the watch: step into a lantern's reach and you're caught */
  if (!(S.soloGrace > 0))
    for (const G of stGuards()) {
      if (G.scene !== ST.scene) continue;
      const facing = Math.sign(ST.x - G.x) === G.dir || Math.abs(ST.x - G.x) < 6,
        reach = (S.sneak ? 15 : 28) * (S.alert ? 1.3 : 1) * (facing ? 1 : 0.55),
        veil = ((thief() || {}).eq || {}).body === 'nightveil' ? 0.7 : 1;
      if (Math.hypot(ST.x - G.x, (ST.y - G.y) * 1.7) < reach * veil) {
        caughtByGuard();
        return true;
      }
    }
  /* the trapdoor to the Thieves' Guild */ {
    const HT = IM.id === 'coralhaven' ? ST_HATCH : STOWNS[IM.id].hatch;
    if (HT && ST.scene === HT.scene && Math.hypot(ST.x - HT.x, (ST.y - HT.y) * 1.6) < 7 && MAPS['tg_' + IM.id]) {
      S.cpos = { x: GUILD_HATCH[IM.id][0] * CT + 8, y: GUILD_HATCH[IM.id][1] * CT + 8 };
      enterInterior('tg_' + IM.id);
      return true;
    }
  }
}
// #region a stone tossed down the street draws the watch over to look
/* a stone tossed down the street draws the watch over to look */
hook(
  'throwStone',
  'v3.218: a stone tossed down the street draws the watch…',
  ts =>
    function () {
      if (!(stActive() && S.flags.solo)) return ts.apply(this, arguments);
      if (stoneCd > 0) {
        say('Vesh is still looking for another stone.');
        return;
      }
      const d = S.world.face > 0 ? 1 : -1,
        x1 = Math.max(10, Math.min(W - 10, ST.x + d * 70));
      if (Math.abs(x1 - ST.x) < 20) {
        say('No room to throw. Face down the street.');
        return;
      }
      stoneCd = 2.5;
      ST.stone = { x0: ST.x, y0: ST.y - 20, x1, y1: ST.y - 2, t0: S.t };
      say('Vesh flicks a stone into the dark…');
      setTimeout(() => {
        let heard = 0;
        for (const G of stGuards()) {
          if (G.scene !== ST.scene) continue;
          if (Math.abs(G.x - x1) < 150) {
            G.inv = { x: x1, ph: 'go', t: 0, home: G.x };
            heard++;
          }
        }
        say(heard ? 'Clack! The watchman turns toward the sound…' : 'Clack. Nobody comes.');
        ST.stone = null;
      }, 520);
    }
);
hook(
  'stNPCs',
  'v3.218: a stone tossed down the street draws the watch…',
  sn =>
    function () {
      if (S.flags.solo) return [];
      return sn.apply(this, arguments);
    }
);
{
  layer('castleRender', 'coralhaven@14493', function (cr) {
    const __A = Array.prototype.slice.call(arguments, 1);
    const r = cr.apply(this, __A);
    if (!(stActive() && S.flags.solo)) return r;
    const c = ctx,
      t = S.t;
    c.save();
    c.fillStyle = 'rgba(4,6,20,.3)';
    c.fillRect(0, 0, W, H);
    /* the trapdoor, only noticed at night */ const HT = IM.id === 'coralhaven' ? ST_HATCH : STOWNS[IM.id].hatch;
    if (HT && ST.scene === HT.scene) {
      const { x, y } = HT;
      c.fillStyle = '#3a2a1a';
      c.beginPath();
      c.moveTo(x - 9, y - 3);
      c.lineTo(x + 9, y - 3);
      c.lineTo(x + 11, y + 3);
      c.lineTo(x - 11, y + 3);
      c.fill();
      c.strokeStyle = '#6a4a2a';
      c.lineWidth = 0.6;
      for (const dx of [-4, 0, 4]) {
        c.beginPath();
        c.moveTo(x + dx, y - 3);
        c.lineTo(x + dx * 1.2, y + 3);
        c.stroke();
      }
      c.fillStyle = '#8a8a96';
      c.fillRect(x + 5, y - 1, 2, 1);
    }
    /* watchmen with lanterns */ for (const G of stGuards()) {
      if (G.scene !== ST.scene) continue;
      const s = stScale(G.y),
        spr = NPCSPR.guard;
      if (spr) isoPerson(c, { x0: G.x, y0: G.y, s }, spr, 0, 0, 0, { flip: G.dir > 0 });
      const lx = G.x + G.dir * 5 * s,
        ly = G.y - 9 * s;
      c.fillStyle = '#3a3a40';
      c.fillRect(lx - 1.4, ly - 2, 2.8, 3.4);
      c.fillStyle = '#ffe07a';
      c.fillRect(lx - 0.9, ly - 1.4, 1.8, 2.2);
      c.globalCompositeOperation = 'lighter';
      const R = (S.sneak ? 15 : 28) * (S.alert ? 1.3 : 1) + 10,
        gr = c.createRadialGradient(lx, ly, 0, lx, ly, R * 1.2);
      gr.addColorStop(0, 'rgba(255,200,110,.55)');
      gr.addColorStop(1, 'rgba(255,200,110,0)');
      c.fillStyle = gr;
      c.fillRect(lx - R * 1.2, ly - R * 1.2, R * 2.4, R * 2.4);
      c.fillStyle = 'rgba(255,220,140,.12)';
      c.beginPath();
      c.ellipse(G.x + G.dir * R * 0.35, G.y, R, R / 1.7, 0, 0, 7);
      c.fill();
      c.globalCompositeOperation = 'source-over';
      if (G.inv && G.inv.ph !== 'back') {
        c.fillStyle = '#ffd34a';
        c.font = 'bold 8px monospace';
        c.textAlign = 'center';
        c.fillText('?', G.x, G.y - (24 * s) / 1.6);
      }
    }
    if (ST.stone) {
      const u = Math.min(1, (S.t - ST.stone.t0) / 0.52),
        S2 = ST.stone;
      c.fillStyle = '#c8c8d0';
      c.fillRect(S2.x0 + (S2.x1 - S2.x0) * u, S2.y0 + (S2.y1 - S2.y0) * u - Math.sin(u * Math.PI) * 20, 1.6, 1.6);
    }
    if (S.alert) {
      c.fillStyle = 'rgba(160,20,20,.08)';
      c.fillRect(0, 0, W, H);
    }
    c.restore();
    return r;
  });
}
// #endregion
