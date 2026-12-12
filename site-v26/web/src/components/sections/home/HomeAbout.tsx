import Grid from "@/components/layout/Grid";
import Section from "@/components/layout/Section";
import Card from "@/components/ui/Card";
import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { HOME_ABOUT } from "@/content/home";
import styles from "./HomeAbout.module.css";

/**
 * Homepage About Us (static: <section class="hx-section hx-about" id="about">), same elements in the
 * same order: title and two paragraphs, then the promise statement in a sage side card (<aside>).
 */
export default function HomeAbout() {
  const { id, title, paragraphs, promise } = HOME_ABOUT;
  return (
    <Section tone="surface" id={id}>
      <Grid layout="split-about" className="wrap">
        <div className={styles.copy}>
          <Heading level={2} variant="section" className={styles.title}>
            {title}
          </Heading>
          {paragraphs.map((p) => (
            <Text key={p.source} variant="large" data-source={p.source}>
              {p.text}
            </Text>
          ))}
        </div>
        <Card variant="feature" tone="sage" as="aside">
          <Text variant="promise" tone="ink" data-source={promise.source}>
            {promise.text}
          </Text>
        </Card>
      </Grid>
    </Section>
  );
}
