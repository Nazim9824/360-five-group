import Grid from "@/components/layout/Grid";
import Section from "@/components/layout/Section";
import Heading from "@/components/ui/Heading";
import NumberedList from "@/components/ui/NumberedList";
import Text from "@/components/ui/Text";
import type { ServiceDetail as Detail } from "@/content/services-page";
import { cx } from "@/lib/cx";
import styles from "./ServiceDetail.module.css";

type Props = {
  detail: Detail;
  /** The numbered heading and its Word paragraph number (content/services.ts). */
  heading: { source: number; text: string };
  /** Warm off-white background (static: .section.soft), used on every second service. */
  soft: boolean;
};

/**
 * One service on the Services page (static: <section class="section service-full" id="svc-…">):
 * numbered heading on the left; on the right the lead sentence, further paragraphs, the numbered
 * list and, for one service, a closing paragraph. The section id is the service key, the address
 * used by the menus and service cards (/services/#market-entry).
 */
export default function ServiceDetail({ detail, heading, soft }: Props) {
  const { key, paragraphs, list, after } = detail;
  return (
    <Section tone={soft ? "bg" : "surface"} id={key}>
      <Grid layout="split-5-7" className="wrap">
        <Heading level={2} variant="service" data-source={heading.source}>
          {heading.text}
        </Heading>
        <div>
          {paragraphs.map((p, i) => (
            <Text key={p.source} variant={i === 0 ? "lead" : "medium"} tone={i === 0 ? "ink" : "body"} preserveLines data-source={p.source} className={styles.para}>
              {p.text}
            </Text>
          ))}
          <NumberedList variant="rows" items={list.map((item) => ({ key: String(item.source), content: item.text, source: item.source }))} className={styles.list} />
          {after && (
            <Text variant="medium" preserveLines data-source={after.source} className={cx(styles.para, styles.after)}>
              {after.text}
            </Text>
          )}
        </div>
      </Grid>
    </Section>
  );
}
