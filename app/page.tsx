import HowItWorks from "@/components/how-it-works/how-it-works";
import SiteFooter from "@/components/layout/site-footer";
import SiteHeader from "@/components/layout/site-header";
import Applications from "@/components/sections/applications";
import Contact from "@/components/sections/contact";
import ControlLayer from "@/components/sections/control-layer";
import Hero from "@/components/sections/hero";
import Team from "@/components/sections/team";
import WhatWeDo from "@/components/sections/what-we-do";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-ink">
        {/* Snap point for the top of the page; the sticky hero can't be one. */}
        <div aria-hidden="true" className="h-0 snap-start" />
        {/* Delete a line to drop that section, and its links in config/site.ts. */}
        <Hero />
        <WhatWeDo />
        <Applications />
        <HowItWorks />
        <ControlLayer />
        <Team />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
