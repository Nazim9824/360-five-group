import styles from "./ServiceImage.module.css";

type Props = {
  /** The approved picture, once there is one (content/services-page.ts); until then a placeholder. */
  image?: { src: string; alt: string };
  className?: string;
};

/**
 * The picture beside each service on the Services page (UI Update 18): a 4:3 frame with slightly
 * rounded corners. Without an approved picture it is a plain light-grey placeholder (hidden from
 * assistive technology); with one, the picture fills the same frame, so the layout does not move.
 */
export default function ServiceImage({ image, className }: Props) {
  if (!image) return <div className={`${styles.frame} ${className ?? ""}`} data-service-image="placeholder" aria-hidden="true" />;
  return (
    <div className={`${styles.frame} ${className ?? ""}`} data-service-image="picture">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export: plain image, sized by the frame */}
      <img className={styles.picture} src={image.src} alt={image.alt} loading="lazy" decoding="async" />
    </div>
  );
}
