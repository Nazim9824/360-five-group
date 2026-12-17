import HomeAbout from "@/components/home/HomeAbout";
import HomeBelief from "@/components/home/HomeBelief";
import HomeHero from "@/components/home/HomeHero";
import HomePresence from "@/components/home/HomePresence";
import HomeServices from "@/components/home/HomeServices";
import HomeValues from "@/components/home/HomeValues";
import LegacyHashRedirect from "@/components/layout/LegacyHashRedirect";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("home");

export default function HomePage() {
  return (
    <main id="main" tabIndex={-1} data-page="home">
      <LegacyHashRedirect />
      <HomeHero />
      <HomeAbout />
      <HomeServices />
      <HomePresence />
      <HomeBelief />
      <HomeValues />
    </main>
  );
}
