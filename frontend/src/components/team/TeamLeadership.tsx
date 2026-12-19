import Section from "@/components/layout/Section";
import Heading from "@/components/ui/Heading";
import { TEAM_LEADERSHIP, TEAM_LEADERSHIP_BANNERS } from "@/data/team-page";
import styles from "./TeamSections.module.css";
import bannerStyles from "./TeamLeadership.module.css";

/** Owner-approved full-width leadership banners; keep the title in the normal page wrap. */
export default function TeamLeadership() {
  const { title } = TEAM_LEADERSHIP;
  return (
    <Section tone="surface">
      <div className="wrap">
        <Heading level={2} variant="section-inner" data-source={title.source} className={styles.title}>
          {title.text}
        </Heading>
      </div>
      <div className={bannerStyles.banners} data-leadership-banners>
        {TEAM_LEADERSHIP_BANNERS.map((member, index) => (
          <article key={member.name.source} data-leadership-banner
            className={`${bannerStyles.banner} ${index === 0 ? bannerStyles.michele : bannerStyles.babulal}`}>
            <div className={bannerStyles.copy}>
              <h3 className={bannerStyles.name} data-source={member.name.source}>{member.name.text}</h3>
              <p className={bannerStyles.role} data-source={member.role.source}>{member.role.text}</p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
