import styles from "./RoadmapNames.module.css";

/** The decorative pixel squares on the right: [column, row, shade] on a 6 × 5 grid. */
const PIXELS: ReadonlyArray<readonly [number, number, "pink" | "pale" | "soft"]> = [
  [4, 1, "pale"], [6, 1, "soft"], [3, 2, "soft"], [5, 2, "pink"], [6, 2, "pale"],
  [2, 3, "pale"], [4, 3, "pink"], [5, 3, "pale"], [6, 3, "pink"], [3, 4, "pale"],
  [5, 4, "soft"], [6, 4, "pale"], [4, 5, "soft"], [6, 5, "pink"],
];

/**
 * UI Update 23: the Expansion Roadmap countries as a large typography composition: three rows of two
 * names (the middle row set in a little), alternating near-black and brand red, each after a small
 * solid red square, with decorative pink pixel squares on the right. Not interactive.
 *
 * Desktop with a mouse: the squares are there from the start and the names appear beside them one
 * after the other as the list scrolls into view (opacity and a small move; reversed going up), with CSS
 * scroll-driven animations. Elsewhere, with reduced motion or in browsers without them: all shown.
 */
export default function RoadmapNames({ label, countries }: { label: string; countries: readonly string[] }) {
  return (
    <div className={styles.composition}>
      <ul className={styles.names} aria-label={label}>
        {countries.map((country, i) => (
          <li key={country} className={styles.item} data-row={Math.floor(i / 2) + 1}>
            <span className={styles.dot} aria-hidden="true" />
            <span className={`${styles.name} ${i % 2 ? styles.red : styles.ink}`} style={{ ["--i" as string]: i }}>
              {country}
            </span>
          </li>
        ))}
      </ul>
      <div className={styles.pixels} aria-hidden="true">
        {PIXELS.map(([col, row, shade]) => (
          <span key={`${col}-${row}`} className={styles[shade]} style={{ gridColumn: col, gridRow: row }} />
        ))}
      </div>
    </div>
  );
}
