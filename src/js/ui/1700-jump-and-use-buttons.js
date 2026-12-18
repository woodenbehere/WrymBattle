/* ================= v3.244: Jump and Use buttons — no more bumping into things to use them ================= */
// #region bumping never talks, sits or opens menus now (doors and gates still open…
/* bumping never talks, sits or opens menus now (doors and gates still open when you walk into them); the red button uses what you face */
setInt(false, true);
hook(
  'setInt',
  'v3.244: bumping never talks, sits or opens menus now…',
  si =>
    function (on, quiet) {
      return si.call(this, false, true);
    }
);
hook(
  'sysChips',
  'v3.244: bumping never talks, sits or opens menus now…',
  sc =>
    function () {
      return sc.apply(this, arguments).filter(c => !/^Bump to talk/.test(c.label || ''));
    }
);
// #endregion
// #region jumping
/* ---- jumping ---- */
const JUMP = { t: -1, D: 0.46 };
function jumpH() {
  return JUMP.t >= 0 ? Math.sin(Math.PI * Math.min(1, JUMP.t / JUMP.D)) * 9 : 0;
}
function heroJump() {
  if (!S || S.scene !== 'castle' || S.dlg || S.lock || S.paused || JUMP.t >= 0) return;
  if (S.sitting) {
    sitStand();
    return;
  }
  if (typeof horseRiding === 'function' && horseRiding()) return;
  JUMP.t = 0;
  try {
    SND.fx('step');
  } catch (e) {
    errNote(e, 'jump');
  }
}
hook(
  'castleUpdate',
  'v3.244: jumping',
  cu =>
    function (dt) {
      const r = cu.apply(this, arguments);
      if (JUMP.t >= 0) {
        JUMP.t += dt || 0;
        if (JUMP.t >= JUMP.D) {
          JUMP.t = -1;
          try {
            SND.fx('tick');
          } catch (e) {
            errNote(e, 'jump');
          }
        }
      }
      return r;
    }
);
hook(
  'isoPerson',
  'v3.244: jumping',
  ip =>
    function (c, v, spr, X, Y, Z, o) {
      const h = o && o.pose && !S.sitting ? jumpH() : 0;
      if (!h) return ip.apply(this, arguments);
      /* the shadow stays on the ground; only the hero rises */ const s = (v && v.s) || 1;
      c.save();
      c.translate(0, -h * s * 0.9);
      const r = ip.apply(this, arguments);
      c.restore();
      return r;
    }
);
// #endregion
// #region using what you face
/* ---- using what you face ---- */
function heroUse() {
  if (!S || S.scene !== 'castle' || S.lock || S.paused) return;
  if (S.dlg) {
    advanceDlg();
    return;
  }
  if (typeof stActive === 'function' && stActive()) {
    const w = S.world;
    let best = null,
      bd = 18;
    for (const n of stNPCs()) {
      const p = stNpcPos(n),
        d = Math.hypot(p.x - ST.x, (p.y - ST.y) * 1.6);
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    if (best) {
      const lines = best.talk && best.talk();
      if (lines) showDialog(lines);
      return;
    }
    const sc = ST_SCENES[ST.scene],
      dr = sc && ST.y < ST_FLOOR + 14 && sc.doors.find(q => Math.abs(q.x - ST.x) < 10);
    if (dr) {
      const [tx, ty] = dr.k.split(',').map(Number),
        DD = (IM.doors || {})[dr.k];
      w.moving = false;
      S.cpos = { x: tx * CT + 8, y: (ty + 1) * CT + 8 };
      if (DD && DD.house && !S.flags.solo) return showDialog(DD.house);
      INT.bump = false;
      interact(tx, ty);
      return;
    }
    return useNone();
  }
  if (S.sitting) {
    /* at a chessboard: offer a game; anywhere else the button stands you up */ const Q = S.sitting;
    for (const [dx, dy] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]) {
      const x = Q.tx + dx,
        y = Q.ty + dy;
      if (CASTLE[y] && CASTLE[y][x] === 'ɮ') {
        INT.bump = false;
        interact(x, y);
        return;
      }
    }
    sitStand();
    return;
  }
  const f = intFacing() || useNear();
  if (f) {
    INT.bump = false;
    interact(f[0], f[1]);
    return;
  }
  useNone();
}
// #endregion
// #region if nothing is straight ahead (say you walked into a chair and never moved),…
/* if nothing is straight ahead (say you walked into a chair and never moved), use whatever usable thing is right beside you, people first */
function useNear() {
  const p = S.cpos,
    px = Math.floor(p.x / CT),
    py = Math.floor(p.y / CT),
    ring = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ];
  for (const [dx, dy] of ring) if (npcAt(px + dx, py + dy)) return [px + dx, py + dy];
  for (const [dx, dy] of ring) {
    const ch = CASTLE[py + dy] && CASTLE[py + dy][px + dx];
    if (ch && ('LcCBbQqKwdJMXZ@_&[]'.includes(ch) || BUMP_EXTRA.has(ch))) return [px + dx, py + dy];
  }
  return null;
}
function useNone() {
  try {
    SND.fx('back');
  } catch (e) {
    errNote(e, 'use');
  }
  USEB.btn.classList.add('nada');
  setTimeout(() => USEB.btn.classList.remove('nada'), 260);
}
// #endregion
// #region the two buttons
/* ---- the two buttons ---- */
const USEB = {};
{
  const st = document.createElement('style');
  st.textContent = `#actpad{position:absolute;right:10px;bottom:10px;z-index:6;display:none;gap:10px;align-items:flex-end;pointer-events:none}
#actpad.show{display:flex}
#actpad button{pointer-events:auto;width:58px;height:58px;border-radius:50%;border:3px solid #14100a;box-shadow:0 4px 0 #14100a,inset 0 -5px 0 rgba(0,0,0,.25),inset 0 4px 0 rgba(255,255,255,.28);
  color:#fff;font:9px Silkscreen,"Courier New",monospace;letter-spacing:.04em;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:pointer;opacity:.9;touch-action:none;-webkit-user-select:none;user-select:none;padding:0}
#actpad button svg{width:22px;height:22px;display:block}
#actpad button:active,#actpad button.down{transform:translateY(3px);box-shadow:0 1px 0 #14100a,inset 0 -3px 0 rgba(0,0,0,.25),inset 0 4px 0 rgba(255,255,255,.2)}
#actpad #bjump{background:#3fa34d}
#actpad #buse{background:#d23a3a;margin-bottom:26px}
#actpad #buse.nada{animation:usenada .26s}
@keyframes usenada{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
@media (max-height:420px){#actpad button{width:50px;height:50px}#actpad #buse{margin-bottom:20px}}`;
  document.head.appendChild(st);
}
{
  const pad = document.createElement('div');
  pad.id = 'actpad';
  pad.innerHTML = `<button id="bjump" type="button" aria-label="Jump"><svg viewBox="0 0 16 16"><path d="M8 2 3 8h3v6h4V8h3z" fill="#fff" stroke="#14100a" stroke-width="1"/></svg>JUMP</button>
<button id="buse" type="button" aria-label="Use: talk, sit, open or play whatever you face"><svg viewBox="0 0 16 16"><path d="M2 3h12v8H7l-3 3v-3H2z" fill="#fff" stroke="#14100a" stroke-width="1"/><rect x="7" y="4.6" width="2" height="3.4" fill="#d23a3a"/><rect x="7" y="8.6" width="2" height="1.6" fill="#d23a3a"/></svg>USE</button>`;
  stage.appendChild(pad);
  USEB.pad = pad;
  USEB.btn = pad.querySelector('#buse');
  const hook = (el, fn) => {
    el.addEventListener(
      'pointerdown',
      e => {
        e.preventDefault();
        e.stopPropagation();
        el.classList.add('down');
        try {
          fn();
        } catch (err) {
          errNote(err, 'actpad');
        }
      },
      true
    );
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave'])
      el.addEventListener(
        ev,
        e => {
          el.classList.remove('down');
          e.stopPropagation();
        },
        true
      );
    el.addEventListener(
      'click',
      e => {
        e.preventDefault();
        e.stopPropagation();
      },
      true
    );
  };
  hook(pad.querySelector('#bjump'), heroJump);
  hook(USEB.btn, heroUse);
}
// #endregion
// #region shown whenever you're walking around a place on foot
/* shown whenever you're walking around a place on foot */
{
  const tick = () => {
    try {
      const on = !!(
        S &&
        S.scene === 'castle' &&
        !S.cut &&
        !S.lock &&
        !document.querySelector('.sheet:not([hidden])') &&
        !(typeof PZG !== 'undefined' && PZG.on) &&
        !(typeof SMG !== 'undefined' && SMG) &&
        !(typeof PRG !== 'undefined' && PRG) &&
        !(typeof BA !== 'undefined' && BA) &&
        !(typeof CHG !== 'undefined' && CHG)
      );
      USEB.pad.classList.toggle('show', on);
    } catch (e) {
      errNote(e, 'actpad-vis');
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
// #endregion
// #region keyboard: Space/E/Enter already use what you face; J or Shift jumps
/* keyboard: Space/E/Enter already use what you face; J or Shift jumps */
addEventListener('keydown', e => {
  if (!S || S.scene !== 'castle' || e.repeat) return;
  if (e.target.closest && e.target.closest('input,textarea,select')) return;
  if (e.key === 'j' || e.key === 'J' || e.key === 'Shift') {
    heroJump();
    e.preventDefault();
  }
});
// #endregion
// #region sitting while at a chessboard: Space/E also offers the game
/* sitting while at a chessboard: Space/E also offers the game */
addEventListener(
  'keydown',
  e => {
    if (!S || S.scene !== 'castle' || !S.sitting || e.repeat) return;
    if (e.key === ' ' || e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
      e.preventDefault();
      e.stopImmediatePropagation();
      heroUse();
    }
  },
  true
);
// #endregion
// #region the gate has to run before every other interact layer (newest runs first),…
/* the gate has to run before every other interact layer (newest runs first), so it is registered last */
layer('interact', 'no-bump', function (next, tx, ty) {
  if (INT.bump) {
    const ch = CASTLE && CASTLE[ty] && CASTLE[ty][tx];
    if (!(ch && 'dDL'.includes(ch) && !npcAt(tx, ty))) return;
  }
  return next(tx, ty);
});
// #endregion
