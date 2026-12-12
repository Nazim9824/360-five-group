import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { cx } from "@/lib/cx";
import styles from "./PageHero.module.css";

type Props = {
  /** The page's banner photo (approved images only). */
  banner: "services";
  title: { source: number; text: string };
  lede: { source: number; text: string };
};

/**
 * Inner-page header: banner photo with a soft deep-red shade and white title and introduction
 * (static: <section class="page-hero">). The static page also holds a decorative accent line that
 * the approved styles hide on banner pages (display:none); it is left out here, as it is never shown.
 */
export default function PageHero({ banner, title, lede }: Props) {
  return (
    <section className={cx(styles.hero, styles[banner])}>
      <div className={cx("wrap", styles.inner)}>
        <Heading level={1} variant="page-title" tone="white" data-source={title.source} className={styles.title}>
          {title.text}
        </Heading>
        <Text variant="lede-page" tone="white" preserveLines data-source={lede.source} className={styles.lede}>
          {lede.text}
        </Text>
      </div>
    </section>
  );
}
