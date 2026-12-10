"use client";

import { useEffect, useRef, useState } from "react";
import Icon, { type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

/**
 * A block of colour holding one icon, which draws itself when the tile first
 * comes into view and again on hover.
 */
export default function IconTile({ icon, className }: { icon: IconName; className?: string }) {
  const tileRef = useRef<HTMLDivElement>(null);
  // Counts the plays; a new key on the icon restarts its animation.
  const [plays, setPlays] = useState(0);

  useEffect(() => {
    const tile = tileRef.current;
    if (!tile) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlays((n) => n + 1);
        io.disconnect();
      },
      { threshold: 0.6 },
    );
    io.observe(tile);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={tileRef}
      aria-hidden="true"
      className={cn("flex items-center justify-center", className)}
      onMouseEnter={() => setPlays((n) => n + 1)}
    >
      <Icon key={plays} name={icon} draw={plays > 0} className="size-[72px]" />
    </div>
  );
}
