/* ---------- helpers: timing, fx, particles ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
function tween(ms, fn) {
  return new Promise(r => {
    const s = performance.now();
    (function f(now) {
      const t = Math.min(1, (now - s) / ms);
      fn(t);
      t < 1 ? requestAnimationFrame(f) : r();
    })(s);
  });
}
function addFx(dur, draw) {
  return new Promise(r => S.fx.push({ t0: performance.now(), dur, draw, done: r }));
}
function part(x, y, o) {
  S.parts.push({
    x,
    y,
    vx: o.vx || 0,
    vy: o.vy || 0,
    g: o.g || 0,
    life: o.life || 0.6,
    max: o.life || 0.6,
    c: o.c || '#fff',
    s: o.s || 1,
  });
}
function flash(col, ms) {
  addFx(ms, (c, p) => {
    c.globalAlpha = (1 - p) * 0.55;
    c.fillStyle = col;
    c.fillRect(0, 0, W, H);
    c.globalAlpha = 1;
  });
}
function shake() {
  if (reduce) return;
  stage.classList.remove('shake');
  void stage.offsetWidth;
  stage.classList.add('shake');
}
function pop(x, y, text, cls) {
  const el = document.createElement('div');
  el.className = 'pop ' + (cls || '');
  el.textContent = text;
  el.style.left = (x / W) * 100 + '%';
  el.style.top = (y / H) * 100 + '%';
  popsEl.appendChild(el);
  setTimeout(() => el.remove(), 1250);
}
let bannerT, noteT;
function banner(t) {
  if (!t) {
    bannerEl.hidden = true;
    return;
  }
  bannerEl.textContent = t;
  bannerEl.hidden = false;
  clearTimeout(bannerT);
  bannerT = setTimeout(() => (bannerEl.hidden = true), 1300);
}
function say(msg) {
  S.log.push(msg);
  if (S.log.length > 6) S.log.shift();
  noteEl.textContent = msg;
  noteEl.hidden = false;
  clearTimeout(noteT);
  noteT = setTimeout(() => (noteEl.hidden = true), 2300);
  if (!S.menu) renderMenu();
}

function slashFx(x, y, col) {
  for (let k = 0; k < 10; k++) part(x, y, { vx: rnd(-50, 50), vy: rnd(-50, 30), life: rnd(0.2, 0.4), c: col });
  return addFx(240, (c, p) => {
    c.strokeStyle = col;
    c.globalAlpha = 1 - p * 0.5;
    const L = 26 * Math.min(1, p * 2.2);
    for (const k of [-4, 0, 4]) {
      c.beginPath();
      c.moveTo(x - 13 + k + 0.5, y - 13 + 0.5);
      c.lineTo(x - 13 + k + L + 0.5, y - 13 + L + 0.5);
      c.stroke();
    }
    c.globalAlpha = 1;
  });
}
function fireFx(x, y) {
  for (let k = 0; k < 54; k++)
    part(x + rnd(-14, 14), y + rnd(-4, 16), {
      vx: rnd(-15, 15),
      vy: rnd(-60, -20),
      life: rnd(0.4, 0.9),
      c: pick(FIRE),
      s: pick([1, 2, 2, 3]),
    });
  return addFx(520, (c, p) => {
    c.globalAlpha = (1 - p) * 0.6;
    c.fillStyle = '#ff9a3a';
    c.beginPath();
    c.arc(x, y + 4, 6 + p * 22, 0, 7);
    c.fill();
    c.globalAlpha = 1;
  });
}
function frostFx(x, y) {
  return addFx(560, (c, p) => {
    const r = 36 * (1 - p);
    c.fillStyle = '#d6f6ff';
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.283 + p * 2,
        sx = x + Math.cos(a) * r,
        sy = y + Math.sin(a) * r * 0.8;
      c.fillRect(sx - 1, sy - 3, 2, 6);
      c.fillRect(sx - 3, sy - 1, 6, 2);
    }
    if (p > 0.8) {
      c.fillStyle = 'rgba(220,250,255,.65)';
      c.beginPath();
      c.arc(x, y, 12, 0, 7);
      c.fill();
    }
  }).then(() => {
    for (let k = 0; k < 40; k++)
      part(x, y, {
        vx: rnd(-70, 70),
        vy: rnd(-60, 40),
        life: rnd(0.3, 0.7),
        c: pick(['#ffffff', '#bfefff', '#6fc3f0', '#3f86d0']),
        s: pick([1, 2]),
      });
  });
}
function boltFx(x, y) {
  flash('#fff6c0', 240);
  return addFx(420, (c, p) => {
    c.strokeStyle = p < 0.5 ? '#ffffff' : '#ffe14a';
    c.lineWidth = 2;
    c.beginPath();
    let px = x + rnd(-6, 6),
      py = 0;
    c.moveTo(px, py);
    while (py < y) {
      py += rnd(6, 12);
      px = x + rnd(-9, 9);
      c.lineTo(px, Math.min(py, y));
    }
    c.stroke();
    c.lineWidth = 1;
  }).then(() => {
    for (let k = 0; k < 24; k++)
      part(x, y, { vx: rnd(-80, 80), vy: rnd(-80, 40), life: rnd(0.2, 0.5), c: pick(['#fff', '#ffe14a']) });
  });
}
function healFx(h) {
  for (let k = 0; k < 22; k++)
    part(h.x + rnd(-7, 7), h.y - rnd(0, 12), {
      vx: rnd(-5, 5),
      vy: rnd(-35, -15),
      life: rnd(0.5, 0.9),
      c: pick(['#e6ffd8', '#9df29a', '#4fc46a']),
    });
  return addFx(500, (c, p) => {
    c.strokeStyle = `rgba(157,242,154,${1 - p})`;
    c.beginPath();
    c.ellipse(h.x, h.y - 2, 6 + p * 8, 2 + p * 2, 0, 0, 7);
    c.stroke();
  });
}
function protectFx(h) {
  return addFx(600, (c, p) => {
    c.strokeStyle = `rgba(134,180,242,${1 - p})`;
    c.strokeRect(
      Math.round(h.x - 8 - p * 6) + 0.5,
      Math.round(h.y - 18 - p * 6) + 0.5,
      Math.round(16 + p * 12),
      Math.round(19 + p * 12)
    );
  });
}
function summonIntro(col) {
  return addFx(850, (c, p) => {
    const a = Math.sin(p * Math.PI);
    c.globalAlpha = a * 0.6;
    c.fillStyle = '#05030a';
    c.fillRect(0, 0, W, H);
    c.globalAlpha = a;
    c.strokeStyle = col;
    c.beginPath();
    c.arc(128, 70, 10 + p * 24, 0, 7);
    c.stroke();
    c.fillStyle = col;
    for (let k = 0; k < 10; k++) {
      const g = (k / 10) * 6.283 + p * 4,
        r = 18 + p * 16;
      c.fillRect(128 + Math.cos(g) * r - 1, 70 + Math.sin(g) * r - 1, 2, 2);
    }
    c.globalAlpha = 1;
  });
}
function stealFx(h) {
  return addFx(480, (c, p) => {
    const x = DX + (h.x - DX) * p,
      y = DY + (h.y - 12 - DY) * p - Math.sin(p * Math.PI) * 22;
    c.fillStyle = '#ffe07a';
    c.fillRect(x - 1, y - 1, 3, 3);
    c.fillStyle = '#fff';
    c.fillRect(x, y, 1, 1);
  });
}
// #region a fixed-rate loop for the minigames: the same speed on every screen
/* a fixed-rate loop for the minigames: steps run 60 times a game-second whatever the screen's refresh rate (30, 60, 120 Hz),
   and drawing happens once per screen frame. alive() stops it; keep(id) stores the frame id so the game can cancel it. */
function fixedLoop(alive, step, draw, keep) {
  let last = performance.now(),
    acc = 0;
  const loop = now => {
    if (!alive()) return;
    acc += Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    let n = 0;
    while (acc >= 1 / 60 && n < 6 && alive()) {
      step();
      acc -= 1 / 60;
      n++;
    }
    if (n === 6) acc = 0;
    if (!alive()) return;
    draw();
    keep(requestAnimationFrame(loop));
  };
  step();
  draw();
  keep(requestAnimationFrame(loop));
}
// #endregion
// #region a fair shuffle
/* a fair shuffle (Fisher–Yates): a new array in random order, every order equally likely */
function shuffled(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
// #endregion
// #region one frame list and one timer list, run by the main loop
/* Jobs that keep a part of the page in step with the game (the quest tracker, the Use pad, the enemy HP bars…)
   run once a frame from the main loop, in the order they were added, instead of each running its own
   requestAnimationFrame loop. Checks that only need to happen now and then (is it poker night yet? has
   Bobby clocked off?) are `every(ms, fn)` timers on the same clock instead of separate setIntervals.
   FRAME holds what several jobs need to know about the page, measured once at the start of the frame,
   before anything writes to the page, so the browser lays the page out at most once a frame. */
const FRAME = { sheet: false, cv: null, stage: null, n: 0 };
const FRAME_JOBS = [],
  TIMERS = [];
function onFrame(fn, label) {
  FRAME_JOBS.push({ fn, label });
}
function every(ms, fn, label) {
  TIMERS.push({ ms, fn, label, next: performance.now() + ms });
}
function frameMeasure() {
  FRAME.n++;
  FRAME.sheet = !!document.querySelector('.sheet:not([hidden])');
  FRAME.cv = cv.getBoundingClientRect();
  FRAME.stage = stage.getBoundingClientRect();
}
function frameJobs(now) {
  for (const j of FRAME_JOBS)
    try {
      j.fn(now);
    } catch (e) {
      errNote(e, 'frame:' + j.label);
    }
  for (const t of TIMERS)
    if (now >= t.next) {
      t.next = now + t.ms;
      try {
        t.fn();
      } catch (e) {
        errNote(e, 'every:' + t.label);
      }
    }
}
// #endregion
