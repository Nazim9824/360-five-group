import Button from "@/components/ui/Button";
import ScrollSectionTone from "@/components/layout/ScrollSectionTone";
import { SERVICES_CLOSE } from "@/data/services-page";
import styles from "./ServicesClose.module.css";
import ServicesImageExpansion from "./ServicesImageExpansion";

/** Architectural editorial banner with live text and the existing brand CTA. */
export default function ServicesClose() {
  const { lead, action } = SERVICES_CLOSE;
  return (
    <section className={styles.banner} data-cta-banner="">
      <ScrollSectionTone />
      <ServicesImageExpansion />
      <div className={`wrap ${styles.layout}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- original static reference crop */}
        <img className={styles.image} src="/assets/banners/services-closing-editorial.webp"
          alt="" width={1782} height={851} loading="lazy" decoding="async" />
        {/* eslint-disable-next-line @next/next/no-img-element -- unoccluded area for stacked layout */}
        <img className={styles.mobileImage} src="/assets/banners/services-closing-editorial-mobile.webp"
          alt="" width={955} height={851} loading="lazy" decoding="async" />
        <div className={styles.content}>
          <p className={styles.lead} data-source={lead.source}>{lead.text}</p>
          <Button variant="brand" href={action.href} className={styles.action}>
            {action.label}
          </Button>
        </div>
      </div>
    </section>
  );
}
