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
