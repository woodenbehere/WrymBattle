/* v3.133: the farm and towns can zoom out too (touch magnifier); there the scene is drawn 1:1 into the bigger canvas */
function czZoomable() {
  /* rooms that are drawn their own way never use the zoom-out: the street scenes (v3.217), painted isometric rooms and
     dungeons (v3.192, v3.197, v3.198), the airship decks (v3.190) and the inns (v3.184) */
  if (stActive()) return false;
  if (
    IM &&
    (IM.inn ||
      (S &&
        S.scene === 'castle' &&
        (IM.isoHome ||
          IM.iso ||
          IM.isoShip ||
          IM.isoBig ||
          IM.dungeon ||
          IM.id === 'ship_top' ||
          IM.id === 'ship_below')))
  )
    return false;
  return czPlace();
}
/* the places that can zoom out at all: the farm and its buildings, Ironhold, the towns and the diners */
function czPlace() {
  return (
    S &&
    S.scene === 'castle' &&
    IM &&
    !IM.ship &&
    (IM.id === 'farm' ||
      (IM.parent === 'farm' && czMax() > 1.05) /* v3.153.1: the greenhouse, barn and other homestead buildings */ ||
      IM.id === 'ironhold' ||
      !!TOWNS[IM.id] ||
      !!(typeof DINER_TOWNS !== 'undefined' && DINER_TOWNS[IM.id]))
  );
}
function czMax() {
  return Math.max(1, Math.min((CW * CT) / W, (CH * CT) / H));
}
function czActive() {
  return (S.zoom || 1) > 1 && czZoomable();
}
function zWorld() {
  const Z = S.zoom || 1;
  if (czActive()) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    return;
  }
  if (Z > 1 && S.scene === 'map') ctx.setTransform(1, 0, 0, 1, ((Z - 1) * W) / 2, ((Z - 1) * H) / 2);
  else ctx.setTransform(Z, 0, 0, Z, 0, 0);
}
