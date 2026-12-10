/** Hex → [r, g, b] in 0–255. Throws on anything that isn't #rgb / #rrggbb. */
export function hexToRgb(hex: string) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) throw new Error(`"${hex}" isn't a hex colour like #288f1e.`);
  const h = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

/** [r, g, b] → one opaque pixel for a little-endian Uint32 view of ImageData. */
export function packRgb([r, g, b]: number[]) {
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
}

/** Blend two hex colours; 0 is all `a`, 1 all `b`. */
export function mix(a: string, b: string, t: number) {
  const to = hexToRgb(b);
  return (
    "#" +
    hexToRgb(a)
      .map((v, i) => Math.round(v + (to[i] - v) * t).toString(16).padStart(2, "0"))
      .join("")
  );
}

/** `n` colours spread evenly along a list of hex stops. */
export function ramp(stops: string[], n: number) {
  return Array.from({ length: n }, (_, i) => {
    const at = (i / (n - 1)) * (stops.length - 1);
    const k = Math.min(Math.floor(at), stops.length - 2);
    return mix(stops[k], stops[k + 1], at - k);
  });
}
