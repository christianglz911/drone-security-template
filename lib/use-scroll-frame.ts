import { useEffect, useEffectEvent } from "react";

/** Runs `update` once on mount, then at most once a frame while scrolling or resizing. */
export function useScrollFrame(update: () => void) {
  const onFrame = useEffectEvent(update);

  useEffect(() => {
    let raf = 0;
    const schedule = () => {
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        onFrame();
      });
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
}
