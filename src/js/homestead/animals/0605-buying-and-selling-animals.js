/* Buying and selling animals, and running the rabbitry and the aviary. The Homestead sheet (0610, 0630), the rabbitry
   and aviary signs (1790, 1860) and the ledger's Manage panel (1870) all call these, so the rules (the room in the
   coop or barn, buying back at 60%, recording to the homestead's books) are the same wherever you do it. They were
   written separately in each until v3.260, and had drifted apart (only some recorded to the books). */
// #region coop and barn animals
/* room left for one more of kind k in its coop or barn */
function animalRoom(k) {
  const a = ANIMALS[k];
  return (a.home === 'coop' ? COOP_CAP : BARN_CAP) - (farm().animals[k] || 0);
}
/* buy up to n of kind k (as many as fit and you can pay for); returns how many were bought */
function buyAnimals(k, n) {
  const F = farm(),
    a = ANIMALS[k],
    q = Math.min(n || 1, animalRoom(k));
  if (q < 1 || S.gil < a.cost * q) return 0;
  S.gil -= a.cost * q;
  finRec('ani', a.cost * q);
  F.animals[k] = (F.animals[k] || 0) + q;
  if (k === 'chicken' && IM && IM.id === 'coop') NPCS = MAPS.coop.npcs;
  if (k !== 'chicken' && IM && IM.id === 'barn') NPCS = MAPS.barn.npcs;
  if (IM && IM.id === 'farm') NPCS = MAPS.farm.npcs;
  return q;
}
/* sell up to n of kind k back to Bobby at 60% of the price; returns [how many, gold received] */
function sellAnimals(k, n) {
  const F = farm(),
    a = ANIMALS[k],
    q = Math.min(n || 1, F.animals[k] || 0);
  if (q < 1) return [0, 0];
  F.animals[k] -= q;
  const g = Math.round(a.cost * 0.6) * q;
  S.gil += g;
  finRec('aniSell', g);
  F.earned = (F.earned || 0) + g;
  if (IM && IM.id === 'farm') NPCS = MAPS.farm.npcs;
  return [q, g];
}
// #endregion
// #region the rabbitry and the aviary: breeding pairs, breeders kept, sending extras
/* kind is 'rab' or 'harp' */
const pairPen = kind =>
  kind === 'rab'
    ? { R: rabbits(), pair: RAB_PAIR, cap: RAB_CAP, keepMax: RAB_KEEP_MAX, map: 'rabbitry' }
    : { R: harpies(), pair: HARP_PAIR, cap: HARP_CAP, keepMax: HARP_KEEP_MAX, map: 'aviary' };
/* buy a breeding pair, if there's room for two more and you can pay; true if bought */
function buyPair(kind) {
  const P = pairPen(kind);
  if (S.gil < P.pair || P.R.n >= P.cap - 1) return false;
  S.gil -= P.pair;
  P.R.n += 2;
  finRec('ani', P.pair);
  if (IM && IM.id === P.map) NPCS = MAPS[P.map].npcs;
  saveGame();
  return true;
}
/* how many breeders stay (2 at least); returns the new number */
function setBreeders(kind, n) {
  const P = pairPen(kind);
  P.R.keep = Math.max(2, Math.min(P.keepMax, n));
  return P.R.keep;
}
/* send the extras over the breeders to the larder each morning, or not; returns the new setting */
function toggleSending(kind) {
  const P = pairPen(kind);
  P.R.auto = !P.R.auto;
  return P.R.auto;
}
// #endregion
