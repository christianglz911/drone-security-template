import DitherRange from "@/components/effects/dither-range";
import ScrollReveal from "@/components/effects/scroll-reveal";
import Icon from "@/components/ui/icon";
import IconTile from "@/components/ui/icon-tile";
import { site } from "@/config/site";
import { RAMP_LIGHT } from "@/config/theme";
import { cn } from "@/lib/cn";

const { title, subtitle, main, more } = site.whatWeDo;

// The strip of this section that shows under the hero before scrolling.
const PEEK_HEIGHT = "max(120px, calc(100svh - var(--hero-height) + var(--hero-overlap)))";

// Content fades in over the second half of the rise, after the intro is gone.
const CONTENT_FADE = {
  opacity: "calc((var(--reveal) - 0.45) / 0.55)",
  transform: "translateY(calc((1 - var(--reveal)) * 32px))",
};

// The two tiles: dark, then light.
const TILES = [
  { block: "bg-ink text-white", number: "text-brand-bright", body: "text-white/70" },
  { block: "bg-paper text-ink", number: "text-brand", body: "text-ink/70" },
];

export default function WhatWeDo() {
  return (
    // Rides up over the sticky hero. While it rests at the bottom only the
    // intro shows; the content fades in as the section reaches the top.
    <ScrollReveal
      id="what-we-do"
      aria-labelledby="what-we-do-title"
      className="relative z-10 flex snap-start flex-col overflow-hidden rounded-t-card bg-paper text-ink lg:h-[max(760px,100svh)]"
      style={{ marginTop: "calc(-1 * var(--hero-overlap))" }}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center justify-center gap-2 px-4 text-center text-ink/75"
        style={{ height: PEEK_HEIGHT, opacity: "calc(1 - var(--reveal) * 2.5)" }}
      >
        <h2 id="what-we-do-title" className="title-label">
          {title}
        </h2>
        <p className="text-sm font-medium">{subtitle}</p>
      </div>

      {/* 01, the large panel: the range with the copy over its open sky. */}
      <div className="relative min-h-[520px] flex-1">
        {/* Starts below the copy so the crests never run under the text. */}
        <div className="absolute inset-x-0 top-[34%] bottom-0 sm:top-[22%]">
          <DitherRange tones={RAMP_LIGHT} altimeterIcon={<Icon name="drone" />} />
        </div>
        {/* Pointer events pass through so the range stays interactive. */}
        <div
          className="gutter pointer-events-none relative flex max-w-[620px] flex-col gap-4 pt-10 lg:pt-14"
          style={CONTENT_FADE}
        >
          <span className="eyebrow text-brand">01</span>
          <h3 className="title-item">{main.title}</h3>
          <p className="max-w-[300px] text-sm leading-relaxed text-ink/70">{main.body}</p>
        </div>
      </div>

      {/* 02 and 03, a row of tiles: icon, copy, icon, copy. On phones the
          icon takes a narrow column so the copy keeps its width. */}
      <div
        className="grid grid-cols-[104px_1fr] sm:grid-cols-2 lg:h-[28%] lg:min-h-[220px] lg:grid-cols-[0.62fr_1.25fr_0.62fr_1.25fr]"
        style={CONTENT_FADE}
      >
        {more.map((item, i) => {
          const tile = TILES[i];
          return (
            <div key={item.title} className="contents">
              <IconTile icon={item.icon} className={cn("min-h-[160px] sm:min-h-[200px]", tile.block)} />
              <div className={cn("flex flex-col justify-center gap-3 p-6 lg:p-8", tile.block)}>
                <span className={cn("eyebrow", tile.number)}>0{i + 2}</span>
                <div className="flex flex-col gap-2">
                  <h3 className="title-item">{item.title}</h3>
                  <p className={cn("max-w-[300px] text-sm leading-relaxed", tile.body)}>{item.body}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ScrollReveal>
  );
}
