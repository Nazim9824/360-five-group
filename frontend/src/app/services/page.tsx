import PageHero from "@/components/layout/PageHero";
import ServiceDetail from "@/components/services/ServiceDetail";
import ServicesClose from "@/components/services/ServicesClose";
import { SERVICE_DETAILS, SERVICES_HERO, type ServiceDetail as ServiceDetailContent } from "@/data/services-page";
import { SERVICES, type ServiceKey } from "@/data/services";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("services");

/** The detail content of one service. Fails the build with a clear message if a service has none. */
function detailFor(key: ServiceKey): ServiceDetailContent {
  const detail = SERVICE_DETAILS.find((d) => d.key === key);
  if (!detail) throw new Error(`No Services page content for the service "${key}" (src/data/services-page.ts)`);
  return detail;
}

export default function ServicesPage() {
  return (
    <main id="main" tabIndex={-1} data-page="services">
      <PageHero banner="services" title={SERVICES_HERO.title} paragraphs={[SERVICES_HERO.lede]} />
      {SERVICES.map((service, i) => (
        <ServiceDetail
          key={service.key}
          detail={detailFor(service.key)}
          heading={{ source: service.source, text: service.name }}
          flip={i % 2 === 1}
          first={i === 0}
          last={i === SERVICES.length - 1}
        />
      ))}
      <ServicesClose />
    </main>
  );
}
