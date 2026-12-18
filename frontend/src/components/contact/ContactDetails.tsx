import ScrollSectionTone from "@/components/layout/ScrollSectionTone";
import ContactPhotoBox from "./ContactPhotoBox";
import Section from "@/components/layout/Section";
import Button from "@/components/ui/Button";
import Heading from "@/components/ui/Heading";
import InlineLink from "@/components/ui/InlineLink";
import { CONTACT_DETAILS } from "@/data/contact-page";
import { HOME_ABOUT } from "@/data/home";
import styles from "./ContactDetails.module.css";

/** The approved statement, split after its first comma for the two-tone treatment (text unchanged). */
const STATEMENT = HOME_ABOUT.promise;
const SPLIT = STATEMENT.text.indexOf(", ") + 2;

/**
 * Contact Us page content (UI Update 20, an editorial layout on white):
 * 1. the company name, large, with the Email button on the right;
 * 2. four columns in one row: Singapore, India and Cambodia with their full approved addresses, and
 *    Business Inquiry (the approved email address and website link) after a thin divider;
 * 3. the approved homepage statement, large, in near-black then grey;
 * 4. three square picture places (Singapore, India, Cambodia), grey until pictures are supplied.
 * No cards, no form: the Email button and the email address open the visitor's mail app.
 */
export default function ContactDetails() {
  const { company, offices, inquiry, email, website, action } = CONTACT_DETAILS;
  return (
    <>
    <Section tone="surface" className={styles.details}>
      <div className="wrap">
        <div className={styles.top}>
          <Heading level={2} variant="section" data-source={company.source} className={styles.title}>
            {company.text}
          </Heading>
          <Button variant="brand" href={action.href} className={styles.action}>
            {action.label}
          </Button>
        </div>

        <div className={styles.columns}>
          {offices.map((office) => (
            <div key={office.title.source} className={styles.column} data-contact-column={office.place}>
              <h3 className={styles.place} data-source={office.title.source}>
                {office.place}
              </h3>
              {office.note && <p className={styles.note}>{office.note}</p>}
              <address className={styles.address}>
                {office.lines.map((line) => (
                  <span key={line.source} className={styles.line} data-source={line.source}>
                    {line.text}
                  </span>
                ))}
              </address>
            </div>
          ))}
          <div className={`${styles.column} ${styles.inquiry}`} data-contact-column="inquiry">
            <h3 className={styles.place}>{inquiry.title}</h3>
            <p className={styles.label}>{inquiry.emailLabel}</p>
            <p className={styles.value} data-source={email.source}>
              <InlineLink href={action.href}>{inquiry.emailAddress}</InlineLink>
            </p>
            <p className={styles.label}>{inquiry.websiteLabel}</p>
            <p className={styles.value} data-source={website.source}>
              <InlineLink href={website.href} rel="noopener" target="_blank">
                {website.label}
              </InlineLink>
            </p>
          </div>
        </div>

      </div>
    </Section>
    <section className={styles.statementSection} aria-label="Business expansion">
      <ScrollSectionTone crossover={0.56} />
      <div className="wrap">
        <p className={styles.statement} data-source={STATEMENT.source}>
          <span className={styles.strong}>{STATEMENT.text.slice(0, SPLIT)}</span>
          <span className={styles.soft}>{STATEMENT.text.slice(SPLIT)}</span>
        </p>

        <div className={styles.pictures}>
          <ContactPhotoBox
            country="Singapore"
            photos={[
              "/assets/contact/singapore/aerial-city.webp",
              "/assets/contact/singapore/art-science.webp",
              "/assets/contact/singapore/marina-bay.webp",
            ]}
          />
          <ContactPhotoBox
            country="India"
            photos={[
              "/assets/contact/india/heritage-gateway.webp",
              "/assets/contact/india/gateway-of-india.webp",
              "/assets/contact/india/amber-fort.webp",
            ]}
          />
          <ContactPhotoBox
            country="Cambodia"
            photos={[
              "/assets/contact/cambodia/temple-visitor.webp",
              "/assets/contact/cambodia/angkor-wat.webp",
            ]}
          />
        </div>
      </div>
    </section>
    </>
  );
}
