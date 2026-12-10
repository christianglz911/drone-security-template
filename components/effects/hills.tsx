"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/math";

// Contour lines across the valley, and points along each.
const ROWS = 32;
const POINTS = 80;
// Rows travelled per second.
const SPEED = 0.5;
// The drift is slow, so 30 frames a second is plenty.
const FRAME_MS = 33;

/** Height of the land at `u` (−1 left, 1 right) on world row `row`, about 0–1.5. */
function height(u: number, row: number) {
  const z = row * 0.45;
  const bumps =
    Math.sin(u * 5 + z) * 0.5 + Math.sin(u * 11 - z * 1.7) * 0.3 + Math.sin(u * 23 + z * 2.9) * 0.12;
  // A valley: flat in the middle, climbing to both sides.
  return u * u * 1.1 + bumps * (0.08 + u * u * 0.4);
}

/** Wireframe hills drifting toward the viewer, in white. Fade them with `className`. */
export default function Hills({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let travelled = 0;
    let last = 0;
    let raf = 0;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const start = Math.floor(travelled);
      for (let i = 0; i < ROWS; i++) {
        // 0 at the horizon, 1 nearest.
        const near = (i + travelled - start) / ROWS;
        const base = h * (0.3 + 0.9 * near * near);
        const halfWidth = w * (0.55 + 0.6 * near);
        const rise = h * (0.1 + 0.28 * near);
        const line = new Path2D();
        for (let p = 0; p <= POINTS; p++) {
          const u = (p / POINTS) * 2 - 1;
          line.lineTo(w / 2 + u * halfWidth, base - height(u, i - start) * rise);
        }
        // Clear what this ridge hides, then draw it.
        const land = new Path2D(line);
        land.lineTo(w * 2, h * 2);
        land.lineTo(-w, h * 2);
        ctx.globalCompositeOperation = "destination-out";
        ctx.fill(land);
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = `rgb(255 255 255 / ${near})`;
        ctx.stroke(line);
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const elapsed = now - last;
      if (elapsed < FRAME_MS) return;
      // A long gap is time spent off screen; don't jump ahead by it.
      travelled += (Math.min(elapsed, 100) / 1000) * SPEED;
      last = now;
      draw();
    };

    const sizing = new ResizeObserver(() => {
      w = canvas.width = canvas.clientWidth;
      h = canvas.height = canvas.clientHeight;
      draw();
    });
    sizing.observe(canvas);

    // Only move while on screen.
    const view = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting && !prefersReducedMotion()) raf = requestAnimationFrame(loop);
    });
    view.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      sizing.disconnect();
      view.disconnect();
    };
  }, []);

  return (
    <div aria-hidden="true" className={className}>
      <canvas ref={ref} className="pointer-events-none size-full" />
    </div>
  );
}
