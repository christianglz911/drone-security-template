import type { Metadata } from "next";
import { fontVars } from "@/config/fonts";
import { site } from "@/config/site";
import { themeVars } from "@/config/theme";
import "./globals.css";

export const metadata: Metadata = site.seo;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fontVars} h-full snap-y snap-proximity antialiased motion-safe:scroll-smooth`}
      style={themeVars}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
