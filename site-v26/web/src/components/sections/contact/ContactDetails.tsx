import Grid from "@/components/layout/Grid";
import Section from "@/components/layout/Section";
import Button from "@/components/ui/Button";
import Heading from "@/components/ui/Heading";
import { LocationPin } from "@/components/ui/icons";
import InlineLink from "@/components/ui/InlineLink";
import Text from "@/components/ui/Text";
import { CONTACT_DETAILS } from "@/content/contact-page";
import styles from "./ContactDetails.module.css";

/**
 * Company name, the three office address cards, the email address, the website link and the Email
 * button (static: the Contact Us page's <section class="section">).
 * UI Update 15: the office cards are near-black with white text and the owner's location pin above
 * each heading; with a mouse, the hovered card turns brand red. The approved text is unchanged.
 * There is no contact form on the approved page: the Email button opens the visitor's mail app.
 */
export default function ContactDetails() {
  const { company, offices, email, website, action } = CONTACT_DETAILS;
  return (
    <Section tone="surface">
      <div className="wrap">
        <Heading level={2} variant="section-inner" data-source={company.source} className={styles.title}>
          {company.text}
        </Heading>
        <Grid layout="tiles-3" className={styles.offices}>
          {offices.map((office) => (
            <article key={office.title.source} className={styles.office}>
              <LocationPin className={styles.pin} />
              <Heading level={3} variant="tile" tone="white" data-source={office.title.source} className={styles.officeTitle}>
                {office.title.text}
              </Heading>
              {office.lines.map((line) => (
                <Text key={line.source} variant="regular" tone="white" preserveLines data-source={line.source} className={styles.line}>
                  {line.text}
                </Text>
              ))}
            </article>
          ))}
        </Grid>
        <Text variant="contact" preserveLines data-source={email.source} className={styles.para}>
          {email.text}
        </Text>
        <Text variant="contact" preserveLines data-source={website.source} className={styles.para}>
          {website.prefix}
          <InlineLink href={website.href} rel="noopener" target="_blank">
            {website.label}
          </InlineLink>
        </Text>
        <Text variant="contact" preserveLines className={styles.para}>
          <Button variant="brand" href={action.href}>
            {action.label}
          </Button>
        </Text>
      </div>
    </Section>
  );
}
