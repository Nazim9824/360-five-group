import Grid from "@/components/layout/Grid";
import Section from "@/components/layout/Section";
import Card from "@/components/ui/Card";
import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { MissionIcon, VisionIcon } from "@/components/ui/icons";
import { cx } from "@/lib/cx";
import { HOME_BELIEF } from "@/content/home";
import styles from "./HomeBelief.module.css";

/**
 * Homepage Our Vision and Our Mission (static: <section class="hx-section hx-belief">): two <article>
 * cards, each with a title and a paragraph, in the static order and words.
 *
 * UI Update 10 (Red Accent Split Cards): Vision is a solid brand-red card with a white icon, title
 * and text; Mission is a soft off-white card with a red icon, a dark title and dark-grey text. Each
 * card starts with the owner's icon (decorative, hidden from screen readers). The cards stay equal
 * in width and height side by side, and stack on narrow screens as before.
 */
export default function HomeBelief() {
  return (
    <Section tone="surface">
      <Grid layout="cards-2" className="wrap">
        {HOME_BELIEF.cards.map((c) => {
          const vision = c.key === "vision";
          const Icon = vision ? VisionIcon : MissionIcon;
          return (
            <Card key={c.key} variant="panel" tone={c.tone}>
              <Icon className={cx(styles.icon, vision ? styles.iconOnRed : styles.iconRed)} />
              <Heading level={2} variant="card" tone={vision ? "white" : "ink"} className={styles.title}>
                {c.title}
              </Heading>
              <Text variant="large" tone={vision ? "white" : "body"} data-source={c.text.source} className={cx(styles.text, vision && styles.statement)}>
                {c.text.text}
              </Text>
            </Card>
          );
        })}
      </Grid>
    </Section>
  );
}
