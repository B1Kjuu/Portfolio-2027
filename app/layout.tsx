import type { Metadata } from "next";
import { Archivo, Caveat, Fraunces, Hanken_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Wipe from "@/components/site/Wipe";
import "./globals.css";

const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"] });
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], style: ["normal", "italic"] });
// handwriting for the doodle note that points at About (SiteNav)
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"], weight: "700", preload: false });

export const metadata: Metadata = {
  title: "Joebeck Andrew Gusi — Developer, AI engineer, and video editor",
  description: "Portfolio of Joebeck Andrew Gusi (b1kjuu): full-stack web and AI products, mobile and hardware builds, and client video edits.",
  metadataBase: new URL("https://b1kjuu.studio"),
};

// Runs before the first paint. The opening curtain plays once per browser session, on "/" only;
// a first visit straight to another page (e.g. /editor from a search result) skips it.
const ENTRY_GATE = `(function(){try{var d=document.documentElement;if(sessionStorage.getItem("b1-entered")){d.setAttribute("data-entered","")}else if(location.pathname!=="/"){sessionStorage.setItem("b1-entered","1");d.setAttribute("data-entered","")}else{d.setAttribute("data-intro","")}}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${hanken.variable} ${archivo.variable} ${fraunces.variable} ${caveat.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ENTRY_GATE }} />
      </head>
      <body className="min-h-full flex flex-col">
        <a className="skip" href="#main">Skip to content</a>
        {children}
        <Wipe />
        <Analytics />
      </body>
    </html>
  );
}
