import Button from "@/components/ui/Button";
import { SERVICES_CLOSE } from "@/content/services-page";
import HighlightMark from "./HighlightMark";
import styles from "./ServicesClose.module.css";

/**
 * Closing call to action of the Services page (static: <section class="section service-close">).
 * UI Update 17: a full-width near-black banner with the approved sentence, large and centred, one
 * phrase marked in brand red, and the Contact Us button below it. On desktop with a mouse the red
 * marker is drawn left to right as the banner scrolls into view (see ServicesClose.module.css and
 * HighlightMark.tsx); elsewhere, and with reduced motion or no JavaScript, it is shown complete.
 */
export default function ServicesClose() {
  const { lead, action } = SERVICES_CLOSE;
  const at = lead.text.indexOf(lead.highlight);
  const before = lead.text.slice(0, at);
  const after = lead.text.slice(at + lead.highlight.length);
  return (
    <section className={styles.banner} data-cta-banner="">
      <div className="wrap">
        <p className={styles.lead} data-source={lead.source}>
          {before}
          <HighlightMark className={styles.mark}>{lead.highlight}</HighlightMark>
          {after}
        </p>
        <Button variant="brand" href={action.href} className={styles.action}>
          {action.label}
        </Button>
      </div>
    </section>
  );
}
