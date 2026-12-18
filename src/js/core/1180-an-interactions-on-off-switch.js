/* ================= v3.199: an interactions on/off switch — walk into people and things without talking to them ================= */
const INT = {
  on: (() => {
    try {
      return localStorage.getItem('wb_int') !== '0';
    } catch (e) {
      return true;
    }
  })(),
  bump: false,
};
const tInt = document.createElement('button');
tInt.id = 'tint';
tInt.type = 'button';
const INT_ON =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h12v8H7l-3 3v-3H2z" fill="currentColor"/><rect x="5" y="6" width="1.6" height="1.6" fill="#0e0b10"/><rect x="7.2" y="6" width="1.6" height="1.6" fill="#0e0b10"/><rect x="9.4" y="6" width="1.6" height="1.6" fill="#0e0b10"/></svg>',
  INT_OFF =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h12v8H7l-3 3v-3H2z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M1.5 14.5L14.5 1.5" stroke="currentColor" stroke-width="1.6"/></svg>';
{
  const st = document.createElement('style');
  st.textContent = `#tint{position:absolute;right:6px;z-index:5;display:none;align-items:center;justify-content:center;color:#e8e8f0;background:rgba(14,11,16,.72);border:2px solid #e8e8f0;box-shadow:0 0 0 2px #000;min-width:34px;min-height:34px;padding:5px;cursor:pointer}
#tint.show{display:inline-flex}#tint svg{width:16px;height:16px;display:block}#tint.off{color:#8a8a9a;border-color:#8a8a9a}`;
  document.head.appendChild(st);
}
function setInt(on, quiet) {
  INT.on = !!on;
  try {
    localStorage.setItem('wb_int', on ? '1' : '0');
  } catch (e) {
    errNote(e, 113);
  }
  tInt.innerHTML = on ? INT_ON : INT_OFF;
  tInt.classList.toggle('off', !on);
  tInt.setAttribute(
    'aria-label',
    on
      ? 'Interactions on: walking into people and things talks to them. Tap to turn off.'
      : 'Interactions off: walk freely. Press Space or E to use what you face, or tap to turn on.'
  );
  if (!quiet && S && S.scene === 'castle')
    say(
      on
        ? 'Interactions on — bump into people and things to use them.'
        : 'Interactions off — walk freely. Space or E uses what you face.'
    );
}
setInt(INT.on, true);
tInt.addEventListener('pointerdown', e => e.stopPropagation(), true);
tInt.onclick = e => {
  e.stopPropagation();
  setInt(!INT.on);
};
// #region bumping only counts while interactions are on; doors and gates always open
/* bumping only counts while interactions are on; doors and gates always open */
hook(
  'castleUpdate',
  'v3.199: bumping only counts while interactions are on…',
  cu =>
    function () {
      INT.bump = true;
      try {
        return cu.apply(this, arguments);
      } finally {
        INT.bump = false;
      }
    }
);
{
  layer('interact', 'any@12634', function (ia, tx, ty) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (INT.bump && !INT.on) {
      const ch = CASTLE && CASTLE[ty] && CASTLE[ty][tx];
      if (!(ch && 'dDL'.includes(ch) && !npcAt(tx, ty))) return;
    }
    return ia.apply(this, __A);
  });
}
// #endregion
// #region use what you face: remember which way the hero last walked
/* use what you face: remember which way the hero last walked */
hook(
  'castleUpdate',
  'v3.199: use what you face: remember which way the hero…',
  cu =>
    function () {
      const p = S.cpos,
        x0 = p && p.x,
        y0 = p && p.y,
        r = cu.apply(this, arguments);
      if (p && S.cpos === p) {
        const dx = p.x - x0,
          dy = p.y - y0;
        if (Math.abs(dx) + Math.abs(dy) > 0.05) INT.dir = [dx, dy];
      }
      return r;
    }
);
function intFacing() {
  const p = S.cpos,
    d = INT.dir || [0, 1],
    px = Math.floor(p.x / CT),
    py = Math.floor(p.y / CT),
    sx = Math.sign(d[0]),
    sy = Math.sign(d[1]),
    ax = Math.abs(d[0]) >= Math.abs(d[1]);
  const ok = (tx, ty) =>
    !!(
      npcAt(tx, ty) ||
      'LcCBbQqKwdJMXZ@_&[]'.includes(CASTLE[ty] && CASTLE[ty][tx]) ||
      BUMP_EXTRA.has(CASTLE[ty] && CASTLE[ty][tx])
    );
  const tries = [ax ? [px + sx, py] : [px, py + sy], ax ? [px, py + sy] : [px + sx, py], [px + sx, py + sy]].filter(
    ([x, y]) => x !== px || y !== py
  );
  for (const [x, y] of tries) if (ok(x, y)) return [x, y];
  return null;
}
addEventListener('keydown', e => {
  if (!S || S.scene !== 'castle' || S.dlg || S.lock || PZG.on || e.repeat) return;
  if (e.target.closest && e.target.closest('input,textarea,select,.sheet:not([hidden])')) return;
  if (e.key === ' ' || e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
    const f = intFacing();
    if (f) {
      e.preventDefault();
      interact(f[0], f[1]);
    }
  } else if (e.key === 'i' || e.key === 'I') {
    setInt(!INT.on);
    e.preventDefault();
  }
});
// #endregion
// #region the switch lives in the tap-the-right-side action ring, not on screen
/* the switch lives in the tap-the-right-side action ring, not on screen */
hook(
  'sysChips',
  'v3.199: the switch lives in the tap-the-right-side…',
  sc =>
    function () {
      const L = sc.apply(this, arguments);
      if (S.scene === 'castle') {
        const i = L.findIndex(c => c.label === 'Options');
        L.splice(i < 0 ? L.length : i, 0, {
          label: INT.on ? 'Bump to talk: On' : 'Bump to talk: Off',
          go: () => setInt(!INT.on),
          cls: 'sys',
        });
      }
      return L;
    }
);
// #endregion
