"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import Grid from "@/components/layout/Grid";
import PresenceCard from "@/components/ui/PresenceCard";
import { LocationPin } from "@/components/ui/icons";
import styles from "./CountrySelector.module.css";

type Country = { country: string; label: string; name: string; address: string };

type Props = {
  groupLabel: string;
  infoId: string;
  countries: readonly Country[];
  /** The section's heading and introduction (rendered on the server). */
  intro: ReactNode;
};

/**
 * Regional Presence layout with the three country cards (UI Update 06).
 *
 * Wide screens: heading, introduction and the selected address on the left, the three cards on
 * the right. Narrow screens (900px and below): introduction, cards, then the address directly
 * below the cards, so it appears just under the card that was tapped. One address element in the
 * page in both cases, after the cards in reading order.
 *
 * Behaviour as before: nothing is selected at first and the address is hidden; choosing a card
 * marks it pressed and shows that country's approved address (first line as its heading, with a
 * location pin), which a screen reader announces (aria-live).
 */
export default function CountrySelector({ groupLabel, infoId, countries, intro }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  // Narrow screens: the address is below all three cards, so after a tap it may be under the
  // bottom of the screen. Bring it just into view then (no movement when it is already visible).
  useEffect(() => {
    const el = panel.current;
    if (selected === null || !el || !window.matchMedia("(max-width: 900px)").matches) return;
    if (el.getBoundingClientRect().bottom > window.innerHeight) el.scrollIntoView({ block: "nearest" });
  }, [selected]);
  const address = countries.find((c) => c.country === selected)?.address ?? "";
  const [heading, ...lines] = address.split("\n");
  return (
    <div className={styles.layout}>
      <div className={styles.intro}>{intro}</div>
      <Grid layout="stack" role="group" aria-label={groupLabel} className={styles.cards}>
        {countries.map((c) => (
          <PresenceCard key={c.country} label={c.label} name={c.name} pressed={selected === c.country} onSelect={() => setSelected(c.country)} />
        ))}
      </Grid>
      <div aria-live="polite" className={styles.address}>
        <div ref={panel} id={infoId} className={styles.panel} hidden={selected === null}>
          {selected !== null && (
            <>
              <div className={styles.heading}>
                <LocationPin className={styles.pin} />
                <span>{heading}</span>
              </div>
              <div className={styles.lines}>{lines.join("\n")}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
