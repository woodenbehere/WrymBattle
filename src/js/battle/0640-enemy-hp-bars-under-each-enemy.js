/* ---------- v3.44: enemy HP bars under each enemy ---------- */
const fBars = document.createElement('div');
fBars.id = 'fbars';
stage.appendChild(fBars);
function foeBarsFrame() {
  const on = S && S.scene === 'battle' && !S.over;
  fBars.hidden = !on;
  if (!on) return;
  const L = S.foes.filter(f => !f.gone && f.kind !== 'wyrm' && MON[f.kind]);
  if (fBars.childElementCount !== L.length || fBars.dataset.k !== L.map(f => f.label).join('|')) {
    fBars.dataset.k = L.map(f => f.label).join('|');
    fBars.innerHTML = L.map(
      f =>
        `<div class="fb"><small>${esc(f.label)}</small><span class="fh"><i></i></span>${f.maxmp ? '<span class="fm"><i></i></span>' : ''}</div>`
    ).join('');
  }
  L.forEach((f, i) => {
    const el = fBars.children[i],
      m = MON[f.kind],
      w = Math.max(22, Math.min(64, m.w * f.s * 0.8));
    el.hidden = !!f.dead;
    el.style.left = ((f.ax + (f.dx || 0)) / W) * 100 + '%';
    el.style.top = (Math.min(f.by + 2, H - 9) / H) * 100 + '%';
    el.style.width = (w / W) * 100 + '%';
    el.querySelector('.fh i').style.width = Math.max(0, (f.hp / f.max) * 100) + '%';
    const mp = el.querySelector('.fm i');
    if (mp) mp.style.width = Math.max(0, ((f.mp || 0) / f.maxmp) * 100) + '%';
  });
}
{
  const ff = () => {
    try {
      foeBarsFrame();
    } catch (e) {
      errNote(e, 37);
    }
    requestAnimationFrame(ff);
  };
  requestAnimationFrame(ff);
}
