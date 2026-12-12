import Section from "@/components/layout/Section";
import Heading from "@/components/ui/Heading";
import { TEAM_LEADERSHIP } from "@/content/team-page";
import TeamMember from "./TeamMember";
import styles from "./TeamSections.module.css";

/** Core Leadership Team (static: the first <section class="section"> of the Our Team page). */
export default function TeamLeadership() {
  const { title, members } = TEAM_LEADERSHIP;
  return (
    <Section tone="surface">
      <div className="wrap">
        <Heading level={2} variant="section-inner" data-source={title.source} className={styles.title}>
          {title.text}
        </Heading>
        {members.map((m) => (
          <TeamMember key={m.name.source} member={m} />
        ))}
      </div>
    </Section>
  );
}
