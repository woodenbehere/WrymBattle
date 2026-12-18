/* v3.136.6: report sections fold up (tap the heading), daily profit comes first; folds are remembered */
const REP_FOLD = (() => {
  try {
    return JSON.parse(localStorage.getItem('repFold') || '{}');
  } catch (e) {
    return {};
  }
})();
hook(
  'drawDiner',
  'v3.98: v3.136.6: report sections fold up (tap the…',
  dd9 =>
    function () {
      dd9();
      if (!DUI || !(DUI.tab === 'report' || DUI.tab === 'inv' || DUI.all) || DUI.larder) return;
      const L = $('dList');
      if (!L) return;
      const kids = [...L.children],
        secs = [];
      let cur = null;
      const lead = [];
      for (const el of kids) {
        if (el.classList.contains('lab')) {
          cur = { t: el.textContent.trim(), els: [] };
          secs.push(cur);
        } else if (cur) cur.els.push(el);
        else lead.push(el);
      }
      if (!secs.length) return;
      const key = t =>
        t
          .replace(/\(.*?\)|\d+/g, '')
          .trim()
          .toLowerCase();
      const pi = secs.findIndex(s => /^daily profit/i.test(s.t));
      if (pi > 0) secs.unshift(secs.splice(pi, 1)[0]);
      L.innerHTML = '';
      lead.forEach(e => L.appendChild(e));
      for (const s of secs) {
        const d = document.createElement('details');
        d.className = 'repsec';
        d.open = !REP_FOLD[key(s.t)];
        const sm = document.createElement('summary');
        sm.className = 'lab';
        sm.textContent = s.t;
        d.appendChild(sm);
        s.els.forEach(e => d.appendChild(e));
        /* on the Inventory tab, a folded section still shows how many items are out or low */
        if (DUI.tab === 'inv') {
          const st = { out: 0, low: 0, ok: 0 };
          d.querySelectorAll('span[style*="font-weight:bold"]').forEach(x => {
            const t = x.textContent.trim();
            if (/^(OUT|NONE)/.test(t)) st.out++;
            else if (t === 'LOW') st.low++;
            else if (t === 'OK') st.ok++;
          });
          const bits = [
            st.out ? `<span style="color:#ff6a5a">${st.out} out</span>` : '',
            st.low ? `<span style="color:#ffd34a">${st.low} low</span>` : '',
            st.ok ? `<span style="color:#7ad86a">${st.ok} OK</span>` : '',
          ]
            .filter(Boolean)
            .join(' · ');
          if (bits) sm.insertAdjacentHTML('beforeend', `<span class="repcnt">${bits}</span>`);
        }
        d.addEventListener('toggle', () => {
          REP_FOLD[key(s.t)] = !d.open;
          try {
            localStorage.setItem('repFold', JSON.stringify(REP_FOLD));
          } catch (e) {
            errNote(e, 64);
          }
        });
        L.appendChild(d);
      }
    }
);
