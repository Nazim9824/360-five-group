import Link from "next/link";
import CurrentYear from "@/components/ui/CurrentYear";
import { SERVICES } from "@/content/services";
import { SITE } from "@/content/site";
import { serviceHref } from "@/lib/routes";

/**
 * FOUNDATION PLACEHOLDER. A plain technical footer used to test cross-page anchor links.
 * Replaced by the approved layered gradient footer when it is migrated.
 */
export default function SiteFooter() {
  return (
    <footer className="fdn-footer">
      <div className="wrap">
        <nav aria-label="Footer anchor links (technical test)" className="fdn-nav">
          <Link href="/#about">About Us</Link>
          {SERVICES.map((service) => (
            <Link key={service.key} href={serviceHref(service.key)}>
              {service.name}
            </Link>
          ))}
        </nav>
        <p className="fdn-small">
          &copy; <CurrentYear buildYear={new Date().getFullYear()} /> {SITE.legalName} All rights reserved.
        </p>
      </div>
    </footer>
  );
}
