import type { ServiceKey } from "./services";

/**
 * Services page content, copied character-for-character from the approved static site
 * (frontend/tests/reference/static-site/index.html, <template id="page-services">). Do not reword, correct or extend:
 * spellings such as "Servcies" and the space after "law of the land. " are the approved text.
 * `source` is the paragraph number in the client Word document (the static site's data-source).
 * The service numbers, names and headings are in ./services.ts (shared with the menus).
 * tests/unit/services-content.spec.ts checks every string.
 */
type Para = { readonly source: number; readonly text: string };

export type ServiceDetail = {
  readonly key: ServiceKey;
  /** Paragraphs before the numbered list; the first is the larger lead sentence. */
  readonly paragraphs: readonly Para[];
  /** The numbered list (01, 02, …). */
  readonly list: readonly Para[];
  /** A paragraph after the list (Gateway to ASEAN only). */
  readonly after?: Para;
  /**
   * The service's picture (UI Update 18), shown beside the text. None is approved yet: until one
   * is added here (a file in public/assets and its alt text), a light-grey placeholder of the same
   * size is shown.
   */
  readonly image?: { readonly src: string; readonly alt: string };
};

export const SERVICES_HERO = {
  title: { source: 25, text: "Comprehensive Business Solutions Across Borders" },
  lede: {
    source: 26,
    text: "We offer a range of business consulting and corporate support services to companies, investors and entrepreneurs seeking to establish, operate and expand their businesses across ASEAN and India.",
  },
} as const;

export const SERVICE_DETAILS: readonly ServiceDetail[] = [
  {
    key: "market-entry",
    paragraphs: [
      { source: 28, text: "Entering a new market requires the right strategy, local understanding and professional support." },
      { source: 29, text: "We assist businesses in identifying opportunities and navigating the complexities of establishing and expanding operations in new markets." },
      { source: 30, text: "Our services include:" },
    ],
    list: [
      { source: 31, text: "Market research and feasibility assessments." },
      { source: 32, text: "Market entry strategy and business planning." },
      { source: 33, text: "Company incorporation and business registration coordination." },
      { source: 34, text: "Local regulatory and operational guidance." },
    ],
  },
  {
    key: "investment-advisory",
    paragraphs: [
      { source: 36, text: "We facilitate business and investment opportunities by connecting international investors with local businesses, partners and market opportunities." },
      { source: 37, text: "Our services include:" },
    ],
    list: [
      { source: 38, text: "Identification and assessment of investment opportunities." },
      { source: 39, text: "Cross-border investment structuring support." },
      { source: 40, text: "Investment feasibility and business assessments." },
      { source: 41, text: "Joint venture and strategic partnership facilitation." },
      { source: 42, text: "Transaction coordination and due diligence support." },
      { source: 43, text: "Post-investment business support." },
    ],
  },
  {
    key: "gateway-to-asean",
    paragraphs: [
      { source: 45, text: "ASEAN represents a dynamic and diverse business environment with significant opportunities for international investors and expanding businesses." },
      { source: 46, text: "Through our regional presence and professional network, we help businesses navigate different ASEAN markets with coordinated advisory and local execution support." },
      { source: 47, text: "Our services include:" },
    ],
    list: [
      { source: 48, text: "Country-specific market entry advisory." },
      { source: 49, text: "Business establishment and registration coordination." },
      { source: 50, text: "Regulatory and corporate compliance coordination." },
      { source: 51, text: "Financial and management advisory." },
    ],
    after: { source: 52, text: "Our regional network currently extends across Singapore and Cambodia, with planned expansion into Vietnam, the Philippines, Indonesia and Thailand." },
  },
  {
    key: "gateway-to-india",
    paragraphs: [
      { source: 54, text: "India offers significant opportunities across manufacturing, healthcare, pharmaceuticals, technology, infrastructure, financial services and consumer markets." },
      { source: 55, text: "We help international companies and investors explore and access the Indian market through:" },
    ],
    list: [
      { source: 56, text: "India market entry and business advisory." },
      { source: 57, text: "Business establishment and registration coordination." },
      { source: 58, text: "Investment opportunity assessment." },
      { source: 59, text: "Joint venture and collaboration facilitation." },
      { source: 60, text: "Corporate, financial and management advisory." },
    ],
  },
  {
    key: "compliance",
    paragraphs: [
      { source: 62, text: "Compliance and regulatory services are provided by our associate partner of the relevant country based on the law of the land. " },
    ],
    list: [
      { source: 63, text: "Corporate Secretarial Services" },
      { source: 64, text: "Legal Servcies" },
      { source: 65, text: "Tax Servcies" },
      { source: 66, text: "Audit & Assurance Services" },
      { source: 67, text: "Business Registration & Licensing Services" },
      { source: 68, text: "Statutory and regulatory compliance coordination" },
      { source: 69, text: "Annual returns and corporate filing" },
    ],
  },
  {
    key: "cfo-advisory",
    paragraphs: [
      { source: 71, text: "We support businesses in strengthening their financial management, improving financial visibility and making informed strategic decisions." },
      { source: 72, text: "Our services include:" },
    ],
    list: [
      { source: 73, text: "Virtual and outsourced CFO services." },
      { source: 74, text: "Financial planning, budgeting and forecasting." },
      { source: 75, text: "Financial reporting and management information systems." },
      { source: 76, text: "Cash flow and working capital management." },
      { source: 77, text: "Financial performance analysis." },
      { source: 78, text: "Internal financial controls and process improvements." },
      { source: 79, text: "Financial modelling and business valuations." },
    ],
  },
  {
    key: "management-consulting",
    paragraphs: [
      { source: 81, text: "We help organisations improve business performance, operational efficiency and long-term competitiveness." },
      { source: 82, text: "Our services include:" },
    ],
    list: [
      { source: 83, text: "Business strategy and growth planning." },
      { source: 84, text: "Business restructuring and organisational advisory." },
      { source: 85, text: "Operational and process improvement." },
      { source: 86, text: "Risk management and internal controls." },
      { source: 87, text: "Management consulting." },
      { source: 88, text: "Business performance monitoring." },
    ],
  },
];

/** The closing call to action (static: <section class="section service-close">). Static link #contact, now the page address. */
export const SERVICES_CLOSE = {
  lead: {
    source: 89,
    text: "Our services are delivered directly or through appropriately qualified and authorised local professionals, depending on the nature of the engagement and the regulatory requirements of each jurisdiction.",
    /** UI Update 17: the words shown with the red marker highlight (part of the text above, unchanged). */
    highlight: "qualified and authorised local professionals",
  },
  action: { label: "Contact Us", href: "/contact/" },
} as const;
