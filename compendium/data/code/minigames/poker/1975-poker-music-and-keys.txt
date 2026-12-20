/* poker night: its own music while a hand is on, and Escape leaves the table (split out of the chess clock file) */
hook(
  'sndPick',
  'v3.169: poker night plays the campfire tune',
  sp9 =>
    function () {
      if (S && S.pkOn) return 'camp';
      return sp9();
    }
);
window.addEventListener(
  'keydown',
  e => {
    if (!PK) return;
    if (e.code === 'Escape') PK.wrap.querySelector('.pkx').click();
    e.stopImmediatePropagation();
  },
  true
);
window.addEventListener(
  'keyup',
  e => {
    if (PK) e.stopImmediatePropagation();
  },
  true
);
