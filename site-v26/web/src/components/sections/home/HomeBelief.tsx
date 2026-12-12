import Grid from "@/components/layout/Grid";
import Section from "@/components/layout/Section";
import Card from "@/components/ui/Card";
import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { cx } from "@/lib/cx";
import { HOME_BELIEF } from "@/content/home";
import styles from "./HomeBelief.module.css";

/**
 * Homepage Our Vision and Our Mission (static: <section class="hx-section hx-belief">), same elements
 * in the same order: two <article> cards, light blue then light green, each with a title and a paragraph.
 */
export default function HomeBelief() {
  return (
    <Section tone="surface">
      <Grid layout="cards-2" className="wrap">
        {HOME_BELIEF.cards.map((c) => (
          <Card key={c.key} variant="panel" tone={c.tone}>
            <Heading level={2} variant="card" className={styles.title}>
              {c.title}
            </Heading>
            <Text variant="large" data-source={c.text.source} className={cx(styles.text, c.key === "vision" && styles.statement)}>
              {c.text.text}
            </Text>
          </Card>
        ))}
      </Grid>
    </Section>
  );
}
