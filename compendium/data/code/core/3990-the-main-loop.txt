/* The main loop: what makes the game run. It's the very last file, so every other file has finished setting
   itself up before the first frame. Each frame: measure the page once, move the world on by the time since the
   last frame (dt), draw it, refresh the HTML around the canvas, run the frame jobs and timers (core/0080), and ask
   the browser for the next frame. */
// #region the main loop
let last = performance.now();
function frame(now) {
  try {
    frameMeasure();
  } catch (e) {
    errNote(e, 'frame-measure');
  }
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  S.t += dt;
  if (S && S.wyrmDone && S.flags && !document.hidden && !S.paused) {
    const st = S.flags.st || (S.flags.st = {});
    st.play = (st.play || 0) + dt;
  }
  update(dt);
  render(dt);
  updateHud();
  frameJobs(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// #endregion
