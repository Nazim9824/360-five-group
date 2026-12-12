"use client";

import { useState } from "react";
import Grid from "@/components/layout/Grid";
import InfoPanel from "@/components/ui/InfoPanel";
import PresenceCard from "@/components/ui/PresenceCard";
import { SAMPLES } from "@/content/design-system-samples";

/**
 * Reference demo of the approved country selector behaviour (static app.js,
 * bindCountrySelector): selecting a card marks it pressed and shows its address.
 */
export default function PresenceDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const address = SAMPLES.presence.find((p) => p.country === selected)?.address ?? "";
  return (
    <div>
      <Grid layout="stack" role="group" aria-label={SAMPLES.presenceGroupLabel}>
        {SAMPLES.presence.map((p) => (
          <PresenceCard key={p.country} label={p.label} name={p.name} pressed={selected === p.country} onSelect={() => setSelected(p.country)} />
        ))}
      </Grid>
      <div aria-live="polite">
        <InfoPanel id="ds-country-info" hidden={selected === null}>
          {address}
        </InfoPanel>
      </div>
    </div>
  );
}
