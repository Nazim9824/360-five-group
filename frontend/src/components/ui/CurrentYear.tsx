"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * The copyright year. The static HTML carries the build year; the browser then shows
 * the visitor's current year (as the static site's data-year script did).
 */
export default function CurrentYear({ buildYear }: { buildYear: number }) {
  const year = useSyncExternalStore(subscribe, () => new Date().getFullYear(), () => buildYear);
  return <span data-year>{year}</span>;
}
