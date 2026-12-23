/* v3.270: what stands up on the world map hides whoever is behind it. The map is one flat picture, so the party, the horse,
   the parked ship and the boat are drawn on top of it from back to front, and after each one, the parts of the picture
   that stand in front of it are copied over it again: walls, houses, mountains, trees, and every landmark. */
// #region what stands in front of a figure
/* tiles that stand up. Neighbours of the same kind make one long wall, ridge or wood. */
const TALL = { [T_WALL]: 'wall', [T_HOUSE]: 'house', [T_MTN]: 'rock', [T_CAVE]: 'rock', 25: 'rock', [T_FOREST]: 'trees' };
/* is the tile below this one in front of someone standing in this row? Not if the same wall, ridge or wood carries on up
   past them: then they're beside it, not behind it. (Each house stands alone.) */
function tallBelow(at, tx, row) {
  const k = TALL[at(tx, row + 1)];
  return !!k && (k === 'house' || k !== TALL[at(tx, row)]);
}
/* the landmarks: where each one is, the line it stands on (base) and its outline (mask). Their own drawing code is run
   once with a canvas that only writes down the shapes, so an outline always fits its picture. */
let standing = null;
WORLD_DRAW_STEPS.push(() => (standing = null)); /* a new picture: take the outlines again */
function landmarksStanding() {
  if (standing) return standing;
  const list = [],
    outline = {
      fillStyle: '',
      landmark: () => list.push({ x: -PAD, y: -PAD, rects: [] }),
      fillRect: (...r) => list[list.length - 1].rects.push(r),
    };
  drawWorldVillages(PAD / TS, 0, drawWorldLandmarkHelpers(PAD / TS, outline, 0));
  for (const more of WORLD_STANDING) {
    const L = more();
    if (L) list.push(L);
  }
  return (standing = list.map(landmarkMask));
}
function landmarkMask({ x, y, base, rects, img }) {
  if (img) return { x, y, w: img.width, h: img.height, base, mask: img };
  const x0 = Math.min(...rects.map(r => r[0])),
    y0 = Math.min(...rects.map(r => r[1])),
    w = Math.max(...rects.map(r => r[0] + r[2])) - x0,
    h = Math.max(...rects.map(r => r[1] + r[3])) - y0,
    mask = document.createElement('canvas');
  mask.width = w;
  mask.height = h;
  const c = mask.getContext('2d');
  for (const r of rects) c.fillRect(r[0] - x0, r[1] - y0, r[2], r[3]);
  /* big enough to lose sight of the party behind it? */
  const covers = (px, py) => h > 30 && rects.some(r => px >= x + r[0] && px < x + r[0] + r[2] && py >= y + r[1] && py < y + r[1] + r[3]);
  return { x: x + x0, y: y + y0, w, h, base: base || y + y0 + h, mask, covers };
}
// #endregion
// #region draw everyone on the map, back to front
const coverCv = document.createElement('canvas'),
  coverC = coverCv.getContext('2d');
/* a figure's feet are drawn this far below its spot on the map */
const FEET = PY - H / 2;
/* copy what stands in front of a figure over it. F: x, y (its spot on the map), box (left, top, width, height, from its feet) */
function coverFigure(F) {
  const w = S.world,
    T = Math.floor(S.t * 1.6) % 2 ? tex2 : tex;
  if (!T) return;
  const Z = S.zoom || 1,
    ox = Math.round(w.x - (Z * W) / 2) - (W / 2 - (Z * W) / 2),
    oy = Math.round(w.y - (Z * H) / 2) - (H / 2 - (Z * H) / 2),
    [bl, bt, bw, bh] = F.box,
    X = W / 2 + Math.round(F.x - w.x) + bl + ox /* the box, in world pixels */,
    Y = PY + Math.round(F.y - w.y) + bt + oy,
    row = Math.floor(F.y / TS);
  const copy = (x, y, x2, y2) => {
    x = Math.max(x, X);
    y = Math.max(y, Y);
    x2 = Math.min(x2, X + bw);
    y2 = Math.min(y2, Y + bh);
    if (x2 > x && y2 > y) ctx.drawImage(T, x + PAD, y + PAD, x2 - x, y2 - y, x - ox, y - oy, x2 - x, y2 - y);
  };
  for (let tx = Math.floor(X / TS); tx * TS < X + bw; tx++) {
    if (!tallBelow(WORLD.at, tx, row)) continue;
    const x = tx * TS,
      y = (row + 1) * TS;
    if (WORLD.at(tx, row + 1) === T_HOUSE) copy(x + 1, y + 2, x + 16, y + 15);
    else copy(x, y, x + TS, y + TS);
  }
  let hidden = false;
  for (const L of landmarksStanding()) {
    if (F.y + FEET >= L.base - 3 || L.x >= X + bw || L.x + L.w <= X || L.y >= Y + bh || L.y + L.h <= Y) continue;
    coverCv.width = bw; /* (also clears it) */
    coverCv.height = bh;
    coverC.drawImage(T, X + PAD, Y + PAD, bw, bh, 0, 0, bw, bh);
    coverC.globalCompositeOperation = 'destination-in';
    coverC.drawImage(L.mask, L.x - X, L.y - Y);
    ctx.drawImage(coverCv, X - ox, Y - oy);
    if (L.covers && L.covers(F.x, F.y - 5)) hidden = true;
  }
  hideBehindHomestead(F, X, Y, ox, oy);
  if (hidden) {
    /* right behind something big: a faint shape shows where you are */
    ctx.save();
    ctx.globalAlpha = 0.35;
    F.draw();
    ctx.restore();
  }
}
function drawMapFigures() {
  const w = S.world,
    { ship, boat } = S.flags || {},
    H = horse(),
    list = [];
  if (ship && !ship.boarded && ship.x != null)
    list.push({ x: ship.x, y: ship.y, draw: drawParkedShip, box: [-24, -34, 48, 40] });
  if (boat && !boat.boarded && boat.x != null)
    list.push({ x: boat.x, y: boat.y, draw: drawParkedBoat, box: [-12, -24, 24, 32] });
  if (H && H.map && !H.riding) list.push({ x: H.map.x, y: H.map.y, draw: () => drawParkedHorse(), box: [-20, -32, 40, 36] });
  const flying = !!(ship && ship.boarded),
    me = { x: w.x, y: w.y, draw: () => drawWalker(), box: [-22, -42, 44, 50] };
  if (!flying) list.push(me);
  list.sort((a, b) => a.y - b.y);
  for (const F of list) {
    F.draw();
    if (F === me ? !w.camping : !zOff(W / 2 + F.x - w.x, PY + F.y - w.y, 40)) coverFigure(F);
  }
  if (flying) drawWalker(); /* above everything */
}
// #endregion
