import Link from "next/link";
import BackToTop from "@/components/layout/BackToTop";
import CurrentYear from "@/components/ui/CurrentYear";
import { FOOTER } from "@/content/navigation";
import { SERVICES } from "@/content/services";
import { pagePath, serviceHref } from "@/lib/routes";
import styles from "./SiteFooter.module.css";

/**
 * The approved shared footer (static site: <footer class="site-footer">), same structure and
 * text. Old hash links become the new page addresses (#services → /services/,
 * #market-entry → /services/#market-entry, #about → /#about).
 *
 * Editable placeholders kept from the static site, not shown until real, approved details exist:
 *   - phone numbers and a second email (Current Presence):
 *       Singapore: +65 XXXX XXXX · India: +91 XXXXX XXXXX · Cambodia: +855 XX XXX XXX ·
 *       EMAIL@360fivegroup.com (tel:/mailto: links);
 *   - social media: one monochrome inline SVG icon per link, aria-label naming the network,
 *       e.g. https://www.linkedin.com/company/XXXX (the empty .social box is hidden);
 *   - company registration: "UEN: XXXXXXXXXX" after the copyright line.
 * The Privacy Policy and Terms links stay hidden until both pages are published
 * (remove `hidden` then).
 */
export default function SiteFooter() {
  return (
    <footer className={styles.footer} aria-labelledby="footer-title">
      <div className={styles.shell}>
        <div className={styles.panel}>
          <div className={styles.head}>
            <p className={styles.email}>
              <span>{FOOTER.emailLabel}</span>
              <a href={`mailto:${FOOTER.email}`}>{FOOTER.email}</a>
            </p>
          </div>

          <div className={styles.top}>
            <div className={styles.brand}>
              <Link className={styles.logo} href={pagePath("home")} aria-label={FOOTER.logoLabel}>
                {/* eslint-disable-next-line @next/next/no-img-element -- static export: plain <img>, like the static site */}
                <img src="/assets/360five-mark-black.webp" alt={FOOTER.logoAlt} width={644} height={700} />
              </Link>
              <h2 id="footer-title" className={styles.name}>
                {FOOTER.name}
              </h2>
              <p className={styles.description}>{FOOTER.description}</p>
            </div>

            <div className={styles.nav}>
              <div className={styles.navCol}>
                <div className={styles.col} role="navigation" aria-label={FOOTER.quickLinks.label}>
                  <h3>{FOOTER.quickLinks.title}</h3>
                  <ul>
                    {FOOTER.quickLinks.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href}>{link.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={`${styles.col} ${styles.presence}`}>
                  <h3>{FOOTER.presence.title}</h3>
                  <ul>
                    {FOOTER.presence.places.map((place) => (
                      <li key={place.country}>
                        <Link href={pagePath("contact")}>
                          <strong>{place.country}</strong>
                          <small>{place.detail}</small>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className={styles.navCol}>
                <div className={`${styles.col} ${styles.services}`} role="navigation" aria-label={FOOTER.services.label}>
                  <h3>{FOOTER.services.title}</h3>
                  <ul>
                    {SERVICES.map((service) => (
                      <li key={service.key}>
                        <Link href={serviceHref(service.key)}>{service.name}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.bottom}>
            <div className={styles.social} />
            <div className={styles.legal}>
              <ul className={styles.legalLinks} hidden>
                {FOOTER.legal.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
              <p className={styles.copyright}>
                &copy; <CurrentYear buildYear={new Date().getFullYear()} /> {FOOTER.copyright}
              </p>
            </div>
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}
