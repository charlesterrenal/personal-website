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
const MOVE_KEYS = new Set(["ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End"]);
export const isMoveKey = (key) => MOVE_KEYS.has(key);
// ms a hold still has after running from `startedAt` to `now`
export const timeLeft = (remaining, startedAt, now) => Math.max(0, remaining - (now - startedAt));
export const startsPaused = ({ stored, reduced }) => stored === "1" || reduced;
// the real track index showing the same slide as `at`: moves start from here, so quick repeated moves
// never glide past the first copy onto the outermost one, whose far side is empty
export const unclonedAt = (at, count, pad = PAD) => (isClone(at, count, pad) ? toTrack(toReal(at, count, pad), pad) : at);
