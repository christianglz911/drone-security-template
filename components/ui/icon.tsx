import type { SVGProps } from "react";

const circle = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

// Line icons on a 24×24 grid, one string per stroke. To add one, paste the
// `d` of each path here; it can then be used by name, in config/site.ts too.
const ICONS = {
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  close: ["M6 6l12 12", "M18 6L6 18"],
  drone: [
    "M9 9h6v6H9z",
    "M9 9L6.5 6.5",
    "M15 9l2.5-2.5",
    "M9 15l-2.5 2.5",
    "M15 15l2.5 2.5",
    circle(5, 5, 2.5),
    circle(19, 5, 2.5),
    circle(5, 19, 2.5),
    circle(19, 19, 2.5),
  ],
  vehicle: [
    "M4.5 16H3v-4l2.5-5H15l4 5 2 1v3h-1.5",
    "M9.5 16h5",
    "M3 12h16",
    "M11 7v5",
    circle(7, 16, 2.2),
    circle(17, 16, 2.2),
  ],
  route: ["M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5", circle(6, 18, 2.5), circle(18, 6, 2.5)],
  chart: ["M4 4v16h16", "M8 15l4-5 3 3 5-7"],
  phone: ["M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z", "M11 18h2"],
  message: ["M4 5h16v11H11l-5 4v-4H4z"],
  dashboard: ["M4 4h7v8H4z", "M13 4h7v5h-7z", "M13 11h7v9h-7z", "M4 14h7v6H4z"],
  bell: ["M6 17v-6a6 6 0 0 1 12 0v6", "M4 17h16", "M10.5 20.5h3"],
  mail: ["M3 6h18v12H3z", "M3 7l9 7 9-7"],
  code: ["M8 8l-4 4 4 4", "M16 8l4 4-4 4", "M13.5 6l-3 12"],
};

export type IconName = keyof typeof ICONS;

/** A line icon in the text colour. Size it with a class, e.g. `size-6`. */
export default function Icon({
  name,
  draw = false,
  ...props
}: { name: IconName; draw?: boolean } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {ICONS[name].map((d, i) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          strokeDasharray={draw ? 1 : undefined}
          className={draw ? "motion-safe:animate-draw" : undefined}
          style={draw ? { animationDelay: `${0.1 + i * 0.15}s` } : undefined}
        />
      ))}
    </svg>
  );
}
