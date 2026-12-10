"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ContactAlert, TargetLock } from "@/components/how-it-works/contact-alert";
import ModuleCards from "@/components/how-it-works/module-cards";
import ReportTable from "@/components/how-it-works/report-table";
import Reticle from "@/components/how-it-works/reticle";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";
import { clamp01, easeInOut, lerp, progress, type Range } from "@/lib/math";
import { useScrollFrame } from "@/lib/use-scroll-frame";

const { title, steps, operator: operatorPhoto, drone: dronePhoto, scene } = site.howItWorks;

// Scroll progress (0–1) for the four transitions; each step holds between.
const OPERATOR_LEAVES: Range = [0.12, 0.22];
const DRONE_LEAVES: Range = [0.34, 0.44];
const TO_REPORTS: Range = [0.56, 0.65];
const TO_SETUP: Range = [0.76, 0.88];
// When each step's copy is shown: fade in, fade out (around the transitions).
const COPY: (Range | null)[][] = [
  [null, [0.1, 0.15]],
  [[0.19, 0.24], [0.32, 0.37]],
  [[0.41, 0.46], [0.54, 0.59]],
  [[0.62, 0.67], [0.74, 0.79]],
  [[0.85, 0.9], null],
];
// Section height in viewports; the stage stays pinned for all but the last one.
const LENGTH = 6;

// The point the push in scales from, as fractions of the screen.
const ZOOM_ORIGIN = { x: 0.34, y: 0.47 };
// The reticle's width relative to the target, so it closes around it.
const RETICLE_SPAN = 1.7;
// The lock's side relative to the target, and the contact alert beside it.
const LOCK_SPAN = 1.2;
const ALERT_GAP = 24;

/** The current UTC time, as 2026-01-31 23:59:59Z. */
const timestamp = () => `${new Date().toISOString().slice(0, 19).replace("T", " ")}Z`;

/**
 * A pinned stage that pushes in through three depths as you scroll: the
 * operator directing the drone, the drone itself, then the target it is
 * watching. The nearest layer leaves past the camera at each step and the
 * focus racks out to the next, so what is left grows sharper and brighter.
 * Then the scene goes dark and the sighting files into the reports feed,
 * which last steps back for the four module cards.
 */
export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const landRef = useRef<HTMLDivElement>(null);
  const droneRef = useRef<HTMLDivElement>(null);
  const operatorRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const lockRef = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const reportsRef = useRef<HTMLDivElement>(null);
  const modulesRef = useRef<HTMLDivElement>(null);
  const copyRefs = useRef<(HTMLLIElement | null)[]>([]);
  // Each scene's overlay plays in while its step holds the frame.
  const [searching, setSearching] = useState(false);
  const [contact, setContact] = useState(false);
  const [contactAt, setContactAt] = useState("");
  const [reporting, setReporting] = useState(false);
  const [configuring, setConfiguring] = useState(false);

  useScrollFrame(() => {
    const section = sectionRef.current;
    const land = landRef.current;
    const drone = droneRef.current;
    const operator = operatorRef.current;
    const reticle = reticleRef.current;
    const lock = lockRef.current;
    const alert = alertRef.current;
    const reports = reportsRef.current;
    const modules = modulesRef.current;
    if (!section || !land || !drone || !operator || !reticle || !lock || !alert || !reports || !modules) {
      return;
    }

    const rect = section.getBoundingClientRect();
    const alertWidth = alert.offsetWidth;
    const travel = rect.height - window.innerHeight;
    const p = travel > 0 ? clamp01(-rect.top / travel) : 0;
    const o = easeInOut(progress(p, OPERATOR_LEAVES));
    const d = easeInOut(progress(p, DRONE_LEAVES));
    const r = easeInOut(progress(p, TO_REPORTS));
    const s = easeInOut(progress(p, TO_SETUP));
    const found = d > 0.95 && r < 0.05;
    if (found && !contact) setContactAt(timestamp());
    setContact(found);
    setSearching(o > 0.9 && d < 0.05);
    setReporting(r > 0.6 && s < 0.5);
    setConfiguring(s > 0.6);

    // The land comes forward: a slow push in toward the target, sharper and
    // brighter as each layer in front of it clears, then sinks into the
    // dark behind the reports.
    const zoom = 1.05 + 0.17 * o + 0.08 * d + 0.05 * r;
    land.style.transform = `scale(${zoom})`;
    land.style.filter = `blur(${(4 * (1 - o) + 5 * (1 - d) + 10 * r).toFixed(2)}px) brightness(${((0.73 + 0.15 * o + 0.12 * d) * (1 - 0.8 * r)).toFixed(3)})`;

    // The feed rises in, then steps back and fades as the module cards
    // take its place.
    const feed = r * (1 - s);
    reports.style.opacity = feed.toFixed(3);
    reports.style.transform = `translate(-50%, ${((1 - r) * 40).toFixed(1)}px) scale(${(1 - 0.06 * s).toFixed(4)})`;
    reports.style.visibility = feed > 0.01 ? "visible" : "hidden";
    modules.style.opacity = s.toFixed(3);
    modules.style.transform = `translateY(${((1 - s) * 30).toFixed(1)}px)`;
    // Not hidden, so screen readers can reach the cards at any time.
    modules.style.pointerEvents = s > 0.01 ? "auto" : "none";

    // Pin the overlays to the target: through object-cover, then the push in.
    const w = land.clientWidth;
    const h = land.clientHeight;
    const cover = Math.max(w / scene.width, h / scene.height);
    const pw = scene.width * cover;
    const ph = scene.height * cover;
    const ox = ZOOM_ORIGIN.x * w;
    const oy = ZOOM_ORIGIN.y * h;
    const tx = (w - pw) * 0.5 + scene.target.x * pw;
    const ty = (h - ph) * scene.focusY + scene.target.y * ph;
    const cx = ox + (tx - ox) * zoom;
    const cy = oy + (ty - oy) * zoom;
    const targetW = scene.target.width * pw * zoom;
    reticle.style.left = `${cx.toFixed(1)}px`;
    reticle.style.top = `${cy.toFixed(1)}px`;
    reticle.style.width = `${(targetW * RETICLE_SPAN).toFixed(1)}px`;

    // The lock sits on the target; the alert beside it, or above it
    // when there is no room to the right (below would meet the copy).
    const side = targetW * LOCK_SPAN;
    lock.style.left = `${(cx - side / 2).toFixed(1)}px`;
    lock.style.top = `${(cy - side / 2).toFixed(1)}px`;
    lock.style.width = lock.style.height = `${side.toFixed(1)}px`;
    const right = cx + side / 2 + ALERT_GAP;
    if (right + alertWidth + 16 <= w) {
      alert.style.left = `${right.toFixed(1)}px`;
      alert.style.top = `${(cy - side / 2).toFixed(1)}px`;
    } else {
      alert.style.left = `${Math.min(Math.max(16, cx - alertWidth / 2), w - alertWidth - 16).toFixed(1)}px`;
      alert.style.top = `${(cy - side / 2 - 16 - (alert.offsetHeight || 110)).toFixed(1)}px`;
    }

    // The drone starts small over the road, grows into focus once the
    // operator clears, then sweeps past the lens to hand over to the target.
    drone.style.opacity = (1 - d).toFixed(3);
    drone.style.left = `${lerp(36, 50, o)}%`;
    drone.style.top = `${lerp(22, 63, o)}%`;
    drone.style.transform = `translate(-50%, -50%) scale(${(lerp(0.3, 1, o) * lerp(1, 1.25, d)).toFixed(4)})`;
    drone.style.filter = `blur(${(2 * (1 - o) + 6 * d).toFixed(2)}px)`;

    // The operator, nearest of all, leaves first, off to the right.
    operator.style.opacity = (1 - o).toFixed(3);
    operator.style.transform = `translateX(${(o * 25).toFixed(2)}%) scale(${lerp(1, 1.08, o).toFixed(4)})`;
    operator.style.filter = `blur(${(8 * o).toFixed(2)}px)`;

    const shown = COPY.map(
      ([enter, leave]) => (enter ? progress(p, enter) : 1) * (leave ? 1 - progress(p, leave) : 1),
    );
    copyRefs.current.forEach((el, i) => {
      if (!el) return;
      el.style.opacity = shown[i].toFixed(3);
      el.style.transform = `translateY(${((1 - shown[i]) * 16).toFixed(1)}px)`;
    });
  });

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="relative z-10 bg-ink text-white"
      style={{ height: `${LENGTH * 100}svh` }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Far: the scene, zooming in around its target. */}
        <div
          ref={landRef}
          className="absolute inset-0 will-change-[transform,filter]"
          style={{ transformOrigin: `${ZOOM_ORIGIN.x * 100}% ${ZOOM_ORIGIN.y * 100}%` }}
        >
          <Image
            src={scene.src}
            alt={scene.alt}
            fill
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: `50% ${scene.focusY * 100}%` }}
          />
        </div>

        {/* Step two: the reticle on the target. Sharp, unlike the land under
            it, and behind the drone, which is nearer. */}
        <div
          ref={reticleRef}
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
        >
          <Reticle live={searching} />
        </div>

        {/* Step three: the target locked in red, and the contact alert. */}
        <div ref={lockRef} className="pointer-events-none absolute">
          <TargetLock live={contact} />
        </div>
        <div ref={alertRef} className="pointer-events-none absolute">
          <ContactAlert live={contact} at={contactAt} />
        </div>

        {/* Middle: the drone. The image hovers on its own. */}
        <div
          ref={droneRef}
          className="absolute w-[clamp(280px,40vw,880px)] opacity-0 will-change-[transform,filter,opacity]"
        >
          <Image
            {...dronePhoto}
            alt={dronePhoto.alt}
            sizes="(min-width: 700px) 40vw, 280px"
            className="h-auto w-full motion-safe:animate-hover"
          />
        </div>

        {/* Near: the operator, anchored to the bottom right. */}
        <div
          ref={operatorRef}
          // The whole 3:2 frame fits the screen in landscape, at full height on
          // wide screens and full width on squarer ones. On phones it runs
          // wider than the screen so the operator still fills the lower half.
          className="absolute right-0 bottom-0 aspect-[3/2] w-[min(100%,150svh)] origin-bottom-right will-change-[transform,filter,opacity] portrait:w-[min(150svh,170vw)]"
        >
          <Image
            src={operatorPhoto.src}
            alt={operatorPhoto.alt}
            fill
            sizes="(orientation: portrait) 170vw, 100vw"
            className="object-contain object-right-bottom"
          />
        </div>

        {/* Shade under the copy so it reads on any frame. The top starts at
            solid black to meet the fade at the end of the section above. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.75),transparent_45%),linear-gradient(to_bottom,#000,rgb(0_0_0/0.45)_12%,transparent_30%)]"
        />

        {/* Step four: the reports feed, over the darkened scene. */}
        <div
          ref={reportsRef}
          className="invisible absolute top-36 short:top-32 left-1/2 w-[min(1150px,calc(100%-32px))] opacity-0 md:w-[min(1150px,74%)]"
        >
          <ReportTable live={reporting} />
        </div>

        {/* Step five: the modules, dealt in as the feed steps back. Centred a
            little above the middle, but never up into the label. */}
        <div
          ref={modulesRef}
          className="pointer-events-none absolute inset-x-0 top-34 bottom-[calc(8%+8.5rem)] grid grid-cols-1 content-center-safe opacity-0 short:top-32 short:bottom-0"
        >
          <ModuleCards live={configuring} />
        </div>

        <h2
          id="how-it-works-title"
          className="title-label absolute top-24 left-4 text-white/80 sm:left-8 short:text-sm"
        >
          {title}
        </h2>

        {/* The five steps share one spot and cross-fade. On short screens the
            last two, whose scenes fill the stage, move up beside the label. */}
        <ol className="pointer-events-none absolute right-4 bottom-10 left-4 grid sm:right-8 sm:left-8 lg:bottom-14 short:top-24">
          {steps.map((step, i) => {
            const beside = i >= 3;
            return (
              <li
                key={step.title}
                ref={(el) => {
                  copyRefs.current[i] = el;
                }}
                className={cn(
                  "col-start-1 row-start-1 flex max-w-[360px] flex-col gap-3 self-end",
                  beside && "short:flex-row short:items-baseline short:gap-2 short:self-start short:justify-self-end",
                )}
                style={{ opacity: i === 0 ? 1 : 0 }}
              >
                <span className="eyebrow text-brand-bright">
                  {`0${i + 1}`}
                </span>
                <div className="flex flex-col gap-2">
                  <h3 className={cn("title-item", beside && "short:text-lg short:leading-none")}>{step.title}</h3>
                  <p className={cn("text-sm leading-relaxed text-white/70", beside && "short:sr-only")}>{step.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
