import HeroBackdrop from "@/components/sections/hero-backdrop";
import Headline from "@/components/ui/headline";
import { site } from "@/config/site";

const { title, body, tags } = site.hero;

export default function Hero() {
  return (
    // Sticky, so the next section scrolls up over it.
    <section className="sticky top-0 h-(--hero-height) overflow-hidden bg-ink">
      {/* Video and contour map, paused while the page covers them. */}
      <HeroBackdrop>
        <div className="gutter relative flex w-full items-end justify-between gap-12 pb-20 text-white">
          <div className="flex max-w-[560px] flex-col gap-5">
            <h1 className="font-heading text-[clamp(2.5rem,4.2vw,4.5rem)] leading-[0.95] font-bold uppercase">
              <Headline text={title} accent="text-brand-bright" />
            </h1>
            <p className="max-w-[440px] text-[15px] leading-[normal] font-medium md:text-[17px] md:leading-[normal]">
              {body}
            </p>
          </div>
          <ul aria-label="Capabilities" className="hidden max-w-[220px] flex-wrap justify-end gap-1.5 lg:flex">
            {tags.map((tag) => (
              <li
                key={tag}
                className="inline-flex items-center rounded-full border border-white/50 px-2.5 py-1 text-[13px] leading-none text-white/90"
              >
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </HeroBackdrop>
    </section>
  );
}
