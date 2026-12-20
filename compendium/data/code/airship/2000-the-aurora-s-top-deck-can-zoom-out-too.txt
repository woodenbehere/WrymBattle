/* v3.172.2: the Aurora's top deck can zoom out too */
hook(
  'czZoomable',
  'v3.171: v3.172.2: the Aurora’s top deck can zoom out too',
  cz0 =>
    function () {
      return cz0() || !!(S && S.scene === 'castle' && IM && IM.id === 'ship_top');
    }
);

