/* v3.117: birds also drop eggs at the end of battle (the Harpy Queen leaves a whole clutch) */
const BIRDS = new Set(['harpy', 'seaharpy', 'thunderbird', 'phoenix', 'skhawk', 'skowl', 'skroc', 'harpyqueen']);
hook(
  'rollDrops',
  'v3.22: v3.117: birds also drop eggs at the end of…',
  rd3 =>
    function (f) {
      const got = rd3(f);
      const k = f.kind || '',
        base = monBase(k).replace(/^sk\d_/, '');
      if (!BIRDS.has(base)) return got;
      const n = base === 'harpyqueen' ? 6 : 1,
        B = foodBag();
      B.egg = (B.egg || 0) + n;
      logFood('egg', n);
      got.push(foodName('egg') + (n > 1 ? ' ×' + n : ''));
      return got;
    }
);
