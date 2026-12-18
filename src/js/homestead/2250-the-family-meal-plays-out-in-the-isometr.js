/* ================= v3.193: the family meal plays out in the isometric farmhouse — cooking in the kitchen, then serving, a toast and supper in the dining room ================= */
mealScene = function (used) {
  const T0 = S.t,
    cols = used.map(k => (CROPS[k] ? CROPS[k].c : k === 'egg' ? '#fff3c4' : k === 'milk' ? '#f4f4f8' : '#e8d8b0'));
  let ph = -1;
  const caps = [
    'Ilse stirs the stew while Bobby chops vegetables.',
    'Bobby carries out the platters. Vesh tries to steal a roll.',
    'Everyone raises a mug. “To the homestead, and to Dusk and Dawn!”',
    'Second helpings all round. Garrick takes thirds.',
  ];
  const room = n => HOME_ROOMS.find(r => r.n === n),
    art = R => HOMEART[R.n] || (HOMEART[R.n] = homePaint(R));
  const spr = k => (k === 'hob' ? NPCSPR.bobby : campHero(k) ? heroSpr(campHero(k)) : null);
  const back = ['white', 'hob', 'black'].filter(spr),
    front = ['fighter', 'thief', 'summoner'].filter(spr),
    SX = [3.5, 4.5, 5.5];
  const seats = [
    ...back.map((k, i) => ({ k, X: SX[i], Z: 1.45, row: 'b', key: 3.5 + i + 1.6 + 0.1 })),
    ...front.map((k, i) => ({ k, X: SX[i], Z: 4.6, row: 'f', key: 3.5 + i + 4.5 - 0.1 + 1 })),
  ];
  return addFx(10400, (c, p) => {
    const a = p < 0.04 ? p / 0.04 : p > 0.96 ? (1 - p) / 0.04 : 1,
      t = S.t - T0,
      q = Math.min(3, Math.floor(p * 4)),
      pp = p * 4 - q;
    if (q !== ph) {
      ph = q;
      say(caps[q]);
    }
    c.save();
    zOver();
    c.globalAlpha = a;
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#28324a';
    c.fillRect(0, 0, W, H);
    const R = room(q === 0 ? 'Kitchen' : 'Dining Room'),
      A = art(R),
      v = A.v,
      P = (X, Y, Z) => isoP(v, X, Y, Z),
      s = v.s || 1;
    c.drawImage(hrEnsure(A.shell), 0, 0, W, H);
    const items = A.pieces.map(pc => ({ z: pc.z, f: () => c.drawImage(hrEnsure(pc.cv), pc.x, pc.y, pc.w, pc.h) }));
    const who = (k, X, Y, Z, key, o) => {
      const sp = spr(k);
      if (!sp) return;
      items.push({ z: key, f: () => isoPerson(c, v, sp, X, Y, Z, o || {}) });
    };
    const glow = (X, Y, Z, r, al) => {
      const [px, py] = P(X, Y, Z),
        g = c.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(255,196,110,${al})`);
      g.addColorStop(1, 'rgba(255,196,110,0)');
      c.fillStyle = g;
      c.fillRect(px - r, py - r, r * 2, r * 2);
    };
    if (q === 0) {
      /* the kitchen: Ilse at the stove with her back to us, Bobby chopping behind the island, Vesh poking in the icebox */
      who('white', 3.5, 0, 1.25, 4.9, { pose: { v: 'b', st: 0 } });
      who('hob', 4.6, 0, 2.55, 7.0, {});
      who('thief', 1.55, 0, 1.35, 3.0, { pose: { v: 'b', st: Math.floor(t * 3) % 2 ? 1 : 0 }, flip: true });
      items.sort((x, y) => x.z - y.z).forEach(i => i.f());
      /* stirring spoon, steam off the pot, the knife on the board and the vegetables piling up */
      {
        const [px, py] = P(3.3, 1.22, 0.3),
          sx = px + Math.sin(t * 6) * 1.6;
        c.strokeStyle = '#c8a870';
        c.lineWidth = 0.7;
        c.beginPath();
        c.moveTo(sx, py - 6);
        c.lineTo(sx + 1, py);
        c.stroke();
      }
      for (let k = 0; k < 6; k++) {
        const u = (t * 0.7 + k / 6) % 1,
          [px, py] = P(3.3, 1.3 + u * 1.6, 0.3);
        c.fillStyle = `rgba(240,240,250,${0.55 * (1 - u)})`;
        c.beginPath();
        c.ellipse(px + Math.sin(t * 2 + k) * 2.5, py, 1.2 + u * 2, 1 + u * 1.4, 0, 0, 7);
        c.fill();
      }
      {
        const [bx, by] = P(4.4, 1.0, 3.45);
        c.fillStyle = '#e0c08a';
        c.beginPath();
        c.moveTo(bx - 4, by);
        c.lineTo(bx + 2, by - 3);
        c.lineTo(bx + 6, by - 1);
        c.lineTo(bx, by + 2);
        c.fill();
        const kn = Math.abs(Math.sin(t * 9)) * 2.5;
        c.fillStyle = '#d8d8e0';
        c.fillRect(bx + 2, by - 4 - kn, 1, 3);
        for (let k = 0; k < Math.min(8, 1 + Math.floor(t * 1.2)); k++) {
          c.fillStyle = cols[k % cols.length];
          c.fillRect(bx - 3 + (k % 4) * 1.3, by - 1 + (k >> 2) * 0.9, 1, 1);
        }
      }
      glow(3.3, 1, 0.3, 24, 0.22);
    } else {
      /* the dining room: three on the far side facing us, three on the near side with their backs to us */
      const bobIn = q === 1 && pp < 0.7;
      for (const st of seats) {
        if (st.k === 'hob' && bobIn) continue;
        const bob = q === 3 ? Math.sin(t * 5 + st.X * 2) * 0.05 : 0;
        who(
          st.k,
          st.X,
          bob,
          st.Z,
          st.key,
          st.row === 'f' ? { pose: { v: 'b', st: 0 }, flip: st.X > 4.6 } : { flip: st.X > 4.6 }
        );
      }
      if (bobIn) {
        const u = pp / 0.7,
          hs = seats.find(x => x.k === 'hob') || { X: 4.5, Z: 1.45 },
          x = 6 + (hs.X - 6) * u,
          z = -0.4 + (hs.Z + 0.4) * Math.min(1, u * 1.3);
        who('hob', x, 0, z, x + z + 0.05, { flip: false });
        items.push({
          z: x + z + 0.06,
          f: () => {
            const [px, py] = P(x + 0.25, 1.15, z + 0.2);
            c.fillStyle = '#e8e8f0';
            c.beginPath();
            c.ellipse(px, py, 4, 1.8, 0, 0, 7);
            c.fill();
            c.fillStyle = '#a8642a';
            c.beginPath();
            c.ellipse(px, py - 1, 2.6, 1.2, 0, 0, 7);
            c.fill();
          },
        });
      }
      /* plates, food and mugs on the cloth (drawn with the table so the near row sits in front of them) */
      items.push({
        z: 7.55,
        f: () => {
          seats.forEach((st, i) => {
            const served = q > 1 || (q === 1 && pp > (i + 1) / (seats.length + 1));
            if (!served) return;
            const pz = st.row === 'b' ? 2.45 : 3.55,
              [px, py] = P(st.X, 0.83, pz);
            c.fillStyle = '#ffffff';
            c.beginPath();
            c.ellipse(px, py, 3.4, 1.6, 0, 0, 7);
            c.fill();
            const eaten = q === 3 ? Math.min(1, pp * 1.3) : 0;
            if (eaten < 1) {
              c.fillStyle = '#8a4a24';
              c.beginPath();
              c.ellipse(px, py - 0.2, 2.2 * (1 - eaten * 0.7), 1 * (1 - eaten * 0.7), 0, 0, 7);
              c.fill();
              c.fillStyle = cols[i % cols.length];
              c.fillRect(px - 0.5, py - 1, 1.2, 1);
            }
            if (q !== 2) {
              const [mx, my] = P(st.X + 0.28, 0.83, pz + (st.row === 'b' ? 0.1 : -0.1));
              c.fillStyle = '#c8902a';
              c.fillRect(mx - 1, my - 3, 2, 3);
              c.fillStyle = '#fff3c4';
              c.fillRect(mx - 1, my - 3.4, 2, 0.6);
            }
          });
          const [cx, cy] = P(4.5, 0.83, 3);
          c.fillStyle = '#c8a050';
          c.beginPath();
          c.ellipse(cx, cy, 5, 2.2, 0, 0, 7);
          c.fill();
          c.fillStyle = '#e8402a';
          c.beginPath();
          c.ellipse(cx - 1, cy - 1, 1.6, 1, 0, 0, 7);
          c.fill();
          c.fillStyle = '#ffd34a';
          c.beginPath();
          c.ellipse(cx + 1.5, cy - 0.8, 1.4, 0.9, 0, 0, 7);
          c.fill();
        },
      });
      items.sort((x, y) => x.z - y.z).forEach(i => i.f());
      /* the toast: every mug goes up, they clink over the table, and a cheer */
      if (q === 2) {
        const up = Math.min(1, pp * 2.2);
        seats.forEach((st, i) => {
          const tx = st.X + (4.5 - st.X) * 0.35 * up,
            tz = st.Z + (3 - st.Z) * 0.45 * up,
            [mx, my] = P(tx, 1.0 + up * 1.25, tz);
          c.fillStyle = '#c8902a';
          c.fillRect(mx - 1.2, my - 3.5, 2.4, 3.5);
          c.fillStyle = '#fff3c4';
          c.fillRect(mx - 1.2, my - 4, 2.4, 0.7);
          if (pp > 0.45 && pp < 0.85) {
            c.fillStyle = `rgba(255,240,180,${1 - (pp - 0.45) / 0.4})`;
            for (let k = 0; k < 4; k++)
              c.fillRect(mx + Math.cos(k * 1.6 + i) * 4, my - 4 + Math.sin(k * 1.6 + i) * 3, 0.8, 0.8);
          }
        });
        if (pp > 0.4) {
          const [tx, ty] = P(4.5, 3.4, 3);
          fishText(c, 'Cheers!', tx, ty, 12, '#ffd34a', 'center');
        }
      }
      if (q === 3)
        for (let k = 0; k < 5; k++) {
          const u = (t * 0.6 + k / 5) % 1,
            [px, py] = P(3.5 + k * 0.5, 0.95 + u * 1.2, 3);
          c.fillStyle = `rgba(240,240,250,${0.45 * (1 - u)})`;
          c.beginPath();
          c.ellipse(px + Math.sin(t + k) * 2, py, 1, 0.8 + u, 0, 0, 7);
          c.fill();
        }
      c.globalCompositeOperation = 'lighter';
      glow(4.5, 1.2, 3, 40, 0.22);
      for (const x of [4.5 * 0.6 + 1.2, 4.5 * 1.2]) glow(x, 1.1, 3, 12, 0.2);
      c.globalCompositeOperation = 'source-over';
    }
    c.globalAlpha = 1;
    c.restore();
  });
};
