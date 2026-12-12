import TechnicalPlaceholder from "@/components/foundation/TechnicalPlaceholder";
import { SERVICES } from "@/content/services";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("services");

export default function ServicesPage() {
  return (
    <main id="main" tabIndex={-1} data-page="services">
      <div className="wrap">
        <TechnicalPlaceholder title="Services" />
        {SERVICES.map((service) => (
          <section key={service.key} id={service.key} className="fdn-section">
            <h2 data-source={service.source}>{service.heading}</h2>
            <p className="fdn-small">Anchor target #{service.key}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
