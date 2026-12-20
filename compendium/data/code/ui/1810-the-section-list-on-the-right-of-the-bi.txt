/* v3.147: the section list on the right of the big menus (Journal, Homestead, Options, Diners...) folds away so the page gets the full width */
{
  let SM = {};
  try {
    SM = JSON.parse(localStorage.getItem('sideMin') || '{}');
  } catch (_) {
    errNote(_, 78);
  }
  document.querySelectorAll('.card.ffj').forEach((card, i) => {
    const side = card.querySelector('.ffm-side');
    if (!side) return;
    const key = (card.closest('.sheet') || {}).id || 'ffj' + i;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ffj-fold';
    const sync = () => {
      const m = !!SM[key];
      card.classList.toggle('side-min', m);
      b.textContent = m ? '☰' : 'Hide ›';
      b.setAttribute('aria-expanded', String(!m));
      b.setAttribute('aria-label', m ? 'Show the section list' : 'Hide the section list');
      b.title = m ? 'Show sections (or swipe to switch)' : 'Hide sections';
    };
    b.addEventListener('click', e => {
      e.stopPropagation();
      SM[key] = !SM[key];
      try {
        localStorage.setItem('sideMin', JSON.stringify(SM));
      } catch (_) {
        errNote(_, 79);
      }
      sync();
    });
    side.prepend(b);
    sync();
  });
}

