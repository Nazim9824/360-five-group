import Link from "next/link";
import { ArrowUpRight } from "./icons";
import styles from "./ServiceCard.module.css";

type Props = {
  href: string;
  /** Approved service name. */
  name: string;
  /** Decorative illustration (alt=""): the card's name already describes the link. */
  image: { src: string; width: number; height: number };
};

/** Link card for one service. Place it in a <Grid layout="cards-4" as="ul"> inside a <GridItem>. */
export default function ServiceCard({ href, name, image }: Props) {
  return (
    <Link className={styles.card} href={href}>
      <span className={styles.head}>
        <span className={styles.name}>{name}</span>
        <ArrowUpRight className={styles.arrow} />
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export: plain <img>, like the static site */}
      <img className={styles.art} src={image.src} alt="" width={image.width} height={image.height} loading="lazy" decoding="async" />
    </Link>
  );
}
