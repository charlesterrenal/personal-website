// Loop maths for Carousel.astro: PAD clones of the last slides go before the first, PAD of the first after the last.
export const PAD = 2;
export const loops = (count) => count >= 3;
export const toReal = (trackIndex, count, pad = PAD) => (((trackIndex - pad) % count) + count) % count;
export const toTrack = (real, pad = PAD) => real + pad;
export const isClone = (trackIndex, count, pad = PAD) => trackIndex < pad || trackIndex >= pad + count;
export const startsPaused = ({ stored, reduced }) => stored === "1" || reduced;
