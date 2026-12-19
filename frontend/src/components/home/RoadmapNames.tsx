"use client";

import { useState } from "react";
import styles from "./RoadmapNames.module.css";

/** Six approved country names arranged as outlined circles in the Expansion Roadmap band. */
export default function RoadmapNames({ label, countries }: { label: string; countries: readonly string[] }) {
  const [activeCountries, setActiveCountries] = useState<ReadonlySet<string>>(() => new Set());

  const toggleCountry = (country: string) => {
    setActiveCountries((active) => {
      const next = new Set(active);
      if (next.has(country)) next.delete(country);
      else next.add(country);
      return next;
    });
  };

  return (
    <ul className={styles.names} aria-label={label}>
      {countries.map((country, i) => {
        const active = activeCountries.has(country);
        return (
          <li
            key={country}
            className={styles.item}
            style={{ ["--i" as string]: i }}
            data-active={active ? "true" : undefined}
          >
            <button
              type="button"
              className={styles.name}
              aria-label={country}
              aria-pressed={active}
              onClick={(event) => {
                // Touch toggles each circle independently; keyboard activation works on every device.
                if (window.matchMedia("(hover: none)").matches || event.detail === 0) toggleCountry(country);
              }}
            >
              {country}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
