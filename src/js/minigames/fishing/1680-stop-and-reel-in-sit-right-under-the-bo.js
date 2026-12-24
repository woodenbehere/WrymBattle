/* v3.276: everything fishing shows over or under the water — one message line, the buttons and one catch card.
   (v3.78 to v3.275 kept two buttons under the boat, and messages, banners and hints each had a place of their own.) */
// #region what to say
/* a short message for the line, shown for a moment in place of the hint */
function fishTip(m, secs = 2.6) {
  const F = S.fishing;
  if (F) F.tip = { m, until: F.t + secs };
}
const fishLeft = F => {
  const n = F.fish.length,
    ch = F.chest && !F.chest.got;
  return [n ? `${n} fish` : '', ch ? '1 chest' : ''].filter(Boolean).join(', ') || 'no more fish';
};
/* what to do now, in one line */
function fishHint(F) {
  const M = F.mg,
    T = M && M.tr;
  switch (F.state) {
    case 'aim':
      return `Tap the water to cast · ${fishLeft(F)}`;
    case 'cast':
      return 'Casting…';
    case 'lure':
      return F.fish.some(f => f.state === 'nibble') ? 'A nibble! Keep still…' : 'Hold to reel, let go to sink';
    case 'bite':
      return 'A bite! Tap now!';
    case 'fight':
      if (M && M.done) return 'Got it! Reeling it in…';
      if (M && M.tgt === 'chest') return 'Tap anywhere to go back to the fish';
      if (T && T.on && !T.got) return 'A chest! Tap it to swing the ring over';
      return !M || M.t < 5 ? 'Hold to raise the ring, let go to sink it' : 'Keep the fish in the ring';
    case 'treasure':
      return 'Something heavy! Hold to haul it up';
    case 'land':
      return `In the basket: ${fbasket().length} fish`;
    default:
      return 'That’s all the fish here';
  }
}
/* what a chest gave: note what you had, then compare */
const fishSnap = () => ({ g: S.gil, i: { ...S.items }, b: { ...S.bag } });
function fishLoot(was) {
  const out = S.gil > was.g ? [fmtG(S.gil - was.g)] : [];
  for (const [now, old, T] of [
    [S.items, was.i, ITEMS],
    [S.bag, was.b, GEAR],
  ])
    for (const k in now) {
      const n = now[k] - (old[k] || 0);
      if (n > 0 && T[k]) out.push(T[k].name + (n > 1 ? ' ×' + n : ''));
    }
  return out.join(' + ');
}
// #endregion
// #region the buttons
/* pull the lure straight back, to cast somewhere else */
const fishOut = F => ['cast', 'lure', 'bite'].includes(F.state);
function fishReelIn() {
  const F = S.fishing;
  if (!F || !fishOut(F)) return;
  for (const f of F.fish)
    if (f.state !== 'swim') {
      f.state = 'swim';
      f.cool = 1;
    }
  F.state = 'aim';
  F.reel = false;
  F.lx = FTIP.x;
  F.ly = FTIP.y;
  say('You reel the line straight in.');
  renderMenu();
}
const fishHud = document.createElement('div');
fishHud.id = 'fishHud';
fishHud.hidden = true;
fishHud.innerHTML =
  '<div id="fishLine" role="status"></div><div id="fishBtns"><button type="button" id="fishX" aria-label="Stop fishing">✕<span> Leave</span></button><button type="button" id="fishR">⤒ Recast</button><button type="button" id="fishGo"></button></div>';
document.body.appendChild(fishHud);
const fishCard = document.createElement('div');
fishCard.id = 'fishCard';
fishCard.hidden = true;
stage.appendChild(fishCard);
for (const [id, go] of [
  ['fishX', () => stopFishing()],
  ['fishR', () => fishReelIn()],
  ['fishGo', () => fishGo()],
])
  $(id).addEventListener('pointerdown', e => {
    e.stopPropagation();
    e.preventDefault();
    if (S.scene === 'fish') go();
  });
/* the big button: the same as pressing on the water, and "Cast again" does both steps at once */
function fishGo() {
  const F = S.fishing;
  if (!F) return;
  fishPress();
  if (F.state === 'land' && F.landT === 0) {
    fishUpdate(0);
    if (F.state === 'aim') fishPress();
  }
}
function fishGoLabel(F) {
  if (F.state === 'fight') return F.mg && F.mg.done ? 'Got it!' : 'Hold to raise';
  if (F.state === 'land') return F.fish.length || (F.chest && !F.chest.got) ? 'Cast again' : 'Go on';
  return (
    { aim: 'Cast', cast: 'Casting…', lure: 'Hold to reel', bite: 'Hook!', treasure: 'Hold to haul' }[F.state] ||
    'Back to the map'
  );
}
// #endregion
// #region the catch card, and the trip at the end
/* a picture for the card, at the scene's own detail */
function fishCardPic(L) {
  const k = 6,
    p = document.createElement('canvas');
  p.width = 46 * k;
  p.height = 22 * k;
  const c = p.getContext('2d');
  c.scale(k, k);
  c.imageSmoothingEnabled = false;
  if (L.chest) c.drawImage(hrEnsure(fishChestSpr()), 11, 1.5, 24, 18.5);
  else {
    const sp = L.fish.sp;
    fishDraw(c, L.fish, sp.sword ? 17 : 24, 11.5, 1, (sp.sword || sp.round ? 20 : 26) + Math.min(4, L.fish.len / 10));
  }
  return p;
}
function drawFishCard(F) {
  fishCard.style.setProperty('--fit', 1);
  const L = F.landing;
  if (L) {
    const tags = L.chest
      ? ''
      : [
          L.first ? '<b class="new">New kind!</b>' : L.rec ? '<b class="rec">Record!</b>' : '',
          L.per ? '<b class="per">Perfect!</b>' : '',
        ]
          .filter(Boolean)
          .join(' · ');
    fishCard.innerHTML =
      `<p class="nm">${L.chest ? 'Treasure!' : `${esc(L.fish.sp.name)} · ${L.fish.size} cm`}</p>` +
      (tags ? `<p>${tags}</p>` : '') +
      L.loot.map(t => `<p>${L.chest ? '' : 'Chest: '}${esc(t)}</p>`).join('') +
      (L.chest && /Equip it/.test(L.msg) ? '<p class="go">equip it from the Party menu</p>' : '') +
      '<p class="go">tap to go on</p>';
    fishCard.prepend(fishCardPic(L));
    return;
  }
  /* one row a kind, with the biggest of each */
  const kinds = new Map();
  for (const t of F.trip) {
    const k = kinds.get(t.sp.id) || { n: 0, best: 0, name: t.sp.name, first: false };
    k.n++;
    k.best = Math.max(k.best, t.size);
    k.first = k.first || t.first;
    kinds.set(t.sp.id, k);
  }
  fishCard.innerHTML =
    `<p class="nm">${F.trip.length ? `You caught ${F.trip.length} fish` : 'All done here'}</p><ul>` +
    [...kinds.values()]
      .map(
        k =>
          `<li><span>${esc(k.name)}${k.n > 1 ? ' ×' + k.n : ''}${k.first ? ' <b class="new">new</b>' : ''}</span><span>${k.best} cm</span></li>`
      )
      .join('') +
    (F.loot.length
      ? `<li><span class="per">${F.loot.length > 1 ? F.loot.length + ' chests' : 'Chest'}</span><span>${esc(fishLoot(F.had))}</span></li>`
      : '') +
    '</ul><p class="go">tap to go back to the map</p>';
  /* a long list on a small screen: a little smaller until it fits */
  for (let k = 1; k > 0.6 && fishCard.scrollHeight > fishCard.clientHeight + 1; k -= 0.06)
    fishCard.style.setProperty('--fit', k - 0.06);
}
// #endregion
// #region keeping it all in step with the scene
/* Upright on a phone there is room under the picture: the line and big buttons go there. Otherwise the line sits in the
   sky at the left, Leave beside the pause button and Recast under the boat, and you press on the water itself. */
let fishWas = '',
  fishCardOf = null;
function syncFishHud() {
  const F = S.scene === 'fish' && S.fishing,
    on = !!F && !S.paused;
  if (fishHud.hidden === on) fishHud.hidden = !on;
  const card = F && (F.landing || (F.state === 'done' && F));
  if (card !== fishCardOf) {
    fishCardOf = card;
    fishCard.hidden = !card;
    if (card) drawFishCard(F);
  }
  if (!on) return;
  const r = cv.getBoundingClientRect(),
    up = document.body.classList.contains('touchui') && innerHeight - r.bottom >= 116,
    msg = F.tip && F.t < F.tip.until && F.state !== 'bite' ? F.tip.m : fishHint(F),
    go = fishGoLabel(F),
    idle = F.state === 'cast' || go === 'Got it!',
    out = fishOut(F),
    pz = tPause.getBoundingClientRect(),
    now = [msg, go, idle, out, up, r.left, r.top, r.width, r.height, pz.left].join('|');
  if (now === fishWas) return;
  fishWas = now;
  fishHud.classList.toggle('up', up);
  fishHud.style.left = r.left + 'px';
  fishHud.style.top = (up ? r.bottom : r.top) + 'px';
  fishHud.style.width = r.width + 'px';
  fishHud.style.setProperty('--x', (pz.width ? r.right - pz.left : 0) + 8 + 'px');
  fishHud.style.setProperty('--boat', (r.height * 54) / H + 'px');
  $('fishLine').textContent = msg;
  $('fishLine').classList.toggle('now', F.state === 'bite');
  $('fishGo').textContent = go;
  $('fishGo').disabled = idle;
  $('fishGo').classList.toggle('now', F.state === 'bite');
  $('fishR').hidden = !out;
}
every(100, syncFishHud, 'fishing messages and buttons');
addEventListener('resize', syncFishHud);
// #endregion
