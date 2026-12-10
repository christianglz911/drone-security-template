import type { CSSProperties } from "react";
import { theme } from "@/config/theme";
import { cn } from "@/lib/cn";

/**
 * The HUD kit: every overlay on the page draws from these. Two line weights,
 * one bracket, and one meaning per colour.
 */
export const HUD = {
  /** Hairlines: grids, reticle rings, dividers. */
  line: 1,
  /** Emphasis: brackets and outlines. */
  stroke: 2,
  /** Length of a corner bracket's arms, in px. */
  bracket: 14,
  color: {
    /** The system working: tracking, OK, live. */
    system: theme.brandBright,
    /** Contact made, something needs attention. */
    alert: theme.alert,
    /** Degraded, low, watch. */
    warn: theme.warn,
    /** Plain overlay, no state. */
    neutral: "#ffffff",
  },
} as const;

export type HudTone = keyof typeof HUD.color;

const CORNERS = {
  "top-left": { top: 0, left: 0, borderTopWidth: HUD.stroke, borderLeftWidth: HUD.stroke },
  "top-right": { top: 0, right: 0, borderTopWidth: HUD.stroke, borderRightWidth: HUD.stroke },
  "bottom-left": { bottom: 0, left: 0, borderBottomWidth: HUD.stroke, borderLeftWidth: HUD.stroke },
  "bottom-right": { bottom: 0, right: 0, borderBottomWidth: HUD.stroke, borderRightWidth: HUD.stroke },
} satisfies Record<string, CSSProperties>;

type Corner = keyof typeof CORNERS;

const SETS: Record<"all" | "top", Corner[]> = {
  all: ["top-left", "top-right", "bottom-left", "bottom-right"],
  top: ["top-left", "top-right"],
};

/**
 * Corner brackets around the nearest positioned parent, `offset` px outside
 * its edges (negative to sit inside).
 */
export function HudBrackets({
  tone = "system",
  corners = "all",
  offset = 12,
  className,
}: {
  tone?: HudTone;
  corners?: "all" | "top";
  offset?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none absolute", className)}
      style={{ inset: -offset }}
    >
      {SETS[corners].map((corner) => (
        <span
          key={corner}
          className="absolute border-0 border-solid"
          style={{
            ...CORNERS[corner],
            width: HUD.bracket,
            height: HUD.bracket,
            borderColor: HUD.color[tone],
          }}
        />
      ))}
    </span>
  );
}
