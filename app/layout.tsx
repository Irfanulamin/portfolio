import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { WheelScroll } from "@/components/wheel-scroll";
import { meta } from "@/content";
import "./globals.css";

export const metadata: Metadata = { title: meta.title, description: meta.description };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // the attribute makes Next jump between pages, while links inside a page still glide
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <WheelScroll />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
