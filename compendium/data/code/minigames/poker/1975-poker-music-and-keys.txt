/* poker night: its own music while a hand is on, and Escape leaves the table (split out of the chess clock file) */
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
