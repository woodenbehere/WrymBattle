/* ================= v3.239: the look of the menus — Options › Display › Menu theme. Pick a color theme (or your own colors) and the
   fonts for titles and text. Saved on this device. ================= */
// #region THEMES: see ../data/1659-themes.js
/* THEMES: see ../data/1659-themes.js */
const THEME_FONTS = {
  pixel: { n: 'Pixel', d: '"Silkscreen","Courier New",monospace', b: '"VT323","Courier New",monospace' },
  story: { n: 'Storybook', d: 'Georgia,"Times New Roman",serif', b: 'Georgia,"Times New Roman",serif' },
  round: {
    n: 'Rounded',
    d: '"Trebuchet MS","Segoe UI",system-ui,sans-serif',
    b: '"Trebuchet MS","Segoe UI",system-ui,sans-serif',
  },
  hand: {
    n: 'Handwritten',
    d: '"Comic Sans MS","Chalkboard SE","Comic Neue",cursive',
    b: '"Comic Sans MS","Chalkboard SE","Comic Neue",cursive',
  },
  clean: {
    n: 'Clean',
    d: 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',
    b: 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',
  },
  type: { n: 'Typewriter', d: '"Courier New",Courier,monospace', b: '"Courier New",Courier,monospace' },
};
const themeGet = () => {
  try {
    return JSON.parse(localStorage.getItem('dddTheme') || '{}');
  } catch (e) {
    return {};
  }
};
function themeSave(T) {
  try {
    localStorage.setItem('dddTheme', JSON.stringify(T));
  } catch (e) {
    errNote(e, 'theme:save');
  }
  themeApply();
}
function themeApply() {
  const T = themeGet(),
    P = THEMES[T.preset] || THEMES.classic,
    v = Object.assign({}, P.v),
    R = document.documentElement.style;
  if (T.accent) v.gold = T.accent;
  if (T.panel) {
    v.panel = T.panel;
    v.panel2 = pShade(T.panel, P.light ? -0.04 : 0.08);
    v.bg = pShade(T.panel, P.light ? -0.08 : -0.35);
  }
  if (T.text) {
    v.text = T.text;
    v.muted = pShade(T.text, P.light ? 0.3 : -0.35);
  }
  if (T.border) {
    v.line = T.border;
    v.lineHi = pShade(T.border, 0.35);
  }
  for (const [k, c] of [
    ['bg', '--bg'],
    ['panel', '--panel'],
    ['panel2', '--panel-2'],
    ['line', '--line'],
    ['lineHi', '--line-hi'],
    ['text', '--text'],
    ['muted', '--muted'],
    ['gold', '--gold'],
  ])
    R.setProperty(c, v[k]);
  const lt = !!P.light && !T.panel;
  R.setProperty('color-scheme', lt ? 'light' : 'dark');
  document.documentElement.classList.toggle('themeLight', lt);
  const fd = THEME_FONTS[T.fd] || THEME_FONTS.pixel,
    fb = THEME_FONTS[T.fb] || THEME_FONTS.pixel;
  R.setProperty('--f-display', fd.d);
  R.setProperty('--f-body', fb.b);
  document.documentElement.classList.toggle('themeSmallFont', T.fb && T.fb !== 'pixel');
}
themeApply();
hook(
  'drawOptions',
  'v3.239: the look of the menus',
  dO =>
    function () {
      dO();
      if (oTab !== 'display') return;
      const card = $('optCard'),
        T = themeGet(),
        cur = T.preset || 'classic',
        P = THEMES[cur];
      const sw = Object.entries(THEMES)
        .map(
          ([k, t]) =>
            `<button type="button" class="thsw${k === cur ? ' on' : ''}" data-th="${k}" title="${t.n}" style="background:${t.v.panel2};border-color:${t.v.lineHi};color:${t.v.text}"><span style="background:${t.v.gold}"></span>${t.n}</button>`
        )
        .join('');
      const col = (k, lab, def) =>
        `<label class="thcol">${lab}<input type="color" data-thc="${k}" value="${T[k] || def}"></label>`;
      const fseg = (k, cur2) =>
        `<div class="thfonts">${Object.entries(THEME_FONTS)
          .map(
            ([fk, f]) =>
              `<button type="button" class="thf${(cur2 || 'pixel') === fk ? ' on' : ''}" data-thf="${k}:${fk}" style="font-family:${k === 'fd' ? f.d : f.b}">${f.n}</button>`
          )
          .join('')}</div>`;
      card.insertAdjacentHTML(
        'beforeend',
        `<p class="lab">Menu theme</p><div class="thgrid">${sw}</div>` +
          optRow(
            'Your own colors',
            'Fine-tune the chosen theme. Reset to go back to its colors.',
            `<div class="thcols">${col('accent', 'Accent', P.v.gold)}${col('panel', 'Panels', P.v.panel)}${col('text', 'Text', P.v.text)}${col('border', 'Borders', P.v.line)}</div>`
          ) +
          optRow('Title font', 'Headings, buttons and labels.', fseg('fd', T.fd)) +
          optRow('Text font', 'Messages, menus and descriptions.', fseg('fb', T.fb)) +
          optRow(
            'Reset the look',
            'Back to the classic colors and pixel fonts.',
            '<button type="button" class="btn sm" data-threset="1">Reset</button>'
          )
      );
    }
);
optOv.addEventListener(
  'click',
  e => {
    const t = e.target.closest('[data-th],[data-thf],[data-threset]');
    if (!t) return;
    e.stopPropagation();
    const T = themeGet();
    if (t.dataset.th) {
      T.preset = t.dataset.th;
      delete T.accent;
      delete T.panel;
      delete T.text;
      delete T.border;
    }
    if (t.dataset.thf) {
      const [k, f] = t.dataset.thf.split(':');
      T[k] = f;
    }
    if (t.dataset.threset) {
      for (const k of Object.keys(T)) delete T[k];
    }
    themeSave(T);
    const sc = $('optCard').scrollTop;
    drawOptions();
    $('optCard').scrollTop = sc;
  },
  true
);
optOv.addEventListener('input', e => {
  const i = e.target.closest('[data-thc]');
  if (!i) return;
  const T = themeGet();
  T[i.dataset.thc] = i.value;
  themeSave(T);
});
{
  const st = document.createElement('style');
  st.textContent = `.thgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px;margin:4px 0 10px}
.thsw{display:flex;align-items:center;gap:6px;border:2px solid;border-radius:6px;padding:6px 8px;font:inherit;font-size:.8em;cursor:pointer;text-align:left}.thsw span{width:14px;height:14px;border-radius:50%;flex:none;border:1px solid rgba(0,0,0,.35)}
.thsw.on{outline:2px solid var(--gold);outline-offset:1px}.thcols{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}.thcol{display:flex;flex-direction:column;align-items:center;font-size:.72em;gap:2px}
.thcol input{width:40px;height:30px;padding:0;border:1px solid var(--line);border-radius:4px;background:none}.thfonts{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end;max-width:60%}
.thf{background:var(--panel-2);color:var(--text);border:1px solid var(--line);border-radius:5px;padding:4px 8px;font-size:.85em;cursor:pointer}.thf.on{border-color:var(--gold);color:var(--gold)}
html.themeSmallFont body{font-size:17px}html.themeLight .sheet,html.themeLight .opts{color:var(--text)}`;
  document.head.appendChild(st);
}
// #endregion
