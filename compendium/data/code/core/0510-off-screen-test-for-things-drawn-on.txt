/* v3.129.2: off-screen test for things drawn on the world map; the zoomed-out full view shows more of the world */
function zOff(x, y, m) {
  const zo = S.scene === 'map' ? ((S.zoom || 1) - 1) / 2 : 0;
  return x < -m - W * zo || x > W + m + W * zo || y < -m - H * zo || y > H + m + H * zo;
}
function zOver() {
  const Z = S.zoom || 1;
  ctx.setTransform(Z, 0, 0, Z, 0, 0);
}
const ZOOMS = [2, 3, 1.5];
let zIx = 0;
const bigZ = document.createElement('button');
bigZ.type = 'button';
bigZ.className = 'btn sm bigx bigz';
bigZ.hidden = true;
stage.appendChild(bigZ);
bigZ.onclick = () => {
  zIx = (zIx + 1) % ZOOMS.length;
  setZoom(ZOOMS[zIx]);
  bigZ.textContent = `View ${ZOOMS[zIx]}×`;
};
function setBig(on) {
  document.body.classList.toggle('bigmap', on);
  bigX.hidden = !on;
  bigZ.hidden = !on;
  setZoom(on ? ZOOMS[zIx] : 1);
  bigZ.textContent = `View ${ZOOMS[zIx]}×`;
  if (on)
    say(
      'Full view: the map zooms out so you can see much more of the world. Tap View to change how far, and ✕ Menu (or Esc) to bring the menus back.'
    );
  renderMenu();
}
bigX.onclick = () => setBig(false);
addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('bigmap')) setBig(false);
});
hook(
  'mapCmd',
  'v3.4: v3.129.2: off-screen test for things drawn on the…',
  mc1 =>
    function (a) {
      if (a === 'big') return setBig(true);
      return mc1(a);
    }
);
