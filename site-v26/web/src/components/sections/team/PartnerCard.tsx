import { splitPartner } from "@/lib/partners";
import PartnerPortrait from "./PartnerPortrait";
import styles from "./PartnerGrid.module.css";

export type Partner = { source: number; text: string; photo?: string };

/**
 * One Associate Partner (UI Update 13): a 3:4 light-grey card with the portrait area at the bottom
 * and, in the space above it, the partner's country (small) over their name. Screen readers read the
 * approved text whole ("Ms. Sayo Yamaguchi (Japan)"); the two visible lines are hidden from them.
 * On desktop with a mouse the lines appear on hover or keyboard focus (PartnerGrid); elsewhere the
 * name is always shown.
 */
export default function PartnerCard({ partner, focusable }: { partner: Partner; focusable: boolean }) {
  const { name, place } = splitPartner(partner.text);
  return (
    <li className={styles.card} tabIndex={focusable ? 0 : undefined}>
      <span className={styles.srOnly} data-source={partner.source}>
        {partner.text}
      </span>
      <span className={styles.info} aria-hidden="true">
        {place && <span className={styles.place}>{place}</span>}
        <span className={styles.name}>{name}</span>
      </span>
      <PartnerPortrait photo={partner.photo} />
    </li>
  );
}
