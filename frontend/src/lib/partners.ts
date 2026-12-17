/**
 * An Associate Partner's approved text is "Name (Country)", e.g. "Ms. Sayo Yamaguchi (Japan)".
 * The portrait grid (UI Update 13) shows the two parts on separate lines; the approved text itself
 * is kept whole for screen readers. Text without a country in brackets is returned as the name.
 */
export function splitPartner(text: string): { name: string; place: string | null } {
  const match = /^(.*\S)\s+\(([^()]+)\)$/.exec(text);
  return match ? { name: match[1]!, place: match[2]! } : { name: text, place: null };
}
