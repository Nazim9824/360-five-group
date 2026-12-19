import Grid from "@/components/layout/Grid";
import Section from "@/components/layout/Section";
import Eyebrow from "@/components/ui/Eyebrow";
import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { HOME_PRESENCE } from "@/data/home";
import CountrySelector from "./CountrySelector";
import RoadmapNames from "./RoadmapNames";
import styles from "./HomePresence.module.css";

/**
 * Homepage Our Regional Presence and Our Expansion Roadmap (static: <section class="hx-section
 * hx-presence" id="regional-stage">). The selected address and introduction stay on the light
 * background; the roadmap is a separate full-width black band.
 */
export default function HomePresence() {
  const { id, title, intro, groupLabel, infoId, countries, roadmap } = HOME_PRESENCE;
  return (
    <Section tone="surface" id={id} className={styles.presence}>
      <div className={`${styles.regionalContent} wrap`}>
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
      </div>
      <div className={styles.roadmap}>
        <div className="wrap">
          <Grid layout="split-45-55-center">
            <div>
              <Eyebrow tone="on-image" className={styles.roadmapEyebrow}>{roadmap.eyebrow}</Eyebrow>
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
