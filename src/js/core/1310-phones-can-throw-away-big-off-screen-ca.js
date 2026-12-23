/* v3.77: phones can throw away big off-screen canvases while the app is in the background.
   When we come back, check the cached world, minimap and room textures and repaint any that came back blank. */
function texLost(cv) {
  try {
    if (!cv || !cv.width || !cv.height) return false;
    const d = cv.getContext('2d').getImageData(Math.min(1, cv.width - 1), Math.min(1, cv.height - 1), 1, 1).data;
    return d[3] === 0;
  } catch (e) {
    return false;
  }
}
function repaintLost() {
  try {
    let fixed = false;
    if (texLost(tex) || texLost(tex2) || texLost(worldMini)) {
      repaintWorld();
      fixed = true;
    }
    if (S.scene === 'castle' && IM && texLost(ctex)) {
      drawCastleTex();
      fixed = true;
    }
    if (fixed && typeof renderMenu === 'function') renderMenu();
  } catch (e) {
    errNote(e, 56);
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    repaintLost();
    setTimeout(repaintLost, 400);
  }
});
addEventListener('pageshow', () => setTimeout(repaintLost, 100));
addEventListener('focus', () => setTimeout(repaintLost, 100));
