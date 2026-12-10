import { ImageResponse } from "next/og";
import { site } from "@/config/site";
import { theme } from "@/config/theme";

export const alt = site.seo.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The picture shown when the site is shared, drawn from config/. To use your
 * own instead, replace this file with a 1200×630 opengraph-image.png.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "64px 72px",
        borderBottom: `20px solid ${theme.brand}`,
        background: theme.ink,
        color: "#ffffff",
      }}
    >
      <div style={{ fontSize: 40 }}>{site.name}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
        {/* The hero title. An empty full-width box starts each new line. */}
        <div style={{ display: "flex", flexWrap: "wrap", fontSize: 112, lineHeight: 1, textTransform: "uppercase", whiteSpace: "pre-wrap" }}>
          {site.hero.title.split("*").flatMap((part, i) =>
            part.split("\n").map((text, line) => [
              line > 0 && <div key={`${i}-${line}-break`} style={{ width: "100%" }} />,
              <div key={`${i}-${line}`} style={{ color: i % 2 ? theme.brandBright : "#ffffff" }}>
                {text}
              </div>,
            ]),
          )}
        </div>
        <div style={{ fontSize: 34, lineHeight: 1.35, color: "#ffffffb3" }}>{site.seo.description}</div>
      </div>
    </div>,
    size,
  );
}
