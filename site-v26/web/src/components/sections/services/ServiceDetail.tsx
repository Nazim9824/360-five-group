import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import type { ServiceDetail as Detail } from "@/content/services-page";
import { cx } from "@/lib/cx";
import ServiceImage from "./ServiceImage";
import styles from "./ServiceDetail.module.css";

type Props = {
  detail: Detail;
  /**
   * The service heading and its Word paragraph number (content/services.ts). Since UI Update 19 the
   * heading shows the service name only, without its number ("Market Entry & Business Expansion").
   */
  heading: { source: number; text: string };
  /** Picture on the left and text on the right (every second service, on two-column screens). */
  flip: boolean;
  /** The first and last service get the page's section spacing above and below. */
  first: boolean;
  last: boolean;
};

/**
 * One service on the Services page (UI Update 18; UI Update 19 removed the box around it): the text
 * in one half (heading, paragraphs, the service points as a plain bullet list and, for one service, a
 * closing paragraph) and the service's picture in the other, alternating sides from one service
 * to the next. On narrower screens the picture goes below the text. The section id is the service
 * key, the address used by the menus and service cards (/services/#market-entry).
 */
export default function ServiceDetail({ detail, heading, flip, first, last }: Props) {
  const { key, paragraphs, list, after, image } = detail;
  return (
    <section id={key} className={cx(styles.section, first && styles.first, last && styles.last)}>
      <div className="wrap">
        <div className={cx(styles.panel, flip && styles.flip)}>
          <div className={styles.content}>
            <Heading level={2} variant="service" data-source={heading.source} className={styles.title}>
              {heading.text}
            </Heading>
            {paragraphs.map((p, i) => (
              <Text key={p.source} variant={i === 0 ? "lead" : "medium"} tone={i === 0 ? "ink" : "body"} preserveLines data-source={p.source} className={styles.para}>
                {p.text}
              </Text>
            ))}
            <ul className={styles.list}>
              {list.map((item) => (
                <li key={item.source} data-source={item.source}>
                  {item.text}
                </li>
              ))}
            </ul>
            {after && (
              <Text variant="medium" preserveLines data-source={after.source} className={cx(styles.para, styles.after)}>
                {after.text}
              </Text>
            )}
          </div>
          <ServiceImage image={image} className={styles.media} />
        </div>
      </div>
    </section>
  );
}
