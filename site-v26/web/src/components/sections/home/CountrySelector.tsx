"use client";

import { useState } from "react";
import Grid from "@/components/layout/Grid";
import InfoPanel from "@/components/ui/InfoPanel";
import PresenceCard from "@/components/ui/PresenceCard";

type Country = { country: string; label: string; name: string; address: string };

type Props = {
  groupLabel: string;
  infoId: string;
  countries: readonly Country[];
};

/**
 * The three country cards and the one address panel below them: the only interactive part of the
 * Regional Presence section. Same behaviour as the static site (app.js, bindCountrySelector):
 * nothing is selected at first and the panel is hidden; choosing a card marks it pressed and shows
 * its address in the panel, which a screen reader announces (aria-live).
 */
export default function CountrySelector({ groupLabel, infoId, countries }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const address = countries.find((c) => c.country === selected)?.address ?? "";
  return (
    <div>
      <Grid layout="stack" role="group" aria-label={groupLabel}>
        {countries.map((c) => (
          <PresenceCard key={c.country} label={c.label} name={c.name} pressed={selected === c.country} onSelect={() => setSelected(c.country)} />
        ))}
      </Grid>
      <div aria-live="polite">
        <InfoPanel id={infoId} hidden={selected === null}>
          {address}
        </InfoPanel>
      </div>
    </div>
  );
}
