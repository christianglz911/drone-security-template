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
 * menu panel.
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

  // Escape closes the menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 text-white transition-[transform,background-color] duration-300",
        hidden && !open && "-translate-y-full",
        (solid || open) && "bg-ink/85 backdrop-blur-md",
        // Scrolls when the menu is taller than the screen.
        open && "max-h-svh overflow-y-auto overscroll-contain",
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

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="gutter relative border-t border-white/10 pt-2 pb-6 lg:hidden"
        >
          <ul className="flex flex-col text-lg font-medium">
            {nav.map((link) => (
              <li key={link.label} className="border-b border-white/10">
                <a href={link.href} onClick={() => setOpen(false)} className="block py-4">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
