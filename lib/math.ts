/** A start and an end, e.g. of a stretch of scroll progress. */
export type Range = readonly [start: number, end: number];

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far `v` is through a range, 0–1. */
export const progress = (v: number, [a, b]: Range) => clamp01((v - a) / (b - a));
/** Slow at both ends. */
export const easeInOut = (t: number) => t * t * (3 - 2 * t);
/** Fast, then settling. */
export const easeOut = (t: number) => 1 - (1 - clamp01(t)) ** 3;

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
