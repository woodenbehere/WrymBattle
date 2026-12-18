/* v3.140: honeybees buzz around the hives and out over the wildflowers whenever the hives are working (not in Winter, not at night, not in the rain) */
function beesOut() {
  try {
    return season() !== 'Winter' && !isNight() && !wxRainy();
  } catch (e) {
    return false;
  }
}
