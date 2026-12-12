import Button from "@/components/ui/Button";
import ButtonGroup from "@/components/ui/ButtonGroup";
import Eyebrow from "@/components/ui/Eyebrow";
import Heading from "@/components/ui/Heading";
import Text from "@/components/ui/Text";
import { HOME_HERO } from "@/content/home";
import styles from "./HomeHero.module.css";

/**
 * The homepage hero (static: <section class="hx-hero">), same elements in the same order:
 * company label, title (with "ASEAN & India" in a span), introduction, Services and Contact Us buttons.
 */
export default function HomeHero() {
  const { eyebrow, title, lede, actions } = HOME_HERO;
  return (
    <section className={styles.hero}>
      <div className={`wrap ${styles.inner}`}>
        <Eyebrow tone="on-image">{eyebrow}</Eyebrow>
        <Heading level={1} variant="display" tone="white" className={styles.title} data-source={title.source}>
          {title.text}
          <span>{title.highlight}</span>
        </Heading>
        <Text variant="lede" tone="soft" className={styles.lede} data-source={lede.source}>
          {lede.text}
        </Text>
        <ButtonGroup>
          {actions.map((a) => (
            <Button key={a.href} variant={a.variant} href={a.href}>
              {a.label}
            </Button>
          ))}
        </ButtonGroup>
      </div>
    </section>
  );
}
