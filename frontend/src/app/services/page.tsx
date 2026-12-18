import PageHero from "@/components/layout/PageHero";
import ServicesCarousel from "@/components/services/ServicesCarousel";
import ServicesClose from "@/components/services/ServicesClose";
import { SERVICES_HERO } from "@/data/services-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("services");

export default function ServicesPage() {
  return (
    <main id="main" tabIndex={-1} data-page="services">
      <PageHero banner="services" title={SERVICES_HERO.title} paragraphs={[SERVICES_HERO.lede]} />
      <ServicesCarousel />
      <ServicesClose />
    </main>
  );
}
