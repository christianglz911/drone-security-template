import LayerStack from "@/components/effects/layer-stack";
import Headline from "@/components/ui/headline";
import { site } from "@/config/site";

const { title, label } = site.controlLayer;

// A theme colour at a strength from 0 to 100.
const tint = (color: "ink" | "brand", strength: number) =>
  `color-mix(in srgb, var(--${color}) ${strength}%, transparent)`;

// Square cells, twelve to a side.
const CELL = "calc(100% / 12)";
const grid = (line: string) => ({
  backgroundImage: `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px)`,
  backgroundSize: `${CELL} ${CELL}`,
});

// A plain plane of the stack.
function GridPlane({ fade = 0 }: { fade?: number }) {
  return (
    <div
      className="absolute inset-0 border border-ink/20 bg-paper/50"
      style={{ ...grid(tint("ink", 14 - fade * 100)), opacity: 1 - fade * 3 }}
    />
  );
}

// The ground: contour lines around two rises, the real world under the stack.
function TerrainPlane() {
  return (
    <div
      className="absolute inset-0 border border-ink/15 bg-paper/40"
      style={{
        backgroundImage: [
          `repeating-radial-gradient(circle at 32% 38%, transparent 0 13px, ${tint("ink", 16)} 13px 14px)`,
          `repeating-radial-gradient(circle at 74% 70%, transparent 0 17px, ${tint("ink", 12)} 17px 18px)`,
        ].join(", "),
      }}
    />
  );
}

// Live points on the control layer, where the drones are.
const NODES = [
  [22, 30],
  [58, 22],
  [70, 64],
  [36, 72],
];

// The live layer, between the ground and everything above it.
function ControlPlane() {
  return (
    <div
      className="absolute inset-0 border-2 border-brand bg-tint/80"
      style={{ ...grid(tint("brand", 30)), boxShadow: `0 0 80px ${tint("brand", 35)}` }}
    >
      <span className="absolute top-3 left-3 font-mono text-[11px] tracking-[0.2em] text-brand uppercase">
        {label}
      </span>
      {NODES.map(([x, y]) => (
        <span
          key={`${x}-${y}`}
          className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand"
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          <span className="absolute inset-0 rounded-full bg-brand motion-safe:animate-ping" />
        </span>
      ))}
    </div>
  );
}

export default function ControlLayer() {
  return (
    // Rises over the end of How it works on rounded corners, like the
    // "What we do" card over the hero.
    <section
      id="control-layer"
      aria-labelledby="control-layer-title"
      className="relative z-10 -mt-4 overflow-hidden rounded-t-card bg-paper text-ink"
    >
      <div className="gutter grid min-h-svh items-center gap-8 py-24 lg:grid-cols-[1fr_1.1fr] lg:py-32">
        <h2 id="control-layer-title" className="title-section max-w-[18ch]">
          <Headline text={title} accent="text-brand" />
        </h2>

        <LayerStack className="h-[min(620px,110vw)]">
          {[
            <TerrainPlane key="terrain" />,
            <GridPlane key="grid-low" />,
            <ControlPlane key="control" />,
            <GridPlane key="grid-high" fade={0.03} />,
            <GridPlane key="grid-top" fade={0.06} />,
          ]}
        </LayerStack>
      </div>
    </section>
  );
}
