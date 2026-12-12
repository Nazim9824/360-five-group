import Grid from "@/components/layout/Grid";
import Section from "@/components/layout/Section";
import ChipList from "@/components/ui/ChipList";
import Eyebrow from "@/components/ui/Eyebrow";
import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { HOME_PRESENCE } from "@/content/home";
import CountrySelector from "./CountrySelector";
import styles from "./HomePresence.module.css";

/**
 * Homepage Our Regional Presence and Our Expansion Roadmap (static: <section class="hx-section
 * hx-presence" id="regional-stage">), same elements in the same order. Rendered on the server;
 * only the country cards and their address panel (CountrySelector) run in the browser.
 */
export default function HomePresence() {
  const { id, title, intro, groupLabel, infoId, countries, roadmap } = HOME_PRESENCE;
  return (
    <Section tone="surface" id={id}>
      <div className="wrap">
        <Grid layout="split-45-55">
          <div>
            <Heading level={2} variant="section" tone="strong" className={styles.title} data-source={title.source}>
              {title.text}
            </Heading>
            <Text variant="intro" tone="grey" className={styles.intro} data-source={intro.source}>
              {intro.text}
            </Text>
          </div>
          <CountrySelector groupLabel={groupLabel} infoId={infoId} countries={countries} />
        </Grid>
        <Grid layout="split-45-55-center" className={styles.roadmap}>
          <div>
            <Eyebrow tone="grey">{roadmap.eyebrow}</Eyebrow>
            <ChipList label={roadmap.label} items={roadmap.countries} />
          </div>
          <Text variant="regular" tone="grey" className={styles.roadmapText} data-source={roadmap.text.source}>
            {roadmap.text.text}
          </Text>
        </Grid>
      </div>
    </Section>
  );
}
