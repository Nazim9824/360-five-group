import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { HOME_ABOUT } from "@/content/home";
import ScrollMediaReveal from "./ScrollMediaReveal";
import styles from "./HomeAbout.module.css";

/**
 * Homepage About Us (UI Update 04): a scroll-driven picture reveal (ScrollMediaReveal) with the
 * title and both approved paragraphs, and the promise statement below the whole layout as a plain
 * editorial line (it was a sage side card on the static site).
 */
export default function HomeAbout() {
  const { id, title, paragraphs, promise, image } = HOME_ABOUT;
  return (
    <ScrollMediaReveal
      id={id}
      image={image}
      footer={
        <p className={styles.statement} data-source={promise.source}>
          {promise.text}
        </p>
      }
    >
      <div className={styles.copy}>
        <Heading level={2} variant="section" className={styles.title}>
          {title}
        </Heading>
        {paragraphs.map((p) => (
          <Text key={p.source} variant="large" data-source={p.source}>
            {p.text}
          </Text>
        ))}
      </div>
    </ScrollMediaReveal>
  );
}
