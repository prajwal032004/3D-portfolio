import type { Metadata, Viewport } from "next";
import { Figtree, Kanit } from "next/font/google";
import "./globals.css";
import { profile, siteUrl } from "@/data/profile";
import { person, seo } from "@/lib/seo";
import Loader from "@/components/Loader";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Motion from "@/components/Motion";
import Guard from "@/components/Guard";
import Warm from "@/components/Warm";

const head = Kanit({ subsets: ["latin"], weight: ["700"], style: ["italic"], variable: "--font-head", display: "swap" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body", display: "swap" });

const home = seo("/", "Pavan Kalyan R | Python, Web & QA Portfolio", "Portfolio of Pavan Kalyan R, an MCA graduate in Bangalore working in Python, web development, software testing and machine learning. See his projects, résumé and 3D car garage.");

export const metadata: Metadata = {
  ...home,
  metadataBase: new URL(siteUrl),
  title: { default: "Pavan Kalyan R | Python, Web & QA Portfolio", template: `%s | ${profile.name}` },
  applicationName: profile.name,
  authors: [{ name: profile.name }],
  creator: profile.name,
  alternates: {},
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
};
export const viewport: Viewport = { themeColor: "#110d36", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`} suppressHydrationWarning>
      <body>
        {/* The home page always opens with the loading screen. Other pages show it once per tab. */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(location.pathname!=="/"&&sessionStorage.getItem("pk-loaded"))document.documentElement.classList.add("loaded")}catch(e){}` }} />
        <noscript><style>{`.loader{display:none!important}`}</style></noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        <a className="skip" href="#main">Skip to content</a>
        <Loader />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <Motion />
        <Guard />
        <Warm />
      </body>
    </html>
  );
}
