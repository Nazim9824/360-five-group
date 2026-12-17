import Grid from "@/components/layout/Grid";
import Section from "@/components/layout/Section";
import Eyebrow from "@/components/ui/Eyebrow";
import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { HOME_PRESENCE } from "@/content/home";
import CountrySelector from "./CountrySelector";
import RoadmapNames from "./RoadmapNames";
import styles from "./HomePresence.module.css";

/**
 * Homepage Our Regional Presence and Our Expansion Roadmap (static: <section class="hx-section
 * hx-presence" id="regional-stage">). UI Update 06: the selected address moved to the left column,
 * below the introduction (CountrySelector, which runs in the browser).
 * UI Update 23: the roadmap countries are a large typography composition below the roadmap heading
 * and paragraph (RoadmapNames), in place of the chips.
 */
export default function HomePresence() {
  const { id, title, intro, groupLabel, infoId, countries, roadmap } = HOME_PRESENCE;
  return (
    <Section tone="surface" id={id}>
      <div className="wrap">
        <CountrySelector
          groupLabel={groupLabel}
          infoId={infoId}
          countries={countries}
          intro={
            <>
              <Heading level={2} variant="section" tone="strong" className={styles.title} data-source={title.source}>
                {title.text}
              </Heading>
              <Text variant="intro" tone="grey" className={styles.intro} data-source={intro.source}>
                {intro.text}
              </Text>
            </>
          }
        />
        <div className={styles.roadmap}>
          <Grid layout="split-45-55-center">
            <div>
              <Eyebrow tone="grey">{roadmap.eyebrow}</Eyebrow>
            </div>
            <Text variant="regular" tone="grey" className={styles.roadmapText} data-source={roadmap.text.source}>
              {roadmap.text.text}
            </Text>
          </Grid>
          <RoadmapNames label={roadmap.label} countries={roadmap.countries} />
        </div>
      </div>
    </Section>
  );
}
