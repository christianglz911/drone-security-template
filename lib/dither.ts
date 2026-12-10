// The site's one dither process, shared by every canvas that prints in it
// (the mountain range, the industry photos, the footer wordmark): a tone in
// [0, 1] mapped across one of the ramps in config/theme.ts with the classic
// 8×8 Bayer matrix.

/** The 8×8 Bayer matrix, row by row, as thresholds in (0, 1). */
export const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
].map((v) => (v + 0.5) / 64);

/** Ramp index for a tone in [0, 1] across `n` colours at Bayer threshold `b`. */
export function ditherIndex(tone: number, n: number, b: number) {
  const t = tone < 0 ? 0 : tone > 1 ? 1 : tone;
  const v = Math.floor(t * (n - 1) + b);
  return v > n - 1 ? n - 1 : v;
}
