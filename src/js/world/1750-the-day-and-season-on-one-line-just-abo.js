/* v3.137.2: the day and season on one line, just above the sky window */
const skyDay = document.createElement('div');
skyDay.id = 'skyDay';
skyDay.setAttribute('aria-live', 'off');
stage.appendChild(skyDay);
let skyDayT = 0,
  skyDayK = '';
hook(
  'drawSkyHud',
  'v3.136: v3.137.2: the day and season on one line, just…',
  dsh =>
    function () {
      dsh();
      skyDayT = performance.now();
      try {
        const r = FRAME.cv || cv.getBoundingClientRect(),
          sr = FRAME.stage || stage.getBoundingClientRect(),
          k = r.width / W,
          d = S.flags.day || 1,
          sw = snowWord(seasonState()),
          txt = `<b>Day ${d}</b> · ${season()} ${((d - 1) % 45) + 1}/45 · Year ${Math.floor((d - 1) / 180) + 1}${sw ? ' · ' + sw : ''}`,
          key = txt + k.toFixed(2) + r.left + r.top;
        if (key !== skyDayK) {
          skyDayK = key;
          skyDay.innerHTML = txt;
          skyDay.style.left = Math.round(r.left - sr.left + 4 * k) + 'px';
          skyDay.style.top = Math.round(r.top - sr.top + 3 * k) + 'px';
          skyDay.style.height = Math.round(8.5 * k) + 'px';
          skyDay.style.fontSize = Math.max(9, Math.round(5.2 * k)) + 'px';
          /* where messages at the top may start, so this line never covers them (v3.279) */
          stage.style.setProperty('--under', Math.round(r.top - sr.top + 11.5 * k) + 5 + 'px');
        }
        skyDay.classList.toggle('on', !FRAME.sheet && !S.over);
      } catch (e) {
        errNote(e, 74);
      }
    }
);
every(
  250,
  () => {
    if (performance.now() - skyDayT > 300) skyDay.classList.remove('on');
  },
  'sky day line'
);
