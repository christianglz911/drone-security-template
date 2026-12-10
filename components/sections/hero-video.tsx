"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/math";

export default function HeroVideo({
  src,
  phoneSrc,
  poster,
  speed = 1,
  paused = false,
  className,
}: {
  src: string;
  /** A smaller copy for narrow screens. */
  phoneSrc: string | null;
  poster: string;
  /** 1 is real time. */
  speed?: number;
  /** Hold the current frame, e.g. while the page covers the video. */
  paused?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // A new load resets playbackRate to defaultPlaybackRate.
    video.defaultPlaybackRate = speed;
    video.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (paused || prefersReducedMotion()) video.pause();
    // Muted, so play() is allowed; if the browser still refuses (data saver,
    // low power), the poster or last frame simply stays.
    else video.play().catch(() => {});
  }, [paused]);

  return (
    // Started above rather than by autoPlay, so that with "reduce motion" on
    // it neither plays nor downloads.
    <video
      ref={ref}
      className={className}
      poster={poster}
      preload="none"
      muted
      loop
      playsInline
      aria-hidden="true"
    >
      {phoneSrc && <source src={phoneSrc} media="(max-width: 767px)" />}
      <source src={src} />
    </video>
  );
}
