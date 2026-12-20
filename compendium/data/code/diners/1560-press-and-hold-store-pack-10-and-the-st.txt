/* v3.119: press and hold Store / Pack / +10 (and the Stock tab's +1 / Take) to keep repeating */
{
  const REP = /^(lst|lpk|lpk10|put|take):/;
  let H = null,
    eat = false;
  const stop = () => {
    if (!H) return;
    clearTimeout(H.t);
    H = null;
  };
  const fire = () => {
    if (!H) return;
    const b = [...dOv.querySelectorAll('[data-dact]')].find(x => x.dataset.dact === H.act);
    if (!b || b.disabled) {
      stop();
      return;
    }
    eat = true;
    b.click();
    H.n++;
    try {
      if (H.n % 5 === 0 && navigator.vibrate) navigator.vibrate(8);
    } catch (_) {
      errNote(_, 69);
    }
    H.t = setTimeout(fire, H.n < 6 ? 150 : H.n < 20 ? 90 : 55);
  };
  dOv.addEventListener(
    'pointerdown',
    e => {
      const b = e.target.closest('[data-dact]');
      if (!b || b.disabled || !REP.test(b.dataset.dact)) return;
      stop();
      eat = false;
      H = { act: b.dataset.dact, x: e.clientX, y: e.clientY, n: 0, t: setTimeout(fire, 420) };
    },
    true
  );
  dOv.addEventListener(
    'pointermove',
    e => {
      if (H && Math.hypot(e.clientX - H.x, e.clientY - H.y) > 10) stop();
    },
    true
  );
  for (const ev of ['pointerup', 'pointercancel'])
    document.addEventListener(
      ev,
      () => {
        const was = H && H.n > 0;
        stop();
        if (was) eat = true;
        setTimeout(() => {
          eat = false;
        }, 350);
      },
      true
    );
  dOv.addEventListener(
    'click',
    e => {
      if (!eat || !e.isTrusted) return;
      const b = e.target.closest('[data-dact]');
      if (b && REP.test(b.dataset.dact)) {
        e.stopImmediatePropagation();
        e.preventDefault();
        eat = false;
      }
    },
    true
  );
  dOv.addEventListener(
    'contextmenu',
    e => {
      if (e.target.closest('[data-dact]')) e.preventDefault();
    },
    true
  );
}
