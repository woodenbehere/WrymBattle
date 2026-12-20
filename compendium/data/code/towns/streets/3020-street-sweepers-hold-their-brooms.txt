/* ================= v3.249: street sweepers hold their brooms — and in Gloamhollow the black mages sweep by magic ================= */
// #region the painter: a 'sweep' figure drops the arms hanging at the sides and draws…
/* the painter: a 'sweep' figure drops the arms hanging at the sides and draws both hands on the broom handle; a 'cast' figure raises one hand to steer a broom */
const SWP_BROOM = '#8a6a42',
  SWP_BRISTLE = '#c8a860';
function swpThick(a, x0, y0, x1, y1, w, c) {
  const dx = x1 - x0,
    dy = y1 - y0,
    d = Math.hypot(dx, dy) || 1,
    nx = ((-dy / d) * w) / 2,
    ny = ((dx / d) * w) / 2;
  a.poly(
    [
      [x0 + nx, y0 + ny],
      [x1 + nx, y1 + ny],
      [x1 - nx, y1 - ny],
      [x0 - nx, y0 - ny],
    ],
    c
  );
}
hook(
  'tfBuild',
  'v3.249: the painter: a ’sweep’ figure drops the arms…',
  tb =>
    function (spr, spec) {
      const o = spec && spec[1];
      if (!o || !(o.sweep || o.cast)) return tb(spr, spec);
      const sp2 = [spec[0], Object.assign({}, o)];
      delete sp2[1].sweep;
      delete sp2[1].cast;
      /* paint the figure with a stand-in painter that holds back the hanging arms (3-wide rects beside the body) */
      const cx = 18,
        held = [];
      const TFn = TF[sp2[0]];
      if (!TFn) return tb(spr, spec);
      const H = spr.map.length * 3,
        a = hrPaint(36, H, H - 36),
        P = Object.assign({ s: '#eabf98', k: '#3a2418' }, spr.pal),
        oo = {};
      for (const [k, v] of Object.entries(sp2[1])) oo[k] = typeof v === 'string' && v[0] === '@' ? P[v.slice(1)] : v;
      if (sp2[0] === 'maid' || (sp2[0] === 'woman' && P.a && oo.apron)) oo.apron = P.a || true;
      const side = o.cast ? 'L' : 'both';
      const pa = Object.assign({}, a, {
        rect(x, y, w, h, c, t) {
          const L = x <= cx - 9,
            R = x >= cx + 6;
          if (w === 3 && y >= 14 && y <= 29 && (side === 'both' ? L || R : L)) {
            held.push({ x, y, w, h, c });
            return;
          }
          a.rect(x, y, w, h, c, t);
        },
      });
      try {
        TFn(pa, P, oo);
      } catch (e) {
        errNote(e, 'swp1');
        return tb(spr, spec);
      }
      if (!held.length) return { W: 36, H, C: a.C, g: a.g, pal: P };
      const sy = Math.min(...held.map(r => r.y)),
        sl = held.filter(r => r.y === sy),
        hd = held.filter(r => r.y > sy);
      const sleeve = (sl[0] || held[0]).c,
        skin = (hd[0] && hd[0].c) || P.s,
        Lx = Math.min(...held.map(r => r.x)),
        Rx = Math.max(...held.map(r => r.x));
      if (o.cast) {
        /* the broom-side arm lifted out, palm open toward the broom */ const hx = Lx - 3,
          hy = sy + 3;
        swpThick(a, Lx + 1.5, sy + 1, hx + 1, hy + 1, 3, sleeve);
        a.ell(hx - 1.5, hy - 1.5, hx + 1.5, hy + 1.5, skin);
        a.px(hx - 2, hy - 1, skin);
        a.px(hx - 2, hy + 1, skin);
      } else {
        /* the broom across the body, bristles out on the side they face, two hands on the handle */
        const f = o.sweep === 2,
          ty = sy - (H < 36 ? 0 : 1),
          B = f ? { x: cx - 6, y: 35 } : { x: cx - 13, y: 35 },
          T = f ? { x: cx + 8, y: ty - 1 } : { x: cx + 4, y: ty },
          lerp = k => ({ x: T.x + (B.x - T.x) * k, y: T.y + (B.y - T.y) * k });
        swpThick(a, T.x, T.y, B.x, B.y - 3, 2, SWP_BROOM);
        a.line(T.x, T.y, B.x, B.y - 3, pShade(SWP_BROOM, 0.22));
        const bx = B.x,
          by = B.y;
        a.poly(
          [
            [bx - 1, by - 6],
            [bx + 3, by - 6],
            [bx + 5, by],
            [bx - 5, by],
          ],
          SWP_BRISTLE
        );
        a.poly(
          [
            [bx - 1, by - 6],
            [bx + 1, by - 6],
            [bx - 1, by],
            [bx - 5, by],
          ],
          pShade(SWP_BRISTLE, 0.15)
        );
        a.rect(bx - 1, by - 6, 4, 1, pShade(SWP_BROOM, -0.2));
        for (const d of [-3, 0, 3]) a.line(bx + d * 0.5, by - 4, bx + d, by - 1, pShade(SWP_BRISTLE, -0.22));
        const hu = lerp(0.16),
          hl = lerp(0.5);
        swpThick(a, Rx + 1.5, sy + 1.5, hu.x + 1, hu.y + 0.5, 3, pShade(sleeve, -0.12));
        swpThick(a, Lx + 1.5, sy + 1.5, hl.x + 1, hl.y, 3, sleeve);
        a.ell(hu.x - 1.5, hu.y - 1.5, hu.x + 1.5, hu.y + 1.5, pShade(skin, -0.08));
        a.ell(hl.x - 1.5, hl.y - 1.5, hl.x + 1.5, hl.y + 1.5, skin);
      }
      return { W: 36, H, C: a.C, g: a.g, pal: P };
    }
);
// #endregion
// #region a held-broom figure for any townsperson, cached per person and frame
/* a held-broom figure for any townsperson, cached per person and frame */
function swpKey(id, mode) {
  const um = typeof inUmbra === 'function' && inUmbra(),
    key = 'swp' + mode + (um ? 'u' : '') + '_' + id.replace(/[^a-z0-9]/gi, '_');
  if (NPCSPR[key]) return 'npc:' + key;
  const spr = folkSpr(id);
  if (!spr || !spr.map) return null;
  let spec = id.startsWith('npc:')
    ? TF_SPEC[id.slice(4)] || tfSpecFor(spr)
    : (um && TF_SPEC['folkbm_' + id]) || TF_SPEC['folk_' + id];
  if (!spec) spec = tfSpecFor(spr);
  if (!spec) return null;
  const flag = mode === 'c' ? { cast: 1 } : { sweep: mode === 'b' ? 2 : 1 };
  NPCSPR[key] = Object.assign({}, spr, { pal: Object.assign({}, spr.pal) });
  TF_SPEC[key] = [spec[0], Object.assign({}, spec[1], flag)];
  return 'npc:' + key;
}
// #endregion
// #region street coords of a point on the 36-wide painting: x/3-6, y/3-12, scaled like…
/* street coords of a point on the 36-wide painting: x/3-6, y/3-12, scaled like folkDrawPose */
function swpPt(f, s, tx, ty, face) {
  const spr = folkSpr(f.sp.id),
    hh = (spr && spr.map.length) || 12,
    k = hh < 15 ? 15 / hh : 1,
    u = s * k,
    x = (tx / 3 - 6) * u;
  return { x: f.x + (face > 0 ? -x : x), y: f.y + (ty / 3 - 12) * u };
}
hook(
  'stDrawFolk',
  'v3.249: street coords of a point on the 36-wide…',
  sd =>
    function (c, f) {
      let pose;
      try {
        pose = stFolkPose(f)[0];
      } catch (e) {
        return sd.apply(this, arguments);
      }
      if (pose !== 'sweep' || !(HR.on && typeof folkDrawPose === 'function')) return sd.apply(this, arguments);
      try {
        const s = stScale(f.y),
          t = S.t,
          face = f.face > 0 ? 1 : -1,
          magic = typeof inUmbra === 'function' && inUmbra(),
          ph = (f.walkT || 0) * 3 * Math.PI;
        if (magic) {
          /* Gloamhollow: the mage stands with a raised hand, and the broom sweeps by itself in a violet glow */
          const id = swpKey(f.sp.id, 'c');
          if (!id) return sd.apply(this, arguments);
          c.save();
          c.translate(f.x, f.y);
          c.scale(1, 1 + Math.sin(t * 2 + f.x) * 0.012);
          folkDrawPose(c, id, 0, 0, s, 'f', 0, face > 0);
          c.restore();
          const hand = swpPt(f, s, 4, 20, face),
            sw = Math.sin(ph),
            bx = f.x + face * (9.5 + sw * 2.2) * s,
            by = f.y - Math.abs(Math.cos(ph)) * 1.2 * s - 1.4 * s,
            tilt = -face * 0.12 + sw * 0.32;
          c.save();
          c.globalCompositeOperation = 'lighter';
          const g = c.createRadialGradient(bx, by - 3 * s, 0, bx, by - 3 * s, 8 * s);
          g.addColorStop(0, 'rgba(190,120,255,.42)');
          g.addColorStop(1, 'rgba(150,80,255,0)');
          c.fillStyle = g;
          c.fillRect(bx - 8 * s, by - 11 * s, 16 * s, 16 * s);
          const hg = c.createRadialGradient(hand.x, hand.y, 0, hand.x, hand.y, 3.2 * s);
          hg.addColorStop(0, 'rgba(230,190,255,.9)');
          hg.addColorStop(1, 'rgba(160,90,255,0)');
          c.fillStyle = hg;
          c.fillRect(hand.x - 3.2 * s, hand.y - 3.2 * s, 6.4 * s, 6.4 * s);
          /* a ribbon of light from palm to broom */ c.strokeStyle = 'rgba(200,150,255,.55)';
          c.lineWidth = 0.6;
          c.beginPath();
          c.moveTo(hand.x, hand.y);
          for (let k = 1; k <= 8; k++) {
            const u = k / 8,
              mx = hand.x + (bx - hand.x) * u,
              my =
                hand.y + (by - 5 * s - hand.y) * u + Math.sin(t * 9 + u * 7) * 1.1 * (1 - Math.abs(u - 0.5) * 2 + 0.2);
            c.lineTo(mx, my);
          }
          c.stroke();
          c.restore();
          /* the broom itself */ c.save();
          c.translate(bx, by);
          c.rotate(tilt);
          c.fillStyle = SWP_BROOM;
          c.fillRect(-0.45 * s, -10 * s, 0.9 * s, 9 * s);
          c.fillStyle = pShade(SWP_BROOM, 0.25);
          c.fillRect(-0.45 * s, -10 * s, 0.35 * s, 9 * s);
          c.fillStyle = SWP_BRISTLE;
          c.beginPath();
          c.moveTo(-1 * s, -1.6 * s);
          c.lineTo(1 * s, -1.6 * s);
          c.lineTo(2 * s, 0.6 * s);
          c.lineTo(-2 * s, 0.6 * s);
          c.fill();
          c.fillStyle = pShade(SWP_BROOM, -0.2);
          c.fillRect(-1 * s, -1.9 * s, 2 * s, 0.5 * s);
          c.fillStyle = '#d8b0ff';
          c.fillRect(-0.5 * s, -10.6 * s, 1 * s, 0.7 * s);
          c.restore();
          /* sparkles rising, and violet dust swept along the cobbles */
          c.save();
          c.globalCompositeOperation = 'lighter';
          for (let k = 0; k < 6; k++) {
            const u = (t * 0.8 + k / 6 + f.x * 0.01) % 1,
              px = bx + Math.sin(k * 2.1 + t * 3) * 3 * s,
              py = by - u * 12 * s,
              al = (1 - u) * 0.85;
            c.fillStyle = `rgba(${k % 2 ? '230,200,255' : '170,120,255'},${al.toFixed(2)})`;
            const z = k % 3 ? 0.7 : 1.1;
            c.fillRect(px - z / 2, py - z / 2, z, z);
          }
          for (let k = 0; k < 4; k++) {
            const u = (t * 1.4 + k / 4) % 1,
              px = bx + face * (2 + u * 7) * s,
              py = f.y - u * 2 * s;
            c.fillStyle = `rgba(190,140,255,${((1 - u) * 0.6).toFixed(2)})`;
            c.fillRect(px, py, 0.9, 0.9);
          }
          c.restore();
          return;
        }
        /* everywhere else: the sweeper holds the broom in both hands and swishes it */
        const fr = Math.floor((f.walkT || 0) * 3) % 2,
          id = swpKey(f.sp.id, fr ? 'b' : 'a');
        if (!id) return sd.apply(this, arguments);
        c.save();
        c.translate(f.x, f.y);
        c.rotate((fr ? -0.03 : 0.03) * face);
        folkDrawPose(c, id, 0, 0, s, 'f', 0, face > 0);
        c.restore();
        /* a puff of dust off the bristles on each stroke */
        const tip = swpPt(f, s, fr ? 12 : 5, 35, face),
          u = ((f.walkT || 0) * 3) % 1;
        if (u < 0.6) {
          c.save();
          for (let k = 0; k < 3; k++) {
            const px = tip.x + face * (1 + u * 5 + k * 1.3) * s,
              py = tip.y - (u * 2.4 + k * 0.6) * s;
            c.fillStyle = `rgba(214,196,150,${((0.6 - u) * 1.1).toFixed(2)})`;
            c.fillRect(px, py, 1, 1);
          }
          c.restore();
        }
      } catch (e) {
        errNote(e, 'swp2');
        return sd.apply(this, arguments);
      }
    }
);
// #endregion
