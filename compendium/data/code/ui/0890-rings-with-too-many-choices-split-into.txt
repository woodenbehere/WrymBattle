/* v3.82: rings with too many choices split into pages: "More ›" opens the next ring, "‹ Back" returns to the previous one */
hook(
  'layRing',
  'v3.26: v3.82: rings with too many choices split into…',
  lr0 =>
    function (cx, cy, items, hero, page) {
      const POS = S.scene === 'battle' ? 6 : 8,
        bi = items.findIndex(it => /^‹/.test(it.label)),
        back = bi >= 0 ? items[bi] : null,
        rest = items.filter((_, i) => i !== bi);
      if (rest.length + (back ? 1 : 0) <= POS || items.some(it => it.pg)) return lr0(cx, cy, items, hero);
      /* each ring has POS spots: page 1 = items + More (+ the original Back); later pages = items + More + Back one page */
      const firstCap = POS - 1 - (back ? 1 : 0),
        laterCap = POS - 2,
        starts = [0];
      while (true) {
        const p0 = starts.length - 1,
          s0 = starts[p0],
          cap = p0 ? laterCap : firstCap,
          lastFits = rest.length - s0 <= cap + 1;
        if (lastFits) break;
        starts.push(s0 + cap);
      }
      page = Math.min(page || 0, starts.length - 1);
      const pages = starts.length,
        st = {};
      const cap = page < pages - 1 ? (page ? laterCap : firstCap) : rest.length;
      const go = p => () => {
        TUI.ring = st.ring;
        tRing.className = st.cls || '';
        layRing(cx, cy, items, hero, p);
        for (const h of st.hints || []) tRing.appendChild(h.cloneNode(true));
      };
      const L = rest.slice(starts[page], page < pages - 1 ? starts[page + 1] : rest.length);
      if (page < pages - 1) L.push({ label: `More › ${page + 2}/${pages}`, cls: 'sys', pg: 1, go: go(page + 1) });
      if (page > 0) L.push({ label: '‹ Back', cls: 'sys', pg: 1, go: go(page - 1) });
      else if (back) L.push(back);
      lr0(
        cx,
        cy,
        L.map(it => (it.pg ? it : Object.assign({}, it, { pg: 1 }))),
        hero
      );
      setTimeout(() => {
        st.ring = TUI.ring;
        st.cls = tRing.className;
        st.hints = [...tRing.querySelectorAll('.thint')].map(n => n.cloneNode(true));
      }, 0);
    }
);
