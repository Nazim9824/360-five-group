"use client";

import { useEffect } from "react";
import { resolveLegacyHash } from "@/lib/legacy-hash";

/**
 * Keeps old shared links working. Rendered on the Home page only, because every
 * old hash link (/#services, /#market-entry, …) arrives at "/".
 * Uses location.replace so the old address does not stay in the Back history.
 */
export default function LegacyHashRedirect() {
  useEffect(() => {
    const redirect = () => {
      const target = resolveLegacyHash(window.location.hash);
      if (target) window.location.replace(target);
    };
    redirect();
    window.addEventListener("hashchange", redirect);
    return () => window.removeEventListener("hashchange", redirect);
  }, []);
  return null;
}
