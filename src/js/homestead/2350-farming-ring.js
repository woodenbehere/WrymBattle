/* ================= v3.201: Farming ring — everything from the Homestead book and the field work, in nested action rings ================= */
const FRM = { stack: [] };
function frmTab(tab) {
  const keep = fTab;
  fTab = tab;
  drawFarm();
  const rows = [...$('fList').querySelectorAll('.srow')].map(r => {
    const b = r.querySelector('.sinfo b'),
      sp = r.querySelector('.sinfo span');
    return {
      name: b ? b.textContent.trim() : '',
      info: sp ? sp.textContent.trim() : '',
      btns: [...r.querySelectorAll('button')].map(x => ({
        label: x.textContent.trim(),
        dis: x.disabled,
        attrs: [...x.attributes].filter(a => a.name.startsWith('data-')).map(a => [a.name, a.value]),
      })),
      own: !!r.querySelector('.own'),
    };
  });
  fTab = keep;
  return rows;
}
function frmTabs() {
  drawFarm();
  return [...$('fTabs').querySelectorAll('[data-ft]')].map(b => [b.dataset.ft, b.textContent.trim()]);
}
function frmPress(tab, attrs) {
  const keep = fTab;
  fTab = tab;
  drawFarm();
  const sel = attrs.map(([k, v]) => `[${k}="${CSS.escape(v)}"]`).join('');
  const b = $('fList').querySelector('button' + sel);
  fNote = '';
  if (b && !b.disabled) b.click();
  fTab = keep;
  const msg = fNote;
  fNote = '';
  if (msg) say(msg);
  return !!b;
}
function frmOpen(title, items, hint) {
  const p = TUI.lastSys || { x: innerWidth * 0.75, y: innerHeight / 2 };
  closeRing();
  TUI.ring = { kind: 'sys', x: p.x, y: p.y, sub: 'farm' };
  tRing.className = '';
  const back =
    FRM.stack.length > 1
      ? {
          label: '‹ Back',
          cls: 'sys',
          go: () => {
            FRM.stack.pop();
            frmRefresh();
          },
        }
      : {
          label: '‹ Back',
          cls: 'sys',
          go: () => {
            FRM.stack = [];
            openSysRing(p.x, p.y);
          },
        };
  layRing(p.x, p.y, items.concat([back]), false);
  const t = document.createElement('div');
  t.className = 'thint';
  t.textContent = `${title} · ${fmtG(S.gil)}` + (hint ? ` · ${hint}` : '');
  tRing.appendChild(t);
}
// #region top level
/* top level */
function frmRoot(field) {
  FRM.stack = [];
  const show = () => {
    const L = [];
    if (field.length) L.push({ label: 'Field work', go: () => frmGo(() => frmField(field)) });
    L.push(
      { label: 'Buy', go: () => frmGo(frmBuy) },
      { label: 'Build', go: () => frmGo(() => frmRows('build', 'Build')) },
      { label: 'Sell', go: () => frmGo(() => frmRows('sell', 'Sell')) },
      {
        label: 'Homestead book',
        cls: 'sys',
        go: () => {
          FRM.stack = [];
          openFarm();
        },
      }
    );
    frmOpen('Farming', L, seasonText());
  };
  FRM.stack.push(show);
  show();
}
function frmGo(fn) {
  FRM.stack.push(fn);
  fn();
}
function frmRefresh() {
  const f = FRM.stack[FRM.stack.length - 1];
  if (f) f();
}
function frmField(field) {
  frmOpen(
    'Field work',
    field.map(o => ({
      label: o.label + (o.right ? ` (${o.right})` : ''),
      go: () => {
        FRM.stack = [];
        o.go();
      },
    })),
    'stand on a plot for its own actions'
  );
}
function frmBuy() {
  const tabs = frmTabs().filter(([k]) => !['build', 'sell'].includes(k));
  frmOpen(
    'Buy',
    tabs.map(([k, n]) => ({ label: n, go: () => frmGo(k === 'seeds' ? frmSeasons : () => frmRows(k, n)) }))
  );
}
// #endregion
// #region seeds sorted by season
/* seeds sorted by season */
function frmSeasons() {
  const rows = frmTab('seeds').filter(r => r.name),
    se = season(),
    by = {};
  for (const r of rows) {
    const k = (r.info.match(/^(Spring|Summer|Fall|Winter)/) || [])[1] || 'Other';
    (by[k] = by[k] || []).push(r);
  }
  const order = SEASONS.filter(k => by[k]).concat(by.Other ? ['Other'] : []);
  frmOpen(
    'Seeds',
    order.map(k => ({
      label: `${k}${k === se ? ' (now)' : ''} · ${by[k].length}`,
      go: () =>
        frmGo(() =>
          frmRows(
            'seeds',
            `${k} seeds`,
            r =>
              (r.info.match(/^(Spring|Summer|Fall|Winter)/) || [])[1] === k ||
              (k === 'Other' && !/^(Spring|Summer|Fall|Winter)/.test(r.info))
          )
        ),
    })),
    farm().built.greenhouse ? 'out-of-season seeds grow in the greenhouse' : 'only this season’s seeds sprout outdoors'
  );
}
function frmRows(tab, title, flt) {
  const rows = frmTab(tab).filter(r => r.name && (!flt || flt(r)));
  const items = rows.map(r => {
    if (r.own)
      return {
        label: `✓ ${r.name}`,
        go: () => {
          say(`${r.name}: built. ${r.info}`);
          frmRefresh();
        },
      };
    const live = r.btns.filter(b => !b.dis);
    return {
      label: r.name + (r.btns.length === 1 ? ` · ${r.btns[0].label}` : ''),
      go: () => {
        if (r.btns.length === 1) {
          const b = r.btns[0];
          if (b.dis) {
            say(
              `${r.name}: ${/G\b/.test(b.label) && S.gil < parseInt(b.label.replace(/[^0-9]/g, '')) ? 'not enough gold' : 'not available right now'}. ${r.info}`
            );
            return frmRefresh();
          }
          if (tab === 'build')
            return frmGo(() =>
              frmOpen(
                r.name,
                [
                  {
                    label: `Build · ${b.label}`,
                    go: () => {
                      frmPress(tab, b.attrs);
                      FRM.stack.pop();
                      frmRefresh();
                    },
                  },
                ],
                r.info.slice(0, 140)
              )
            );
          frmPress(tab, b.attrs);
          return frmRefresh();
        }
        frmGo(() => {
          const R = frmTab(tab).find(x => x.name === r.name) || r,
            its = R.btns.map(b => ({
              label: b.label + (b.dis ? ' ✕' : ''),
              go: () => {
                if (b.dis) {
                  say(
                    S.gil < parseInt(b.label.replace(/[^0-9]/g, '') || '0')
                      ? 'Not enough gold.'
                      : 'Not available right now.'
                  );
                  return frmRefresh();
                }
                frmPress(tab, b.attrs);
                frmRefresh();
              },
            }));
          const q = frmQty(R);
          if (q) its.push({ label: 'Custom amount…', go: () => frmSlider(tab, R, q) });
          frmOpen(r.name, its, R.info.slice(0, 140));
        });
      },
    };
  });
  if (!items.length)
    items.push({ label: tab === 'sell' ? 'Nothing to sell' : 'Nothing here yet', go: () => frmRefresh() });
  frmOpen(title, items);
}
// #endregion
// #region on the homestead and in the greenhouse the action ring shows one Farming…
/* on the homestead and in the greenhouse the action ring shows one Farming entry in place of the field commands and the Homestead book */
hook(
  'openSysRing',
  'v3.201: on the homestead and in the greenhouse the…',
  osr =>
    function (x, y) {
      if (!(S.scene === 'castle' && IM && (IM.id === 'farm' || IM.id === 'greenhouse')))
        return osr.apply(this, arguments);
      TUI.lastSys = { x, y };
      const all = optList(),
        isF = o => o.a && (/^f[pa]:/.test(o.a) || o.a === 'farmsheet'),
        field = all.filter(o => o.a && /^f[pa]:/.test(o.a)),
        rest = all.filter(o => !isF(o));
      const items = [{ label: 'Farming', go: () => frmRoot(field) }].concat(rest, sysChips());
      TUI.ring = { kind: 'sys', x, y };
      tRing.className = '';
      layRing(x, y, items, false);
    }
);

// #endregion
// #region a custom amount: any buy button whose data ends in ":N" can be bought in any…
/* a custom amount: any buy button whose data ends in ":N" can be bought in any quantity */
function frmQty(R) {
  for (const b of R.btns) {
    const a = b.attrs.find(([k, v]) => /^data-(seed|ani)$/.test(k) && /:\d+$/.test(v));
    if (!a) continue;
    const n = +a[1].split(':').pop(),
      g = parseInt((b.label.split('·')[1] || '').replace(/[^0-9]/g, ''));
    if (n > 0 && g > 0)
      return { attr: a[0], base: a[1].replace(/:\d+$/, ''), unit: g / n, cap: a[0] === 'data-ani' ? 100 : 99 };
  }
  return null;
}
const slOv = document.createElement('div');
slOv.className = 'sheet';
slOv.id = 'slOv';
slOv.hidden = true;
slOv.setAttribute('role', 'dialog');
slOv.setAttribute('aria-label', 'Choose an amount');
slOv.innerHTML = `<div class="card nm"><div class="shop-h"><h2 id="slT">Amount</h2><span class="gil" id="slG"></span></div><p class="tip" id="slI"></p>
<div style="display:flex;align-items:center;gap:10px;margin:10px 0"><button class="btn sm" type="button" id="slM">−</button><input type="range" id="slR" min="1" max="10" value="1" style="flex:1;accent-color:#ffd34a;height:28px"><button class="btn sm" type="button" id="slP">+</button></div>
<p style="text-align:center;font-size:18px;margin:4px 0" id="slV"></p><div class="narow"><button class="btn" id="slOk" type="button">Buy</button><button class="btn ghost" id="slNo" type="button">Back ↩</button></div></div>`;
$('nameOv').parentNode.appendChild(slOv);
let SL = null;
function slShow() {
  const n = +$('slR').value,
    c = Math.round(n * SL.q.unit);
  $('slV').textContent = `×${n} · ${fmtG(c)}`;
  $('slOk').disabled = c > S.gil;
}
function frmSlider(tab, R, q) {
  const mx = Math.max(1, Math.min(q.cap, Math.floor(S.gil / q.unit)));
  SL = { tab, R, q };
  $('slT').textContent = R.name;
  $('slG').textContent = fmtG(S.gil);
  $('slI').textContent =
    `${fmtG(q.unit)} each · you can afford ${Math.floor(S.gil / q.unit)}${q.attr === 'data-ani' ? ' (the barn or coop may hold fewer)' : ''}`;
  const r = $('slR');
  r.max = mx;
  r.value = Math.min(mx, +r.value || 1);
  slShow();
  openSheet(slOv, r);
}
$('slR').addEventListener('input', slShow);
$('slM').onclick = () => {
  $('slR').value = Math.max(1, +$('slR').value - 1);
  slShow();
};
$('slP').onclick = () => {
  const r = $('slR');
  r.value = Math.min(+r.max, +r.value + 1);
  slShow();
};
$('slNo').onclick = () => {
  closeSheet(slOv);
  frmRefresh();
};
$('slOk').onclick = () => {
  if (!SL) return;
  const n = +$('slR').value,
    { tab, q } = SL,
    keep = fTab;
  fTab = tab;
  drawFarm();
  const tmp = document.createElement('button');
  tmp.setAttribute(q.attr, `${q.base}:${n}`);
  $('fList').appendChild(tmp);
  fNote = '';
  tmp.click();
  tmp.remove();
  fTab = keep;
  const msg = fNote;
  fNote = '';
  closeSheet(slOv);
  if (msg) say(msg);
  renderMenu();
  frmRefresh();
};
// #endregion
