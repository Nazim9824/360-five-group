import { ArrowRight } from "./icons";
import styles from "./PresenceCard.module.css";

type Props = {
  /** Small uppercase label, e.g. the approved "Regional Headquarters". */
  label: string;
  /** Country name. */
  name: string;
  /** Whether this card is the selected one (announced to screen readers as "pressed"). */
  pressed: boolean;
  onSelect: () => void;
};

/**
 * Toggle button for one country. A real <button>, so Tab, Enter and Space work without
 * extra code. The section that uses it decides what selecting does (the static site shows
 * the address in an <InfoPanel>).
 */
export default function PresenceCard({ label, name, pressed, onSelect }: Props) {
  return (
    <button className={styles.card} type="button" aria-pressed={pressed} onClick={onSelect}>
      <small className={styles.label}>{label}</small>
      <strong className={styles.name}>{name}</strong>
      <span className={styles.arrow} aria-hidden="true">
        <ArrowRight />
      </span>
    </button>
  );
}
