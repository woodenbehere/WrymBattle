/* v3.289: on a phone held upright the board has the whole width, and the players sit above and below it with what they've taken, instead of
   either side. The board's picture is the same as ever: its sides, where the players are drawn, are cut off (place, 1890) */
// #region the players, above and below
/* one player's strip: the portrait, the name, how far ahead they are, and the pieces they've taken */
function chStrip(H, top) {
  const e = document.createElement('div');
  e.className = `chstrip ${top ? 'his' : 'mine'}`;
  e.innerHTML =
    '<canvas class="chpic" width="32" height="32"></canvas><div><p><b></b><i></i><span aria-hidden="true"></span></p><canvas class="chtook" width="420" height="42"></canvas></div>';
  if (top) H.wrap.prepend(e);
  else H.cvs.after(e);
  return {
    e,
    pic: e.querySelector('.chpic'),
    name: e.querySelector('b'),
    lead: e.querySelector('i'),
    dots: e.querySelector('span'),
    took: e.querySelector('.chtook'),
    was: {},
  };
}
/* bring a strip up to date, touching only what has changed: this runs with every frame */
function chStripDraw(H, P, { img, name, cap, lead, busy }) {
  const now = {
      img: img && img.complete && img.src,
      name,
      cap,
      lead: lead > 0 ? `+${lead}` : '',
      dots: busy ? '.'.repeat(Math.floor(H.t / 20) % 4) : '',
      set: CHP.look.set,
    },
    was = P.was;
  P.was = now;
  if (now.img && now.img !== was.img) P.pic.getContext('2d').drawImage(img, 0, 0, 32, 32);
  if (now.name !== was.name) P.name.textContent = name;
  if (now.lead !== was.lead) P.lead.textContent = now.lead;
  if (now.dots !== was.dots) P.dots.textContent = now.dots;
  if (now.cap === was.cap && now.set === was.set) return;
  const c = P.took.getContext('2d'),
    worth = p => CH_WORTH[p.toLowerCase()];
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, 420, 42);
  c.setTransform(3, 0, 0, 3, 0, 0);
  let x = 1;
  for (const p of [...cap].sort((a, b) => worth(b) - worth(a))) {
    chPiece(c, p, x, 1);
    x += worth(p) > 1 ? 10 : 8;
  }
}
hook(
  'chDraw',
  'v3.289: the players above and below the board',
  cd =>
    function () {
      const r = cd.apply(this, arguments),
        H = CHG;
      if (!H) return r;
      /* ✕ goes at the end of the upper strip, and back over the board when the phone is turned */
      const x = H.wrap.querySelector('.vbx'),
        home = H.tall && H.strips ? H.strips[0].e : H.wrap;
      if (x.parentNode !== home) home.append(x);
      if (!H.tall) return r;
      const S2 = (H.strips = H.strips || [chStrip(H, true), chStrip(H, false)]),
        lead = chAheadBy(H),
        busy = H.state === 'bobby';
      chStripDraw(H, S2[0], {
        img: H.pB,
        name: H.nm[0].textContent,
        cap: H.cap[H.you === 'w' ? 'b' : 'w'],
        lead: -lead,
        busy,
      });
      chStripDraw(H, S2[1], { img: H.pH, name: H.nm[1].textContent, cap: H.cap[H.you], lead });
      return r;
    }
);
// #endregion
