// Every colour on the site. Change one here and it changes everywhere: the
// page, the mountains, the photo prints and the overlays.
//
// Use hex values. In class names they are bg-brand, text-brand-bright,
// border-alert and so on.

import { mix, ramp } from "@/lib/color";

export const theme = {
  /** Buttons, and accents on light sections. White text must be readable on it. */
  brand: "#288f1e",
  /** Accents on dark sections. A lighter take on `brand`. */
  brandBright: "#7ee26f",
  /** The faintest tint of `brand`. */
  tint: "#eaffe3",
  /** Dark sections. */
  ink: "#101010",
  /** Cards on dark sections, and the stripe between table rows. */
  panel: "#151715",
  panelAlt: "#1b1e1b",
  /** Light sections. */
  paper: "#ffffff",
  /** A threat, or a form error. */
  alert: "#ef4444",
  /** A warning. */
  warn: "#facc15",
  /** Corner radius of sections and cards. */
  radius: "15px",
};

// ---------------------------------------------------------------------------
// Worked out from the colours above; there is nothing to change below here.

/** The theme as CSS variables, set on <html>. app/globals.css names them. */
export const themeVars = Object.fromEntries(
  Object.entries(theme).map(([name, value]) => [
    `--${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`,
    value,
  ]),
);

/** The mountains: paper through the brand colour to the nearest ridge. */
export const RAMP_LIGHT = [
  theme.paper,
  mix(theme.tint, theme.brandBright, 0.4),
  theme.brandBright,
  mix(theme.brandBright, theme.brand, 0.5),
  theme.brand,
  mix(theme.brand, "#000000", 0.32),
  mix(theme.brand, "#000000", 0.6),
];

/** Photos: the card colour through the brand colour to near white. */
export const RAMP_DARK = ramp(
  [
    theme.panel,
    mix(theme.ink, theme.brand, 0.25),
    mix(theme.ink, theme.brand, 0.75),
    mix(theme.brand, theme.brandBright, 0.4),
    mix(theme.brandBright, theme.tint, 0.5),
  ],
  13,
);

/** The footer wordmark: the footer colour up to a muted white. */
export const RAMP_MUTED = ramp([theme.ink, mix(theme.ink, "#ffffff", 0.6)], 7);
