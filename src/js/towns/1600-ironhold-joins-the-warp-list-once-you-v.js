/* v3.106: Ironhold joins the Warp list once you've been there (it sits under Deepdelve Mine, so the mine is its spot on the
   world map), and Warp can be cast from inside Ironhold like any other town */
hook(
  'warpDest',
  'v3.111: v3.106: Ironhold joins the Warp list once…',
  wd1 =>
    function () {
      const L = wd1();
      const here = S.scene === 'castle' && IM ? IM.id : null;
      if (S.flags.ironhold && here !== 'ironhold' && !L.some(d => d.id === 'ironhold')) {
        const land = WORLD.lands.find(l => l.id === 'delve');
        if (land) {
          const i = L.findIndex(d => d.id === 'tw1');
          L.splice(i < 0 ? L.length : i, 0, { id: 'ironhold', land, name: 'Ironhold' });
        }
      }
      return L;
    }
);
hook(
  'warpWhy',
  'v3.111: v3.106: Ironhold joins the Warp list once…',
  ww1 =>
    function () {
      const r = ww1();
      if (r === 'Towns and the world map only' && S.scene === 'castle' && IM && IM.id === 'ironhold')
        return warpDest().length ? '' : 'No other towns visited';
      return r;
    }
);
