"use client";

import { useEffect, useRef } from "react";

export default function HeroVideo({
  src,
  poster,
  speed = 1,
  paused = false,
  className,
}: {
  src: string;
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
    // defaultPlaybackRate survives a new load; playbackRate covers the
    // autoplay that may already be running when this hydrates.
    video.defaultPlaybackRate = speed;
    video.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (paused) video.pause();
    // Muted, so play() is allowed; if the browser still refuses (data saver,
    // low power), the poster or last frame simply stays.
    else video.play().catch(() => {});
  }, [paused]);

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      aria-hidden="true"
    />
  );
}
