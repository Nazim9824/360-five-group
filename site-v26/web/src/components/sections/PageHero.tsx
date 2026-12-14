import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { cx } from "@/lib/cx";
import styles from "./PageHero.module.css";

type Para = { source: number; text: string };
type Props = {
  /**
   * A banner photo with white text (Services, Contact Us, Our Team), or none: the plain off-white
   * header with its accent line (no page uses it since UI Update 02).
   */
  banner?: "services" | "contact" | "team";
  /**
   * UI Update 02 (Our Team): only the title sits on the banner; the paragraphs follow below it on
   * the light background.
   */
  introBelow?: boolean;
  /** The Contact Us title has no Word paragraph number on the static site. */
  title: { source?: number; text: string };
  paragraphs: readonly Para[];
};

/**
 * Inner-page header (static: <section class="page-hero">): the title and introduction, either on
 * the off-white background with a short accent line above the title, or on a banner photo with a
 * soft deep-red shade and white text. On banner pages the approved styles hide the accent line
 * (display:none), so it is left out there, as it is never shown.
 */
export default function PageHero({ banner, title, paragraphs, introBelow = false }: Props) {
  const tone = banner ? "white" : undefined;
  if (banner && introBelow) {
    return (
      <section className={styles.split}>
        <div className={cx(styles.hero, styles[banner])}>
          <div className={cx("wrap", styles.inner)}>
            <Heading level={1} variant="page-title" tone="white" data-source={title.source} className={cx(styles.title, styles.titleOnly)}>
              {title.text}
            </Heading>
          </div>
        </div>
        <div className={styles.introBelow}>
          <div className="wrap">
            {paragraphs.map((p) => (
              <Text key={p.source} variant="lede-page" tone="body" preserveLines data-source={p.source} className={styles.lede}>
                {p.text}
              </Text>
            ))}
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className={cx(styles.hero, banner ? styles[banner] : styles.plain)}>
      <div className={cx("wrap", styles.inner)}>
        {!banner && <div className={styles.accent} />}
        <Heading level={1} variant="page-title" tone={tone} data-source={title.source} className={styles.title}>
          {title.text}
        </Heading>
        {paragraphs.map((p) => (
          <Text key={p.source} variant="lede-page" tone={tone ?? "body"} preserveLines data-source={p.source} className={styles.lede}>
            {p.text}
          </Text>
        ))}
      </div>
    </section>
  );
}
