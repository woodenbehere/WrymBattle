/* ---------- v3.36: text size settings ---------- */
const TXT_KEYS = ['cmd', 'info', 'dlg', 'msg', 'sheet'],
  TXT_SIZES = [
    [0.85, 'S'],
    [1, 'M'],
    [1.25, 'L'],
    [1.5, 'XL'],
  ];
const TXT_INFO = {
  cmd: ['Battle and command menus', 'Fight, Magic and Skill lists, the action rings and the menu panel.'],
  info: ['Battle info', 'Spell names, targeting prompts and the Victory and Defeat cards.'],
  dlg: ['Speech', 'What people say in the blue dialogue box.'],
  msg: ['Messages', 'Short notes that pop up at the bottom or top of the game.'],
  sheet: ['Menu screens', 'Party, Journal, Quests, Options, shops and Save & Load.'],
};
const TXT = { cmd: 1, info: 1, dlg: 1, msg: 1, sheet: 1 };
try {
  Object.assign(TXT, JSON.parse(localStorage.getItem('ew-text') || '{}'));
} catch (e) {
  errNote(e, 22);
}
function applyText() {
  for (const k of TXT_KEYS) {
    if (!TXT_SIZES.some(z => z[0] === TXT[k])) TXT[k] = 1;
    document.documentElement.style.setProperty('--t-' + k, TXT[k]);
  }
  try {
    localStorage.setItem('ew-text', JSON.stringify(TXT));
  } catch (e) {
    errNote(e, 23);
  }
  if (TUI && TUI.ring && TUI.ring.kind === 'hero') touchSync();
}
applyText();
