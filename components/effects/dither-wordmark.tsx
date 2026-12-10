"use client";

// Adapted from "Halftone Wordmark Footer" by Kedhareswer Naidu (MIT, see
// THIRD-PARTY-NOTICES.md), keeping only its wordmark: printed in square cells
// of the site's ordered (Bayer) dither rather than round halftone dots, one
// canvas pixel per cell, scaled up by CSS with crisp edges.

import { useEffect, useRef } from "react";
import { RAMP_MUTED, theme } from "@/config/theme";
import { hexToRgb, packRgb } from "@/lib/color";
import { BAYER, ditherIndex } from "@/lib/dither";
import { prefersReducedMotion } from "@/lib/math";

// Cell size, in CSS px.
const CELL = 4;
// How far the pointer pushes, in CSS px.
const RADIUS = 80;
// How much of the letters' height hangs below the bottom edge.
const CROP = 0.12;
// How much darker the bottom of the word is than the top, 0–1.
const FADE = 0.8;
// Longest word's width, and the tallest the letters get, as shares of the box.
const MAX_WIDTH = 0.96;
const MAX_HEIGHT = 0.42;

/**
 * One step of a cell's spring back to home, plus the push from a pointer at
 * (px, py) within radius r. Returns [x, y, vx, vy]. Away from the pointer a
 * displaced cell always heads home and comes to rest.
 */
function step(
  x: number, y: number, vx: number, vy: number,
  hx: number, hy: number, px: number, py: number, r: number,
) {
  const dx = x - px;
  const dy = y - py;
  const d2 = dx * dx + dy * dy;
  if (r > 0 && d2 < r * r) {
    const d = Math.sqrt(d2) + 0.001;
    const f = (1 - d / r) * 2.6;
    vx += (dx / d) * f;
    vy += (dy / d) * f;
  }
  vx = (vx + (hx - x) * 0.05) * 0.84;
  vy = (vy + (hy - y) * 0.05) * 0.84;
  return [x + vx, y + vy, vx, vy];
}

/** How warm a cell is drawn: 0 at home, 1 once it is `span` px or more away. */
function warmth(x: number, y: number, hx: number, hy: number, span: number) {
  const d = Math.hypot(x - hx, y - hy);
  return span > 0 ? Math.min(1, d / span) : 0;
}

/**
 * A name set as wide as its box, sitting on the bottom edge. The cells part
 * around the pointer on springs, lighting up as they are pushed off their
 * place; a click sends a ring through the word. Fills the nearest positioned
 * parent, whose pointer it follows.
 */
export default function DitherWordmark({ text }: { text: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const root = box?.parentElement;
    if (!box || !canvas || !ctx || !root) return;

    const reduced = prefersReducedMotion();
    let w = 0;
    let h = 0;
    // The canvas, one pixel per cell.
    let cols = 0;
    let rows = 0;
    let img = null as ImageData | null;
    let buf = new Uint32Array(0);
    let px = -1e5;
    let py = -1e5;
    let raf = 0;
    let visible = true;
    let awake = true;
    let ring = { x: 0, y: 0, t: -1 };
    // Flat arrays: x, y, vx, vy, hx, hy, ramp index per cell.
    let dots = new Float32Array(0);
    let count = 0;
    // The colours as pixels: the background, and each tone at rest.
    const warm = hexToRgb(theme.brandBright);
    const ramp = RAMP_MUTED.map(hexToRgb);
    const rampPx = ramp.map(packRgb);
    const bg = packRgb(hexToRgb(theme.ink));
    const gap = CELL;

    const layout = () => {
      w = Math.max(1, box.clientWidth);
      h = Math.max(1, box.clientHeight);
      cols = Math.ceil(w / gap);
      rows = Math.ceil(h / gap);
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = cols * gap + "px";
      canvas.style.height = rows * gap + "px";
      img = ctx.createImageData(cols, rows);
      buf = new Uint32Array(img.data.buffer);

      // The word on a 1x mask, with `CROP` of it below the edge.
      const mask = document.createElement("canvas");
      mask.width = w;
      mask.height = h;
      const m = mask.getContext("2d", { willReadFrequently: true });
      if (!m) return;
      const { fontFamily, fontWeight } = getComputedStyle(box);
      const setSize = (size: number) => (m.font = `${fontWeight} ${size}px ${fontFamily}`);
      const word = text.toUpperCase();
      // Measured at 100px, then scaled to fit. Capitals share one height, so
      // names with a Q or a comma don't sit any higher.
      setSize(100);
      const capHeight = m.measureText("H").actualBoundingBoxAscent / 100;
      const size = Math.min(
        (w * MAX_WIDTH * 100) / m.measureText(word).width,
        (h * MAX_HEIGHT) / capHeight,
      );
      setSize(size);
      m.textAlign = "center";
      // Where the word's visible part starts and how tall it is, for shading.
      const letters = capHeight * size;
      const wordSpan = letters * (1 - CROP);
      const wordTop = h - wordSpan;
      m.fillText(word, w / 2, wordTop + letters);
      const alpha = m.getImageData(0, 0, w, h).data;
      // Done with the mask: free it now rather than at the next collection.
      mask.width = mask.height = 0;

      const tmp = [];
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          // Coverage: average alpha over a 3×3 sample of the cell.
          let sum = 0;
          for (let sy = 0; sy < 3; sy++) {
            for (let sx = 0; sx < 3; sx++) {
              const x = Math.min(w - 1, Math.floor(gx * gap + ((sx + 0.5) * gap) / 3));
              const y = Math.min(h - 1, Math.floor(gy * gap + ((sy + 0.5) * gap) / 3));
              sum += alpha[(y * w + x) * 4 + 3];
            }
          }
          const cov = sum / (9 * 255);
          if (cov < 0.06) continue;
          const hx = gx * gap + gap / 2;
          const hy = gy * gap + gap / 2;
          // Bright at the top of the word, darker toward the bottom edge,
          // dithered across the ramp. Tone 0 is the background: skip it.
          const down = Math.min(1, Math.max(0, (hy - wordTop) / Math.max(1, wordSpan)));
          const tone = cov * (1 - FADE * down);
          const index = ditherIndex(tone, ramp.length, BAYER[((gy & 7) << 3) + (gx & 7)]);
          if (index === 0) continue;
          tmp.push(hx, hy, 0, 0, hx, hy, index);
        }
      }
      dots = new Float32Array(tmp);
      count = tmp.length / 7;
      awake = true;
    };

    const draw = (now: number) => {
      if (!img) return;
      buf.fill(bg);

      const r = reduced ? 0 : RADIUS;
      const ringAge = ring.t < 0 ? 1e9 : now - ring.t;
      const ringR = ringAge * 0.9;
      let moving = false;
      for (let i = 0; i < count; i++) {
        const j = i * 7;
        let x = dots[j];
        let y = dots[j + 1];
        let vx = dots[j + 2];
        let vy = dots[j + 3];
        const hx = dots[j + 4];
        const hy = dots[j + 5];
        if (!reduced) {
          if (ringAge < 900) {
            const dx = hx - ring.x;
            const dy = hy - ring.y;
            const d = Math.sqrt(dx * dx + dy * dy) + 0.001;
            const band = 1 - Math.min(1, Math.abs(d - ringR) / 26);
            if (band > 0) {
              const f = band * 3.2 * (1 - ringAge / 900);
              vx += (dx / d) * f;
              vy += (dy / d) * f;
            }
          }
          const s = step(x, y, vx, vy, hx, hy, px, py, r);
          x = s[0];
          y = s[1];
          vx = s[2];
          vy = s[3];
          if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - hx) + Math.abs(y - hy) > 0.05) moving = true;
          else {
            x = hx;
            y = hy;
            vx = 0;
            vy = 0;
          }
          dots[j] = x;
          dots[j + 1] = y;
          dots[j + 2] = vx;
          dots[j + 3] = vy;
        }
        // A square cell in its ramp colour, snapped back onto the grid.
        const cx = Math.round((x - gap / 2) / gap);
        const cy = Math.round((y - gap / 2) / gap);
        if (cx < 0 || cx >= cols || cy < 0 || cy >= rows) continue;
        const k = warmth(x, y, hx, hy, 28);
        const tone = dots[j + 6];
        if (k === 0) {
          buf[cy * cols + cx] = rampPx[tone];
          continue;
        }
        const base = ramp[tone];
        buf[cy * cols + cx] = packRgb([
          Math.round(base[0] + (warm[0] - base[0]) * k),
          Math.round(base[1] + (warm[1] - base[1]) * k),
          Math.round(base[2] + (warm[2] - base[2]) * k),
        ]);
      }
      ctx.putImageData(img, 0, 0);
      // Sleep once everything is home and nothing is pushing.
      awake = moving || ringAge < 900 || px > -1e4;
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      draw(now);
      if (awake) raf = requestAnimationFrame(loop);
    };
    const wake = () => {
      awake = true;
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };

    const toLocal = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    };
    const onMove = (e: PointerEvent) => {
      [px, py] = toLocal(e);
      wake();
    };
    const onLeave = () => {
      px = -1e5;
      py = -1e5;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      if (reduced || (e.target as HTMLElement).closest("a,button")) return;
      const [x, y] = toLocal(e);
      ring = { x, y, t: performance.now() };
      wake();
    };

    const relayout = () => {
      layout();
      wake();
    };
    relayout();
    // Again once the display face has loaded.
    let gone = false;
    const { fontFamily, fontWeight } = getComputedStyle(box);
    document.fonts.load(`${fontWeight} 100px ${fontFamily}`).then(() => {
      if (!gone) relayout();
    });

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    const ro = new ResizeObserver(relayout);
    ro.observe(box);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    io.observe(box);

    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
    };
  }, [text]);

  return (
    <div ref={boxRef} className="absolute inset-0 font-heading font-bold">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={text}
        className="block max-w-none [image-rendering:pixelated]"
      />
    </div>
  );
}
