"use client";

import { useEffect, useState } from "react";
import { HUD, HudBrackets } from "@/components/ui/hud";
import Icon from "@/components/ui/icon";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/math";

const { title, body, icon } = site.howItWorks.alert;

// Seven interior lines each way split the square into an 8×8 grid.
const GRID = Array.from({ length: 7 }, (_, i) => (100 * (i + 1)) / 8)
  .map((v) => `M${v} 0V100M0 ${v}H100`)
  .join("");

/**
 * The lock: brackets in alert red round a tinted, gridded box, closing in
 * from wide each time `live` turns on. Sized by its parent.
 */
export function TargetLock({ live }: { live: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative size-full border-2 border-alert bg-alert/20 text-alert transition-opacity duration-300",
        live ? "opacity-100 motion-safe:animate-close-in" : "opacity-0",
      )}
    >
      <HudBrackets tone="alert" offset={10} />
      <svg viewBox="0 0 100 100" className="size-full opacity-90">
        <path d={GRID} stroke="currentColor" strokeWidth={HUD.line} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const randomLetter = () => LETTERS[Math.floor(Math.random() * LETTERS.length)];

/** Text that settles out of random letters each time `live` turns on. */
function Decode({ text, live }: { text: string; live: boolean }) {
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (!live || prefersReducedMotion()) return;
    let settled = 0;
    const timer = setInterval(() => {
      settled += 0.5;
      setShown(text.replace(/\S/g, (c, i) => (i < settled ? c : randomLetter())));
      if (settled >= text.length) clearInterval(timer);
    }, 40);
    return () => {
      clearInterval(timer);
      setShown(text);
    };
  }, [text, live]);

  return shown;
}

/**
 * The alert raised when the drone has its target in sight: what it found,
 * the moment it happened, and that it is waiting. Decorative, so it isn't
 * announced to screen readers each time the step is scrolled past.
 */
export function ContactAlert({ live, at }: { live: boolean; at: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex w-[260px] flex-col font-mono transition-opacity duration-300",
        live ? "opacity-100 motion-safe:animate-slide" : "opacity-0",
      )}
    >
      <span className="w-[200px] bg-linear-to-b from-alert/90 to-alert/40 py-1 pl-4 text-sm font-semibold tracking-wider text-white uppercase [clip-path:polygon(0_0,100%_0,calc(100%-10px)_100%,0_100%)]">
        <Decode text={title} live={live} />
      </span>
      <div className="flex items-start gap-3 border border-alert/60 bg-black/70 p-3 text-xs text-white/85 backdrop-blur-sm">
        <Icon name={icon} className="size-8 shrink-0 text-alert" />
        <div className="flex flex-col gap-1">
          <span className="tracking-wider text-white/60">{at}</span>
          <p className="tracking-wide uppercase">
            {body}
            <span className="motion-safe:animate-pulse">_</span>
          </p>
        </div>
      </div>
    </div>
  );
}
