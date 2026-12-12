/**
 * Homepage content, copied character-for-character from the approved static site
 * (site-v26/public/index.html, <template id="page-home">). Do not reword, correct or extend.
 * `source` is the paragraph number in the client Word document (the static site's data-source).
 * tests/unit/home-content.spec.ts checks every string.
 */
export const HOME_HERO = {
  eyebrow: "360 FIVE GROUP PTE. LTD.",
  /** The title; `highlight` is wrapped in its own <span>, as on the static site. */
  title: { source: 2, text: "Your Gateway to Business Opportunities Across ", highlight: "ASEAN & India" },
  lede: {
    source: 3,
    text: "360 Five Group Pte. Ltd. is a Singapore based international business consulting and corporate services group focused on connecting businesses, investors and opportunities across Southeast Asia and India.",
  },
  /** Static links #services and #contact, now the page addresses. */
  actions: [
    { label: "Services", href: "/services/", variant: "light" },
    { label: "Contact Us", href: "/contact/", variant: "outline-light" },
  ],
} as const;

/** About Us (static: <section class="hx-section hx-about" id="about">). The title has no Word number on the static site. */
export const HOME_ABOUT = {
  id: "about",
  title: "About Us",
  paragraphs: [
    { source: 4, text: "With an established presence in Singapore, Cambodia and India, we help international investors, multinational companies, SMEs and entrepreneurs navigate new markets, establish businesses, explore investment opportunities and manage their regional operations." },
    { source: 5, text: "We bring together experienced professionals, local market knowledge and an integrated network of business advisors to make cross-border business expansion simpler, more efficient and accessible." },
  ],
  promise: { source: 6, text: "From market entry to business expansion, we are your partner in navigating opportunities across borders." },
} as const;

/**
 * Services overview (static: <section class="hx-section hx-services" id="home-services">). The title has
 * no Word number on the static site. The seven cards come from SERVICES (content/services.ts), in the
 * approved order, each with its original illustration in /assets/services-3d/.
 */
export const HOME_SERVICES = {
  id: "home-services",
  titleId: "home-services-title",
  title: "Services",
  image: { width: 800, height: 600 },
} as const;
