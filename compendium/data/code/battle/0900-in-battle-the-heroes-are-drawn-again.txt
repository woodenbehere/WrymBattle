/* v3.84: in battle the heroes are drawn again on a see-through layer above the command ring, so the ring sits behind them */
const actorCv = document.createElement('canvas');
actorCv.id = 'actorCv';
document.body.appendChild(actorCv);
const actx = actorCv.getContext('2d');
actx.imageSmoothingEnabled = false;
let actorOn = false,
  actorSet = null;
hook(
  'drawSprite',
  'v3.26: v3.84: in battle the heroes are drawn again on a…',
  ds9 =>
    function (c, spr, x, y, o) {
      ds9(c, spr, x, y, o);
      if (actorOn && c === ctx && actorSet && actorSet.has(spr)) {
        actx.setTransform(ctx.getTransform());
        ds9(actx, spr, x, y, o);
      }
    }
);
hook(
  'battleRender',
  'v3.26: v3.84: in battle the heroes are drawn again on a…',
  br9 =>
    function (dt) {
      const show = false; /* v3.86: buttons now sit beside the party, so the hero overlay is off */
      if (show) {
        const r = cv.getBoundingClientRect();
        if (actorCv.width !== cv.width || actorCv.height !== cv.height) {
          actorCv.width = cv.width;
          actorCv.height = cv.height;
          actx.imageSmoothingEnabled = false;
        }
        Object.assign(actorCv.style, {
          left: r.left + 'px',
          top: r.top + 'px',
          width: r.width + 'px',
          height: r.height + 'px',
          display: 'block',
        });
        actx.setTransform(1, 0, 0, 1, 0, 0);
        actx.clearRect(0, 0, actorCv.width, actorCv.height);
        actorSet = new Set(
          S.heroes.map(h => {
            try {
              return heroSpr(h);
            } catch (e) {
              return null;
            }
          })
        );
        actorOn = true;
      } else if (actorCv.style.display !== 'none') actorCv.style.display = 'none';
      try {
        return br9(dt);
      } finally {
        actorOn = false;
      }
    }
);
