import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import type { ServiceDetail as Detail } from "@/data/services-page";
import { cx } from "@/lib/cx";
import styles from "./ServiceDetail.module.css";

type Props = {
  detail: Detail;
  heading: { source: number; text: string };
  active: boolean;
};

/** A complete approved service, with its stable URL anchor and Word paragraph numbers. */
export default function ServiceDetail({ detail, heading, active }: Props) {
  const { key, paragraphs, list, after } = detail;
  return (
    <section id={key} aria-labelledby={`${key}-title`} data-service-card="" data-active={active}
      className={cx(styles.card, active && styles.active)}>
      <Heading level={3} variant="service" id={`${key}-title`} data-source={heading.source} className={styles.title}>
        {heading.text}
      </Heading>
      {paragraphs.map((p, i) => (
        <Text key={p.source} variant={i === 0 ? "lead" : "medium"} tone={i === 0 ? "ink" : "body"} preserveLines data-source={p.source} className={styles.para}>
          {p.text}
        </Text>
      ))}
      <ul className={styles.list}>
        {list.map((item) => <li key={item.source} data-source={item.source}>{item.text}</li>)}
      </ul>
      {after && <Text variant="medium" preserveLines data-source={after.source} className={cx(styles.para, styles.after)}>{after.text}</Text>}
    </section>
  );
}
