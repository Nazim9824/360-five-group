import TechnicalPlaceholder from "@/components/foundation/TechnicalPlaceholder";
import HomeAbout from "@/components/sections/home/HomeAbout";
import HomeHero from "@/components/sections/home/HomeHero";
import HomePresence from "@/components/sections/home/HomePresence";
import HomeServices from "@/components/sections/home/HomeServices";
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
      {/* Not migrated yet: Vision and Mission, Core Values. */}
      <div className="wrap">
        <TechnicalPlaceholder />
      </div>
    </main>
  );
}
