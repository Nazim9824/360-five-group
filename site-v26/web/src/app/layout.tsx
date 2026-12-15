import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import FooterReveal from "@/components/layout/FooterReveal";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteHeader from "@/components/layout/SiteHeader";
import SkipLink from "@/components/layout/SkipLink";
import HistoryScroll from "@/components/routing/HistoryScroll";
import { SITE } from "@/content/site";
import "@/styles/fonts.css";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/foundation.css"; // TEMPORARY: technical placeholders only

/** Weights needed for the first screen: body text, navigation, headings. */
const PRELOADED_FONTS = ["Regular", "Medium", "SemiBold"] as const;

export const metadata: Metadata = {
  title: SITE.name,
  // Private until launch is approved (the static site has the same noindex rule).
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  for (const weight of PRELOADED_FONTS) {
    preload(`/fonts/InterDisplay-${weight}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
  return (
    <html lang="en">
      <body>
        <SkipLink />
        <SiteHeader />
        {children}
        <SiteFooter />
        <FooterReveal />
        <HistoryScroll />
      </body>
    </html>
  );
}
