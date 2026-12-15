import styles from "./PartnerGrid.module.css";

/**
 * The photograph of an Associate Partner card (UI Update 13). The approved photographs are still to
 * come, so without `photo` nothing is drawn: the card is its plain light-grey background. Give it a
 * photo's address and the photo fills the whole card, in grayscale, anchored to the bottom; the
 * country and name still appear over its top on hover or focus, and the layout does not change.
 */
export default function PartnerPortrait({ photo }: { photo?: string }) {
  if (!photo) return null;
  // eslint-disable-next-line @next/next/no-img-element -- static export: plain <img>, as elsewhere on the site
  return <img className={styles.photo} src={photo} alt="" loading="lazy" decoding="async" />;
}
