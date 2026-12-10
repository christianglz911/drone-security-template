import { HUD } from "@/components/ui/hud";
import { cn } from "@/lib/cn";

// The ring's ticks, every 30°, longer at the quarters.
const TICKS = Array.from({ length: 12 }, (_, i) => ({ angle: i * 30, length: i % 3 ? 5 : 11 }));

/** The drone's search reticle. It closes in each time `live` turns on. */
export default function Reticle({ live }: { live: boolean }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      stroke={HUD.color.system}
      strokeWidth={HUD.line}
      className={cn(
        "w-full origin-center transition-opacity duration-300 [&_*]:[vector-effect:non-scaling-stroke]",
        live ? "opacity-100 motion-safe:animate-close-in" : "opacity-0",
      )}
    >
      {/* Two dashed rings turning against each other. */}
      <g className="origin-center motion-safe:animate-spin-slow">
        <circle cx="100" cy="100" r="92" strokeDasharray="2 7" opacity="0.6" />
      </g>
      <g className="origin-center [animation-direction:reverse] motion-safe:animate-spin-slow">
        <circle cx="100" cy="100" r="78" strokeDasharray="90 33" />
      </g>
      {TICKS.map(({ angle, length }) => (
        <path key={angle} d={`M100 32v${length}`} transform={`rotate(${angle} 100 100)`} />
      ))}
      {/* Brackets round the target, and the sight in the middle. */}
      <g strokeWidth={HUD.stroke}>
        <path d="M66 78V66H78M122 66h12v12M134 122v12h-12M78 134H66v-12" />
      </g>
      <path d="M100 92v6M100 102v6M92 100h6M102 100h6" />
    </svg>
  );
}
