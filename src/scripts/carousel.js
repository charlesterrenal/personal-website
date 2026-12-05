// Loop maths for Carousel.astro: PAD clones of the last slides go before the first, PAD of the first after the last.
export const PAD = 2;
export const loops = (count) => count >= 3;
export const toReal = (trackIndex, count, pad = PAD) => (((trackIndex - pad) % count) + count) % count;
export const toTrack = (real, pad = PAD) => real + pad;
export const isClone = (trackIndex, count, pad = PAD) => trackIndex < pad || trackIndex >= pad + count;
// the copy of real slide `real` nearest to track index `at`, always on the track (0 .. count + 2*pad - 1)
export const nearestCopy = (real, at, count, pad = PAD) => {
  const t = toTrack((((real % count) + count) % count), pad);
  return [t - count, t, t + count].filter((c) => c >= 0 && c < count + 2 * pad).sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0];
};
export const startsPaused = ({ stored, reduced }) => stored === "1" || reduced;
