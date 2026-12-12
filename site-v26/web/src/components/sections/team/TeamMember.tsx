import Grid from "@/components/layout/Grid";
import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import type { TeamMember as Member } from "@/content/team-page";
import styles from "./TeamMember.module.css";

/**
 * One leader on the Our Team page (static: <article class="bio">): on the left the portrait area
 * (the approved light-blue placeholder with two outline circles; there are no photos), the name and
 * the role; on the right the biography. Stacks into one column on phones.
 */
export default function TeamMember({ member }: { member: Member }) {
  const { name, role, bio } = member;
  return (
    <article className={styles.bio}>
      <Grid layout="split-4-8">
        <div>
          <div className={styles.portrait} aria-hidden="true" />
          <Heading level={3} variant="person" data-source={name.source} className={styles.name}>
            {name.text}
          </Heading>
          <p className={styles.role} data-source={role.source}>
            {role.text}
          </p>
        </div>
        <div>
          {bio.map((p) => (
            <Text key={p.source} variant="relaxed" preserveLines data-source={p.source} className={styles.para}>
              {p.text}
            </Text>
          ))}
        </div>
      </Grid>
    </article>
  );
}
