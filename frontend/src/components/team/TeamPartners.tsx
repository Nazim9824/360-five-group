import ScrollSectionTone from "@/components/layout/ScrollSectionTone";
import transition from "./TeamPartners.module.css";
import Section from "@/components/layout/Section";
import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { TEAM_PARTNERS } from "@/data/team-page";
import PartnerGrid from "./PartnerGrid";
import styles from "./TeamSections.module.css";

/**
 * Associate Partners & Regional Network (static: <section class="section soft">): text, the partners,
 * closing text. UI Update 13: the eleven partners are a portrait grid (PartnerGrid) instead of the
 * numbered cards; title and texts unchanged.
 * UI Update 13c: the closing paragraph runs the full container width.
 */
export default function TeamPartners() {
  const { title, intro, partners, closing } = TEAM_PARTNERS;
  return (
    <Section tone="bg" className={transition.section}>
      <ScrollSectionTone />
      <div className="wrap">
        <Heading level={2} variant="section-inner" data-source={title.source} className={styles.title}>
          {title.text}
        </Heading>
        {intro.map((p) => (
          <Text key={p.source} variant="intro" preserveLines data-source={p.source} className={styles.text}>
            {p.text}
          </Text>
        ))}
        <PartnerGrid partners={partners} className={styles.partners} />
        <Text variant="intro" preserveLines data-source={closing.source} className={`${styles.text} ${styles.wide}`}>
          {closing.text}
        </Text>
      </div>
    </Section>
  );
}
