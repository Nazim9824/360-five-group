import TechnicalPlaceholder from "@/components/foundation/TechnicalPlaceholder";
import HomeAbout from "@/components/sections/home/HomeAbout";
import HomeHero from "@/components/sections/home/HomeHero";
import HomeServices from "@/components/sections/home/HomeServices";
import LegacyHashRedirect from "@/components/routing/LegacyHashRedirect";
import { pageMetadata } from "@/lib/metadata";
import { HOME_ANCHORS } from "@/lib/routes";

export const metadata = pageMetadata("home");

export default function HomePage() {
  return (
    <main id="main" tabIndex={-1} data-page="home">
      <LegacyHashRedirect />
      <HomeHero />
      <HomeAbout />
      <HomeServices />
      {/* Not migrated yet: Regional Presence, Vision and Mission, Core Values. */}
      <div className="wrap">
        <TechnicalPlaceholder />
        {/* Placeholder targets only for anchors whose section is not migrated yet (#about is HomeAbout). */}
        {HOME_ANCHORS.filter((anchor) => anchor !== "about").map((anchor) => (
          <section key={anchor} id={anchor} className="fdn-section">
            <h2>Anchor target #{anchor}</h2>
            <p className="fdn-small">Technical anchor for routing tests.</p>
          </section>
        ))}
      </div>
    </main>
  );
}
