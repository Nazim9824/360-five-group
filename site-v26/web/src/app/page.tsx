import HomeAbout from "@/components/sections/home/HomeAbout";
import HomeBelief from "@/components/sections/home/HomeBelief";
import HomeHero from "@/components/sections/home/HomeHero";
import HomePresence from "@/components/sections/home/HomePresence";
import HomeServices from "@/components/sections/home/HomeServices";
import HomeValues from "@/components/sections/home/HomeValues";
import LegacyHashRedirect from "@/components/routing/LegacyHashRedirect";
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
