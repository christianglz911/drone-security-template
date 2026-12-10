import { type CSSProperties, type ReactNode } from "react";
import { HUD } from "@/components/ui/hud";
import Icon, { type IconName } from "@/components/ui/icon";
import { site } from "@/config/site";
import { RAMP_DARK } from "@/config/theme";
import { cn } from "@/lib/cn";

const { orders, zones, alerts, heatmap } = site.howItWorks.modules;

/** Each visual plays in when `live` turns on, and resets when it turns off. */
type Live = { live: boolean };

/** Delays a transition on the way in only, so the reset is immediate. */
const after = (seconds: number, live: boolean): CSSProperties => ({
  transitionDelay: live ? `${seconds}s` : "0s",
});

/** A row of options with the first one picked. */
function Options({ options, live, delay }: Live & { options: string[]; delay: number }) {
  return (
    <span className="flex w-full border border-white/10 font-mono text-[11px]">
      {options.map((option, i) => {
        const picked = live && i === 0;
        return (
          <span
            key={option}
            className={cn(
              "flex-1 px-1 py-1 text-center whitespace-nowrap transition-colors duration-200",
              picked ? "bg-brand-bright/20 text-brand-bright" : "text-white/45",
            )}
            style={after(delay, picked)}
          >
            {option}
          </span>
        );
      })}
    </span>
  );
}

/** 001: the order as it is typed, and the day's hours filling up. */
function OrdersVisual({ live }: Live) {
  const letters = orders.command.length;
  return (
    <span className="flex w-full flex-col gap-3">
      <span className="flex min-h-9 w-full items-center overflow-hidden border border-white/10 bg-black/40 px-2.5 py-1.5 font-mono text-xs whitespace-nowrap text-white/85">
        <span className="mr-2 text-brand-bright">&gt;</span>
        <span
          className={cn("overflow-hidden", live && "motion-safe:animate-type")}
          style={{ width: `${letters}ch`, animationTimingFunction: `steps(${letters})` }}
        >
          {orders.command}
        </span>
        <span className="ml-px h-[1.1em] w-[0.55em] shrink-0 bg-brand-bright motion-safe:animate-pulse" />
      </span>
      <Options options={orders.options} live={live} delay={1.2} />
      <span className="flex gap-[2px]">
        {Array.from({ length: 24 }, (_, hour) => (
          <span
            key={hour}
            className={cn("h-2.5 flex-1 transition-colors duration-200", live ? "bg-brand" : "bg-white/10")}
            style={after(1.3 + hour * 0.02, live)}
          />
        ))}
      </span>
    </span>
  );
}

// 002: the boundary, the route flown inside it, and the drone on its loop.
const FENCE = "M8 62 L26 12 L84 6 L152 22 L146 76 L60 86 Z";
const ROUTE = "M30 60 C34 30 60 22 90 24 C124 26 136 44 128 60 C118 76 70 76 52 70 C40 66 32 64 30 60 Z";

function ZonesVisual({ live }: Live) {
  // Strokes drawn from nothing to their full length.
  const stroke = (delay: number) => ({
    pathLength: 1,
    strokeDasharray: 1,
    strokeDashoffset: live ? 0 : 1,
    className: "transition-[stroke-dashoffset] duration-1000 ease-in-out motion-reduce:transition-none",
    style: after(delay, live),
  });
  return (
    <svg viewBox="0 0 160 92" fill="none" stroke={HUD.color.system} className="size-full">
      <path d={FENCE} fill={HUD.color.system} fillOpacity="0.06" strokeWidth="1.2" {...stroke(0.3)} />
      <path d={ROUTE} {...stroke(1)} />
      {live && (
        <circle r="3" fill={HUD.color.system} stroke="none" className="motion-reduce:hidden">
          <animateMotion dur="7s" begin="2s" repeatCount="indefinite" path={ROUTE} />
        </circle>
      )}
    </svg>
  );
}

// 003: alerts running out from the drone to every channel, on a 160×116 board.
const CENTER = { x: 80, y: 58 };
const CHANNELS: { icon: IconName; x: number; y: number }[] = [
  { icon: "phone", x: 24, y: 20 },
  { icon: "message", x: 80, y: 12 },
  { icon: "bell", x: 136, y: 20 },
  { icon: "dashboard", x: 24, y: 96 },
  { icon: "mail", x: 80, y: 104 },
  { icon: "code", x: 136, y: 96 },
];
const at = ({ x, y }: { x: number; y: number }) => ({ left: `${(x / 160) * 100}%`, top: `${(y / 116) * 100}%` });

function AlertsVisual({ live }: Live) {
  return (
    <span className="relative aspect-[160/116] w-full">
      <svg viewBox="0 0 160 116" fill="none" className="absolute inset-0 size-full">
        {CHANNELS.map((channel, i) => {
          // Out to the side along the middle, then up or down to the channel.
          const line = `M${CENTER.x} ${CENTER.y}H${channel.x}V${channel.y}`;
          return (
            <g key={channel.icon}>
              <path d={line} stroke="white" strokeOpacity="0.15" />
              {live && (
                <path
                  d={line}
                  pathLength={1}
                  stroke={HUD.color.system}
                  strokeDasharray="0.2 1"
                  strokeDashoffset="1.2"
                  className="motion-safe:animate-signal"
                  style={{ animationDelay: `${i * 0.4}s` }}
                />
              )}
            </g>
          );
        })}
      </svg>
      {CHANNELS.map((channel, i) => (
        <span
          key={channel.icon}
          className={cn(
            "absolute flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg border border-white/10 bg-ink text-white transition-[opacity,scale] duration-300 xl:size-9",
            live ? "scale-100 opacity-100" : "scale-75 opacity-0",
          )}
          style={{ ...at(channel), ...after(0.1 + i * 0.1, live) }}
        >
          <Icon name={channel.icon} className="size-4" />
        </span>
      ))}
      <span
        className="absolute flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl border border-white/15 bg-ink text-brand-bright xl:size-12"
        style={at(CENTER)}
      >
        <Icon name="drone" className="size-5 xl:size-6" />
      </span>
    </span>
  );
}

// 004: activity over the area, two hot spots on a quiet field.
const HEAT_COLS = 16;
const HEAT_ROWS = 7;
const HOTSPOTS = [
  [4, 2, 2.2],
  [11, 4, 2.8],
];
const HEAT = Array.from({ length: HEAT_COLS * HEAT_ROWS }, (_, i) => {
  const x = i % HEAT_COLS;
  const y = Math.floor(i / HEAT_COLS);
  const heat = Math.max(...HOTSPOTS.map(([hx, hy, r]) => Math.exp(-((x - hx) ** 2 + (y - hy) ** 2) / (r * r))));
  // A little fixed grain so the quiet cells aren't flat.
  return Math.min(1, 0.06 + heat * 0.9 + ((x * 7 + y * 13) % 5) * 0.02);
});

function HeatmapVisual({ live }: Live) {
  return (
    <span className="flex w-full flex-col gap-3">
      <span className="grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${HEAT_COLS}, minmax(0, 1fr))` }}>
        {HEAT.map((heat, i) => (
          <span
            key={i}
            className="aspect-square transition-opacity duration-300"
            style={{
              backgroundColor: RAMP_DARK[Math.round(heat * (RAMP_DARK.length - 1))],
              opacity: live ? 1 : 0.15,
              ...after(0.3 + (i % HEAT_COLS) * 0.04, live),
            }}
          />
        ))}
      </span>
      <Options options={heatmap.options} live={live} delay={1} />
    </span>
  );
}

const MODULES: { title: string; body: string; visual: (props: Live) => ReactNode }[] = [
  { ...orders, visual: OrdersVisual },
  { ...zones, visual: ZonesVisual },
  { ...alerts, visual: AlertsVisual },
  { ...heatmap, visual: HeatmapVisual },
];

/**
 * Four cards for the last step, dealt in when `live` turns on. A carousel on
 * phones, a row from tablets up. Illustrative values only.
 */
export default function ModuleCards({ live }: Live) {
  return (
    <ul className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-auto md:grid md:w-[min(1280px,calc(100%-64px))] md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
      {MODULES.map(({ title, body, visual: Visual }, i) => (
        <li
          key={title}
          className={cn(
            "flex w-[240px] shrink-0 snap-center max-md:short:w-[clamp(190px,48svh,240px)] flex-col overflow-hidden rounded-card border border-white/10 bg-panel md:w-auto",
            live ? "motion-safe:animate-rise" : "opacity-0",
          )}
          style={{ animationDelay: `${i * 0.1}s` }}
        >
          <div className="flex aspect-[564/410] items-center justify-center overflow-hidden bg-white/[0.03] bg-[radial-gradient(rgb(255_255_255/0.2)_1px,transparent_1px)] bg-[size:32px_32px] p-5 short:p-3">
            <Visual live={live} />
          </div>
          <div className="flex flex-col gap-2 p-5 short:p-3">
            <span className="font-mono text-xs tracking-[0.2em] text-brand-bright short:hidden">00{i + 1}</span>
            <h3 className="text-lg leading-tight font-medium tracking-tight xl:text-xl">{title}</h3>
            <p className="text-sm leading-relaxed text-white/60 short:sr-only">{body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
