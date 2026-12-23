/* The main loop: what makes the game run. It's the very last file, so every other file has finished setting
   itself up before the first frame. Each frame: measure the page once, move the world on by the time since the
   last frame (dt), draw it, refresh the HTML around the canvas, run the frame jobs and timers (core/0080), and ask
   the browser for the next frame. An error in one of those steps is written to the error log and the game carries on
   with the next step and the next frame (v3.268; before, one error stopped the loop for good). */
// #region the main loop
let last = performance.now();
let loopBad = 0; /* frames in a row with an error */
/* one step of the frame, on its own: returns 1 if it failed */
function loopStep(name, fn) {
  try {
    fn();
    return 0;
  } catch (e) {
    errNote(e, 'loop:' + name);
    return 1;
  }
}
function loopRender(dt) {
  try {
    render(dt);
  } catch (e) {
    /* it stopped half way: undo any clipping, fading or moving it left behind */
    for (let i = 0; i < 40; i++) ctx.restore();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    throw e;
  }
}
function countPlay(dt) {
  S.t += dt;
  if (S.wyrmDone && S.flags && !document.hidden && !S.paused) {
    const st = S.flags.st || (S.flags.st = {});
    st.play = (st.play || 0) + dt;
  }
}
function frame(now) {
  requestAnimationFrame(frame); /* asked for first, so nothing below can stop the game */
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  const bad =
    loopStep('measure', frameMeasure) +
    loopStep('clock', () => countPlay(dt)) +
    loopStep('update', () => update(dt)) +
    loopStep('render', () => loopRender(dt)) +
    loopStep('hud', updateHud) +
    loopStep('jobs', () => frameJobs(now)) +
    loopStep('paint', () => paintAhead(titleOv.hidden ? 3 : 8)); /* the world map's picture, a few rows a frame */
  loopBad = bad ? loopBad + 1 : 0;
  if (loopBad === 120) loopStep('notice', () => say('Something keeps going wrong here. Close and reopen the game: it picks up from your last save.'));
}
requestAnimationFrame(frame);
// #endregion
