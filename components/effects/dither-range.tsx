"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import { theme } from "@/config/theme";
import { hexToRgb, mix, packRgb } from "@/lib/color";
import { BAYER, ditherIndex } from "@/lib/dither";
import { easeOut, prefersReducedMotion } from "@/lib/math";

// Adapted from "Mountain Footer with Dithered Ridges" by Kedhareswer Naidu
// (MIT, see THIRD-PARTY-NOTICES.md), keeping only its mountain range.
//
// Seven ridges of ridged noise recede into valley mist that drifts across
// them. The first time the range scrolls into view it develops back to
// front: each ridge climbs a few pixels while its dither sweeps from sky to
// full tone, and the mist lifts last. The pointer parts the mist and tilts
// the ridges in parallax, a click blows a gust through it, and an altimeter
// reads off the crest under the pointer or patrols the front ridge.

// Which range to generate, and how many ridges recede into the mist.
const SEED = 23;
const LAYERS = 7;
// One dither cell, in CSS px.
const PIXEL = 2;
// How thick the drifting mist is (0–1), and the radius of the clearing the
// pointer makes, in CSS px.
const MIST = 0.8;
const CLEAR_RADIUS = 130;
// The hairline round the altimeter's label.
const LINE = mix(theme.tint, theme.brand, 0.2);

const RANGE_CSS = `
.dither-range {
  position: relative; height: 100%; min-height: 320px; overflow: hidden; isolation: isolate;
  background: var(--dr-paper);
}
.dither-range canvas {
  position: absolute; left: 0; bottom: 0; display: block; max-width: none;
  image-rendering: pixelated; image-rendering: crisp-edges;
}
.dr-alt {
  position: absolute; left: 0; top: 0; z-index: 2; pointer-events: none; opacity: 0;
  transition: opacity .35s ease; font: 500 10px/1 var(--font-code); letter-spacing: .08em; color: var(--dr-ink);
}
.dr-alt i {
  position: absolute; left: -4px; top: -4px; width: 8px; height: 8px; border-radius: 50%;
  background: var(--dr-paper); box-shadow: 0 0 0 1.5px var(--dr-ink);
}
.dr-alt b { position: absolute; left: -.5px; bottom: 6px; width: 1px; height: 26px; background: var(--dr-ink); opacity: .55; }
.dr-alt > span {
  position: absolute; left: 0; bottom: 34px; transform: translateX(-50%); white-space: nowrap; padding: 5px 7px 4px;
  display: inline-flex; align-items: center; gap: 5px;
  border-radius: 5px; background: color-mix(in srgb, var(--dr-paper) 88%, transparent); box-shadow: 0 0 0 1px var(--dr-line);
  -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px);
}
.dr-alt > span svg { width: 14px; height: 14px; flex: none; }
`;

/** Integer lattice hash → [0, 1). */
function hash(x: number, y: number, seed: number) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Smooth value noise in [0, 1). */
function noise(x: number, y: number, seed: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, seed);
  const b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed);
  const d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Fractal value noise, normalised back into [0, 1). */
function fbm(x: number, y: number, seed: number, octaves: number) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += noise(x, y, seed + o * 31) * amp;
    norm += amp;
    x *= 2.03;
    y *= 2.03;
    amp *= 0.5;
  }
  return norm > 0 ? sum / norm : 0;
}

/** Hermite step from e0 to e1, clamped. */
function smooth(e0: number, e1: number, x: number) {
  const t = e1 === e0 ? (x < e0 ? 0 : 1) : Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/**
 * Crest row of ridge `i` of `layers` (0 is the farthest) for every column of
 * a `cols` × `rows` grid, plus `margin` columns either side for parallax.
 * Farther ridges sit higher with more, smaller peaks; nearer ones are lower,
 * broader and taller.
 */
function ridgeline(cols: number, rows: number, i: number, layers: number, seed: number, margin: number) {
  const k = layers > 1 ? i / (layers - 1) : 1;
  const n = cols + margin * 2;
  const out = new Float32Array(n);
  const base = rows * (0.38 + 0.66 * Math.pow(k, 1.4));
  const amp = rows * (0.2 + 0.24 * k);
  const freq = 6 - 3.8 * k;
  // Near ridges climb toward both edges, one side more than the other, so the
  // range opens into a valley. Nothing climbs into the faded band at the top.
  const flankL = rows * 0.5 * k * k * k * (0.55 + 0.6 * hash(i, 11, seed));
  const flankR = rows * 0.5 * k * k * k * (0.55 + 0.6 * hash(i, 13, seed));
  const ceil = rows * 0.17;
  const tilt = (hash(i, 7, seed) - 0.5) * rows * 0.34 * (0.4 + k);
  const s = (seed | 0) * 13 + i * 101;
  for (let x = 0; x < n; x++) {
    const u = (x - margin) / cols;
    const r1 = 1 - Math.abs(noise(u * freq + i * 3.7, 0.5, s) * 2 - 1);
    const r2 = 1 - Math.abs(noise(u * freq * 2.3, 3.5, s + 1) * 2 - 1);
    const f = fbm(u * freq * 4.1, 9.5, s + 2, 3);
    const h = r1 * r1 * 0.62 + r2 * 0.24 + f * 0.14;
    const e = Math.min(1.2, Math.abs(u * 2 - 1));
    const y = base - h * amp + tilt * (u - 0.5) * 2 - (u < 0.5 ? flankL : flankR) * e * e * Math.sqrt(e);
    out[x] = y < ceil ? ceil - (ceil - y) * 0.25 : y;
  }
  return out;
}

/** Altitude in metres shown for a crest at `crest` rows down a `rows`-tall range. */
function elevation(crest: number, rows: number, layer: number, layers: number) {
  const up = rows > 0 ? 1 - Math.min(1, Math.max(0, crest / rows)) : 0;
  return Math.round(420 + up * 2600 + (layers - 1 - layer) * 140);
}

/**
 * A mountain range printed in the site's dither: square cells, Bayer order,
 * one of the ramps from config/theme.ts. The first tone is the sky, so it should
 * match whatever sits behind. Fills its parent, at least 320px tall.
 */
export default function DitherRange({
  tones,
  altimeterIcon,
}: {
  tones: readonly string[];
  /** Shown beside the altitude, e.g. a small icon. */
  altimeterIcon?: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const altRef = useRef<HTMLDivElement>(null);
  const altTextRef = useRef<HTMLSpanElement>(null);
  // When the reveal began (performance.now()), so a re-layout never replays
  // it. null until the range is first seen.
  const revealAt = useRef<number | null>(null);
  const toneKey = tones.join(",");

  // The reveal starts once, the first time a fifth of the range is on screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = prefersReducedMotion();
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        if (revealAt.current === null) revealAt.current = reduced ? -Infinity : performance.now();
        io.disconnect();
      },
      { threshold: 0.2 },
    );
    io.observe(root);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    const pal = new Uint32Array(toneKey.split(",").map((t) => packRgb(hexToRgb(t))));
    const nTones = pal.length;
    const p = PIXEL;

    let cols = 1;
    let rows = 1;
    let margin = 2;
    let img = null as ImageData | null;
    let buf = new Uint32Array(0);
    let tops = [] as Float32Array[];
    // Per layer, how deep the valley mist reaches under the crest, along its length.
    let pools = [] as Float32Array[];
    // Per frame, per layer per column: crest row and slope.
    let colTop = new Float32Array(0);
    let colSlope = new Float32Array(0);
    let colPool = new Float32Array(0);
    let fog = new Float32Array(0);
    let fw = 1;
    let fh = 1;
    let ceil = 0;
    let fadeTo = 1;

    let raf = 0;
    let visible = true;
    let awake = true;
    let lastDraw = 0;
    let lastTick = performance.now();
    // Pointer, in grid cells: target and eased.
    let tx = 0;
    let ty = 0;
    let ex = 0;
    let ey = 0;
    let inside = false;
    let clear = 0;
    // Parallax in -1..1, target and eased.
    let pt = 0;
    let pe = 0;
    let windV = 0;
    let windX = 0;
    let altShown = false;
    // Altimeter column, eased toward the pointer or the patrol. -1 while hidden.
    let mx = -1;
    let altLabel = "";

    const layout = () => {
      const rect = root.getBoundingClientRect();
      cols = Math.max(8, Math.ceil(rect.width / p));
      rows = Math.max(8, Math.ceil(rect.height / p));
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = cols * p + "px";
      canvas.style.height = rows * p + "px";
      img = ctx.createImageData(cols, rows);
      buf = new Uint32Array(img.data.buffer);
      margin = Math.ceil(cols * 0.045) + 3;
      ceil = Math.max(rows * 0.17, 92 / p);
      fadeTo = Math.max(rows * 0.3, 128 / p);
      tops = [];
      pools = [];
      for (let i = 0; i < LAYERS; i++) {
        const t = ridgeline(cols, rows, i, LAYERS, SEED, margin);
        // Keep every crest out of the faded band at the top.
        for (let x = 0; x < t.length; x++) if (t[x] < ceil) t[x] = ceil - (ceil - t[x]) * 0.2;
        const pool = new Float32Array(t.length);
        for (let x = 0; x < t.length; x++) pool[x] = 0.45 + 1.1 * fbm(((x - margin) / cols) * 4, i * 5.3, SEED + 9, 2);
        tops.push(t);
        pools.push(pool);
      }
      colTop = new Float32Array(LAYERS * cols);
      colSlope = new Float32Array(LAYERS * cols);
      colPool = new Float32Array(LAYERS * cols);
      fw = (cols >> 1) + 2;
      fh = (rows >> 1) + 2;
      fog = new Float32Array(fw * fh);
      awake = true;
    };

    const draw = (now: number) => {
      if (!img) return;
      const dt = Math.min(64, now - lastTick);
      lastTick = now;
      const live = !reduced;
      const age = revealAt.current === null ? -1 : now - revealAt.current;

      // Ease the pointer, the clearing and the parallax toward their targets.
      const ease = 1 - Math.pow(0.82, dt / 16.7);
      const slow = 1 - Math.pow(0.93, dt / 16.7);
      ex += (tx - ex) * ease;
      ey += (ty - ey) * ease;
      clear += ((inside ? 1 : 0) - clear) * slow;
      pe += ((live ? pt : 0) - pe) * slow;
      windV *= Math.pow(0.965, dt / 16.7);
      windX += (windV * dt) / 1000;
      const fogT = (reduced ? 0 : (now / 1000) * 0.045) + windX;

      // The mist: a wide, slow fractal field at half resolution.
      const sx = 9 / cols;
      const sy = 4.4 / rows;
      for (let gy = 0; gy < fh; gy++) {
        const ny = gy * sy;
        for (let gx = 0; gx < fw; gx++) {
          const nx = gx * sx + fogT;
          const warp = noise(nx * 0.45 - fogT * 0.6, ny * 0.8, 77) * 0.6;
          const v = fbm(nx + warp, ny + warp * 0.4, 31, 3);
          fog[gy * fw + gx] = smooth(0.3, 0.74, v);
        }
      }

      // Each ridge's reveal, back to front, and where its crest sits this frame.
      const rev = new Float32Array(LAYERS);
      const k = new Float32Array(LAYERS);
      const toneBase = new Float32Array(LAYERS);
      const fogDepth = new Float32Array(LAYERS);
      for (let i = 0; i < LAYERS; i++) {
        k[i] = i / (LAYERS - 1);
        rev[i] = age < 0 ? 0 : easeOut((age - 380 - i * 170) / 1300);
        toneBase[i] = 0.16 + 0.76 * Math.pow(k[i], 1.6);
        fogDepth[i] = rows * (0.08 + 0.42 * k[i]);
        const rise = (1 - rev[i]) * rows * 0.09;
        const shift = Math.round(pe * (0.25 + k[i]) * 0.75 * (margin - 3));
        const t = tops[i];
        const last = t.length - 1;
        for (let x = 0; x < cols; x++) {
          const at = x + margin + shift;
          colTop[i * cols + x] = t[at] + rise;
          colSlope[i * cols + x] = t[Math.min(last, at + 2)] - t[Math.max(0, at - 2)];
          colPool[i * cols + x] = fogDepth[i] * pools[i][at];
        }
      }
      const lift = age < 0 ? 1 : 1 - easeOut((age - 900) / 1800);
      const r = Math.max(1, CLEAR_RADIUS / p);
      const r2 = r * r;

      for (let y = 0; y < rows; y++) {
        const fade = smooth(0, fadeTo, y);
        const frow = (y >> 1) * fw;
        const by = (y & 7) * 8;
        const dyc = (y - ey) * 1.5;
        for (let x = 0; x < cols; x++) {
          let L = -1;
          for (let i = LAYERS - 1; i >= 0; i--) {
            if (y >= colTop[i * cols + x]) {
              L = i;
              break;
            }
          }
          let tone = 0;
          let mk = 0.3;
          if (L >= 0) {
            const kk = k[L];
            const d = y - colTop[L * cols + x];
            const depth = colPool[L * cols + x];
            const crest = 1 - smooth(0, depth, d) * (0.88 - 0.45 * kk);
            tone = toneBase[L] * crest;
            const sl = colSlope[L * cols + x] * 0.06;
            tone += (sl < -0.2 ? -0.2 : sl > 0.2 ? 0.2 : sl) * (1 - smooth(0, depth * 0.5, d));
            tone += (hash(x + Math.round(colTop[L * cols + x] * 7), d | 0, L) - 0.5) * 0.07 * kk;
            tone *= rev[L];
            mk = 0.95 - 0.5 * kk;
          } else {
            tone = 0.05 * smooth(rows * 0.15, rows * 0.6, y);
          }

          let m = fog[frow + (x >> 1)] * MIST * mk;
          if (clear > 0.01) {
            const dx = x - ex;
            const q = (dx * dx + dyc * dyc) / r2;
            if (q < 4) {
              const c = clear * Math.exp(-q);
              m *= 1 - c * 0.92;
              if (L >= 0) tone += c * 0.16 * rev[L];
            }
          }
          // Just under full tone, so even the deepest slope keeps its texture.
          if (tone > 0.93) tone = 0.93;
          m += lift * 0.55;
          if (m > 1) m = 1;
          tone = (tone * (1 - m) + 0.09 * m * (1 - lift)) * fade;

          buf[y * cols + x] = pal[ditherIndex(tone, nTones, BAYER[by + (x & 7)])];
        }
      }
      ctx.putImageData(img, 0, 0);

      // The altimeter rides the crest of the ridge under the pointer, patrols
      // the front ridge while the pointer is away, and glides between the two.
      const alt = altRef.current;
      const label = altTextRef.current;
      let show = false;
      if (alt && label && age > 1600) {
        const patrol = cols * (0.5 + (reduced ? 0 : 0.28 * Math.sin((now / 1000) * 0.12)));
        const target = inside ? ex : patrol;
        mx = mx < 0 ? target : mx + (target - mx) * ease;
        const x = Math.max(0, Math.min(cols - 1, Math.round(mx)));
        for (let i = LAYERS - 1; i >= 0; i--) {
          const crest = colTop[i * cols + x];
          // Away: the front ridge. Over the sky above every crest: the farthest.
          if (!inside || ey >= crest - 6 || i === 0) {
            show = true;
            alt.style.transform = "translate(" + (x * p).toFixed(1) + "px," + (crest * p).toFixed(1) + "px)";
            const text = elevation(crest, rows, i, LAYERS).toLocaleString("en-US") + " m";
            if (text !== altLabel) {
              altLabel = text;
              label.textContent = text;
            }
            break;
          }
        }
      }
      if (!show) mx = -1;
      if (alt && show !== altShown) {
        altShown = show;
        alt.style.opacity = show ? "1" : "0";
      }

      const settling =
        Math.abs(tx - ex) + Math.abs(ty - ey) > 0.05 ||
        Math.abs((inside ? 1 : 0) - clear) > 0.005 ||
        Math.abs((live ? pt : 0) - pe) > 0.001 ||
        Math.abs(windV) > 0.002;
      awake = (age >= 0 && age < 3400) || age < 0 || settling || !reduced;
    };

    const busy = () => {
      const age = revealAt.current === null ? -1 : performance.now() - revealAt.current;
      return (age >= 0 && age < 3400) || inside || Math.abs(windV) > 0.002 || Math.abs(pt - pe) > 0.001;
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      // Nothing to show until the reveal starts; just wait for it.
      if (revealAt.current === null) {
        raf = requestAnimationFrame(loop);
        return;
      }
      // Full rate while revealing or under the pointer; the idle drift is slow
      // enough that every other frame reads the same.
      if (busy() || now - lastDraw > 32) {
        draw(now);
        lastDraw = now;
      }
      if (awake) raf = requestAnimationFrame(loop);
    };
    const wake = () => {
      awake = true;
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const b = root.getBoundingClientRect();
      pt = b.width > 0 ? ((e.clientX - b.left) / b.width) * 2 - 1 : 0;
      const lx = (e.clientX - b.left) / p;
      const ly = (e.clientY - b.top) / p;
      const was = inside;
      inside = lx >= 0 && ly >= 0 && lx < cols && ly < rows;
      tx = lx;
      ty = ly;
      if (inside && !was) {
        ex = tx;
        ey = ty;
      }
      wake();
    };
    const onLeave = () => {
      pt = 0;
      inside = false;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      if (reduced || !inside) return;
      if ((e.target as HTMLElement).closest("a,button")) return;
      // A gust blows the mist away from whichever side was clicked.
      windV += tx < cols / 2 ? 1.4 : -1.4;
      wake();
    };

    layout();
    draw(performance.now());
    wake();

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    const ro = new ResizeObserver(() => {
      layout();
      draw(performance.now());
      wake();
    });
    ro.observe(root);
    const io = new IntersectionObserver((entries) => {
      visible = entries[0] ? entries[0].isIntersecting : true;
      if (visible) {
        lastTick = performance.now();
        wake();
      }
    });
    io.observe(root);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
    };
  }, [toneKey]);

  return (
    <div
      ref={rootRef}
      className="dither-range"
      style={{ "--dr-paper": tones[0], "--dr-ink": theme.ink, "--dr-line": LINE } as CSSProperties}
    >
      <style>{RANGE_CSS}</style>
      <canvas ref={canvasRef} aria-hidden="true" />
      <div ref={altRef} className="dr-alt" aria-hidden="true">
        <b />
        <i />
        <span>
          {altimeterIcon}
          <span ref={altTextRef} />
        </span>
      </div>
    </div>
  );
}
