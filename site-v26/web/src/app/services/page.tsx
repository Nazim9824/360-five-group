import PageHero from "@/components/sections/PageHero";
import ServiceDetail from "@/components/sections/services/ServiceDetail";
import ServicesClose from "@/components/sections/services/ServicesClose";
import { SERVICE_DETAILS, SERVICES_HERO } from "@/content/services-page";
import { SERVICES } from "@/content/services";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("services");

export default function ServicesPage() {
  return (
    <main id="main" tabIndex={-1} data-page="services">
      <PageHero banner="services" title={SERVICES_HERO.title} paragraphs={[SERVICES_HERO.lede]} />
      {SERVICES.map((service, i) => {
        const detail = SERVICE_DETAILS.find((d) => d.key === service.key)!;
        return <ServiceDetail key={service.key} detail={detail} heading={{ source: service.source, text: service.heading }} soft={i % 2 === 1} />;
      })}
      <ServicesClose />
    </main>
  );
}
