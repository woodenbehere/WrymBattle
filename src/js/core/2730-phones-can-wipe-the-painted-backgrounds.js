/* ================= v3.226.1: phones can wipe the painted backgrounds while the game is in the background — check them and repaint ================= */
{
  const blank = cv => {
    try {
      if (!cv || !cv.width) return true;
      const g = cv.getContext('2d');
      for (const [x, y] of [
        [0.1, 0.1],
        [0.5, 0.5],
        [0.9, 0.9],
      ])
        if (g.getImageData(Math.floor(cv.width * x), Math.floor(cv.height * y), 1, 1).data[3] > 0) return false;
      return true;
    } catch (e) {
      return false;
    }
  };
  let lastChk = 0;
  const chk = force => {
    const now = performance.now();
    if (!force && now - lastChk < 1000) return;
    lastChk = now;
    try {
      for (const k in ST.cache) {
        const P = ST.cache[k];
        if (P && blank(P.cv)) delete ST.cache[k];
      }
    } catch (e) {
      errNote(e, 131);
    }
    try {
      for (const k in HOMEART) {
        const A = HOMEART[k],
          cv = A && (A.cv || A.base || A);
        if (cv && cv.getContext && blank(cv)) delete HOMEART[k];
      }
    } catch (e) {
      errNote(e, 132);
    }
    try {
      if (S && S.dunBg && S.dunBg.getContext && blank(S.dunBg)) S.dunBg = null;
    } catch (e) {
      errNote(e, 133);
    }
  };
  layer('castleRender', 'any@15685', function (cr) {
    const __A = Array.prototype.slice.call(arguments, 1);
    chk(false);
    return cr.apply(this, __A);
  });
  const wake = () => {
    lastChk = 0;
    try {
      BIGART = null;
      SHIPART = null;
      SHIPGROUND = null;
    } catch (e) {
      errNote(e, 134);
    }
    setTimeout(() => chk(true), 50);
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) wake();
  });
  window.addEventListener('pageshow', wake);
  window.addEventListener('focus', wake);
  /* keep only the last few street backgrounds, so they don't crowd the phone's memory */
  const ord = [];
  const sp = stPaint;
  stPaint = function (id) {
    const r = sp.apply(this, arguments);
    ord.push(id);
    while (ord.length > 4) {
      const o = ord.shift();
      for (const k of Object.keys(ST.cache)) if (k.split('|')[0] === o && !ord.includes(o)) delete ST.cache[k];
    }
    return r;
  };
}
