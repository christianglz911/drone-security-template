"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { clamp01, easeOut, prefersReducedMotion, progress } from "@/lib/math";
import { useScrollFrame } from "@/lib/use-scroll-frame";

// Distance between planes in px, closed and fully open.
const CLOSED = 6;
const OPEN = 64;

// The script only sets --enter and --open (0–1, from scroll) and --x and --y
// (−1 to 1, from the pointer); these turn them into the 3D view.
const START = { "--enter": 0, "--open": 0, "--x": 0, "--y": 0 } as CSSProperties;
const TILT = `
  rotateX(calc(84deg - 28deg * var(--enter) - 5deg * var(--y)))
  rotateZ(calc(-5deg - 33deg * var(--enter) - 7deg * var(--x)))
  scale(calc(0.85 + 0.15 * var(--enter)))`;
const GAP = `calc(${CLOSED}px + ${OPEN - CLOSED}px * var(--open))`;

/**
 * Planes stacked in 3D, bottom first; give each `absolute inset-0` sizing.
 * Scrolling into view swings the stack up from edge-on and fans it open, and
 * it leans toward the pointer.
 */
export default function LayerStack({
  children,
  className,
}: {
  children: ReactNode[];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useScrollFrame(() => {
    const view = ref.current;
    if (!view) return;
    const { top, height } = view.getBoundingClientRect();
    // 0 as the stack's top meets the bottom of the screen, 1 once it has
    // risen most of the way up.
    const risen = clamp01((window.innerHeight - top) / (window.innerHeight + height * 0.25));
    view.style.setProperty("--enter", easeOut(progress(risen, [0.05, 0.55])).toFixed(3));
    view.style.setProperty("--open", easeOut(progress(risen, [0.2, 0.7])).toFixed(3));
  });

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const onMove = (e: PointerEvent) => {
      ref.current?.style.setProperty("--x", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
      ref.current?.style.setProperty("--y", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("flex items-center justify-center [perspective:2000px]", className)}
      // Opacity here, not on the stack: below 1 it would flatten the 3D.
      style={{ ...START, opacity: "var(--enter)" }}
    >
      <div
        className="relative aspect-square w-[min(520px,68vw)] transition-transform duration-300 ease-out [transform-style:preserve-3d] motion-reduce:transition-none"
        style={{ transform: TILT }}
      >
        {children.map((child, i) => (
          <div
            key={i}
            className="absolute inset-0 transition-transform duration-300 ease-out [transform-style:preserve-3d] motion-reduce:transition-none"
            style={{ transform: `translateZ(calc(${i - (children.length - 1) / 2} * ${GAP}))` }}
          >
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}
