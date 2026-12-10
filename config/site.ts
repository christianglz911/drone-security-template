// Everything the site says and shows. Edit this file to make it yours.
//
//   - Put *asterisks* around words to set them in the accent colour.
//   - "\n" in a title starts a new line.
//   - Image paths start at the public/ folder: "/images/x.webp" is
//     public/images/x.webp.
//
// Colours are in config/theme.ts, typefaces in config/fonts.ts. The sections
// and their order are in app/page.tsx.

import type { IconName } from "@/components/ui/icon";

const name = "Acme Aerial";

// Placeholders until you have these pages.
const links = { privacy: "#", terms: "#" };

export const site = {
  name,
  /** Header logo. Leave null to show the name as text. */
  logo: null as { src: string; width: number; height: number } | null,

  /** The browser tab, and the preview when the site is shared. */
  seo: {
    title: `${name} | Drone Security`,
    description: "Autonomous drones that watch your sites and respond to alarms, day and night.",
    /**
     * Your web address, such as "https://example.com". Shared links need it to
     * find their picture (app/opengraph-image.tsx). On Vercel it can stay null.
     */
    url: null as string | null,
  },

  header: {
    nav: [
      { label: "What we do", href: "#what-we-do" },
      { label: "Applications", href: "#applications" },
      { label: "How it works", href: "#how-it-works" },
      { label: "The team", href: "#team" },
      { label: "Contact", href: "#contact" },
    ],
    cta: { label: "Book a demo", href: "#contact" },
  },

  hero: {
    title: "Security\n*from above*",
    body: "Autonomous drones that patrol your sites, check every alarm and show you what's happening as it happens.",
    tags: ["Patrol", "Detect", "Verify", "Report"],
    video: "/videos/hero.mp4",
    /** A smaller copy for phones; square works best. Leave null to use the same one. */
    videoPhone: "/videos/hero-phone.mp4" as string | null,
    /** Shown until the video loads, and instead of it with "reduce motion" on. */
    poster: "/images/hero-poster.jpg",
    /** 1 is real time. */
    videoSpeed: 0.7,
  },

  whatWeDo: {
    title: "What we do",
    subtitle: "Watch. Verify. Respond.",
    /** The first fills the large panel; the other two need an icon. */
    main: {
      title: "Site Patrols",
      body: "Scheduled flights over every fence line and gate.",
    },
    more: [
      {
        icon: "route",
        title: "Alarm Response",
        body: "When an alarm trips, a drone is the first one there.",
      },
      {
        icon: "chart",
        title: "Flight Records",
        body: "Every flight is saved, searchable and ready to share.",
      },
    ] satisfies [Tile, Tile],
  },

  applications: {
    title: "Built for places\ntoo big to watch on foot",
    /** The photos are recoloured to match the theme. 4:3 works best. */
    items: [
      {
        title: "Construction",
        body: "Keep tools and materials safe after the crew goes home.",
        image: "/images/industries/construction.webp",
        alt: "Excavators and crews working on a large foundation pit",
      },
      {
        title: "Farmland",
        body: "Check fences, livestock and equipment across open land.",
        image: "/images/industries/agriculture.webp",
        alt: "Aerial view of crop fields divided by a tree-lined track",
      },
      {
        title: "Energy",
        body: "Guard plants and lines that are hard to reach by road.",
        image: "/images/industries/heavy-industry.webp",
        alt: "Power plant cooling towers releasing steam beyond a field",
      },
    ],
  },

  howItWorks: {
    title: "How it works",
    /** Exactly five: each has its own scene. */
    steps: [
      { title: "Give the Order", body: "Tell the drone where to look, in your own words." },
      { title: "Search the Area", body: "It plans a path and scans as it flies." },
      { title: "Spot the Threat", body: "People and vehicles are flagged on sight." },
      { title: "Get the Report", body: "Each flight is logged and sent to your team." },
      { title: "Stay Covered", body: "Set the schedule once and the patrols keep running." },
    ] satisfies [Step, Step, Step, Step, Step],

    /** Step 1: the person in front. A transparent 3:2 cutout. */
    operator: {
      src: "/images/how-it-works/operator.webp",
      alt: "An operator speaking into a handheld radio",
    },
    /** Step 2: the drone. A transparent cutout. */
    drone: {
      src: "/images/how-it-works/drone.webp",
      alt: "A quadcopter drone hovering",
      width: 2000,
      height: 588,
    },
    /**
     * Steps 1 to 3: the scene behind, and what the drone finds in it. With a
     * new photo, change every number here too: they aim the red box.
     */
    scene: {
      src: "/images/how-it-works/landscape.webp",
      alt: "A pickup truck on a gravel road across an alpine pasture",
      width: 1125,
      height: 2000,
      /** Which part stays in view when the photo is cropped, 0 top to 1 bottom. */
      focusY: 0.78,
      /** The target: its centre and width, as fractions of the photo. */
      target: { x: 0.343, y: 0.6915, width: 0.117 },
    },
    /** Step 3: the alert beside the target. */
    alert: { title: "Vehicle detected", body: "Waiting for operator", icon: "vehicle" as IconName },
    /** Step 4: the table headings. */
    report: ["Status", "Location", "Time", "Activity", "Battery"],
    /** Step 5: the four cards. */
    modules: {
      orders: {
        title: "Simple orders",
        body: "Type what you need. The drone works out the flight.",
        command: "Check the east gate",
        options: ["24/7", "Nights", "Custom"],
      },
      zones: { title: "Patrol zones", body: "Draw a boundary and the drone stays inside it." },
      alerts: { title: "Instant alerts", body: "Reach your team on whatever they use." },
      heatmap: {
        title: "Activity maps",
        body: "Find out where trouble tends to start.",
        options: ["Day", "Week", "Month"],
      },
    },
  },

  controlLayer: {
    title: "Your whole site\nin *one live view*",
    /** Printed on the middle plane. */
    label: "Live view",
  },

  team: {
    title: "Meet the team",
    /** Portraits a little taller than wide work best. They are shown in black and white. */
    members: [
      {
        name: "Alex Morgan",
        role: "CEO",
        photo: "/images/team/portrait-1.webp",
        background: ["Previous role, Company", "Second highlight", "Degree, University"],
      },
      {
        name: "Sam Rivera",
        role: "CTO",
        photo: "/images/team/portrait-2.webp",
        background: ["Previous role, Company", "Second highlight", "Degree, University"],
      },
    ],
  },

  contact: {
    title: "Contact",
    body: `${name} keeps watch over large sites with autonomous drones. Tell us what you need to protect and we'll show you how it works.`,
    consent: `By sending this form, you agree to be contacted by ${name}.`,
    privacy: { label: "Privacy policy", href: links.privacy },
    messagePlaceholder: "Tell us about your site.",
    success: "Thanks for getting in touch. We'll reply soon.",
  },

  footer: {
    /** Set large across the bottom of the page. */
    wordmark: name,
    meta: "© 2026 · City, Country",
    columns: [
      {
        title: "Product",
        links: [
          { label: "What we do", href: "#what-we-do" },
          { label: "Applications", href: "#applications" },
          { label: "How it works", href: "#how-it-works" },
        ],
      },
      {
        title: "Company",
        links: [
          { label: "The team", href: "#team" },
          { label: "Contact", href: "#contact" },
        ],
      },
      {
        title: "Legal",
        links: [
          { label: "Privacy policy", href: links.privacy },
          { label: "Terms of use", href: links.terms },
        ],
      },
    ],
  },
};

type Step = { title: string; body: string };
type Tile = Step & { icon: IconName };
