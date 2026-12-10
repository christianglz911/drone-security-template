// The three typefaces. To change one, swap its import for any font on
// fonts.google.com and keep the `variable` name.

import { Chakra_Petch, Inter, Ubuntu_Mono } from "next/font/google";

/** Body text and section headings. */
const sans = Inter({ subsets: ["latin"], variable: "--font-body" });

/** The hero title, the header name and the footer wordmark. */
const display = Chakra_Petch({ subsets: ["latin"], weight: "700", variable: "--font-title" });

/** Labels and readouts. */
const mono = Ubuntu_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-code" });

export const fontVars = `${sans.variable} ${display.variable} ${mono.variable}`;
