/* v3.112: press and hold Exit (touch ring or command panel) to cast it at once, no second tap needed */
{
  let LP = null,
    eatClick = null;
  const HOLD = 550;
  const exitBtn = e => {
    const b = e.target.closest && e.target.closest('button[data-a="exit"]');
    return b && (tRing.contains(b) || cmdEl.contains(b)) && !b.disabled && !b.classList.contains('dis') ? b : null;
  };
  const stop = () => {
    if (!LP) return;
    clearTimeout(LP.t);
    LP.b.classList.remove('holding');
    LP = null;
  };
  document.addEventListener(
    'pointerdown',
    e => {
      const b = exitBtn(e);
      if (!b || S.scene === 'battle') return;
      stop();
      b.classList.add('holding');
      LP = {
        b,
        x: e.clientX,
        y: e.clientY,
        t: setTimeout(() => {
          const B = LP && LP.b;
          stop();
          if (!B || !exitOk() || !exitReady()) return;
          eatClick = B;
          setTimeout(() => {
            if (eatClick === B) eatClick = null;
          }, 800);
          try {
            navigator.vibrate && navigator.vibrate(35);
          } catch (_) {
            errNote(_, 67);
          }
          if (!tRing.hidden) closeRing();
          castExit();
        }, HOLD),
      };
    },
    true
  );
  document.addEventListener(
    'pointermove',
    e => {
      if (LP && Math.hypot(e.clientX - LP.x, e.clientY - LP.y) > 14) stop();
    },
    true
  );
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) document.addEventListener(ev, stop, true);
  document.addEventListener(
    'click',
    e => {
      if (eatClick && eatClick.contains(e.target)) {
        e.stopImmediatePropagation();
        e.preventDefault();
        eatClick = null;
      }
    },
    true
  );
  document.addEventListener(
    'contextmenu',
    e => {
      if (exitBtn(e)) e.preventDefault();
    },
    true
  );
}
