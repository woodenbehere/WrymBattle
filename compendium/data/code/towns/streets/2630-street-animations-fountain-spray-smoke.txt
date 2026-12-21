/* v3.233.1: street animations (fountain spray, smoke, embers…) belong to the scenery, so they're drawn under the people; only ground mist drifts in front */
function stAnims(front) {
  const key = ST.scene + (S.flags.blasted ? '|b' : ''),
    P = ST.cache[key];
  if (!P || !P.anim) return;
  const c = ctx,
    t = S.t;
  c.save();
  for (const a of P.anim) {
    if ((a.k === 'mist') !== !!front) continue;
    switch (a.k) {
      case 'hen': {
        stAnimsHen(c, t, a);
        break;
      }
      case 'smoke': {
        stAnimsSmoke(c, t, a);
        break;
      }
      case 'fountain': {
        stAnimsFountain(c, t, a);
        break;
      }
      case 'stream': {
        c.fillStyle = 'rgba(255,255,255,.6)';
        for (let k = 0; k < 12; k++) {
          const x = (k * 29 + t * 14) % W;
          if (x > 108 && x < 148) continue;
          /* the ripples run under the bridge, not over it */ c.fillRect(x, a.y + (k % 3), 3, 0.5);
        }
        break;
      }
      case 'bees': {
        c.fillStyle = '#ffd34a';
        for (let k = 0; k < 5; k++) {
          const x = a.x + Math.sin(t * 3 + k * 1.7) * 8,
            y = a.y + Math.cos(t * 2.6 + k) * 5;
          c.fillRect(x, y, 1, 0.8);
        }
        break;
      }
      case 'embers':
      case 'forge': {
        stAnimsForge(c, t, a);
        break;
      }
      case 'steam': {
        stAnimsSteam(c, t, a);
        break;
      }
      case 'brazier': {
        stAnimsBrazier(c, t, a);
        break;
      }
      case 'books': {
        stAnimsBooks(c, t, a);
        break;
      }
      case 'owl': {
        stAnimsOwl(c, t, a);
        break;
      }
      case 'drip': {
        for (let k = 0; k < 2; k++) {
          const u = (t * 1.2 + k / 2) % 1;
          c.fillStyle = 'rgba(170,200,240,.8)';
          c.fillRect(a.x + 2, a.y + u * 10, 0.6, 1.2);
        }
        break;
      }
      case 'vane': {
        stAnimsVane(c, t, a);
        break;
      }
      case 'boat': {
        stAnimsBoat(c, t, a);
        break;
      }
      case 'arc': {
        stAnimsArc(c, t, a);
        break;
      }
      case 'cauldron': {
        stAnimsCauldron(c, t, a);
        break;
      }
      case 'mist': {
        stAnimsMist(c, t, a);
        break;
      }
      case 'prop': {
        stAnimsProp(c, t, a);
        break;
      }
      case 'runes': {
        for (let k = 0; k < 6; k++) {
          const y = a.y - 20 + k * 8,
            al = 0.4 + 0.4 * Math.sin(t * 2 + k);
          c.fillStyle = `rgba(190,150,255,${al})`;
          c.fillRect(a.x - 1, y - 1, 2, 2);
        }
        break;
      }
    }
  }
  c.restore();
}
/* part of stAnims */
function stAnimsHen(c, t, a) {
  const ph = (t * 0.8 + a.x) % 4,
    peck = ph < 0.6,
    x = a.x + Math.sin(t * 0.3 + a.x) * 10,
    f = Math.cos(t * 0.3 + a.x) > 0 ? 1 : -1;
  c.fillStyle = '#f4f0e6';
  c.beginPath();
  c.ellipse(x, a.y - 2.4, 2.6, 1.8, 0, 0, 7);
  c.fill();
  c.beginPath();
  c.ellipse(x + f * 2, a.y - (peck ? 2 : 4), 1.2, 1.2, 0, 0, 7);
  c.fill();
  c.fillStyle = '#d8283a';
  c.fillRect(x + f * 2 - 0.4, a.y - (peck ? 3.4 : 5.4), 0.8, 0.8);
  c.fillStyle = '#f0b030';
  c.fillRect(x + f * 3, a.y - (peck ? 1.8 : 3.8), 0.8, 0.5);
  c.fillRect(x - 0.6, a.y - 0.6, 0.4, 1);
  c.fillRect(x + 0.6, a.y - 0.6, 0.4, 1);
}
/* part of stAnims */
function stAnimsSmoke(c, t, a) {
  if (nightAmt() > 0.8) return;
  c.fillStyle = 'rgba(235,235,240,.35)';
  for (let i = 0; i < 5; i++) {
    const u = (t * 0.25 + i / 5) % 1;
    c.beginPath();
    c.ellipse(a.x + Math.sin(u * 6 + i) * 2 + u * 6, a.y - u * 16, 1.6 + u * 3, 1.2 + u * 2, 0, 0, 7);
    c.fill();
  }
}
/* part of stAnims */
function stAnimsFountain(c, t, a) {
  c.strokeStyle = a.c || 'rgba(190,230,255,.85)';
  c.lineWidth = 0.5;
  for (const d of [-1, 1])
    for (let k = 0; k < 3; k++) {
      const ph = (t * 2 + k / 3) % 1;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.quadraticCurveTo(a.x + d * 6, a.y - 4, a.x + d * (8 + ph * 4), a.b - 2);
      c.stroke();
    }
  c.fillStyle = 'rgba(255,255,255,.6)';
  for (let k = 0; k < 4; k++) {
    c.fillRect(a.x - 12 + ((t * 20 + k * 7) % 24), a.b - 1 + Math.sin(t * 3 + k), 1, 0.5);
  }
}
/* part of stAnims */
function stAnimsForge(c, t, a) {
  for (let k = 0; k < 10; k++) {
    const u = (t * 0.6 + k / 10) % 1;
    c.fillStyle = `rgba(255,${150 + k * 8},60,${1 - u})`;
    c.fillRect(a.x + Math.sin(t * 2 + k) * (a.k === 'forge' ? 6 : 20), a.y - u * 30, 0.8, 0.8);
  }
  if (a.k === 'forge') {
    const f = 0.5 + 0.5 * Math.sin(t * 9);
    c.fillStyle = `rgba(255,200,80,${0.25 * f})`;
    c.fillRect(a.x - 10, a.y - 2, 20, 8);
  }
}
/* part of stAnims */
function stAnimsSteam(c, t, a) {
  c.fillStyle = 'rgba(230,230,240,.4)';
  for (let k = 0; k < 4; k++) {
    const u = (t * 0.4 + k / 4) % 1;
    c.beginPath();
    c.ellipse(a.x + Math.sin(u * 5) * 2, a.y - u * 14, 1.4 + u * 2, 1 + u * 1.4, 0, 0, 7);
    c.fill();
  }
}
/* part of stAnims */
function stAnimsBrazier(c, t, a) {
  for (let k = 0; k < 3; k++) {
    const h = 4 + Math.sin(t * 10 + k * 2 + a.x) * 1.6;
    c.fillStyle = k ? '#ffd34a' : '#ff7a1a';
    c.beginPath();
    c.moveTo(a.x - 3 + k * 1.5, a.y);
    c.quadraticCurveTo(a.x - 1.5 + k * 1.5, a.y - h * 1.4, a.x + k * 1.5, a.y);
    c.fill();
  }
}
/* part of stAnims */
function stAnimsBooks(c, t, a) {
  const y = a.y + Math.sin(t * 1.4 + a.x) * 2;
  c.save();
  c.translate(a.x, y);
  c.rotate(Math.sin(t * 0.8 + a.x) * 0.2);
  c.fillStyle = '#6a3a9a';
  c.fillRect(-4, -1, 8, 3);
  c.fillStyle = '#f4f0e6';
  c.fillRect(-3.4, -1.6, 3.2, 1.6);
  c.fillRect(0.2, -1.6, 3.2, 1.6);
  c.restore();
  c.fillStyle = 'rgba(200,180,255,.6)';
  c.fillRect(a.x + Math.sin(t * 2) * 6, y + 4, 0.8, 0.8);
}
/* part of stAnims */
function stAnimsOwl(c, t, a) {
  const bl = Math.sin(t * 0.7) > 0.95;
  c.fillStyle = '#8a6a42';
  c.beginPath();
  c.ellipse(a.x, a.y, 3, 4, 0, 0, 7);
  c.fill();
  c.fillStyle = '#ffd34a';
  c.fillRect(a.x - 2, a.y - 2, 1.4, bl ? 0.3 : 1.4);
  c.fillRect(a.x + 0.6, a.y - 2, 1.4, bl ? 0.3 : 1.4);
}
/* part of stAnims */
function stAnimsVane(c, t, a) {
  const ang = Math.sin(t * 1.3 + a.x) * 1.2;
  c.strokeStyle = '#c8d0e0';
  c.lineWidth = 0.6;
  c.beginPath();
  c.moveTo(a.x, a.y + 6);
  c.lineTo(a.x, a.y - 2);
  c.stroke();
  c.beginPath();
  c.moveTo(a.x - Math.cos(ang) * 5, a.y - 2);
  c.lineTo(a.x + Math.cos(ang) * 5, a.y - 2);
  c.stroke();
  c.fillStyle = '#c8d0e0';
  c.fillRect(a.x + Math.cos(ang) * 5 - 1, a.y - 3, 2, 2);
}
/* part of stAnims */
function stAnimsBoat(c, t, a) {
  const y = a.y + Math.sin(t * 1.6 + a.x) * 1.2,
    rk = Math.sin(t * 1.3 + a.x) * 0.06;
  c.save();
  c.translate(a.x, y);
  c.rotate(rk);
  c.fillStyle = a.c || '#7a3a2a';
  c.beginPath();
  c.moveTo(-11, 0);
  c.lineTo(11, 0);
  c.lineTo(8, 5);
  c.lineTo(-8, 5);
  c.fill();
  c.fillStyle = '#5a4428';
  c.fillRect(0, -14, 1, 14);
  c.fillStyle = '#d8d0c0';
  c.beginPath();
  c.moveTo(1, -13);
  c.lineTo(8, -3);
  c.lineTo(1, -3);
  c.fill();
  c.restore();
}
/* part of stAnims */
function stAnimsArc(c, t, a) {
  if (Math.sin(t * 5) > 0.3) {
    c.strokeStyle = 'rgba(200,230,255,.9)';
    c.lineWidth = 0.6;
    for (let k = 0; k < 2; k++) {
      c.beginPath();
      let x = a.x,
        y = a.y;
      c.moveTo(x, y);
      const d = k ? 1 : -1;
      for (let s = 0; s < 5; s++) {
        x += d * (2 + Math.random() * 3);
        y += (Math.random() - 0.5) * 5;
        c.lineTo(x, y);
      }
      c.stroke();
    }
  }
}
/* part of stAnims */
function stAnimsCauldron(c, t, a) {
  for (let k = 0; k < 4; k++) {
    const u = (t * 0.7 + k / 4) % 1;
    c.fillStyle = `rgba(140,255,180,${0.8 * (1 - u)})`;
    c.beginPath();
    c.arc(a.x - 5 + k * 3.4, a.y - u * 8, 1 + u, 0, 7);
    c.fill();
  }
  c.fillStyle = 'rgba(120,220,150,.5)';
  c.fillRect(a.x - 6 + Math.sin(t * 3) * 3, a.y - 0.4, 2, 0.8);
}
/* part of stAnims */
function stAnimsMist(c, t, a) {
  for (let k = 0; k < 5; k++) {
    const x = ((k * 61 + t * 6) % (W + 60)) - 30;
    c.fillStyle = 'rgba(130,100,180,.12)';
    c.beginPath();
    c.ellipse(x, a.y + Math.sin(t + k) * 2, 30, 4, 0, 0, 7);
    c.fill();
  }
}
/* part of stAnims */
function stAnimsProp(c, t, a) {
  const an = t * 9,
    R = a.r || 7;
  if (a.face) {
    c.fillStyle = 'rgba(232,200,120,.16)';
    c.beginPath();
    c.arc(a.x, a.y, R, 0, 7);
    c.fill();
    c.strokeStyle = '#c89a3a';
    c.lineWidth = 1.4;
    for (let k = 0; k < 4; k++) {
      const q = an + (k * Math.PI) / 2;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(a.x + Math.cos(q) * R, a.y + Math.sin(q) * R);
      c.stroke();
    }
    c.fillStyle = '#e8c060';
    c.beginPath();
    c.arc(a.x, a.y, 1.6, 0, 7);
    c.fill();
    return;
  }
  c.fillStyle = 'rgba(232,200,120,.16)';
  c.beginPath();
  c.ellipse(a.x, a.y, R * 0.22, R, 0, 0, 7);
  c.fill();
  c.strokeStyle = '#c89a3a';
  c.lineWidth = 1.3;
  for (let k = 0; k < 4; k++) {
    const q = an + (k * Math.PI) / 2;
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(a.x + Math.cos(q) * R * 0.22, a.y + Math.sin(q) * R);
    c.stroke();
  }
  c.fillStyle = '#e8c060';
  c.beginPath();
  c.ellipse(a.x, a.y, 1.4, 1.8, 0, 0, 7);
  c.fill();
}
{
  layer('castleRender', 'street-mist', function (cr) {
    const r = cr.apply(this, Array.prototype.slice.call(arguments, 1));
    if (stActive()) stAnims(true);
    return r;
  });
}
