import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./CtaPanel.module.css";

type Props = {
  /** The lead sentence (approved content only). */
  lead: ReactNode;
  leadSource?: number;
  /** Usually one accent <Button>. */
  action: ReactNode;
  className?: string;
};

export default function CtaPanel({ lead, leadSource, action, className }: Props) {
  return (
    <div className={cx(styles.panel, className)}>
      <p className={styles.lead} data-source={leadSource}>
        {lead}
      </p>
      {action}
    </div>
  );
}
