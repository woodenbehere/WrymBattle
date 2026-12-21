/* ================= v3.251: Magic Missile practice — channel a bolt and loose it at a floating ward; the black mage's answer to the dagger board and the archery range ================= */
let MM = null;
const MM_DIST = [
    { n: 'Close', r: 30, amp: 0, w: 0, rate: 0.95 },
    { n: 'Across the hall', r: 21, amp: 16, w: 1.0, rate: 1.1 },
    { n: 'Far end', r: 14, amp: 30, w: 1.45, rate: 1.25 },
  ],
  MM_CX = 118,
  MM_CY = 56,
  MM_G0 = 0.8,
  MM_G1 = 0.95;
const mmRec = () => S.flags.mmRec || (S.flags.mmRec = { best: 0, plays: 0 });
function mmOffer(where) {
  const R = mmRec();
  return askChoice(
    `A practice ward hangs over a carved pedestal, faintly humming. ${R.plays ? `Best score: ${R.best} of 90.` : 'Nine missiles, three distances. Score up to 90.'}`,
    ['Cast a round', 'How it works', 'Leave']
  ).then(c => {
    if (c === 0) mmStart(where);
    else if (c === 1)
      showDialog([
        'Hold to channel. The mana meter on the left fills; let go while it’s in the gold and the missile flies true.',
        'Let go early and the missile is weak: it sags low. Hold too long and the spell overloads: the bolt wobbles off course, and if you keep holding it fizzles out.',
        'Drag (or use the arrow keys) to aim. Further back, the ward drifts from side to side, so lead your shot: the missile takes a moment to get there.',
        'Score 50 or more for Mana Tonics, 70 for a Greater Tonic, 85 for an Elixir.',
      ]);
  });
}
function mmStart(where) {
  if (MM || (typeof AG !== 'undefined' && AG)) return;
  const lead = S.heroes.find(h => h.key === 'black' && !h.ko) || S.heroes.find(h => !h.ko) || S.heroes[0];
  hdmgReset();
  const w = document.createElement('div');
  w.id = 'agOv';
  w.innerHTML =
    '<canvas width="768" height="432"></canvas><div class="vbsc"></div><div class="vbmsg" hidden></div><button type="button" class="vbx" aria-label="Leave the ward">✕</button>';
  document.body.appendChild(w);
  const cvs = w.querySelector('canvas'),
    c = hdmgCtx(cvs.getContext('2d', { willReadFrequently: true }));
  c.imageSmoothingEnabled = false;
  MM = {
    w,
    cvs,
    c,
    lead,
    where: where === 'farm' ? 'farm' : 'shop',
    round: 0,
    shot: 0,
    score: 0,
    hits: [],
    sparks: [],
    trail: [],
    aim: { x: MM_CX, y: MM_CY + 4 },
    ch: 0,
    holdT: 0,
    chan: false,
    state: 'aim',
    msg: '',
    msgT: 0,
    t: 0,
    fly: null,
    keys: {},
    drag: null,
    raf: 0,
    flash: 0,
  };
  if (where === 'farm') S.agOn = true;
  const place = () => {
    const r = cv.getBoundingClientRect();
    Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  };
  place();
  MM.place = place;
  const pt = e => {
    const r = cvs.getBoundingClientRect(),
      s = Math.min(r.width / 256, r.height / 144),
      ox = r.left + (r.width - 256 * s) / 2,
      oy = r.top + (r.height - 144 * s) / 2;
    return { x: (e.clientX - ox) / s, y: (e.clientY - oy) / s };
  };
  cvs.addEventListener('pointerdown', e => {
    e.preventDefault();
    cvs.setPointerCapture(e.pointerId);
    if (MM.state === 'over') {
      mmEnd();
      return;
    }
    if (MM.state !== 'aim') return;
    MM.drag = pt(e);
    mmChannel();
  });
  cvs.addEventListener('pointermove', e => {
    if (!MM || !MM.drag) return;
    const p = pt(e);
    MM.aim.x += (p.x - MM.drag.x) * 0.6;
    MM.aim.y += (p.y - MM.drag.y) * 0.6;
    MM.drag = p;
  });
  const up = () => {
    if (!MM) return;
    MM.drag = null;
    if (MM.chan) mmRelease();
  };
  cvs.addEventListener('pointerup', up);
  cvs.addEventListener('pointercancel', up);
  w.querySelector('.vbx').onclick = () => mmEnd(true);
  MM.msg = `${MM_DIST[0].n}. Hold to channel, let go in the gold.`;
  MM.msgT = 260;
  fixedLoop(
    () => !!MM,
    mmStep,
    mmDraw,
    id => MM && (MM.raf = id)
  );
}
const mmTX = () => {
  const D = MM_DIST[MM.round];
  return MM_CX + D.amp * Math.sin((MM.t / 60) * D.w);
};
const mmTY = () => MM_CY + Math.sin((MM.t / 60) * 1.7) * 1.6;
function mmSway() {
  const t = MM.t / 60,
    a = (2 + MM.round * 1.2) * (MM.chan ? 0.8 : 1.15);
  return {
    x: Math.sin(t * 1.6) * a + Math.sin(t * 4.1) * a * 0.25,
    y: Math.sin(t * 2.2 + 1) * a * 0.7 + Math.cos(t * 5.3) * a * 0.2,
  };
}
function mmChannel() {
  MM.chan = true;
  MM.holdT = 0;
  MM.ch = 0;
  SND.fx('tick');
}
function mmRelease() {
  const G = MM,
    ch = G.ch,
    sw = mmSway();
  G.chan = false;
  let x = G.aim.x + sw.x + rnd(-0.5, 0.5),
    y = G.aim.y + sw.y + rnd(-0.5, 0.5),
    kind = 'true';
  if (ch < MM_G0) {
    y += (MM_G0 - ch) * 70;
    kind = 'weak';
  } else if (ch > MM_G1) {
    const a = Math.random() * 7,
      r = (ch - MM_G1) * 110 + rnd(2, 6);
    x += Math.cos(a) * r;
    y += Math.sin(a) * r;
    kind = 'wild';
  }
  G.fly = { x0: 206, y0: 112, x, y, t: 0, kind, dur: kind === 'weak' ? 44 : 30, seed: Math.random() * 6 };
  G.trail = [];
  G.state = 'fly';
  SND.fx('tick');
}
function mmLand() {
  const G = MM,
    F = G.fly,
    D = MM_DIST[G.round],
    tx = mmTX(),
    ty = mmTY(),
    d = Math.hypot(F.x - tx, F.y - ty) / D.r,
    pts = d > 1 ? 0 : Math.max(1, 10 - Math.floor(d * 10));
  if (d <= 1.15) G.hits.push({ dx: F.x - tx, dy: F.y - ty });
  for (let k = 0; k < 18; k++) {
    const a = Math.random() * 7,
      v = rnd(20, 70);
    G.sparks.push({ x: F.x, y: F.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, life: rnd(0.35, 0.7), t: 0 });
  }
  G.flash = pts ? 1 : 0.5;
  G.score += pts;
  G.shot++;
  SND.fx(pts >= 9 ? 'catch' : pts ? 'confirm' : 'back');
  G.msg =
    pts === 10
      ? 'Bullseye! 10  ' + pick(['Perfect focus.', 'Dead centre of the ward.', 'The runes sing.'])
      : pts
        ? `${pts}${F.kind === 'weak' ? '  (a weak cast sags low)' : F.kind === 'wild' ? '  (overloaded: it wobbled)' : ''}`
        : F.kind === 'wild'
          ? 'Overloaded! The bolt flew wild.'
          : F.kind === 'weak'
            ? 'Too weak. It fizzled under the ward.'
            : 'Miss!';
  G.msgT = 75;
  G.state = 'wait';
  G.wait = 55;
}
function mmFizzle() {
  const G = MM;
  G.chan = false;
  G.shot++;
  G.state = 'wait';
  G.wait = 60;
  G.msg = pick([
    'The spell overloads and fizzles out in a puff of violet smoke.',
    'Too much! The mana spills between your fingers.',
  ]);
  G.msgT = 90;
  SND.fx('back');
  for (let k = 0; k < 14; k++) {
    const a = Math.random() * 7,
      v = rnd(10, 40);
    G.sparks.push({
      x: 206,
      y: 112,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 20,
      life: rnd(0.4, 0.8),
      t: 0,
      smoke: 1,
    });
  }
}
function mmStep() {
  const G = MM;
  G.t++;
  if (G.msgT > 0) G.msgT--;
  if (G.flash > 0) G.flash = Math.max(0, G.flash - 0.05);
  const k = G.keys,
    mv = 1.2;
  if (k.ArrowLeft || k.KeyA) G.aim.x -= mv;
  if (k.ArrowRight || k.KeyD) G.aim.x += mv;
  if (k.ArrowUp || k.KeyW) G.aim.y -= mv;
  if (k.ArrowDown || k.KeyS) G.aim.y += mv;
  G.aim.x = Math.max(30, Math.min(226, G.aim.x));
  G.aim.y = Math.max(10, Math.min(118, G.aim.y));
  if (G.chan) {
    G.holdT += 1 / 60;
    G.ch = G.holdT * MM_DIST[G.round].rate;
    if (G.ch > 1.4) mmFizzle();
  }
  for (const p of G.sparks) {
    p.t += 1 / 60;
    p.vy += (p.smoke ? -30 : 60) / 60;
    p.x += p.vx / 60;
    p.y += p.vy / 60;
  }
  G.sparks = G.sparks.filter(p => p.t < p.life);
  if (G.state === 'fly') {
    const F = G.fly;
    F.t += 1 / F.dur;
    const p = mmFlyPos(F);
    G.trail.push({ x: p.x, y: p.y, t: 0 });
    if (F.t >= 1) {
      F.t = 1;
      G.state = 'hit';
      mmLand();
    }
  }
  for (const q of G.trail) q.t += 1 / 60;
  G.trail = G.trail.filter(q => q.t < 0.3);
  if (G.state === 'wait' && --G.wait <= 0) {
    if (G.shot % 3 === 0) {
      if (G.round === 2) return mmFinish();
      G.round++;
      G.hits = [];
      G.msg =
        `${MM_DIST[G.round].n}. ` +
        (G.round === 1 ? 'The ward starts to drift. Lead it.' : 'Smaller, faster, further. Breathe.');
      G.msgT = 120;
    }
    G.state = 'aim';
    G.ch = 0;
    G.holdT = 0;
  }
}
function mmFlyPos(F) {
  const p = F.t,
    e = F.kind === 'weak' ? p * p * 0.4 + p * 0.6 : p,
    x = F.x0 + (F.x - F.x0) * e,
    y = F.y0 + (F.y - F.y0) * e - Math.sin(p * Math.PI) * (F.kind === 'weak' ? 6 : 14),
    wob = F.kind === 'wild' ? Math.sin(p * 22 + F.seed) * 6 * p : 0;
  return {
    x: x + Math.cos(p * 18 + F.seed) * 1.6 * (1 - p) + wob,
    y: y + Math.sin(p * 18 + F.seed) * 1.6 * (1 - p) + wob * 0.5,
    s: 1 - p * 0.65,
  };
}
function mmFinish() {
  const G = MM,
    R = mmRec();
  R.plays++;
  const best = G.score > R.best;
  if (best) R.best = G.score;
  G.state = 'over';
  const prize = [];
  const give = (id, n) => {
    S.items[id] = (S.items[id] || 0) + n;
    prize.push(
      `${n} ${ITEMS[id] ? ITEMS[id].name : id}${n > 1 && !/s$/.test(ITEMS[id] ? ITEMS[id].name : '') ? 's' : ''}`
    );
  };
  if (G.score >= 85) give('elixir', 1);
  if (G.score >= 70) give('hiether', 1);
  if (G.score >= 50) give('ether', 2);
  const quip =
    G.lead.key === 'black'
      ? pick([
          `${G.lead.name}: Interesting. I want to see the error bars.`,
          `${G.lead.name}: Again? No — first, write it down.`,
          `${G.lead.name}: The ward lived. This time.`,
        ])
      : '';
  G.msg = `${G.score} of 90${best ? ' (new best!)' : ''}. ${prize.length ? 'You win ' + prize.join(', ') + '.' : 'Score 50 or more to win tonics.'} ${quip} Tap to finish.`;
  G.msgT = 99999;
  SND.jingle('victory', G.score >= 70 ? 5600 : 3000);
  saveGame();
}
function mmEnd(quit) {
  if (!MM) return;
  cancelAnimationFrame(MM.raf);
  MM.w.remove();
  MM = null;
  S.agOn = false;
  if (quit) say('The ward stops humming. You let the last of the mana fade from your fingers.');
  renderMenu();
  try {
    repaintLost();
  } catch (e) {
    errNote(e, 'mm1');
  }
}
window.addEventListener(
  'keydown',
  e => {
    if (!MM) return;
    MM.keys[e.code] = true;
    if (e.code === 'Escape') mmEnd(true);
    else if (e.code === 'Space' || e.code === 'Enter') {
      if (MM.state === 'over') mmEnd();
      else if (MM.state === 'aim' && !MM.chan) mmChannel();
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true
);
window.addEventListener(
  'keyup',
  e => {
    if (!MM) return;
    MM.keys[e.code] = false;
    if ((e.code === 'Space' || e.code === 'Enter') && MM.chan) mmRelease();
    e.stopImmediatePropagation();
  },
  true
);
// #region the art: drawn at 3× and finished like the summons and the archery range
/* ---- the art: drawn at 3× and finished like the summons and the archery range ---- */
function mmHex(h) {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
function mmMix(a, b, k) {
  const A = mmHex(a),
    B = mmHex(b);
  return (
    '#' +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * k)
        .toString(16)
        .padStart(2, '0')
    ).join('')
  );
}
function mmHall(c, G) {
  const t = G.t / 60;
  /* the back wall: dressed stone in violet-grey, three arches */ c.fillStyle = '#2e2840';
  c.fillRect(0, 0, 256, 100);
  for (let r = 0; r < 9; r++) {
    const y = r * 11;
    c.fillStyle = r % 2 ? '#342d48' : '#30293f';
    c.fillRect(0, y, 256, 10);
    c.fillStyle = '#231e30';
    c.fillRect(0, y + 10, 256, 1);
    for (let x = (r % 2) * 14; x < 256; x += 28) c.fillRect(x, y, 1, 10);
  }
  c.fillStyle = '#3e3654';
  for (let i = 0; i < 40; i++) c.fillRect((i * 67) % 256, (i * 41) % 96, 2, 1);
  /* tall arched window in the middle: night sky, stars and a moon */ const wx = 118,
    ww = 34;
  c.fillStyle = '#1a1424';
  c.beginPath();
  c.moveTo(wx - ww / 2 - 3, 78);
  c.lineTo(wx - ww / 2 - 3, 26);
  c.arc(wx, 26, ww / 2 + 3, Math.PI, 0);
  c.lineTo(wx + ww / 2 + 3, 78);
  c.fill();
  c.fillStyle = '#1c2a4e';
  c.beginPath();
  c.moveTo(wx - ww / 2, 76);
  c.lineTo(wx - ww / 2, 26);
  c.arc(wx, 26, ww / 2, Math.PI, 0);
  c.lineTo(wx + ww / 2, 76);
  c.fill();
  c.fillStyle = '#2a3c68';
  c.fillRect(wx - ww / 2, 52, ww, 24);
  c.fillStyle = '#e8e4d0';
  c.beginPath();
  c.arc(wx + 8, 22, 4, 0, 7);
  c.fill();
  c.fillStyle = '#1c2a4e';
  c.beginPath();
  c.arc(wx + 10, 21, 3.4, 0, 7);
  c.fill();
  for (let i = 0; i < 9; i++) {
    const sx = wx - 14 + ((i * 37) % 28),
      sy = 14 + ((i * 23) % 40);
    c.fillStyle = (i + Math.floor(t * 2)) % 4 ? '#c8d4f0' : '#ffffff';
    c.fillRect(sx, sy, 1, 1);
  }
  c.fillStyle = '#4a3e5e';
  c.fillRect(wx - 0.5, 10, 1, 66);
  c.fillRect(wx - ww / 2, 44, ww, 1);
  /* bookcases in the side alcoves */ for (const bx of [10, 196]) {
    c.fillStyle = '#1e1828';
    c.fillRect(bx - 2, 22, 54, 78);
    c.fillStyle = '#4a2e1c';
    c.fillRect(bx, 24, 50, 76);
    c.fillStyle = '#2e1c10';
    c.fillRect(bx + 2, 26, 46, 72);
    const cols = ['#8a2a2a', '#2a4a8a', '#2a6a3a', '#6a3a8a', '#8a6a2a', '#3a3a4a', '#a84a2a'];
    let s = bx;
    for (const y of [28, 46, 64, 82]) {
      c.fillStyle = '#5a3a22';
      c.fillRect(bx + 2, y + 15, 46, 2);
      let x = bx + 3;
      while (x < bx + 46) {
        s = (s * 29 + 11) % 101;
        const w = 2 + (s % 3),
          h = 9 + (s % 5);
        c.fillStyle = cols[s % 7];
        c.fillRect(x, y + 15 - h, w, h);
        c.fillStyle = '#d8b040';
        c.fillRect(x, y + 15 - h + 2, w, 1);
        x += w + (s % 7 ? 0 : 2);
      }
    }
    c.fillStyle = '#c8a040';
    c.fillRect(bx + 20, 30, 10, 1);
  }
  /* banners with a star */ for (const bx of [72, 166]) {
    c.fillStyle = '#2a1e3a';
    c.fillRect(bx - 1, 6, 20, 2);
    c.fillStyle = '#4a2a7a';
    c.beginPath();
    c.moveTo(bx, 8);
    c.lineTo(bx + 18, 8);
    c.lineTo(bx + 18, 44);
    c.lineTo(bx + 9, 38);
    c.lineTo(bx, 44);
    c.fill();
    c.fillStyle = '#6a3ab8';
    c.fillRect(bx + 2, 8, 2, 32);
    c.fillStyle = '#e8c848';
    const sx = bx + 9,
      sy = 22;
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5,
        r = k % 2 ? 2.2 : 5;
      c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
    }
    c.fill();
  }
  /* candles in sconces, with glow */ for (const cx of [64, 180]) {
    const fl = Math.sin(G.t * 0.3 + cx) * 1 + Math.sin(G.t * 0.7) * 0.6,
      g = c.createRadialGradient(cx, 52, 1, cx, 52, 40);
    g.addColorStop(0, 'rgba(255,190,100,.32)');
    g.addColorStop(1, 'rgba(255,190,100,0)');
    c.fillStyle = g;
    c.fillRect(cx - 40, 12, 80, 80);
    c.fillStyle = '#5a4a3a';
    c.fillRect(cx - 5, 62, 10, 3);
    c.fillRect(cx - 1, 65, 2, 6);
    c.fillStyle = '#e8e0c8';
    c.fillRect(cx - 2, 54, 4, 8);
    c.fillStyle = '#ffb040';
    c.beginPath();
    c.ellipse(cx, 50 + fl * 0.3, 2, 4 + fl * 0.4, 0, 0, 7);
    c.fill();
    c.fillStyle = '#fff3c4';
    c.fillRect(cx, 51, 1, 2);
  }
  /* the floor: flagstones running back, and a carved circle under the ward */ c.fillStyle = '#4a4258';
  c.fillRect(0, 100, 256, 44);
  c.fillStyle = '#3a3448';
  c.fillRect(0, 100, 256, 2);
  for (let k = 0; k < 6; k++) {
    const y = 100 + Math.pow(k / 6, 1.5) * 44;
    c.fillStyle = '#3e3850';
    c.fillRect(0, y, 256, 1);
  }
  for (let i = -8; i <= 8; i++) {
    c.strokeStyle = '#3e3850';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(MM_CX + i * 14, 100);
    c.lineTo(MM_CX + i * 46, 144);
    c.stroke();
  }
  c.strokeStyle = '#7a5ac8';
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(MM_CX, 104, 26, 4, 0, 0, 7);
  c.stroke();
  c.strokeStyle = '#5a4aa0';
  c.beginPath();
  c.ellipse(MM_CX, 104, 20, 3, 0, 0, 7);
  c.stroke();
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4 + t * 0.3;
    c.fillStyle = '#a88ae8';
    c.fillRect(MM_CX + Math.cos(a) * 23 - 0.5, 104 + Math.sin(a) * 3.5 - 0.5, 1, 1);
  }
}
function mmYard(c, G) {
  const dark = Math.round((typeof nightAmt === 'function' ? nightAmt() : 0) * 16) / 16,
    mix = (a, b, k) => mmMix(a, b, Math.max(0, Math.min(1, k)));
  c.fillStyle = mix('#8ac4ec', '#141c38', dark);
  c.fillRect(0, 0, 256, 72);
  if (typeof arTreeline === 'function') arTreeline(c, dark, mix, G.t);
  const g1 = mix('#6aa84a', '#1e3424', dark * 0.85),
    g2 = mix('#7ab858', '#24402a', dark * 0.85);
  c.fillStyle = g1;
  c.fillRect(0, 70, 256, 74);
  for (let k = 0; k < 7; k++) {
    const y0 = 70 + Math.pow(k / 7, 1.6) * 74,
      y1 = 70 + Math.pow((k + 1) / 7, 1.6) * 74;
    if (k % 2) {
      c.fillStyle = g2;
      c.fillRect(0, y0, 256, y1 - y0);
    }
  }
  /* a split-rail fence behind */ c.fillStyle = mix('#8a5a2e', '#2a1e14', dark * 0.8);
  for (let x = 4; x < 256; x += 22) c.fillRect(x, 72, 2, 12);
  c.fillRect(0, 75, 256, 1.6);
  c.fillRect(0, 80, 256, 1.6);
  /* a worn patch and the carved stone ring under the ward */ c.fillStyle = mix('#b89a62', '#3a3428', dark * 0.6);
  c.beginPath();
  c.ellipse(MM_CX, 104, 30, 5, 0, 0, 7);
  c.fill();
  c.strokeStyle = mix('#7a5ac8', '#3a2a6a', dark * 0.5);
  c.lineWidth = 1;
  c.beginPath();
  c.ellipse(MM_CX, 104, 24, 3.6, 0, 0, 7);
  c.stroke();
  if (dark > 0) {
    c.fillStyle = `rgba(10,14,44,${(0.35 * dark).toFixed(2)})`;
    c.fillRect(0, 0, 256, 144);
  }
}
function mmWard(c, G) {
  const D = MM_DIST[G.round],
    tx = mmTX(),
    ty = mmTY(),
    r = D.r,
    R = r + 5,
    t = G.t / 60;
  /* the pedestal stays on the floor; the ward floats above on a column of light */ const px =
    MM_CX + (tx - MM_CX) * 0.0;
  if (D.amp === 0) {
    c.fillStyle = '#3a3046';
    c.fillRect(px - 8, 98, 16, 6);
    c.fillStyle = '#5a4e66';
    c.fillRect(px - 8, 98, 16, 1.5);
    c.fillStyle = '#4a3e58';
    c.fillRect(px - 3, ty + R - 2, 6, 98 - (ty + R - 2));
    c.fillStyle = '#6a5e7a';
    c.fillRect(px - 3, ty + R - 2, 1.5, 98 - (ty + R - 2));
  } else {
    c.fillStyle = '#3a3046';
    c.fillRect(px - 8, 98, 16, 6);
    c.fillStyle = '#5a4e66';
    c.fillRect(px - 8, 98, 16, 1.5);
    c.fillStyle = 'rgba(170,120,255,.22)';
    c.beginPath();
    c.moveTo(px - 4, 98);
    c.lineTo(px + 4, 98);
    c.lineTo(tx + 6, ty + R - 4);
    c.lineTo(tx - 6, ty + R - 4);
    c.fill();
  }
  const g = c.createRadialGradient(tx, ty, r * 0.5, tx, ty, R + 10);
  g.addColorStop(0, 'rgba(170,110,255,.35)');
  g.addColorStop(1, 'rgba(130,70,230,0)');
  c.fillStyle = g;
  c.fillRect(tx - R - 10, ty - R - 10, (R + 10) * 2, (R + 10) * 2);
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.beginPath();
  c.arc(tx + 2, ty + 3, R, 0, 7);
  c.fill();
  c.fillStyle = '#2a1e3a';
  c.beginPath();
  c.arc(tx, ty, R, 0, 7);
  c.fill();
  c.fillStyle = '#4a3a66';
  c.beginPath();
  c.arc(tx, ty, R - 1.5, 0, 7);
  c.fill();
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6 + t * 0.4,
      x = tx + Math.cos(a) * (R - 0.8),
      y = ty + Math.sin(a) * (R - 0.8);
    c.fillStyle = k % 3 ? '#c8a8ff' : '#ffd34a';
    c.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
  }
  for (const [f, col] of [
    [1, '#efe8f8'],
    [0.8, '#3a2a5a'],
    [0.6, '#6a4ac8'],
    [0.4, '#c84aa0'],
    [0.2, '#ffd34a'],
  ]) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(tx, ty, r * f, 0, 7);
    c.fill();
  }
  c.strokeStyle = 'rgba(0,0,0,.25)';
  c.lineWidth = 0.5;
  for (let i = 1; i < 10; i++) {
    c.beginPath();
    c.arc(tx, ty, (r * i) / 10, 0, 7);
    c.stroke();
  }
  c.fillStyle = '#fff6d0';
  c.beginPath();
  c.arc(tx - r * 0.06, ty - r * 0.06, r * 0.05, 0, 7);
  c.fill();
  /* scorch marks where missiles struck, still glowing faintly */ for (const H of G.hits) {
    const x = tx + H.dx,
      y = ty + H.dy;
    c.fillStyle = '#1a1024';
    c.beginPath();
    c.arc(x, y, 1.6, 0, 7);
    c.fill();
    c.fillStyle = '#b88aff';
    c.fillRect(Math.round(x) - 0.5, Math.round(y) - 0.5, 1, 1);
  }
  if (G.flash > 0) {
    c.fillStyle = `rgba(240,220,255,${(G.flash * 0.5).toFixed(2)})`;
    c.beginPath();
    c.arc(tx, ty, R + 2, 0, 7);
    c.fill();
  }
}
function mmHand(c, G) {
  /* the caster's sleeve and hand at the lower right, a charge of mana gathering in the palm */
  const ch = G.chan ? Math.min(1.4, G.ch) : 0,
    pull = G.chan ? Math.min(1, G.holdT * 4) : 0,
    over = ch > MM_G1,
    sh = over ? Math.sin(G.t * 1.9) * 1.2 * (ch - MM_G1) * 6 : 0,
    hx = 206 + pull * 6 + sh,
    hy = 116 + pull * 4;
  c.fillStyle = '#1e2a5a';
  c.beginPath();
  c.moveTo(256, 96);
  c.lineTo(hx + 8, hy - 6);
  c.lineTo(hx + 4, hy + 10);
  c.lineTo(256, 144);
  c.fill();
  c.fillStyle = '#2a3a7a';
  c.beginPath();
  c.moveTo(256, 100);
  c.lineTo(hx + 9, hy - 3);
  c.lineTo(hx + 7, hy + 4);
  c.lineTo(256, 120);
  c.fill();
  c.fillStyle = '#c8a040';
  c.beginPath();
  c.moveTo(hx + 8, hy - 6);
  c.lineTo(hx + 11, hy - 7);
  c.lineTo(hx + 7, hy + 11);
  c.lineTo(hx + 4, hy + 10);
  c.fill();
  c.fillStyle = '#e0b088';
  c.beginPath();
  c.ellipse(hx + 1, hy + 2, 5, 4, -0.4, 0, 7);
  c.fill();
  c.fillStyle = '#c8946c';
  c.beginPath();
  c.ellipse(hx + 2, hy + 4, 4, 2.2, -0.4, 0, 7);
  c.fill();
  for (let k = 0; k < 4; k++) {
    c.fillStyle = '#e0b088';
    c.fillRect(hx - 5 + k * 1.2, hy - 2 + k * 1.4 - (G.chan ? 1 : 0), 3, 1.6);
    c.fillStyle = '#a8785a';
    c.fillRect(hx - 5 + k * 1.2, hy - 0.6 + k * 1.4 - (G.chan ? 1 : 0), 3, 0.5);
  }
  if (G.state === 'aim' || (G.state === 'fly' && G.fly && G.fly.t < 0.08)) {
    const k = G.chan ? Math.min(1, ch) : 0.18,
      r = 2 + k * 5 + (over ? Math.sin(G.t * 1.3) * 1.2 : 0),
      ox = hx - 5,
      oy = hy - 4;
    const g = c.createRadialGradient(ox, oy, 0, ox, oy, r * 2.4);
    g.addColorStop(0, over ? 'rgba(255,220,240,1)' : 'rgba(250,240,255,1)');
    g.addColorStop(0.35, over ? 'rgba(240,90,160,.8)' : 'rgba(180,120,255,.8)');
    g.addColorStop(1, 'rgba(120,60,220,0)');
    c.fillStyle = g;
    c.fillRect(ox - r * 2.4, oy - r * 2.4, r * 4.8, r * 4.8);
    for (let i = 0; i < 3 + Math.round(k * 3); i++) {
      const a = G.t * 0.15 + i * 2.1,
        rr = r * 1.6 + Math.sin(G.t * 0.2 + i) * 1.2;
      c.fillStyle = i % 2 ? '#e8d0ff' : '#ffd34a';
      c.fillRect(ox + Math.cos(a) * rr - 0.5, oy + Math.sin(a) * rr * 0.7 - 0.5, 1, 1);
    }
  }
}
function mmMissile(c, G) {
  const F = G.fly;
  if (!F || G.state !== 'fly') return;
  const p = mmFlyPos(F),
    col =
      F.kind === 'wild'
        ? ['rgba(255,230,245,1)', 'rgba(240,100,170,.85)']
        : ['rgba(255,250,255,1)', 'rgba(190,140,255,.85)'];
  for (const q of G.trail) {
    const a = 1 - q.t / 0.3;
    c.fillStyle =
      F.kind === 'wild' ? `rgba(240,110,180,${(a * 0.5).toFixed(2)})` : `rgba(170,120,255,${(a * 0.5).toFixed(2)})`;
    c.beginPath();
    c.arc(q.x, q.y, (1 + 2.4 * a) * p.s, 0, 7);
    c.fill();
  }
  const R = (F.kind === 'weak' ? 3.2 : 4.6) * p.s + 1,
    g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, R * 2);
  g.addColorStop(0, col[0]);
  g.addColorStop(0.35, col[1]);
  g.addColorStop(1, 'rgba(120,60,220,0)');
  c.fillStyle = g;
  c.fillRect(p.x - R * 2, p.y - R * 2, R * 4, R * 4);
  for (let i = 0; i < 2; i++) {
    const a = G.t * 0.5 + i * Math.PI,
      x = p.x + Math.cos(a) * R * 1.1,
      y = p.y + Math.sin(a) * R * 0.6;
    c.fillStyle = '#ffe8a0';
    c.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
  }
}
function mmDraw() {
  const G = MM,
    c = G.c,
    D = MM_DIST[G.round];
  G.place();
  hdmgTrim();
  c.setTransform(3, 0, 0, 3, 0, 0);
  c.imageSmoothingEnabled = true;
  if (G.where === 'farm') mmYard(c, G);
  else mmHall(c, G);
  mmWard(c, G);
  for (const p of G.sparks) {
    const a = 1 - p.t / p.life;
    c.fillStyle = p.smoke ? `rgba(150,120,190,${(a * 0.6).toFixed(2)})` : `rgba(230,210,255,${a.toFixed(2)})`;
    const z = p.smoke ? 2.2 : 1.1;
    c.fillRect(p.x - z / 2, p.y - z / 2, z, z);
  }
  mmMissile(c, G);
  if (G.state === 'aim') {
    const sw = mmSway(),
      sx = G.aim.x + sw.x,
      sy = G.aim.y + sw.y,
      gold = G.chan && G.ch >= MM_G0 && G.ch <= MM_G1;
    c.strokeStyle = gold ? '#ffd34a' : '#e8e0ff';
    c.fillStyle = c.strokeStyle;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(sx, sy, 5, 0, 7);
    c.stroke();
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + G.t * 0.03;
      c.fillRect(sx + Math.cos(a) * 8 - 0.6, sy + Math.sin(a) * 8 - 0.6, 1.2, 1.2);
    }
    c.fillRect(sx - 0.5, sy - 0.5, 1, 1);
  }
  mmHand(c, G);
  /* the mana meter: gold near the top, red above it */ const mh = 72,
    top = 30,
    gy0 = top + mh * (1 - MM_G1 / 1.4),
    gy1 = top + mh * (1 - MM_G0 / 1.4),
    ry = top;
  c.fillStyle = 'rgba(10,8,14,.75)';
  c.fillRect(8, top - 1, 10, mh + 2);
  c.fillStyle = '#7a2a4a';
  c.fillRect(9, ry, 8, gy0 - ry);
  c.fillStyle = '#c8a050';
  c.fillRect(9, gy0, 8, gy1 - gy0);
  c.strokeStyle = '#ffd34a';
  c.lineWidth = 0.8;
  c.strokeRect(8.5, gy0, 9, gy1 - gy0);
  if (G.chan) {
    const v = Math.min(1.4, G.ch),
      hh = (mh * v) / 1.4;
    c.fillStyle = v > MM_G1 ? '#e85a9a' : v >= MM_G0 ? '#ffd34a' : '#9a7aff';
    c.fillRect(10, top + mh - hh, 6, hh);
    c.fillStyle = '#ffffff';
    c.fillRect(8, top + mh - hh, 10, 1);
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  try {
    hdmgFinish(c, 768, 432);
  } catch (e) {
    errNote(e, 'mm-hd');
  }
  const sc = `${G.lead.name} · ${D.n} · missile ${Math.min(9, G.shot + 1)} of 9 · ${G.score} pts`;
  if (G._sc !== sc) {
    G._sc = sc;
    G.w.querySelector('.vbsc').textContent = sc;
  }
  const m = G.msgT > 0 ? G.msg : '';
  if (G._m !== m) {
    G._m = m;
    const e = G.w.querySelector('.vbmsg');
    e.textContent = m;
    e.hidden = !m;
  }
}
// #endregion
// #region prizes won before the fix went into the gear bag: move them to the item bag once
/* prizes won before the fix went into the gear bag: move them to the item bag once */
hook(
  'loadGame',
  'v3.256: Magic Missile prizes won earlier move to the item bag',
  lg =>
    function () {
      const r = lg.apply(this, arguments);
      try {
        if (r && S.bag)
          for (const id of ['ether', 'hiether', 'elixir'])
            if (S.bag[id] > 0 && !GEAR[id]) {
              S.items[id] = (S.items[id] || 0) + S.bag[id];
              delete S.bag[id];
            }
      } catch (e) {
        errNote(e, 'mm-move');
      }
      return r;
    }
);
// #endregion
