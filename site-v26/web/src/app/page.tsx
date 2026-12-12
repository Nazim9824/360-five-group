import TechnicalPlaceholder from "@/components/foundation/TechnicalPlaceholder";
import LegacyHashRedirect from "@/components/routing/LegacyHashRedirect";
import { pageMetadata } from "@/lib/metadata";
import { HOME_ANCHORS } from "@/lib/routes";

export const metadata = pageMetadata("home");

export default function HomePage() {
  return (
    <main id="main" tabIndex={-1} data-page="home">
      <LegacyHashRedirect />
      <div className="wrap">
        <TechnicalPlaceholder title="Home" />
        {HOME_ANCHORS.map((anchor) => (
          <section key={anchor} id={anchor} className="fdn-section">
            <h2>Anchor target #{anchor}</h2>
            <p className="fdn-small">Technical anchor for routing tests.</p>
          </section>
        ))}
      </div>
    </main>
  );
}
