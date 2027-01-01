import type { Metadata } from "next";
import { Analytics } from "@/components/analytics";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { WheelScroll } from "@/components/wheel-scroll";
import { analyticsId, meta } from "@/content";
import "./globals.css";

export const metadata: Metadata = { title: meta.title, description: meta.description };

// Holds the page entrance until both fonts are here, at most 2 seconds. It runs before the first paint.
const waitForFonts = `(function(d){var h=d.documentElement,go=function(){h.removeAttribute("data-wait")};if(!d.fonts)return;h.setAttribute("data-wait","");setTimeout(go,2000);Promise.all([d.fonts.load("16px Onest"),d.fonts.load("16px Reenie")]).then(go,go)})(document)`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // the attribute makes Next jump between pages, while links inside a page still glide
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/onest-variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/reenie-beanie.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: waitForFonts }} />
        <WheelScroll />
        <Header />
        {children}
        <Footer />
        {/* only the live site counts, never localhost or a preview */}
        {process.env.VERCEL_ENV === "production" && <Analytics id={analyticsId} />}
      </body>
    </html>
  );
}
