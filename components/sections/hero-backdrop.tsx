"use client";

import { type ReactNode, useRef, useState } from "react";
import TopoBackground from "@/components/effects/topo-background";
import HeroVideo from "@/components/sections/hero-video";
import { site } from "@/config/site";
import { useScrollFrame } from "@/lib/use-scroll-frame";

const { video, videoPhone, poster, videoSpeed } = site.hero;

/**
 * The hero's moving backdrop: the aerial video, a shade, and the contour map
 * with the hero copy over it. The hero stays pinned under the whole page, so
 * both pause once the next section has risen to cover it, and resume as soon
 * as it scrolls back into sight.
 */
export default function HeroBackdrop({ children }: { children: ReactNode }) {
  const shadeRef = useRef<HTMLDivElement>(null);
  const [covered, setCovered] = useState(false);

  useScrollFrame(() => {
    // The section after the hero: once its top reaches the top of the screen
    // (within a pixel of rounding), it and everything below hide the hero.
    const next = shadeRef.current?.closest("section")?.nextElementSibling;
    if (next) setCovered(next.getBoundingClientRect().top <= 1);
  });

  return (
    <>
      <HeroVideo
        className="absolute inset-0 size-full object-cover"
        src={video}
        phoneSrc={videoPhone}
        poster={poster}
        speed={videoSpeed}
        paused={covered}
      />
      {/* Darkens the video; the contour lines draw above it. */}
      <div ref={shadeRef} aria-hidden="true" className="absolute inset-0 bg-black/70" />
      <TopoBackground className="text-white" paused={covered}>
        {children}
      </TopoBackground>
    </>
  );
}
