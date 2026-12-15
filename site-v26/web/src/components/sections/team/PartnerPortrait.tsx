import styles from "./PartnerGrid.module.css";

/**
 * The portrait area of an Associate Partner card (UI Update 13). The approved photographs are still
 * to come, so without `photo` it is a plain neutral-grey placeholder (decorative, no image). Give it
 * a photo's address and the same area shows the photo in grayscale, anchored to the bottom of the
 * card, at the same size and place: the layout and the hover reveal do not change.
 */
export default function PartnerPortrait({ photo }: { photo?: string }) {
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element -- static export: plain <img>, as elsewhere on the site
    return <img className={`${styles.portrait} ${styles.photo}`} src={photo} alt="" loading="lazy" decoding="async" />;
  }
  return <span className={styles.portrait} aria-hidden="true" />;
}
