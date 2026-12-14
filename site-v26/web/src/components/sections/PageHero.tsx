import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { cx } from "@/lib/cx";
import styles from "./PageHero.module.css";

type Para = { source: number; text: string };
type Props = {
  /** The banner photo behind the white title (every inner page has one since UI Update 02). */
  banner: "services" | "contact" | "team";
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
 * Inner-page header (static: <section class="page-hero">): the title and introduction on a banner
 * photo with a soft deep-red shade and white text. The static site's plain off-white variant (with
 * a short accent line) is no longer used by any page and was removed in the engineering refinement.
 */
export default function PageHero({ banner, title, paragraphs, introBelow = false }: Props) {
  if (introBelow) {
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
    <section className={cx(styles.hero, styles[banner])}>
      <div className={cx("wrap", styles.inner)}>
        <Heading level={1} variant="page-title" tone="white" data-source={title.source} className={styles.title}>
          {title.text}
        </Heading>
        {paragraphs.map((p) => (
          <Text key={p.source} variant="lede-page" tone="white" preserveLines data-source={p.source} className={styles.lede}>
            {p.text}
          </Text>
        ))}
      </div>
    </section>
  );
}
