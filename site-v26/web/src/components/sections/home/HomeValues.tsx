import Grid from "@/components/layout/Grid";
import Section from "@/components/layout/Section";
import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { HOME_VALUES } from "@/content/home";
import styles from "./HomeValues.module.css";

/**
 * Homepage Our Core Values (static: <section class="hx-section hx-values">): the full-width black band,
 * centred title and three centred columns, each with its original illustration, title and text.
 */
export default function HomeValues() {
  const { title, values } = HOME_VALUES;
  return (
    <Section tone="band">
      <div className="wrap">
        <Heading level={2} variant="section" tone="white" data-source={title.source} className={styles.title}>
          {title.text}
        </Heading>
        <Grid layout="columns-3">
          {values.map((v) => (
            <article key={v.source} data-source={v.source}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export: the original SVG, as on the static site */}
              <img className={styles.motif} src={v.motif} alt="" width={100} height={100} />
              <Heading level={3} variant="item" tone="white" className={styles.name}>
                {v.title}
              </Heading>
              <Text variant="regular" tone="on-dark-muted" className={styles.text}>
                {v.text}
              </Text>
            </article>
          ))}
        </Grid>
      </div>
    </Section>
  );
}
