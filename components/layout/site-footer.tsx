import DitherWordmark from "@/components/effects/dither-wordmark";
import { site } from "@/config/site";

const { wordmark, meta, columns } = site.footer;

/** Links and small print over the name set huge, cropped by the bottom edge. */
export default function SiteFooter() {
  return (
    <footer className="relative isolate z-10 h-[clamp(380px,36vw,560px)] overflow-hidden bg-ink font-mono text-xs tracking-[0.18em] text-white/85 uppercase">
      <DitherWordmark text={wordmark} />
      {/* Lets the pointer through to the wordmark, apart from the links. */}
      <div className="gutter pointer-events-none relative z-10 pt-9 [&_a]:pointer-events-auto">
        <div className="grid grid-cols-2 gap-6 leading-[1.75] md:grid-cols-[1.25fr_repeat(3,1fr)]">
          <div className="col-span-2 md:col-span-1">
            <strong className="block font-medium">{site.name}</strong>
            <span className="text-white/60">{meta}</span>
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="text-white/55">{column.title}</h3>
              <ul>
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="underline-offset-4 hover:underline">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-7 border-t border-white/15 pt-3 text-right">
          <a href="#top" className="underline-offset-4 hover:underline">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
