"use client";

import { type ComponentProps, type CSSProperties, useRef } from "react";
import { clamp01 } from "@/lib/math";
import { useScrollFrame } from "@/lib/use-scroll-frame";

/**
 * A section that writes how far it has risen to the top of the viewport into
 * `--reveal`: 0 where it rests on the page, 1 once its top meets the top of
 * the viewport. Children fade on it with plain CSS.
 */
export default function ScrollReveal({ style, ...props }: ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);

  useScrollFrame(() => {
    const section = ref.current;
    if (!section) return;
    const rest = section.offsetTop;
    const reveal = rest > 0 ? clamp01(window.scrollY / rest) : 1;
    section.style.setProperty("--reveal", reveal.toFixed(3));
  });

  return <section ref={ref} style={{ "--reveal": 0, ...style } as CSSProperties} {...props} />;
}
