import Section from "@/components/layout/Section";
import Heading from "@/components/ui/Heading";
import NumberedList from "@/components/ui/NumberedList";
import Text from "@/components/ui/Text";
import { TEAM_PARTNERS } from "@/content/team-page";
import styles from "./TeamSections.module.css";

/** Associate Partners & Regional Network (static: <section class="section soft">): text, the numbered partner cards, closing text. */
export default function TeamPartners() {
  const { title, intro, partners, closing } = TEAM_PARTNERS;
  return (
    <Section tone="bg">
      <div className="wrap">
        <Heading level={2} variant="section-inner" data-source={title.source} className={styles.title}>
          {title.text}
        </Heading>
        {intro.map((p) => (
          <Text key={p.source} variant="intro" preserveLines data-source={p.source} className={styles.text}>
            {p.text}
          </Text>
        ))}
        <NumberedList variant="cards" as="ol" items={partners.map((p) => ({ key: String(p.source), content: p.text, source: p.source }))} className={styles.partners} />
        <Text variant="intro" preserveLines data-source={closing.source} className={styles.text}>
          {closing.text}
        </Text>
      </div>
    </Section>
  );
}
