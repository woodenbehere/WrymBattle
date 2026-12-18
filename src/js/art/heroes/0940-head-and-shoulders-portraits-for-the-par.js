/* ================= v3.164: head-and-shoulders portraits for the party menu =================
   32×32 busts drawn with pixel rects, in the spirit of the SNES-era Final Fantasy menus.
   Each hero has their own hair, headwear and collar; promotions change the look. */
const PORT_CACHE = {};
function pShade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}
function drawPortrait(h) {
  const key = h.key,
    P = promoted(key),
    ck = key + (P ? 'P' : '') + (h.ko ? 'k' : h.stone ? 's' : '');
  if (PORT_CACHE[ck]) return PORT_CACHE[ck];
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const x = c.getContext('2d');
  const R = (X, Y, W, H, col) => {
      x.fillStyle = col;
      x.fillRect(X, Y, W, H);
    },
    D = (X, Y, col) => R(X, Y, 1, 1, col);
  const pal = heroSpr(h).pal,
    skin = pal.s || '#e8b48a',
    sk2 = pShade(skin, -0.18),
    sk3 = pShade(skin, -0.32),
    skL = pShade(skin, 0.25),
    ink = '#1b1012';
  /* backdrop: a soft vignette so the bust reads against the menu */
  R(0, 0, 32, 32, '#2a3a5e');
  R(1, 1, 30, 30, '#33497a');
  R(3, 3, 26, 26, '#3c5690');
  R(6, 6, 20, 20, '#4462a0');
  /* ---- shoulders and body ---- */
  const body = (main, dark, lite) => {
    for (let y = 23; y < 32; y++) {
      const w = Math.min(30, (16 + (y - 23) * 2.2) | 0),
        x0 = 16 - (w >> 1);
      R(x0, y, w, 1, main);
      R(x0, y, 2, 1, dark);
      R(x0 + w - 3, y, 3, 1, dark);
      R(x0 + 2, y, 2, 1, lite);
    }
  };
  const neck = () => {
    R(13, 19, 6, 5, sk2);
    R(13, 19, 6, 1, sk3);
    R(14, 22, 4, 1, sk3);
  };
  /* ---- the face, framed by whatever the hero wears ---- */
  const face = (o = {}) => {
    R(10, 7, 12, 13, skin);
    R(11, 6, 10, 1, skin);
    R(9, 9, 1, 8, skin);
    R(22, 9, 1, 8, skin);
    R(11, 20, 10, 1, skin);
    R(12, 21, 8, 1, sk2);
    R(20, 9, 2, 10, sk2);
    R(19, 18, 2, 2, sk2);
    R(10, 8, 2, 4, skL); /* shading: light from the left */
    R(8, 12, 1, 4, skin);
    R(23, 12, 1, 4, sk2);
    D(8, 13, sk2);
    D(23, 13, sk3); /* ears */
    if (o.closed) {
      R(11, 14, 3, 1, ink);
      R(18, 14, 3, 1, ink);
    } else {
      const iris = o.iris || '#3a5a8a';
      R(11, 13, 3, 2, '#f4f0ea');
      R(18, 13, 3, 2, '#f4f0ea');
      R(12, 13, 2, 2, iris);
      R(19, 13, 2, 2, iris);
      D(12, 13, ink);
      D(19, 13, ink);
      R(11, 12, 3, 1, ink);
      R(18, 12, 3, 1, ink);
    }
    R(11, 10, 3, 1, o.brow || ink);
    R(18, 10, 3, 1, o.brow || ink);
    if (o.stern) {
      D(13, 11, o.brow || ink);
      D(18, 11, o.brow || ink);
    }
    R(15, 15, 1, 3, sk2);
    D(16, 17, sk3); /* nose */
    if (o.smirk) {
      R(14, 19, 3, 1, sk3);
      D(17, 18, sk3);
    } else R(14, 19, 4, 1, sk3); /* mouth */
    if (o.blush) {
      D(11, 16, o.blushCol || '#e88a7a');
      D(20, 16, o.blushCol || '#d87a6a');
    }
  };
  const shut = h.ko || h.stone;
  if (key === 'fighter') {
    const hair = pal.h,
      hd = pal.H || pShade(hair, -0.3),
      hl = pShade(hair, 0.4);
    if (P) {
      body(pal.a || '#c8d0da', pal.A || '#8a94a0', pShade(pal.a || '#c8d0da', 0.4));
      R(1, 23, 6, 9, pal.c);
      R(25, 23, 6, 9, pShade(pal.c, -0.2));
      R(4, 22, 8, 4, pal.a);
      R(20, 22, 8, 4, pal.a);
      R(4, 22, 8, 1, pShade(pal.a, 0.4));
      R(20, 22, 8, 1, pShade(pal.a, 0.4));
      R(15, 26, 2, 6, pal.b);
      R(12, 28, 8, 2, pal.b);
      R(13, 25, 6, 1, pal.g);
    } else {
      body(pal.b, pal.d, pShade(pal.b, 0.25));
      R(4, 22, 7, 4, '#8a94a0');
      R(21, 22, 7, 4, '#8a94a0');
      R(4, 22, 7, 1, '#c8d0da');
      R(21, 22, 7, 1, '#c8d0da');
      R(13, 24, 6, 1, pal.d);
      D(19, 26, pal.g);
      D(20, 26, pal.g);
    }
    neck();
    face({ stern: true, iris: '#4a2e1c', closed: shut });
    /* swept-back hair with a spike toward the left */
    R(9, 3, 14, 5, hair);
    R(7, 4, 3, 3, hair);
    R(5, 5, 3, 2, hair);
    R(4, 6, 2, 1, hd);
    R(22, 5, 2, 6, hair);
    R(9, 7, 3, 3, hair);
    R(21, 7, 2, 5, hd);
    R(9, 8, 1, 4, hair);
    R(11, 3, 9, 1, hl);
    R(8, 5, 4, 1, hl);
    R(12, 4, 6, 1, hl);
    R(18, 6, 4, 1, hd);
    R(14, 7, 6, 1, hd);
    D(10, 9, hd);
    R(9, 12, 1, 4, hd);
    R(22, 12, 1, 3, hd); /* sideburns */
    if (P) {
      R(10, 2, 12, 2, pal.g);
      D(16, 1, pal.g);
      D(15, 1, pShade(pal.g, 0.4));
      R(10, 2, 12, 1, pShade(pal.g, 0.35));
    }
  } else if (key === 'thief') {
    const band = pal.h,
      bd = pShade(band, -0.3),
      bl = pShade(band, 0.3);
    body(P ? pal.b : pal.b, P ? pal.d : pal.d, pShade(pal.b, 0.2));
    R(14, 25, 4, 7, P ? pal.d : pal.d);
    R(10, 27, 2, 2, pShade(pal.b, -0.4));
    neck();
    face({ smirk: !shut, iris: '#6a4a2a', closed: shut, brow: '#2a1a10' });
    /* scruffy hair under the bandana */
    R(9, 8, 3, 4, '#3a2618');
    R(20, 8, 3, 5, '#3a2618');
    D(9, 12, '#3a2618');
    D(22, 13, '#3a2618');
    R(9, 4, 14, 5, band);
    R(8, 5, 1, 4, band);
    R(23, 5, 1, 4, bd);
    R(9, 4, 14, 1, bl);
    R(10, 5, 8, 1, bl);
    R(9, 8, 14, 1, bd);
    R(23, 7, 4, 2, band);
    R(25, 9, 3, 2, bd);
    R(27, 10, 2, 3, bd);
    D(26, 8, bl); /* the tied tail */
    if (P) {
      R(10, 15, 12, 7, pal.m || '#1a1c2e');
      R(10, 15, 12, 1, pShade(pal.m || '#1a1c2e', 0.2));
      R(9, 4, 14, 1, pal.c);
      R(23, 7, 3, 1, pal.c);
    } else {
      R(12, 21, 9, 3, pal.c);
      R(11, 22, 11, 2, pal.c);
      R(12, 21, 9, 1, pShade(pal.c, 0.25));
      R(19, 23, 3, 4, pShade(pal.c, -0.2));
    }
  } else if (key === 'white') {
    const hood = pal.h,
      hd = pShade(hood, -0.12),
      hd2 = pShade(hood, -0.25),
      trim = pal.r;
    body(pal.b, pal.d || pShade(pal.b, -0.15), pShade(pal.b, 0.3));
    R(10, 23, 12, 2, trim);
    R(15, 25, 2, 7, trim);
    neck();
    face({ iris: '#4a2a1a', closed: shut, brow: '#1e120c', blush: true, blushCol: '#8a4a3a' });
    R(10, 9, 2, 4, '#24160e');
    R(20, 9, 2, 3, '#24160e');
    D(12, 9, '#4a3020');
    D(10, 12, '#24160e');
    D(21, 11, '#24160e'); /* a little golden hair */
    /* the hood */
    R(8, 3, 16, 5, hood);
    R(10, 2, 12, 1, hood);
    R(7, 6, 2, 15, hood);
    R(23, 6, 2, 15, hd);
    R(6, 10, 2, 13, hood);
    R(24, 10, 2, 13, hd2);
    R(8, 7, 2, 4, hood);
    R(22, 7, 2, 4, hd);
    R(9, 3, 10, 1, '#ffffff');
    R(23, 8, 1, 13, hd2);
    R(5, 18, 3, 6, hood);
    R(24, 18, 3, 6, hd2);
    R(9, 4, 3, 2, trim);
    D(10, 4, pShade(trim, 0.4)); /* the blue mark */
    if (P) {
      R(8, 7, 16, 1, pal.g);
      R(15, 3, 2, 3, pal.o);
      D(15, 3, '#ffffff');
      R(10, 23, 12, 1, pal.g);
    }
  } else if (key === 'black') {
    const hat = P ? pal.T : pal.h,
      hd = P ? pal.t : pal.H,
      hl = pShade(hat, 0.25);
    body(P ? pal.b : pal.b, P ? pal.B : pal.B, pShade(pal.b, 0.2));
    /* a deep hood: the face stays in shadow, eyes glowing */
    R(7, 4, 18, 18, hat);
    R(9, 2, 14, 2, hat);
    R(12, 1, 8, 1, hat);
    R(5, 12, 3, 12, hat);
    R(24, 12, 3, 12, hd);
    R(23, 4, 2, 18, hd);
    R(10, 2, 8, 1, hl);
    R(8, 4, 3, 8, hl);
    R(10, 8, 12, 11, '#16161c');
    R(11, 7, 10, 1, '#16161c');
    const glow = shut ? '#4a4a52' : pal.y || '#ffd23a';
    R(12, 12, 2, 2, glow);
    R(18, 12, 2, 2, glow);
    if (!shut) {
      D(12, 12, '#ffffff');
      D(18, 12, '#ffffff');
    }
    /* the long beard */
    const beard = pal.g || '#d8d8e0',
      bs = pShade(beard, -0.2);
    R(11, 16, 10, 4, beard);
    R(10, 19, 12, 6, beard);
    R(11, 25, 10, 3, beard);
    R(12, 28, 8, 2, beard);
    R(14, 30, 4, 2, beard);
    R(19, 18, 3, 12, bs);
    R(15, 17, 2, 1, bs);
    R(11, 16, 10, 1, pShade(beard, 0.2));
    if (P) {
      R(7, 10, 18, 1, pal.n);
      R(5, 22, 2, 2, pal.n);
      R(25, 22, 2, 2, pal.n);
    }
  } else if (key === 'summoner') {
    const hair = pal.h,
      hd = pShade(hair, -0.3),
      hl = pShade(hair, 0.35),
      robe = pal.b,
      gold = pal.g;
    R(6, 10, 4, 16, hd);
    R(22, 10, 4, 16, hd);
    R(5, 18, 3, 9, hd);
    R(24, 18, 3, 9, hd); /* long hair behind */
    body(robe, pal.d || pShade(robe, -0.3), pShade(robe, 0.25));
    R(11, 23, 10, 2, gold);
    R(15, 25, 2, 3, gold);
    D(15, 27, pShade(gold, 0.4));
    if (P) {
      R(11, 23, 10, 1, pal.c);
      R(6, 26, 4, 6, pal.c);
      R(22, 26, 4, 6, pal.c);
    }
    neck();
    face({ iris: '#3a2418', closed: shut, brow: '#2a1a20', blush: true });
    R(8, 4, 16, 5, hair);
    R(10, 3, 12, 1, hair);
    R(7, 7, 3, 8, hair);
    R(22, 7, 3, 9, hd);
    R(9, 8, 4, 2, hair);
    R(19, 8, 3, 3, hd);
    R(13, 8, 2, 1, hair);
    R(10, 3, 8, 1, hl);
    R(8, 5, 5, 1, hl);
    R(7, 8, 1, 6, hl);
    R(8, 6, 16, 1, gold);
    D(16, 6, '#e85a8a');
    R(8, 6, 3, 1, pShade(gold, 0.35)); /* circlet */
    const horn = pal.o || '#e8d6a0',
      hs = pShade(horn, -0.25);
    R(8, 1, 2, 4, horn);
    R(7, 0, 2, 2, horn);
    R(22, 1, 2, 4, hs);
    R(23, 0, 2, 2, hs);
  }
  /* outline the frame */
  x.fillStyle = '#14182a';
  x.fillRect(0, 0, 32, 1);
  x.fillRect(0, 31, 32, 1);
  x.fillRect(0, 0, 1, 32);
  x.fillRect(31, 0, 1, 32);
  if (h.ko || h.stone) {
    const d = x.getImageData(0, 0, 32, 32),
      a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      const g = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) * (h.ko ? 0.6 : 0.85);
      a[i] = a[i + 1] = a[i + 2] = g;
      if (h.stone) {
        a[i] = g * 1.02;
        a[i + 2] = g * 0.92;
      }
    }
    x.putImageData(d, 0, 0);
  }
  return (PORT_CACHE[ck] = c.toDataURL());
}
ffmPortrait = function (h) {
  return drawPortrait(h);
};
// #region v3.165: Bobby's own portrait, drawn like the party's (used at the chess board)
/* v3.165: Bobby's own portrait, drawn like the party's (used at the chess board) */
let BOBBY_PORT = null;
function drawBobbyPortrait() {
  if (BOBBY_PORT) return BOBBY_PORT;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const x = c.getContext('2d');
  const R = (X, Y, W, H, col) => {
      x.fillStyle = col;
      x.fillRect(X, Y, W, H);
    },
    D = (X, Y, col) => R(X, Y, 1, 1, col);
  const skin = '#d8a070',
    sk2 = pShade(skin, -0.18),
    sk3 = pShade(skin, -0.32),
    skL = pShade(skin, 0.2),
    ink = '#1b1012',
    hair = '#1c1a20',
    hd = '#0e0c10',
    hl = '#3a3640',
    grey = '#8a8890';
  R(0, 0, 32, 32, '#3a2c1e');
  R(1, 1, 30, 30, '#4a3826');
  R(3, 3, 26, 26, '#56422c');
  R(6, 6, 20, 20, '#604a32'); /* a warm lamplit backdrop */
  /* flannel shirt and overalls */
  for (let y = 23; y < 32; y++) {
    const w = Math.min(30, (17 + (y - 23) * 2.2) | 0),
      x0 = 16 - (w >> 1);
    R(x0, y, w, 1, '#b8423a');
    R(x0, y, 2, 1, '#7a2a24');
    R(x0 + w - 3, y, 3, 1, '#7a2a24');
    for (let k = x0 + 1; k < x0 + w; k += 4) D(k, y, '#8a2e28');
    if (y % 3 === 0) R(x0, y, w, 1, '#9a3630');
  }
  R(10, 24, 3, 8, '#3a5a8a');
  R(19, 24, 3, 8, '#3a5a8a');
  R(10, 24, 3, 1, '#5a7aaa');
  R(19, 24, 3, 1, '#5a7aaa');
  D(11, 27, '#d8c070');
  D(20, 27, '#d8c070');
  R(9, 29, 14, 3, '#3a5a8a');
  R(9, 29, 14, 1, '#5a7aaa');
  R(13, 21, 6, 3, '#e8e0c8');
  D(15, 23, '#c8c0a8'); /* collar */
  R(13, 19, 6, 4, sk2);
  R(13, 19, 6, 1, sk3);
  /* a weathered, friendly face */
  R(10, 7, 12, 13, skin);
  R(11, 6, 10, 1, skin);
  R(9, 9, 1, 8, skin);
  R(22, 9, 1, 8, skin);
  R(11, 20, 10, 1, skin);
  R(12, 21, 8, 1, sk2);
  R(20, 9, 2, 10, sk2);
  R(19, 18, 2, 2, sk2);
  R(10, 8, 2, 4, skL);
  R(8, 12, 1, 4, skin);
  R(23, 12, 1, 4, sk2);
  D(8, 13, sk2);
  D(23, 13, sk3);
  R(11, 13, 3, 1, ink);
  R(18, 13, 3, 1, ink);
  D(12, 14, ink);
  D(19, 14, ink);
  D(11, 14, '#f4f0ea');
  D(20, 14, '#f4f0ea'); /* smiling, crinkled eyes */
  D(10, 14, sk3);
  D(10, 15, sk3);
  D(21, 14, sk3);
  D(21, 15, sk3); /* crow's feet */
  R(11, 11, 3, 1, hair);
  R(18, 11, 3, 1, hair);
  R(13, 8, 6, 1, sk2); /* brows and a creased forehead */
  R(15, 15, 2, 3, sk2);
  D(17, 17, sk3);
  D(14, 17, sk3);
  R(12, 18, 8, 1, hair);
  R(11, 19, 2, 1, hair);
  R(19, 19, 2, 1, hair);
  R(13, 18, 6, 1, hl); /* bushy black mustache */
  R(14, 20, 4, 1, '#8a3a2a');
  for (const [sx, sy] of [
    [11, 19],
    [12, 20],
    [19, 20],
    [20, 19],
    [14, 21],
    [17, 21],
    [10, 17],
    [21, 17],
  ])
    D(sx, sy, pShade(skin, -0.24)); /* stubble */
  D(11, 16, '#d8806a');
  D(20, 16, '#c8705a');
  /* black hair, a touch of grey at the temples */
  R(9, 3, 14, 5, hair);
  R(8, 5, 2, 6, hair);
  R(22, 5, 2, 6, hd);
  R(10, 7, 4, 2, hair);
  R(18, 7, 4, 2, hd);
  R(14, 7, 4, 1, hair);
  R(11, 3, 9, 1, hl);
  R(9, 4, 4, 1, hl);
  D(16, 5, hl);
  D(19, 4, hl);
  R(8, 10, 2, 3, grey);
  R(22, 10, 2, 3, pShade(grey, -0.2));
  D(9, 9, grey);
  x.fillStyle = '#14100a';
  x.fillRect(0, 0, 32, 1);
  x.fillRect(0, 31, 32, 1);
  x.fillRect(0, 0, 1, 32);
  x.fillRect(31, 0, 1, 32);
  return (BOBBY_PORT = c.toDataURL());
}

// #endregion
// #region v3.166.1: mobile browsers can silently wipe large cached canvases under…
/* v3.166.1: mobile browsers can silently wipe large cached canvases under memory pressure (a long chess game, for one).
   Repaint after each minigame, whenever a canvas reports its context restored, and with a cheap 1-pixel check every few seconds. */
hook(
  'chEnd',
  'v3.164: v3.166.1: mobile browsers can silently wipe…',
  ce =>
    function (...a) {
      const r = ce.apply(this, a);
      setTimeout(repaintLost, 50);
      setTimeout(repaintLost, 600);
      return r;
    }
);
hook(
  'vbEnd',
  'v3.164: v3.166.1: mobile browsers can silently wipe…',
  ve =>
    function (...a) {
      const r = ve.apply(this, a);
      setTimeout(repaintLost, 50);
      setTimeout(repaintLost, 600);
      return r;
    }
);
for (const c of [ctex, tex, tex2, worldMini])
  try {
    c && c.addEventListener && c.addEventListener('contextrestored', () => setTimeout(repaintLost, 30));
  } catch (e) {
    errNote(e, 92);
  }
setInterval(() => {
  if (!document.hidden && !CHG && !VB) repaintLost();
}, 3000);

// #endregion
// #region v3.167: each battle rolls one of five themes, and each win one of five…
/* v3.167: each battle rolls one of five themes, and each win one of five fanfares (no immediate repeats) */
const BATTLE_SONGS = ['battle', 'bt_gale', 'bt_brass', 'bt_chip', 'bt_thunder'],
  VICTORY_SONGS = ['victory', 'vic_brass', 'vic_rip', 'vic_chip', 'vic_flute'];
const sndRoll = (L, last) => {
  const o = L.filter(x => x !== last);
  return o[Math.floor(Math.random() * o.length)];
};
hook(
  'startBattle',
  'v3.164: v3.167: each battle rolls one of five themes…',
  sb =>
    function (...a) {
      S.btSong = sndRoll(BATTLE_SONGS, S.btSong);
      return sb.apply(this, a);
    }
);
{
  let lastV = '';
  const j0 = SND.jingle;
  SND.jingle = function (name, ms) {
    if (name === 'victory') {
      name = lastV = sndRoll(VICTORY_SONGS, lastV);
      ms = Math.max(ms || 0, 5600);
    }
    return j0.call(this, name, ms);
  };
}

// #endregion
// #region v3.168: Bobby makes human mistakes below 'Play to win'.
/* v3.168: Bobby makes human mistakes below 'Play to win'.
   Easy: one move deep, grabs material without checking the recapture, sometimes doesn't notice a capture at all, and
   often settles for a decent move instead of the best. Friendly: checks your best reply, but now and then overlooks it. */
function chBobby(G, level) {
  if (level >= 2) return chBest(G, 3, 12);
  let ms = chLegal(G);
  if (!ms.length) return null;
  if (level === 0 && Math.random() < 0.25) {
    const q = ms.filter(m => !m.x);
    if (q.length) ms = q;
  } /* misses captures */
  const score = m => {
    const N = chMake(G, m),
      opp = chLegal(N);
    if (!opp.length) return chCheck(N) ? 99999 : 0;
    if (level === 0 || Math.random() < 0.18) return -chEval(N); /* doesn't look at your reply */
    let best = -1e9;
    for (const r of opp) {
      const v = -chQ(chMake(N, r), -1e9, 1e9, 1);
      if (v > best) best = v;
    }
    return -best;
  };
  const noise = level === 0 ? 140 : 55,
    L = ms.map(m => ({ m, v: score(m) + (Math.random() - 0.5) * noise })).sort((a, b) => b.v - a.v);
  if (L[0].v > 50000) return L[0].m; /* he never misses mate in one */
  const loose = level === 0 ? 0.3 : 0.1;
  return (Math.random() < loose ? L[Math.floor(Math.random() * Math.min(4, L.length))] : L[0]).m;
}
// #endregion
