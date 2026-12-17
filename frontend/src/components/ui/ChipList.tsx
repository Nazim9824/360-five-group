import styles from "./ChipList.module.css";

/** A labelled list shown as chips. Chips are not interactive. */
export default function ChipList({ label, items }: { label: string; items: readonly string[] }) {
  return (
    <ul className={styles.list} aria-label={label}>
      {items.map((item) => (
        <li key={item} className={styles.chip}>
          {item}
        </li>
      ))}
    </ul>
  );
}
