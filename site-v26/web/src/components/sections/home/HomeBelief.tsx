import Card from "@/components/ui/Card";
import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { MissionIcon, VisionIcon } from "@/components/ui/icons";
import { HOME_BELIEF } from "@/content/home";
import BeliefReveal from "./BeliefReveal";
import styles from "./HomeBelief.module.css";

/**
 * Homepage Our Vision and Our Mission (static: <section class="hx-section hx-belief">): two <article>
 * cards, each with the owner's red icon, a title and a paragraph, in the static order and words.
 *
 * UI Update 21: the section is full width on the owner's red pixel background (static, cover), and
 * the two cards are equal white cards in a staggered composition: Vision upper left, Mission lower
 * right, inside the page container. On desktop with a mouse, the cards are revealed one after the
 * other, tied to the scroll (Vision, then Mission; reversed when scrolling up): CSS scroll-driven
 * animations, with BeliefReveal.tsx doing the same where those are not supported. Phones, tablets,
 * touch screens, reduced motion and no JavaScript: both cards are always shown, stacked below 1024px.
 */
export default function HomeBelief() {
  return (
    <section className={styles.section} data-belief>
      <div className={`wrap ${styles.layout}`}>
        {HOME_BELIEF.cards.map((c) => {
          const Icon = c.key === "vision" ? VisionIcon : MissionIcon;
          return (
            <Card key={c.key} variant="panel" tone="white" className={`${styles.card} ${styles[c.key]}`}>
              <Icon className={styles.icon} />
              <Heading level={2} variant="card" tone="ink" className={styles.title}>
                {c.title}
              </Heading>
              <Text variant="large" tone="body" data-source={c.text.source} className={styles.text}>
                {c.text.text}
              </Text>
            </Card>
          );
        })}
      </div>
      <BeliefReveal />
    </section>
  );
}
