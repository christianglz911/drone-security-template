import DitherImage from "@/components/effects/dither-image";
import Hills from "@/components/effects/hills";
import SlideUpList from "@/components/effects/slide-up-list";
import Headline from "@/components/ui/headline";
import { site } from "@/config/site";
import { RAMP_DARK } from "@/config/theme";

const { title, items } = site.applications;

export default function Applications() {
  return (
    // Opaque and above the sticky hero, which stays pinned for the whole page;
    // rises over What we do on the same rounded corners as the other sections.
    <section
      id="applications"
      aria-labelledby="applications-title"
      className="gutter relative z-10 -mt-4 overflow-hidden rounded-t-card bg-ink py-24 text-white lg:py-32"
    >
      {/* Rolling hills behind everything, faint enough to read as texture. */}
      <Hills className="absolute inset-0 opacity-25" />
      {/* Sinks the lower part to black, easing into the next section. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-linear-to-b from-transparent to-black"
      />

      <h2 id="applications-title" className="title-section relative max-w-[26ch]">
        <Headline text={title} accent="text-brand-bright" />
      </h2>

      <SlideUpList className="mt-14 grid gap-4 md:grid-cols-3 lg:mt-20 lg:gap-5">
        {items.map((item) => (
          <li
            key={item.title}
            className="flex flex-col overflow-hidden rounded-card border border-white/10 bg-panel"
          >
            <div className="relative aspect-[4/3]">
              <DitherImage src={item.image} alt={item.alt} tones={RAMP_DARK} className="absolute inset-0" />
              {/* Lets the print sink into the card above the copy. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-panel to-transparent"
              />
            </div>
            <div className="flex flex-col gap-2 p-6 lg:p-8">
              <h3 className="text-[clamp(1.25rem,1.6vw,1.5rem)] leading-tight font-medium tracking-tight">
                {item.title}
              </h3>
              <p className="max-w-[300px] text-sm leading-relaxed text-white/70">{item.body}</p>
            </div>
          </li>
        ))}
      </SlideUpList>
    </section>
  );
}
