"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BUTTON } from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";
import { useScrollFrame } from "@/lib/use-scroll-frame";

const { nav, cta } = site.header;

// Past this, the header takes a solid background and may tuck away.
const SOLID_AFTER = 80;
// How long without scrolling counts as stopped.
const STOPPED_MS = 400;

/**
 * The site header, fixed for the whole page. Clear over the hero, solid once
 * the page has scrolled. It tucks away while scrolling down, and returns on
 * any scroll up or once the scrolling stops. Below lg the links move into a
 * full-screen menu.
 */
export default function SiteHeader() {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);
  const stopTimer = useRef(0);

  useScrollFrame(() => {
    const y = window.scrollY;
    setSolid(y > SOLID_AFTER);
    // Small jitters don't flip it; a real move does.
    if (Math.abs(y - lastY.current) > 6) {
      setHidden(y > lastY.current && y > SOLID_AFTER * 4);
      lastY.current = y;
    }
    window.clearTimeout(stopTimer.current);
    stopTimer.current = window.setTimeout(() => setHidden(false), STOPPED_MS);
  });

  // The open menu covers the page, which is held still and out of reach behind
  // it. Escape closes it, as does a screen wide enough to show the links (lg).
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const page = document.querySelectorAll<HTMLElement>("main, footer");
    const wide = window.matchMedia("(min-width: 64rem)");
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    root.style.overflow = "hidden";
    page.forEach((el) => (el.inert = true));
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", close);
    return () => {
      root.style.overflow = "";
      page.forEach((el) => (el.inert = false));
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 text-white transition-[translate,background-color] duration-500 motion-reduce:transition-none",
          hidden && !open && "-translate-y-full",
          open ? "bg-ink" : solid && "bg-ink/85 backdrop-blur-md",
        )}
      >
        {/* Top shade so the nav reads over the brightest frames of the video. */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 bg-linear-to-b from-black/70 to-transparent transition-opacity duration-300",
            (solid || open) && "opacity-0",
          )}
        />
        <div className="gutter relative flex items-center justify-between py-5 sm:py-6">
          {/* "#top" glides back up the page; a link to "/" from "/" doesn't scroll. */}
          <a href="#top" onClick={() => setOpen(false)} className="shrink-0" aria-label={`${site.name} home`}>
            {site.logo ? (
              <Image {...site.logo} alt="" priority className="h-[17px] w-auto" />
            ) : (
              <span className="font-heading text-xl leading-none uppercase">{site.name}</span>
            )}
          </a>
          <nav aria-label="Main" className="flex items-center gap-3 lg:gap-10">
            <ul className="hidden items-center gap-6 text-sm font-medium uppercase lg:flex">
              {nav.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="transition-opacity hover:opacity-70">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <a href={cta.href} onClick={() => setOpen(false)} className={cn(BUTTON, "h-9 px-4")}>
              {cta.label}
            </a>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
              className="flex size-9 items-center justify-center rounded-full border border-white/30 lg:hidden"
            >
              <Icon name={open ? "close" : "menu"} className="size-4" />
            </button>
          </nav>
        </div>
      </header>

      {/* Under the header, whose height it starts below. The links share the
          screen, and scroll when they don't fit. */}
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        className={cn(
          "gutter fixed inset-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-ink pt-19 pb-6 text-white transition-[opacity,visibility] duration-300 sm:pt-21 lg:hidden",
          !open && "invisible opacity-0",
        )}
      >
        <ul className="flex flex-1 flex-col border-t border-white/10 text-2xl font-medium">
          {nav.map((link) => (
            <li key={link.label} className="flex max-h-28 flex-1 border-b border-white/10">
              <a href={link.href} onClick={() => setOpen(false)} className="flex flex-1 items-center py-4">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
