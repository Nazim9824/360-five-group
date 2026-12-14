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
  /**
   * UI Update 04: temporary image supplied by the owner (to be replaced). Change only this entry to
   * replace it: the scroll animation reads the size from here. Decorative (alt=""): the section's
   * text says everything; no description is invented.
   */
  image: { src: "/assets/about/about-temporary.webp", width: 740, height: 493, alt: "" },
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

/**
 * Our Regional Presence and Our Expansion Roadmap (static: <section class="hx-section hx-presence"
 * id="regional-stage">). Each card's address is the static button's data-address, line breaks
 * included; on the static site no card is selected until a visitor chooses one.
 */
export const HOME_PRESENCE = {
  id: "regional-stage",
  title: { source: 7, text: "Our Regional Presence" },
  intro: { source: 8, text: "Singapore serves as our regional headquarters and strategic coordination centre, connecting our operations and professional network across ASEAN and India." },
  groupLabel: "Current regional presence",
  infoId: "country-info",
  countries: [
    { country: "Singapore", label: "Regional Headquarters", name: "Singapore", address: "Regional Headquarters: Singapore\n37 Kallang Pudding Road, #03-01,\nTong Lee Building Block B,\nSingapore 349315" },
    { country: "Cambodia", label: "Current Presence", name: "Cambodia", address: "Address (Cambodia):\nMorgan Tower, 8th Floor, Office No.8F-01/17B,\nKoh Pich/Diamond Island, Sangkat Tonle Bassac,\nKhan Chamkarmon,\nPhnom Penh, 120101, Cambodia" },
    { country: "India", label: "Current Presence", name: "India", address: "Address (India)\nA-1101, 1102 & 1103, Solitaire Corporate Park,\nBeside Divya Bhaskar Presss,\nS.G. Highway, Sarkhej,\nAhmedabad – 380051, Gujarat, India." },
  ],
  roadmap: {
    eyebrow: "Our Expansion Roadmap",
    label: "Expansion roadmap countries",
    countries: ["Vietnam", "Philippines", "Indonesia", "Thailand", "Malaysia", "Myanmar"],
    text: { source: 13, text: "Our objective is to progressively strengthen our regional footprint and develop an integrated professional services network across key Asian markets." },
  },
} as const;

/**
 * Our Vision and Our Mission (static: <section class="hx-section hx-belief">). The titles have no Word
 * number on the static site; "Our Vision " keeps its trailing space and the Mission text its spelling.
 */
export const HOME_BELIEF = {
  cards: [
    { key: "vision", tone: "sky", title: "Our Vision ", text: { source: 15, text: "To simplify business expansion and cross-border operations by providing one stop and integrated professional services, local market expertise and reliable business connections." } },
    { key: "mission", tone: "sage", title: "Our Mission:", text: { source: 18, text: "In the world where everything is getting automated, we want to work with our estimeed clients with more human touch and personalized professional services." } },
  ],
} as const;

/** Our Core Values (static: <section class="hx-section hx-values">). `source` is on each value's <article>. */
export const HOME_VALUES = {
  title: { source: 19, text: "Our Core Values" },
  values: [
    { source: 20, motif: "/assets/values/value-reliability.svg", title: "Reliability:", text: "You can trust us and the partners we connect you with." },
    { source: 21, motif: "/assets/values/value-professionalism.svg", title: "Professionalism:", text: "You receive quality services from experienced professionals." },
    { source: 22, motif: "/assets/values/value-competitiveness.svg", title: "Competitiveness:", text: "You receive excellent value for your investment." },
  ],
} as const;
