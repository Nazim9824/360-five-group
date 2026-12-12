import Grid, { GridItem } from "@/components/layout/Grid";
import Section from "@/components/layout/Section";
import Heading from "@/components/ui/Heading";
import ServiceCard from "@/components/ui/ServiceCard";
import { HOME_SERVICES } from "@/content/home";
import { SERVICES } from "@/content/services";
import { serviceHref } from "@/lib/routes";
import styles from "./HomeServices.module.css";

/**
 * Homepage Services overview (static: <section class="hx-section hx-services" id="home-services">),
 * same elements in the same order: title, then a list of seven link cards (name, arrow, illustration),
 * one per service in the approved order. Each card opens that service on the Services page
 * (static: #<key>, which the static site's router opened as the Services page section).
 */
export default function HomeServices() {
  const { id, titleId, title, image } = HOME_SERVICES;
  return (
    <Section tone="surface" id={id} aria-labelledby={titleId}>
      <div className="wrap">
        <Heading level={2} variant="section" tone="strong" id={titleId} className={styles.title}>
          {title}
        </Heading>
        <Grid layout="cards-4" as="ul">
          {SERVICES.map((s) => (
            <GridItem key={s.key}>
              <ServiceCard href={serviceHref(s.key)} name={s.name} image={{ src: `/assets/services-3d/${s.key}.webp`, ...image }} />
            </GridItem>
          ))}
        </Grid>
      </div>
    </Section>
  );
}
