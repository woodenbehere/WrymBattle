/* ================= v3.200.3: a tidier action ring at home — the larder, bed, catalog and icebox are things you walk up to ================= */
hook(
  'homeMenuOpts',
  'v3.200.3: a tidier action ring at home',
  hmX =>
    function () {
      const d = document.createElement('div');
      d.innerHTML = hmX();
      d.querySelectorAll('[data-a="hm:sleep"],[data-a="hm:larder"],[data-a="hm:cat"],[data-a="hm:meal"]').forEach(b =>
        b.remove()
      );
      return d.innerHTML;
    }
);
// #region a tall pantry cupboard in the kitchen corner holds the larder
/* a tall pantry cupboard in the kitchen corner holds the larder */
{
  const fb = MAPS.farmhouse.build;
  MAPS.farmhouse.build = function () {
    const g = fb.apply(this, arguments);
    if (g[5] && g[5][12] === 'u') g[5][12] = 'Ϙ';
    return g;
  };
}
C_BLOCK.add('Ϙ');
BUMP_EXTRA.add('Ϙ');
BUMP_EXTRA.add('η');
BUMP_EXTRA.add('κ');
BUMP_EXTRA.add('α');
HOME_CLEAR.add && HOME_CLEAR.add('12,5');
HOME_TILE['Ϙ'] = (a, K, X, Z) => {
  const B = K.box;
  B(a, X + 0.04, X + 0.72, 0, 2.3, Z + 0.04, Z + 0.96, '#5a3418', '#7a4a24');
  K.q(
    a,
    [
      [X + 0.721, 0.12, Z + 0.1],
      [X + 0.721, 0.12, Z + 0.48],
      [X + 0.721, 2.18, Z + 0.48],
      [X + 0.721, 2.18, Z + 0.1],
    ],
    '#8a5a2a'
  );
  K.q(
    a,
    [
      [X + 0.721, 0.12, Z + 0.52],
      [X + 0.721, 0.12, Z + 0.9],
      [X + 0.721, 2.18, Z + 0.9],
      [X + 0.721, 2.18, Z + 0.52],
    ],
    '#8a5a2a'
  );
  for (const z of [0.16, 0.56])
    K.q(
      a,
      [
        [X + 0.722, 0.25, Z + z],
        [X + 0.722, 0.25, Z + z + 0.28],
        [X + 0.722, 2.05, Z + z + 0.28],
        [X + 0.722, 2.05, Z + z],
      ],
      '#9a6a3a'
    );
  for (const z of [0.42, 0.58]) B(a, X + 0.72, X + 0.76, 1.05, 1.25, Z + z - 0.02, Z + z + 0.02, '#d8a840');
  B(a, X + 0.02, X + 0.76, 2.3, 2.38, Z + 0.02, Z + 0.98, '#3a2418', '#6a4220');
  B(a, X + 0.12, X + 0.32, 2.38, 2.62, Z + 0.15, Z + 0.4, '#c8b8a0', '#e8dcc8');
  K.cyl(a, X + 0.3, Z + 0.7, 0.12, 2.38, 2.7, '#a84a2a', '#c86a3a');
  B(a, X + 0.722, X + 0.725, 1.55, 1.8, Z + 0.32, Z + 0.68, '#f0e8d0');
  a.L([K.P(X + 0.726, 1.7, Z + 0.38), K.P(X + 0.726, 1.7, Z + 0.62)], 0.4, '#5a3418');
};
// #endregion
// #region the catalog lies on the coffee table
/* the catalog lies on the coffee table */
{
  const hη = HOME_TILE['η'];
  HOME_TILE['η'] = (a, K, X, Z, nb, ...r) => {
    const k = hη(a, K, X, Z, nb, ...r);
    if (nb(-1, 0) === 'η' && nb(1, 0) === 'η') {
      K.box(a, X + 0.2, X + 0.72, 0.38, 0.41, Z + 0.3, Z + 0.68, '#a8281f', '#f0e8d0');
      K.box(a, X + 0.26, X + 0.66, 0.41, 0.42, Z + 0.36, Z + 0.5, '#a8281f');
    }
    return k;
  };
}
{
  layer('interact', 'farmhouse@12825', function (iaH, tx, ty) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (IM && IM.id === 'farmhouse' && !npcAt(tx, ty)) {
      const t = CASTLE[ty] && CASTLE[ty][tx];
      if (t === 'Ϙ') return openLarder();
      if (t === 'α') return familyMeal();
      if (t === 'η') return openCatalog(true);
      if ((t === 'θ' && !pokerNight()) || t === 'ι' || t === 'ο')
        return showDialog([
          pick([
            'The table for six. Cook a family meal from the icebox in the kitchen and everyone will gather here.',
            'Chairs tucked in, place mats straight. Ilse’s doing.',
          ]),
        ]);
      if (t === 'β')
        return showDialog([
          pick([
            'The iron stove ticks as it cools. Ilse’s stew pot sits on the back burner.',
            'A kettle simmers. Cook a family meal from the icebox.',
          ]),
        ]);
    }
    return iaH.apply(this, __A);
  });
}
// #endregion

