/* v3.181.2: the airship deck zooms out to 2× at most */
hook(
  'czMax',
  'v3.180: v3.181.2: the airship deck zooms out to 2× at…',
  czm =>
    function () {
      const m = czm();
      return S && S.scene === 'castle' && IM && IM.id === 'ship_top' ? Math.min(2, m) : m;
    }
);

