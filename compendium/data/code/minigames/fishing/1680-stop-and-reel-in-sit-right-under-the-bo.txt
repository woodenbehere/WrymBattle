/* v3.78: Stop and Reel in sit right under the boat */
function fishReelIn() {
  const F = S.fishing;
  if (!F || ['aim', 'fight', 'treasure', 'land'].includes(F.state)) return;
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
  syncFishBtns();
}
const fishBox = document.createElement('div');
fishBox.id = 'fishBtns';
fishBox.innerHTML =
  '<button type="button" id="fishX">✕ Stop fishing</button><button type="button" id="fishR">⤒ Reel in</button>';
stage.appendChild(fishBox);
$('fishX').addEventListener('pointerdown', e => {
  e.stopPropagation();
  e.preventDefault();
  if (S.scene === 'fish') stopFishing();
});
$('fishR').addEventListener('pointerdown', e => {
  e.stopPropagation();
  e.preventDefault();
  if (S.scene === 'fish') fishReelIn();
});
let fishPos = '';
function syncFishBtns() {
  if (S.scene !== 'fish') return;
  const F = S.fishing,
    r = cv.getBoundingClientRect(),
    sr = stage.getBoundingClientRect(),
    k = r.width / W;
  const pos = Math.round(r.left - sr.left + 226 * k) + ',' + Math.round(r.top - sr.top + 52 * (r.height / H));
  if (pos !== fishPos) {
    fishPos = pos;
    const [x, y] = pos.split(',');
    fishBox.style.left = x + 'px';
    fishBox.style.top = y + 'px';
  }
  const can = F && !['aim', 'fight', 'treasure', 'land'].includes(F.state);
  if ($('fishR').disabled === can) $('fishR').disabled = !can;
}
every(150, syncFishBtns, 'fishing buttons');
addEventListener('resize', () => {
  fishPos = '';
  syncFishBtns();
});
