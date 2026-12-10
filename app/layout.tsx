import type { Metadata } from "next";
import { fontVars } from "@/config/fonts";
import { site } from "@/config/site";
import { themeVars } from "@/config/theme";
import "./globals.css";

const { url, ...seo } = site.seo;
export const metadata: Metadata = { ...seo, metadataBase: url };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fontVars} h-full antialiased motion-safe:scroll-smooth`}
      style={themeVars}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
