import styles from "./RoadmapNames.module.css";

/** Six approved country names arranged as outlined circles in the Expansion Roadmap band. */
export default function RoadmapNames({ label, countries }: { label: string; countries: readonly string[] }) {
  return (
    <ul className={styles.names} aria-label={label}>
      {countries.map((country, i) => (
        <li key={country} className={styles.item} style={{ ["--i" as string]: i }}>
          <span className={styles.name}>{country}</span>
        </li>
      ))}
    </ul>
  );
}
