/**
 * The seven services, in the approved order.
 * `key`     – stable identifier used in URLs (/services/#<key>) and old hash links (/#<key>).
 * `name`    – full service name as used in the navigation, mega menu and footer.
 * `heading` – the numbered heading on the Services page.
 * `source`  – paragraph number in the client Word document (the static site's data-source).
 * Copied verbatim from frontend/tests/reference/static-site/index.html.
 */
export const SERVICES = [
  { key: "market-entry", name: "Market Entry & Business Expansion", heading: "1. Market Entry & Business Expansion", source: 27 },
  { key: "investment-advisory", name: "Cross-Border Investment Advisory", heading: "2. Cross-Border Investment Advisory", source: 35 },
  { key: "gateway-to-asean", name: "Gateway to ASEAN", heading: "3. Gateway to ASEAN", source: 44 },
  { key: "gateway-to-india", name: "Gateway to India", heading: "4. Gateway to India", source: 53 },
  { key: "compliance", name: "Compliance & Regulatory Services", heading: "5. Compliance & Regulatory Services", source: 61 },
  { key: "cfo-advisory", name: "CFO & Financial Advisory Services", heading: "6. CFO & Financial Advisory Services", source: 70 },
  { key: "management-consulting", name: "Business & Management Consulting", heading: "7. Business & Management Consulting", source: 80 },
] as const;

export type ServiceKey = (typeof SERVICES)[number]["key"];
