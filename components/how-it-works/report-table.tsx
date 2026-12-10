import { HUD, HudBrackets, type HudTone } from "@/components/ui/hud";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";

const [status, location, time, activity, battery] = site.howItWorks.report;

// Battery cells: lit count and HUD tone, out of BATTERY_CELLS.
const BATTERY_CELLS = 9;

// Placeholder rows: status, bar widths (share of their column), battery.
// Status and battery use the HUD's meanings: system OK, warn, alert. The
// alert row is the target from step three, filed with the rest.
const ROWS: {
  status: HudTone;
  location: number;
  activity: number;
  battery: [number, HudTone];
}[] = [
  { status: "system", location: 0.75, activity: 0.71, battery: [6, "system"] },
  { status: "warn", location: 0.52, activity: 0.37, battery: [1, "alert"] },
  { status: "alert", location: 0.75, activity: 0.69, battery: [6, "system"] },
  { status: "system", location: 0.64, activity: 0.78, battery: [3, "system"] },
  { status: "warn", location: 0.52, activity: 0.37, battery: [6, "system"] },
  { status: "system", location: 0.75, activity: 0.69, battery: [4, "warn"] },
  { status: "warn", location: 0.64, activity: 0.78, battery: [6, "system"] },
  { status: "system", location: 0.52, activity: 0.37, battery: [3, "warn"] },
  { status: "warn", location: 0.75, activity: 0.69, battery: [6, "system"] },
];

// Phones and tablets drop the activity column; phones pack the rest tighter.
const COLUMNS =
  "grid grid-cols-[0.8fr_2.2fr_1.9fr_2.6fr] items-center gap-x-2 px-3 md:grid-cols-[1.5fr_3.1fr_1.9fr_2.4fr] md:gap-x-0 md:px-10 lg:grid-cols-[1.5fr_3.1fr_1.4fr_3fr_2.4fr]";

// A placeholder for one value: a share of its column, or a fixed box.
function Bar({
  width,
  bright,
  className,
}: {
  width?: number;
  bright?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "block h-5 border",
        bright
          ? "border-white/20 bg-linear-to-r from-white/30 to-white/15"
          : "border-white/[0.06] bg-white/[0.07]",
        className,
      )}
      style={width === undefined ? undefined : { width: `${width * 100}%` }}
    />
  );
}

/**
 * The operator's feed: every patrol logged with its status, place, time,
 * activity and battery. Placeholder bars stand in for the data, as in a
 * product shot. Rows file in each time `live` turns on.
 */
export default function ReportTable({ live }: { live: boolean }) {
  return (
    <div aria-hidden="true" className="relative font-mono">
      <HudBrackets corners="top" />

      <div
        className={cn(
          COLUMNS,
          "h-[52px] border-t border-white/10 bg-panel-alt text-xs text-white/45 md:h-[70px] md:text-[15px] short:h-9",
        )}
      >
        <span>{status}</span>
        <span className="flex items-center justify-between md:pr-6">
          {location} <span className="hidden tracking-widest md:inline">•••</span>
        </span>
        <span>{time}</span>
        <span className="hidden items-center justify-between pr-6 lg:flex">
          {activity} <span className="tracking-widest">•••</span>
        </span>
        <span className="whitespace-nowrap">{battery}</span>
      </div>

      {/* Rows sink into the dark toward the bottom. */}
      <ul className="[mask-image:linear-gradient(to_bottom,black_50%,transparent)]">
        {ROWS.map((r, i) => (
          <li
            key={i}
            className={cn(
              COLUMNS,
              "h-12 md:h-[clamp(40px,6.2svh,60px)] short:h-[clamp(24px,6.2svh,60px)]",
              i % 2 ? "bg-panel-alt" : "bg-panel",
              live ? "motion-safe:animate-slide" : "opacity-0",
            )}
            style={{ animationDelay: `${0.15 + i * 0.07}s` }}
          >
            <span className="relative flex size-[18px] items-center justify-center rounded-full border-2" style={{ borderColor: `${HUD.color[r.status]}66` }}>
              <span className="size-2.5 rounded-full" style={{ backgroundColor: HUD.color[r.status] }} />
              {r.status === "alert" && (
                <span
                  className="absolute inset-[-4px] rounded-full border border-alert motion-safe:animate-ping"
                />
              )}
            </span>
            <span className="md:pr-6">
              <Bar width={r.location} bright={r.status === "alert"} />
            </span>
            <span className="flex items-center gap-1.5 text-white">
              <Bar bright={r.status === "alert"} className="w-[22px]" />
              <span className="leading-none">:</span>
              <Bar bright={r.status === "alert"} className="w-[22px]" />
            </span>
            <span className="hidden pr-6 lg:block">
              <Bar width={r.activity} bright={r.status === "alert"} />
            </span>
            <span className="flex gap-[3px]">
              {Array.from({ length: BATTERY_CELLS }, (_, c) => (
                <span
                  key={c}
                  className="size-2 border-[1.5px] md:size-2.5"
                  style={
                    c < r.battery[0]
                      ? { backgroundColor: HUD.color[r.battery[1]], borderColor: HUD.color[r.battery[1]] }
                      : { borderColor: "rgb(255 255 255 / 0.35)" }
                  }
                />
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
