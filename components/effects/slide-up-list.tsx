"use client";

import { type ComponentProps, useRef } from "react";
import { cn } from "@/lib/cn";
import { clamp01, easeInOut, prefersReducedMotion } from "@/lib/math";
import { useScrollFrame } from "@/lib/use-scroll-frame";

// How much later the items further right in a row arrive, as a share of their slide.
const STAGGER = 0.3;

/**
 * A list whose items slide up into place as the page scrolls. Each starts its
 * own height below its spot, and settles once the whole spot is on screen.
 * They stay put with "reduce motion" on.
 */
export default function SlideUpList({ className, ...props }: ComponentProps<"ul">) {
  const ref = useRef<HTMLUListElement>(null);

  useScrollFrame(() => {
    const list = ref.current;
    if (!list || prefersReducedMotion()) return;
    const screen = window.innerHeight;
    const { top, width } = list.getBoundingClientRect();
    for (const item of list.children) {
      if (!(item instanceof HTMLElement)) continue;
      // Less for items taller than the screen, which would settle too late.
      const slide = Math.min(item.offsetHeight, screen * 0.7);
      const delay = (item.offsetLeft / width) * slide * STAGGER;
      // How far the item's spot has come up past the bottom of the screen.
      const shown = screen - (top + item.offsetTop) - delay;
      const remaining = 1 - easeInOut(clamp01(shown / slide));
      item.style.transform = `translateY(${(remaining * slide).toFixed(1)}px)`;
    }
  });

  // Positioned, so the items' offsets count from the list.
  return <ul ref={ref} className={cn("relative", className)} {...props} />;
}
