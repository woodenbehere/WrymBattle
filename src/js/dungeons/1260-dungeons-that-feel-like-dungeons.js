/* ================= v3.207: dungeons that feel like dungeons — capped walls, cutaway fronts, rooms and hallways, torchlight, clutter, remembered halls, and life in the dark ================= */
const dunUnder = () => !!IM && !/^(mt|sk|tw)/.test(IM.id) && !IM.snow;
const dunHash = (x, y, k) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + (k || 0) * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const DUN_CUT = 0.3;
hook(
  'dunBuild',
  'v3.207: dungeons that feel like dungeons',
  db =>
    function () {
      db.apply(this, arguments);
      const D = DUN,
        under = dunUnder(),
        snow = !!IM.snow,
        Pl = IM.pal,
        RC = Pl ? Pl.r : ['#4a4038', '#5a5048', '#6e6258', '#7a6e62', '#3a322c'],
        sh = pShade,
        id = IM.id;
      const fr = (x, y) => y >= 0 && y < CH && x >= 0 && x < CW && !DUN_UP[CASTLE[y][x]],
        wl = (x, y) => !(y >= 0 && y < CH && x >= 0 && x < CW) || !!DUN_UP[CASTLE[y][x]];
      /* 1. wall caps: underground, the top of a wall is the dark of the rock above, with a worn lip */
      const cap = h =>
        dunStamp((a, K) => {
          const top = under ? '#120f16' : snow ? '#f4f8fc' : sh(RC[2], 0.05),
            lip = under ? sh(RC[1], 0.12) : snow ? '#ffffff' : sh(RC[3], 0.1);
          K.q(
            a,
            [
              [0, h, 0],
              [1, h, 0],
              [1, h, 1],
              [0, h, 1],
            ],
            top
          );
          a.L([K.P(0, h, 1), K.P(1, h, 1), K.P(1, h, 0)], 0.7, lip);
          if (under) {
            a.L([K.P(0.08, h, 0.92), K.P(0.92, h, 0.92), K.P(0.92, h, 0.08)], 0.35, sh(RC[0], -0.1));
          }
        }, h);
      D.capT = cap(DUN_H);
      D.capS = cap(DUN_CUT);
      D.stub = {};
      for (let k = 0; k < 3; k++)
        D.stub[k] = dunStamp((a, K) => {
          K.box(a, 0, 1, 0, DUN_CUT, 0, 1, RC[1], RC[2]);
          K.q(
            a,
            [
              [1, 0, 0],
              [1, DUN_CUT, 0],
              [1, DUN_CUT, 1],
              [1, 0, 1],
            ],
            sh(RC[1], -0.22)
          );
          a.L([K.P(0.15 + k * 0.2, DUN_CUT * 0.5, 1), K.P(0.45 + k * 0.2, DUN_CUT * 0.5, 1)], 0.4, sh(RC[1], -0.15));
        }, 1);
      /* 3. rooms and hallways: a tile is a room if it sits in an open 2x2 of floor; the rest is hallway */
      const room = [];
      for (let y = 0; y < CH; y++) {
        const r = [];
        for (let x = 0; x < CW; x++) {
          let rm = false;
          if (fr(x, y))
            for (const [ox, oy] of [
              [0, 0],
              [-1, 0],
              [0, -1],
              [-1, -1],
            ])
              if (
                fr(x + ox, y + oy) &&
                fr(x + ox + 1, y + oy) &&
                fr(x + ox, y + oy + 1) &&
                fr(x + ox + 1, y + oy + 1)
              ) {
                rm = true;
                break;
              }
          r.push(rm);
        }
        room.push(r);
      }
      const isRoom = (x, y) => y >= 0 && y < CH && x >= 0 && x < CW && room[y][x];
      D.room = room;
      /* archways where a hallway opens into a room */
      D.arch = [];
      for (let y = 0; y < CH; y++)
        for (let x = 0; x < CW; x++) {
          if (!fr(x, y) || room[y][x]) continue;
          if (wl(x - 1, y) && wl(x + 1, y) && (isRoom(x, y - 1) || isRoom(x, y + 1))) D.arch.push({ x, y, ax: 1 });
          else if (wl(x, y - 1) && wl(x, y + 1) && (isRoom(x - 1, y) || isRoom(x + 1, y))) D.arch.push({ x, y, ax: 0 });
        }
      const stoneA = under ? sh(RC[2], 0.05) : snow ? '#c8d8e8' : RC[2];
      const capC = under ? '#120f16' : stoneA,
        archSt = ax =>
          dunStamp((a, K) => {
            const B = (a, x0, x1, y0, y1, z0, z1, c, tp) =>
                K.box(a, x0, x1, y0, y1, z0, z1, c, tp === stoneA || tp === undefined ? capC : capC),
              y0 = DUN_H - 0.6,
              y1 = DUN_H - 0.02;
            if (ax) {
              B(a, -0.05, 1.05, y0, y1, 0.38, 0.62, RC[1], stoneA);
              B(a, 0.4, 0.6, y0 - 0.15, y1 + 0.04, 0.36, 0.64, sh(stoneA, 0.12), sh(stoneA, 0.2));
              for (const xx of [0.2, 0.8]) a.L([K.P(xx, y0, 0.62), K.P(xx, y1, 0.62)], 0.35, sh(RC[1], -0.2));
            } else {
              B(a, 0.38, 0.62, y0, y1, -0.05, 1.05, RC[1], stoneA);
              B(a, 0.36, 0.64, y0 - 0.15, y1 + 0.04, 0.4, 0.6, sh(stoneA, 0.12), sh(stoneA, 0.2));
              for (const zz of [0.2, 0.8]) a.L([K.P(0.62, y0, zz), K.P(0.62, y1, zz)], 0.35, sh(RC[1], -0.3));
            }
          }, DUN_H + 0.3);
      D.archX = archSt(1);
      D.archZ = archSt(0);
      /* 4. torches on the walls of rooms (and the odd one in a long hallway) */
      D.torch = [];
      if (under)
        for (let y = 0; y < CH; y++)
          for (let x = 0; x < CW; x++) {
            if (!DUN_UP[CASTLE[y][x]] || D.kind[y][x] !== 1) continue;
            let f = null;
            if (fr(x, y + 1) && !fr(x, y - 1)) f = { x: x + 0.5, z: y + 1.02, face: 'z', fx: x, fy: y + 1 };
            else if (fr(x + 1, y) && !fr(x - 1, y)) f = { x: x + 1.02, z: y + 0.5, face: 'x', fx: x + 1, fy: y };
            if (!f) continue;
            const rm = isRoom(f.fx, f.fy),
              hsh = dunHash(x, y, 3);
            if (rm ? hsh < 0.3 : hsh < 0.06) {
              if (D.torch.some(t => Math.abs(t.wx - x) + Math.abs(t.wy - y) < 3)) continue;
              D.torch.push(Object.assign(f, { wx: x, wy: y, ph: hsh * 20 }));
            }
          }
      /* 5. clutter: flat marks go into the floor picture, small things stand up as stamps */
      const g = D.fl.getContext('2d'),
        F = (col, x, y, w = 1, h = 1) => {
          g.fillStyle = col;
          g.fillRect(x, y, w, h);
        },
        theme = /^sk/.test(id)
          ? 'wood'
          : /^dd/.test(id)
            ? 'mine'
            : snow || /^mt/.test(id)
              ? 'ice'
              : /^tw/.test(id)
                ? 'tower'
                : 'crypt';
      D.props = [];
      for (let y = 0; y < CH; y++)
        for (let x = 0; x < CW; x++) {
          const ch = CASTLE[y][x];
          if (ch !== 'm' && ch !== 'i') continue;
          const X = x * CT,
            Y = y * CT,
            h1 = dunHash(x, y, 1),
            h2 = dunHash(x, y, 2),
            h4 = dunHash(x, y, 4);
          if (h1 < 0.14) {
            /* cracks */ const c = theme === 'ice' ? 'rgba(200,230,255,.55)' : 'rgba(0,0,0,.35)';
            let px = X + 2 + Math.floor(h2 * 10),
              py = Y + 2 + Math.floor(h4 * 10);
            for (let k = 0; k < 6; k++) {
              F(c, px, py);
              px += dunHash(x, y, k + 9) < 0.5 ? 1 : 0;
              py += 1;
              if (px > X + 15 || py > Y + 15) break;
            }
          } else if (h1 < 0.22 && theme !== 'tower') {
            /* puddles or frost */ const px = X + 3 + Math.floor(h2 * 6),
              py = Y + 4 + Math.floor(h4 * 6);
            if (theme === 'ice') {
              F('rgba(220,240,255,.5)', px, py, 6, 3);
              F('rgba(255,255,255,.6)', px + 1, py, 3, 1);
            } else {
              F('rgba(40,60,90,.45)', px, py + 1, 7, 2);
              F('rgba(40,60,90,.45)', px + 1, py, 5, 4);
              F('rgba(150,180,220,.35)', px + 2, py + 1, 2, 1);
            }
          } else if (h1 < 0.32 && (theme === 'crypt' || theme === 'wood' || theme === 'mine')) {
            /* moss creeping out from the walls */ if (wl(x - 1, y) || wl(x, y - 1))
              for (let k = 0; k < 7; k++) {
                const mx = X + Math.floor(dunHash(x, y, k + 20) * (wl(x - 1, y) ? 6 : 15)),
                  my = Y + Math.floor(dunHash(x, y, k + 40) * (wl(x, y - 1) ? 6 : 15));
                F(k % 3 ? 'rgba(60,110,40,.55)' : 'rgba(110,160,60,.5)', mx, my, 2, 1);
              }
          }
          if (h4 > 0.9) {
            D.props.push({
              x,
              y,
              k:
                theme === 'wood'
                  ? 'shroom'
                  : theme === 'mine'
                    ? 'ore'
                    : theme === 'ice'
                      ? 'icicle'
                      : theme === 'tower'
                        ? 'rubble'
                        : h2 < 0.5
                          ? 'bones'
                          : 'rubble',
            });
          } else if (h4 > 0.84 && theme !== 'tower' && theme !== 'ice') D.props.push({ x, y, k: 'rubble' });
          if (wl(x - 1, y) && wl(x, y - 1) && !wl(x - 1, y - 1) === false && h2 > 0.45 && under)
            D.props.push({ x, y, k: 'web' });
        }
      const PR = {};
      PR.rubble = dunStamp((a, K) => {
        for (const [x, z, r, ht] of [
          [0.35, 0.45, 0.12, 0.12],
          [0.55, 0.6, 0.09, 0.09],
          [0.42, 0.65, 0.07, 0.07],
          [0.62, 0.4, 0.06, 0.06],
        ])
          K.box(a, x - r, x + r, 0, ht, z - r, z + r, RC[1], RC[3]);
      }, 1);
      PR.bones = dunStamp((a, K) => {
        const [x, y] = K.P(0.45, 0.08, 0.5);
        a.E(x, y - 1, 2.2, 1.9, '#e8e0c8');
        a.E(x + 1, y, 1.5, 1.1, '#d8d0b8');
        a.R(x - 1.2, y - 1.4, 0.9, 0.9, '#2a2420');
        a.R(x + 0.4, y - 1.4, 0.9, 0.9, '#2a2420');
        a.L([K.P(0.55, 0.02, 0.3), K.P(0.8, 0.02, 0.42)], 0.9, '#e8e0c8');
        a.L([K.P(0.25, 0.02, 0.7), K.P(0.5, 0.02, 0.82)], 0.9, '#d8d0b8');
      }, 1);
      PR.shroom = dunStamp((a, K) => {
        for (const [x, z, ht, c] of [
          [0.4, 0.5, 0.3, '#c83a3a'],
          [0.58, 0.6, 0.22, '#d8a040'],
          [0.5, 0.38, 0.18, '#c83a3a'],
        ]) {
          K.cyl(a, x, z, 0.03, 0, ht, '#e8e0c8');
          K.disc(a, x, ht, z, 0.09, c);
          const [px, py] = K.P(x, ht, z);
          a.R(px - 0.5, py - 0.8, 0.8, 0.6, '#ffffff');
        }
      }, 1);
      PR.ore = dunStamp((a, K) => {
        K.box(a, 0.35, 0.6, 0, 0.16, 0.4, 0.62, RC[1], RC[3]);
        const [x, y] = K.P(0.45, 0.16, 0.5);
        a.R(x - 1, y - 1, 1.4, 1, '#ffd34a');
        a.R(x + 1.5, y, 1, 1, '#86e0ff');
      }, 1);
      PR.icicle = dunStamp((a, K) => {
        for (const [x, z, ht] of [
          [0.4, 0.5, 0.4],
          [0.6, 0.55, 0.28],
          [0.5, 0.35, 0.2],
        ]) {
          const [px, py] = K.P(x, 0, z),
            t = ht * ISO_C * DUN_S;
          a.P(
            [
              [px - 1.5, py],
              [px, py - t],
              [px + 1.5, py],
            ],
            '#bfe4ff'
          );
          a.P(
            [
              [px - 0.3, py - 1],
              [px, py - t],
              [px + 0.6, py - 1],
            ],
            '#ffffff'
          );
        }
      }, 1);
      PR.web = dunStamp((a, K) => {
        const H2 = DUN_H * 0.95,
          o = [0, H2, 0],
          e1 = [0.75, H2, 0],
          e2 = [0, H2, 0.75],
          e3 = [0, H2 - 0.9, 0],
          col = 'rgba(230,230,240,.55)';
        for (const e of [e1, e2, e3]) a.L([K.P(...o), K.P(...e)], 0.3, col);
        for (const f of [0.35, 0.65])
          a.L(
            [K.P(e1[0] * f, H2, 0), K.P(0, H2 - 0.9 * f, 0), K.P(0, H2, e2[2] * f), K.P(e1[0] * f, H2, 0)],
            0.25,
            col
          );
      }, DUN_H + 0.3);
      D.Wn = dunStamp((a, K) => {
        const rim = under ? sh(RC[2], 0.1) : snow ? '#e8f0f8' : RC[2];
        K.q(
          a,
          [
            [0.05, 0, 0.05],
            [0.95, 0, 0.05],
            [0.95, 0, 0.95],
            [0.05, 0, 0.95],
          ],
          '#0a0810'
        );
        for (let i = 0; i < 4; i++) {
          const z0 = 0.12 + i * 0.2,
            y = -0.12 - i * 0.16;
          K.q(
            a,
            [
              [0.15, y, z0],
              [0.85, y, z0],
              [0.85, y, z0 + 0.2],
              [0.15, y, z0 + 0.2],
            ],
            sh(rim, -0.15 - i * 0.12)
          );
          K.q(
            a,
            [
              [0.15, y, z0 + 0.2],
              [0.85, y, z0 + 0.2],
              [0.85, y - 0.16, z0 + 0.2],
              [0.15, y - 0.16, z0 + 0.2],
            ],
            sh(rim, -0.35 - i * 0.12)
          );
        }
        a.L(
          [K.P(0.05, 0, 0.05), K.P(0.95, 0, 0.05), K.P(0.95, 0, 0.95), K.P(0.05, 0, 0.95), K.P(0.05, 0, 0.05)],
          0.7,
          rim
        );
      }, 1);
      D.stairs = [];
      for (let y = 0; y < CH; y++)
        for (let x = 0; x < CW; x++) {
          const ch = CASTLE[y][x];
          if (ch === 'U' || ch === 'N') D.stairs.push({ x, y, up: ch === 'U' });
        }
      D.PR = PR;
      D.under = under;
      D.theme = theme;
      D.dust = null;
      D.rat = null;
      D.drips = [];
      D.nextRat = S.t + 6 + Math.random() * 10;
      D.nextDrip = S.t + 2;
    }
);
// #region 7. a drip in the dark: a soft plink with its echo
/* 7. a drip in the dark: a soft plink with its echo */
let dunAC = null;
function dunPlink(vol) {
  try {
    const O = SND.O;
    if (!O || O.mute || !O.sfx) return;
    if (!dunAC) dunAC = new (window.AudioContext || window.webkitAudioContext)();
    const ac = dunAC;
    if (ac.state === 'suspended') ac.resume();
    const v = (O.sfx / 100) * 0.09 * (vol || 1),
      f0 = 1400 + Math.random() * 500;
    for (const [dt, gv] of [
      [0, 1],
      [0.19, 0.35],
      [0.38, 0.12],
    ]) {
      const o = ac.createOscillator(),
        gn = ac.createGain(),
        t0 = ac.currentTime + dt;
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t0);
      o.frequency.exponentialRampToValueAtTime(f0 * 0.45, t0 + 0.09);
      gn.gain.setValueAtTime(0, t0);
      gn.gain.linearRampToValueAtTime(v * gv, t0 + 0.005);
      gn.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      o.connect(gn);
      gn.connect(ac.destination);
      o.start(t0);
      o.stop(t0 + 0.16);
    }
  } catch (e) {
    errNote(e, 116);
  }
}
dunRender = function () {
  if (!DUN || DUN.id !== IM.id || DUN.sig !== dunSig()) dunBuild();
  const D = DUN,
    c = ctx,
    s = DUN_S,
    p = S.cpos,
    w = S.world,
    t = S.t,
    HX = p.x / CT,
    HZ = p.y / CT,
    under = D.under,
    hx = Math.floor(HX),
    hz = Math.floor(HZ);
  const wx = (X, Z) => (X - Z) * ISO_A * s,
    wy = (X, Y, Z) => ((X + Z) * ISO_B - Y * ISO_C) * s,
    minX = wx(0, CH),
    maxX = wx(CW, 0),
    maxY = wy(CW, 0, CH);
  let tx = wx(HX, HZ) - W / 2,
    ty = wy(HX, 1, HZ) - H * 0.55;
  tx = Math.max(minX - 8, Math.min(maxX + 8 - W, tx));
  ty = Math.max(-DUN_H * ISO_C * s - 8, Math.min(maxY + 8 - H, ty));
  if (!D.cam) D.cam = { x: tx, y: ty };
  D.cam.x += (tx - D.cam.x) * 0.2;
  D.cam.y += (ty - D.cam.y) * 0.2;
  const cx = Math.round(D.cam.x * 3) / 3,
    cy = Math.round(D.cam.y * 3) / 3;
  const V = { W: CW, D: CH, RH: 3.6, s, x0: -cx, y0: -cy },
    P = (X, Y, Z) => isoP(V, X, Y, Z),
    onScr = (px, py, m) => px > -m && px < W + m && py > -m && py < H + m + DUN_H * ISO_C * s;
  const bg = IM.snow ? '#c8d4e0' : '#0c0a10';
  c.save();
  c.imageSmoothingEnabled = false;
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  c.save();
  c.imageSmoothingEnabled = true;
  c.transform((ISO_A * s) / CT, (ISO_B * s) / CT, (-ISO_A * s) / CT, (ISO_B * s) / CT, -cx, -cy);
  c.drawImage(D.fl, 0, 0, CW * CT, CH * CT);
  c.restore();
  c.imageSmoothingEnabled = false;
  const FG = fogArr(IM),
    seen = (x, y) => fogHas(FG, x, y),
    near = (x, y) => (x + 0.5 - HX) ** 2 + (y + 0.5 - HZ) ** 2 <= (FOG_R + 0.6) ** 2;
  const tile = (x, y) => {
    c.beginPath();
    for (const q of [
      [x - 0.02, y - 0.02],
      [x + 1.02, y - 0.02],
      [x + 1.02, y + 1.02],
      [x - 0.02, y + 1.02],
    ])
      c.lineTo(...P(q[0], 0, q[1]));
    c.fill();
  };
  c.fillStyle = bg;
  for (let y = 0; y < CH; y++)
    for (let x = 0; x < CW; x++) {
      if (seen(x, y)) continue;
      const [px, py] = P(x, 0, y);
      if (!onScr(px, py, 40)) continue;
      tile(x, y);
    }
  /* hallways sit in shadow even before the lights go down */
  c.fillStyle = under ? 'rgba(0,0,0,.28)' : 'rgba(0,0,0,.08)';
  for (let y = 0; y < CH; y++)
    for (let x = 0; x < CW; x++) {
      if (!seen(x, y) || D.room[y][x] || DUN_UP[CASTLE[y][x]]) continue;
      const [px, py] = P(x, 0, y);
      if (onScr(px, py, 40)) tile(x, y);
    }
  c.globalCompositeOperation = 'lighter';
  for (let y = 0; y < CH; y++)
    for (let x = 0; x < CW; x++) {
      const ch = CASTLE[y][x];
      if ((ch !== '*' && ch !== 'V') || !seen(x, y)) continue;
      const [px, py] = P(x + 0.5, 0, y + 0.5);
      if (!onScr(px, py, 30)) continue;
      if (ch === '*') {
        const g = c.createRadialGradient(px, py, 0, px, py, 12);
        g.addColorStop(0, `rgba(160,210,255,${0.3 + 0.08 * Math.sin(t * 3)})`);
        g.addColorStop(1, 'rgba(134,180,242,0)');
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(px, py, 12, 6, 0, 0, 7);
        c.fill();
        c.fillStyle = 'rgba(220,240,255,.8)';
        for (let k = 0; k < 3; k++) {
          const u = (t * 0.5 + k / 3) % 1;
          c.fillRect(Math.round(px - 4 + k * 4 + Math.sin(t * 2 + k)), Math.round(py - 2 - u * 14), 1, 1);
        }
      } else {
        const g = c.createRadialGradient(px, py, 0, px, py, 14);
        g.addColorStop(0, `rgba(255,120,40,${0.22 + 0.06 * Math.sin(t * 4 + x)})`);
        g.addColorStop(1, 'rgba(255,90,20,0)');
        c.fillStyle = g;
        c.fillRect(px - 14, py - 14, 28, 28);
      }
    }
  c.globalCompositeOperation = 'source-over';
  const [hpx, hpy] = P(HX, 0, HZ),
    items = [],
    img = (st, x, y) => {
      const [px, py] = P(x, 0, y);
      c.drawImage(hrEnsure(st.cv), px + st.dx, py + st.dy, st.w, st.h);
    },
    stampAt = (st, x, y, z) => items.push({ z, f: () => img(st, x, y) }),
    imgR = (st, x, y) => {
      const [px, py] = P(x, 0, y),
        [qx, qy] = P(x + 0.5, 0, y + 0.5),
        r = DUN_R;
      c.drawImage(hrEnsure(st.cv), qx + (px + st.dx - qx) * r, qy + (py + st.dy - qy) * r, st.w * r, st.h * r);
    },
    stampR = (st, x, y, z) => items.push({ z, f: () => imgR(st, x, y) }),
    person = (spr, X, Z, o) => {
      const [px, py] = P(X, 0, Z);
      return isoPerson(c, { x0: px, y0: py, s: s * DUN_R, W: 1, D: 1, RH: 3.6 }, spr, 0, 0, 0, o);
    };
  const fr = (x, y) => y >= 0 && y < CH && x >= 0 && x < CW && !DUN_UP[CASTLE[y][x]];
  /* 2. cutaway: walls between you and the room drop to a low ledge, with a faint ghost of their full height */
  const occl = (x, y, px, py) =>
    x + y > HX + HZ - 1 &&
    ((Math.abs(px - hpx) < 17 * s && py - DUN_H * ISO_C * s < hpy && py + ISO_B * 2 * s > hpy - 16 * s) ||
      (x + y < HX + HZ + 3.2 && Math.abs(x - y - (HX - HZ)) < 2.6));
  const cutSet = new Set();
  for (let y = 0; y < CH; y++)
    for (let x = 0; x < CW; x++) {
      const ch = CASTLE[y][x];
      const [px, py] = P(x, 0, y);
      if (!onScr(px, py, 40)) continue;
      if (!seen(x, y) || D.kind[y][x] === 3) continue;
      if (DUN_UP[ch]) {
        const facing = (fr(x - 1, y) || fr(x, y - 1) || fr(x - 1, y - 1)) && !fr(x + 1, y) && !fr(x, y + 1),
          closeBy = Math.abs(x - HX) + Math.abs(y - HZ) < 9 && x + y >= HX + HZ - 1,
          cut = false,
          k = (x * 7 + y * 13) % 3;
        const full = ch === 'G' ? D.W.G : ch === 'M' ? D.W.M : ch === 'j' ? D.W.j : D.W['R' + k];
        if (cut) {
          cutSet.add(x + ',' + y);
          items.push({
            z: x + y + 1,
            f: () => {
              img(D.stub[k], x, y);
              img(D.capS, x, y);
              c.globalAlpha = 0.16;
              img(full, x, y);
              c.globalAlpha = 1;
            },
          });
        } else
          items.push({
            z: x + y + 1,
            f: () => {
              img(full, x, y);
              img(D.capT, x, y);
            },
          });
        continue;
      }
      if (ch === 'c' || ch === 'C') {
        const op = S.flags.chests && S.flags.chests[chestKey(x, y)];
        stampR(D.W[ch + (op ? 1 : 0)], x, y, x + y + 1);
        continue;
      }
      if (ch === 'z' && (S.flags.lilies || {})[chestKey(x, y)]) continue;
      if (D.W[ch] && 'OeIzU'.includes(ch)) stampR(D.W[ch], x, y, x + y + 1);
      else if (ch === 'N' && D.Wn) stampAt(D.Wn, x, y, x + y + 0.3);
    }
  for (const q of D.props) {
    if (!seen(q.x, q.y)) continue;
    const [px, py] = P(q.x, 0, q.y);
    if (!onScr(px, py, 30)) continue;
    (q.k === 'web' ? stampAt : stampR)(D.PR[q.k], q.x, q.y, q.x + q.y + (q.k === 'web' ? 0.2 : 0.5));
  }
  for (const A of D.arch) {
    if (!seen(A.x, A.y)) continue;
    const [px, py] = P(A.x, 0, A.y);
    if (!onScr(px, py, 40)) continue;
    if (
      [
        [A.x - 1, A.y],
        [A.x + 1, A.y],
        [A.x, A.y - 1],
        [A.x, A.y + 1],
      ].some(([x, y]) => cutSet.has(x + ',' + y))
    )
      continue;
    const fade = false;
    items.push({
      z: A.x + A.y + 1.02,
      f: () => {
        if (fade) c.globalAlpha = 0.25;
        img(A.ax ? D.archX : D.archZ, A.x, A.y);
        c.globalAlpha = 1;
      },
    });
  }
  /* torches: an iron bracket, a flickering flame */
  const lights = [];
  for (const T of D.torch) {
    const vis = seen(T.wx, T.wy),
      [px, py] = P(T.x, DUN_H * 0.6, T.z);
    if (!onScr(px, py, 90) || (!vis && Math.abs(T.wx - HX) + Math.abs(T.wy - HZ) > 10)) continue;
    const fl = 0.85 + 0.15 * Math.sin(t * 9 + T.ph) * Math.sin(t * 5.3 + T.ph * 2);
    lights.push({ px, py, fl, vis });
    if (vis && !cutSet.has(T.wx + ',' + T.wy))
      items.push({
        z: T.wx + T.wy + 1.03,
        f: () => {
          c.fillStyle = '#2a2420';
          c.fillRect(Math.round(px - 1), Math.round(py), 2, 4 * s);
          c.fillStyle = '#4a4038';
          c.fillRect(Math.round(px - 2), Math.round(py - 1), 4, 2);
          const fh = (4 + Math.sin(t * 13 + T.ph) * 1.2) * s;
          c.fillStyle = '#ff7a1a';
          c.beginPath();
          c.moveTo(px - 2 * s, py - 1);
          c.quadraticCurveTo(px, py - fh * 1.4, px + 2 * s, py - 1);
          c.fill();
          c.fillStyle = '#ffd34a';
          c.beginPath();
          c.moveTo(px - 1 * s, py - 1);
          c.quadraticCurveTo(px + Math.sin(t * 11 + T.ph) * 0.6, py - fh, px + 1 * s, py - 1);
          c.fill();
          c.fillStyle = '#fff6c0';
          c.fillRect(Math.round(px - 0.5), Math.round(py - 2.5), 1, 1.5);
        },
      });
  }
  for (const q of NPCS) {
    if (q.when && !q.when()) continue;
    if (!seen(q.x, q.y)) continue;
    const spr = q.spr ? NPCSPR[q.spr] : MON[q.mon];
    if (!spr) continue;
    const X = q.x + 0.5 + (q.ox || 0) / CT,
      Z = q.y + 0.5 + (q.oy || 0) / CT;
    items.push({ z: X + Z + 0.05, f: () => person(spr, X, Z, { flip: q.face > 0 }) });
  }
  /* 7. a rat now and then, scuttling across the floor and into a crack in the wall */
  if (under && !D.rat && t > D.nextRat) {
    const opts = [];
    for (let y = hz - 6; y <= hz + 6; y++)
      for (let x = hx - 6; x <= hx + 6; x++) {
        const d = Math.abs(x - hx) + Math.abs(y - hz);
        if (d < 3 || d > 7 || !fr(x, y) || !seen(x, y)) continue;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          let n = 0;
          while (n < 5 && fr(x + dx * (n + 1), y + dy * (n + 1))) n++;
          if (n >= 2 && !fr(x + dx * (n + 1), y + dy * (n + 1))) opts.push({ x, y, dx, dy, n });
        }
      }
    if (opts.length) {
      const o = opts[Math.floor(Math.random() * opts.length)];
      D.rat = { x: o.x + 0.5, z: o.y + 0.5, dx: o.dx, dz: o.dy, left: o.n + 0.4, t0: t };
    }
    D.nextRat = t + 14 + Math.random() * 22;
  }
  if (D.rat) {
    const R = D.rat,
      dt = Math.min(0.05, t - (R.lt || t));
    R.lt = t;
    R.x += R.dx * 3.2 * dt;
    R.z += R.dz * 3.2 * dt;
    R.left -= 3.2 * dt;
    if (R.left <= 0) D.rat = null;
    else
      items.push({
        z: R.x + R.z,
        f: () => {
          c.save();
          const [px0, py0] = P(R.x, 0, R.z);
          c.translate(px0, py0);
          c.scale(0.75, 0.75);
          const px = 0,
            py = 0,
            dir = R.dx - R.dz >= 0 ? 1 : -1,
            b = Math.floor(t * 20) % 2;
          c.fillStyle = 'rgba(0,0,0,.35)';
          c.fillRect(Math.round(px - 3), Math.round(py), 6, 1);
          c.fillStyle = '#5a5050';
          c.fillRect(Math.round(px - 3), Math.round(py - 3 - b * 0.5), 6, 3);
          c.fillStyle = '#6a6060';
          c.fillRect(Math.round(px + dir * 2), Math.round(py - 3), 2, 2);
          c.fillStyle = '#e8a0a8';
          c.fillRect(Math.round(px + dir * 3), Math.round(py - 4), 1, 1);
          c.fillRect(Math.round(px + dir * 4), Math.round(py - 2), 1, 1);
          c.strokeStyle = '#c88890';
          c.lineWidth = 0.6;
          c.beginPath();
          c.moveTo(px - dir * 3, py - 1.5);
          c.quadraticCurveTo(px - dir * 6, py - 3 + b, px - dir * 8, py - 1);
          c.stroke();
          c.restore();
        },
      });
  }
  const lead = S.flags.solo ? thief() : S.heroes.find(hh => !hh.ko) || S.heroes[0];
  if (!S.resting)
    items.push({
      z: HX + HZ + 0.05,
      f: () => {
        const [px, py] = person(heroSpr(lead), HX, HZ, { flip: w.face > 0, pose: heroPoseOf(w) });
        S.pScreen = { x: px, y: py - 8 * s * DUN_R };
        S.pRaw = S.pScreen;
        const top = stage.classList.contains('msgTop');
        if (!top && py > H * 0.62) stage.classList.add('msgTop');
        else if (top && py < H * 0.5) stage.classList.remove('msgTop');
      },
    });
  items.sort((a, b) => a.z - b.z).forEach(i => i.f());
  /* 7. drips from the ceiling */
  if (under) {
    if (t > D.nextDrip) {
      const ws = [];
      for (let y = hz - 4; y <= hz + 4; y++)
        for (let x = hx - 4; x <= hx + 4; x++) if (fr(x, y) && seen(x, y)) ws.push([x, y]);
      if (ws.length) {
        const [x, y] = ws[Math.floor(Math.random() * ws.length)];
        D.drips.push({ x: x + 0.2 + Math.random() * 0.6, z: y + 0.2 + Math.random() * 0.6, t0: t, snd: 0 });
      }
      D.nextDrip = t + 2.5 + Math.random() * 5;
    }
    D.drips = D.drips.filter(d => t - d.t0 < 1.2);
    for (const d of D.drips) {
      const u = (t - d.t0) / 0.55,
        [px, py0] = P(d.x, DUN_H, d.z),
        [, py1] = P(d.x, 0, d.z);
      if (u < 1) {
        c.fillStyle = 'rgba(170,200,240,.8)';
        c.fillRect(Math.round(px), Math.round(py0 + (py1 - py0) * u * u), 1, 2);
      } else {
        if (!d.snd) {
          d.snd = 1;
          dunPlink(1 / (1 + Math.hypot(d.x - HX, d.z - HZ) * 0.4));
        }
        const r = (t - d.t0 - 0.55) * 14;
        c.strokeStyle = `rgba(170,200,240,${Math.max(0, 0.6 - r / 14)})`;
        c.lineWidth = 0.6;
        c.beginPath();
        c.ellipse(px, py1, r, r / 2, 0, 0, 7);
        c.stroke();
      }
    }
  }
  /* 4 + 6. light: the hero carries a small torch, wall torches throw warm pools, and the halls you have walked but can't see now stay dim, like a memory */
  const L = D.lc || (D.lc = document.createElement('canvas'));
  if (L.width !== W || L.height !== H) {
    L.width = W;
    L.height = H;
  }
  const g = L.getContext('2d');
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, W, H);
  if (under) {
    g.fillStyle = 'rgba(8,9,20,.8)';
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r0, r1, a) => {
      const gr = g.createRadialGradient(x, y, r0, x, y, r1);
      gr.addColorStop(0, `rgba(0,0,0,${a})`);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(x - r1, y - r1, r1 * 2, r1 * 2);
    };
    const hf = 1 + 0.04 * Math.sin(t * 7) * Math.sin(t * 3.1);
    hole(hpx, hpy - 9 * s * DUN_R, 12 * s, 54 * s * hf, 1);
    for (const l of lights) if (l.vis) hole(l.px, l.py + 8 * s, 4 * s, 34 * s * l.fl, 0.95);
    for (const st of D.stairs)
      if (seen(st.x, st.y)) {
        const [px, py] = P(st.x + 0.5, 0, st.y + 0.5);
        hole(px, py, 3 * s, 20 * s, 0.8);
      }
    for (let y = Math.max(0, hz - 12); y < Math.min(CH, hz + 13); y++)
      for (let x = Math.max(0, hx - 12); x < Math.min(CW, hx + 13); x++) {
        const ch = CASTLE[y][x];
        if ((ch === 'V' || ch === '*') && seen(x, y)) {
          const [px, py] = P(x + 0.5, 0, y + 0.5);
          hole(px, py, 2 * s, (ch === 'V' ? 18 : 14) * s, 0.85);
        }
      }
  } else if (/^(mt|sk)/.test(IM.id)) {
    /* v3.213.1: out on the mountain the sun and moon light the way; at night the party carries a torch */ const n =
      nightAmt();
    if (n > 0) {
      g.fillStyle = `rgba(10,14,40,${0.8 * n})`;
      g.fillRect(0, 0, W, H);
      if (n > 0.25) {
        g.globalCompositeOperation = 'destination-out';
        const hf = 1 + 0.04 * Math.sin(t * 7) * Math.sin(t * 3.1),
          gr = g.createRadialGradient(hpx, hpy - 9 * s * DUN_R, 12 * s, hpx, hpy - 9 * s * DUN_R, 54 * s * hf);
        gr.addColorStop(0, `rgba(0,0,0,${Math.min(1, n * 1.1)})`);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, W, H);
      }
    }
  } else {
    g.fillStyle = 'rgba(24,28,44,.38)';
    for (let y = 0; y < CH; y++)
      for (let x = 0; x < CW; x++) {
        if (!seen(x, y) || near(x, y)) continue;
        const [px, py] = P(x, 0, y);
        if (!onScr(px, py, 40)) continue;
        g.beginPath();
        for (const q of [
          [x, y],
          [x + 1, y],
          [x + 1, y + 1],
          [x, y + 1],
        ])
          g.lineTo(...P(q[0], 0, q[1]));
        g.fill();
      }
  }
  c.drawImage(L, 0, 0);
  if (under) {
    c.globalCompositeOperation = 'lighter';
    const glow = (x, y, r, a, col) => {
      const gr = c.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${col},${a})`);
      gr.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = gr;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    };
    glow(hpx, hpy - 9 * s * DUN_R, 30 * s, 0.1, '255,170,80');
    for (const l of lights) glow(l.px, l.py + 4 * s, (l.vis ? 30 : 12) * s * l.fl, l.vis ? 0.2 : 0.1, '255,150,60');
    /* dust drifting through the light */
    if (!D.dust) {
      D.dust = [];
      for (let i = 0; i < 40; i++)
        D.dust.push({ x: Math.random(), y: Math.random(), v: 0.2 + Math.random() * 0.6, ph: Math.random() * 7 });
    }
    for (const d of D.dust) {
      const px = (((d.x * W + Math.sin(t * 0.3 * d.v + d.ph) * 12 + t * 2 * d.v) % W) + W) % W,
        py = (((d.y * H - t * 3 * d.v) % H) + H) % H;
      let lit = Math.hypot(px - hpx, py - (hpy - 9 * s * DUN_R)) < 40 * s;
      if (!lit)
        for (const l of lights)
          if (l.vis && Math.hypot(px - l.px, py - l.py) < 26 * s) {
            lit = true;
            break;
          }
      if (lit) {
        c.fillStyle = `rgba(255,230,190,${0.25 + 0.2 * Math.sin(t * 2 + d.ph)})`;
        c.fillRect(Math.round(px), Math.round(py), 1, 1);
      }
    }
    c.globalCompositeOperation = 'source-over';
  }
  if (!under && /^(mt|sk)/.test(IM.id) && nightAmt() > 0.25) {
    const n = nightAmt(),
      lx = hpx,
      ly = hpy - 9 * s * DUN_R,
      gr = c.createRadialGradient(lx, ly, 0, lx, ly, 34 * s);
    c.globalCompositeOperation = 'lighter';
    gr.addColorStop(0, `rgba(255,170,80,${0.16 * n})`);
    gr.addColorStop(1, 'rgba(255,140,60,0)');
    c.fillStyle = gr;
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    const [tx2, ty2] = [lx + 5 * s * DUN_R * (w.face > 0 ? 1 : -1), ly - 4 * s * DUN_R];
    c.fillStyle = '#5a3a1e';
    c.fillRect(Math.round(tx2 - 0.5), Math.round(ty2), 1.2, 5 * s * DUN_R);
    const fh = (3 + Math.sin(t * 13)) * s * DUN_R;
    c.fillStyle = '#ff8a2a';
    c.beginPath();
    c.moveTo(tx2 - 1.5, ty2);
    c.quadraticCurveTo(tx2, ty2 - fh * 1.5, tx2 + 1.5, ty2);
    c.fill();
    c.fillStyle = '#ffe07a';
    c.beginPath();
    c.moveTo(tx2 - 0.7, ty2);
    c.quadraticCurveTo(tx2, ty2 - fh, tx2 + 0.7, ty2);
    c.fill();
  } else if (IM.snow) {
    c.fillStyle = 'rgba(255,255,255,.7)';
    if (!D.dust) {
      D.dust = [];
      for (let i = 0; i < 50; i++)
        D.dust.push({ x: Math.random(), y: Math.random(), v: 0.5 + Math.random(), ph: Math.random() * 7 });
    }
    for (const d of D.dust) {
      const px = (((d.x * W + Math.sin(t * 0.8 + d.ph) * 8 - t * 6 * d.v) % W) + W) % W,
        py = (((d.y * H + t * 14 * d.v) % H) + H) % H;
      c.fillRect(Math.round(px), Math.round(py), 1, 1);
    }
  }
  /* v3.209: a hero behind a wall shows through it as a faint ghost */
  if (
    !S.resting &&
    [
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [1, 2],
      [2, 2],
    ].some(([dx, dy]) => {
      const X = hx + dx,
        Y = hz + dy;
      return Y < CH && X < CW && DUN_UP[CASTLE[Y][X]] && D.kind[Y][X] !== 3;
    })
  ) {
    c.globalAlpha = 0.42;
    person(heroSpr(lead), HX, HZ, { flip: w.face > 0, pose: heroPoseOf(w) });
    c.globalAlpha = 1;
  }
  /* v3.208.3: stairs are never lost behind a wall: a see-through copy where a wall covers them, and a bobbing gold arrow above */
  for (const st of D.stairs) {
    if (!seen(st.x, st.y)) continue;
    const [px, py] = P(st.x + 0.5, 0, st.y + 0.5);
    if (!onScr(px, py, 30)) continue;
    const hid = [
      [1, 0],
      [0, 1],
      [1, 1],
      [2, 1],
      [1, 2],
      [2, 2],
    ].some(([dx, dy]) => {
      const X = st.x + dx,
        Y = st.y + dy;
      return Y < CH && X < CW && DUN_UP[CASTLE[Y][X]] && D.kind[Y][X] !== 3;
    });
    if (hid) {
      c.globalAlpha = 0.6;
      if (st.up) imgR(D.W.U, st.x, st.y);
      else img(D.Wn, st.x, st.y);
      c.globalAlpha = 1;
    }
    const b = Math.sin(t * 3 + st.x) * 1.5 * s,
      ay = py - (st.up ? 24 : 14) * s * DUN_R - 6 * s + b,
      aw = 3.2 * s;
    c.fillStyle = 'rgba(0,0,0,.55)';
    c.beginPath();
    if (st.up) {
      c.moveTo(px - aw - 1, ay + aw + 1);
      c.lineTo(px, ay - aw - 1.5);
      c.lineTo(px + aw + 1, ay + aw + 1);
    } else {
      c.moveTo(px - aw - 1, ay - aw - 1);
      c.lineTo(px, ay + aw + 1.5);
      c.lineTo(px + aw + 1, ay - aw - 1);
    }
    c.fill();
    c.fillStyle = st.up ? '#ffd34a' : '#86e0ff';
    c.beginPath();
    if (st.up) {
      c.moveTo(px - aw, ay + aw);
      c.lineTo(px, ay - aw);
      c.lineTo(px + aw, ay + aw);
    } else {
      c.moveTo(px - aw, ay - aw);
      c.lineTo(px, ay + aw);
      c.lineTo(px + aw, ay - aw);
    }
    c.fill();
    c.globalCompositeOperation = 'lighter';
    const g3 = c.createRadialGradient(px, ay, 0, px, ay, 8 * s);
    g3.addColorStop(0, st.up ? 'rgba(255,210,80,.35)' : 'rgba(120,210,255,.35)');
    g3.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g3;
    c.fillRect(px - 8 * s, ay - 8 * s, 16 * s, 16 * s);
    c.globalCompositeOperation = 'source-over';
  }
  c.restore();
  S.camOff = { x: 0, y: 0 };
};

// #endregion
// #region v3.208.2: people in dungeons stand where you can see them — anyone tucked…
/* v3.208.2: people in dungeons stand where you can see them — anyone tucked behind a wall steps out to the nearest open floor */
hook(
  'dunBuild',
  'v3.207: v3.208.2: people in dungeons stand where you…',
  db =>
    function () {
      db.apply(this, arguments);
      try {
        const cnt = {};
        for (const r of CASTLE) for (const ch of r) if (!DUN_UP[ch]) cnt[ch] = (cnt[ch] || 0) + 1;
        const floor = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
        const plain = (x, y) => y >= 0 && y < CH && x >= 0 && x < CW && CASTLE[y][x] === floor,
          open = (x, y) =>
            [
              [1, 0],
              [0, 1],
              [1, 1],
              [2, 1],
              [1, 2],
              [2, 2],
            ].every(([dx, dy]) => {
              const X = x + dx,
                Y = y + dy;
              return Y >= CH || X >= CW || !DUN_UP[CASTLE[Y][X]];
            });
        const hx = Math.floor(S.cpos.x / CT),
          hy = Math.floor(S.cpos.y / CT);
        for (const q of NPCS) {
          if (q.mon || !q.spr || q._seenSpot || open(q.x, q.y)) {
            q._seenSpot = 1;
            continue;
          }
          const seen = new Set([q.x + ',' + q.y]),
            Q = [[q.x, q.y]];
          let best = null;
          while (Q.length) {
            const [x, y] = Q.shift();
            if (
              plain(x, y) &&
              open(x, y) &&
              !(x === hx && y === hy) &&
              !NPCS.some(o => o !== q && o.x === x && o.y === y)
            ) {
              best = [x, y];
              break;
            }
            for (const [dx, dy] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ]) {
              const X = x + dx,
                Y = y + dy,
                k = X + ',' + Y;
              if (seen.has(k) || Y < 0 || Y >= CH || X < 0 || X >= CW || DUN_UP[CASTLE[Y][X]]) continue;
              seen.add(k);
              Q.push([X, Y]);
            }
          }
          if (best) {
            q.x = best[0];
            q.y = best[1];
          }
          q._seenSpot = 1;
        }
      } catch (e) {
        errNote(e, 117);
      }
    }
);
// #endregion
