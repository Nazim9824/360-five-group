/**
 * Sample content for the design-system reference page (/design-system/).
 *
 * Every string is copied character for character from the approved static site
 * (frontend/tests/reference/static-site/index.html), which follows the client Word document. `source` is the
 * paragraph number there (the static site's data-source). Copied programmatically, not
 * retyped, so spellings, spaces and punctuation are exactly as approved.
 * tests/unit/design-system-content.spec.ts checks every string against index.html.
 */
export const SAMPLES = {
  heroEyebrow: "360 FIVE GROUP PTE. LTD.",
  heroTitle: { source: 2, text: "Your Gateway to Business Opportunities Across ", highlight: "ASEAN & India" },
  heroLede: { source: 3, text: "360 Five Group Pte. Ltd. is a Singapore based international business consulting and corporate services group focused on connecting businesses, investors and opportunities across Southeast Asia and India." },
  buttonServices: "Services",
  buttonContact: "Contact Us",
  buttonEmail: "Email",
  email: "md@360fivegroup.com",
  homeServicesTitle: "Services",
  aboutTitle: "About Us",
  aboutText: { source: 4, text: "With an established presence in Singapore, Cambodia and India, we help international investors, multinational companies, SMEs and entrepreneurs navigate new markets, establish businesses, explore investment opportunities and manage their regional operations." },
  promise: { source: 6, text: "From market entry to business expansion, we are your partner in navigating opportunities across borders." },
  presenceTitle: { source: 7, text: "Our Regional Presence" },
  presenceText: { source: 8, text: "Singapore serves as our regional headquarters and strategic coordination centre, connecting our operations and professional network across ASEAN and India." },
  presenceGroupLabel: "Current regional presence",
  presence: [
    { country: "Singapore", label: "Regional Headquarters", name: "Singapore", address: "Regional Headquarters: Singapore\n37 Kallang Pudding Road, #03-01,\nTong Lee Building Block B,\nSingapore 349315" },
    { country: "Cambodia", label: "Current Presence", name: "Cambodia", address: "Address (Cambodia):\nMorgan Tower, 8th Floor, Office No.8F-01/17B,\nKoh Pich/Diamond Island, Sangkat Tonle Bassac,\nKhan Chamkarmon,\nPhnom Penh, 120101, Cambodia" },
    { country: "India", label: "Current Presence", name: "India", address: "Address (India)\nA-1101, 1102 & 1103, Solitaire Corporate Park,\nBeside Divya Bhaskar Presss,\nS.G. Highway, Sarkhej,\nAhmedabad \u2013 380051, Gujarat, India." },
  ],
  roadmapEyebrow: "Our Expansion Roadmap",
  roadmapLabel: "Expansion roadmap countries",
  roadmapCountries: ["Vietnam", "Philippines", "Indonesia", "Thailand", "Malaysia", "Myanmar"],
  roadmapText: { source: 13, text: "Our objective is to progressively strengthen our regional footprint and develop an integrated professional services network across key Asian markets." },
  vision: { title: "Our Vision ", text: { source: 15, text: "To simplify business expansion and cross-border operations by providing one stop and integrated professional services, local market expertise and reliable business connections." } },
  mission: { title: "Our Mission:", text: { source: 18, text: "In the world where everything is getting automated, we want to work with our estimeed clients with more human touch and personalized professional services." } },
  valuesTitle: { source: 19, text: "Our Core Values" },
  values: [
    { source: 20, motif: "/assets/values/value-reliability.svg", title: "Reliability:", text: "You can trust us and the partners we connect you with." },
    { source: 21, motif: "/assets/values/value-professionalism.svg", title: "Professionalism:", text: "You receive quality services from experienced professionals." },
    { source: 22, motif: "/assets/values/value-competitiveness.svg", title: "Competitiveness:", text: "You receive excellent value for your investment." },
  ],
  pageTitle: { source: 92, text: "Experienced Professionals. Diverse Expertise. One Regional Network." },
  pageLede: { source: 93, text: "At 360 Five Group, we believe that successful international business expansion requires more than geographical presence. It requires experienced professionals who understand local markets, industry dynamics and the practical challenges of doing business across borders." },
  serviceTitle: { source: 27, text: "1. Market Entry & Business Expansion" },
  serviceText: { source: 28, text: "Entering a new market requires the right strategy, local understanding and professional support." },
  serviceListIntro: { source: 82, text: "Our services include:" },
  serviceList: [{ source: 83, text: "Business strategy and growth planning." }, { source: 84, text: "Business restructuring and organisational advisory." }, { source: 85, text: "Operational and process improvement." }, { source: 86, text: "Risk management and internal controls." }, { source: 87, text: "Management consulting." }, { source: 88, text: "Business performance monitoring." }],
  closing: { source: 89, text: "Our services are delivered directly or through appropriately qualified and authorised local professionals, depending on the nature of the engagement and the regulatory requirements of each jurisdiction." },
  teamSectionTitle: { source: 96, text: "Core Leadership Team" },
  person: { name: { source: 97, text: "MR. MICHAEL KOH" }, role: { source: 98, text: "Director | Singapore " }, bio: { source: 99, text: "Michael Koh is an astute Certified Practising Accountant, Business Consultant, and Greenhouse Gas (GHG) Verifier with 30 years of experience based in Singapore." } },
  partners: [
    { source: 117, text: "Ms. Sayo Yamaguchi (Japan)" },
    { source: 118, text: "Ms. Try Somaphing (Cambodia)" },
    { source: 119, text: "Mr. Pech Pheata (Cambodia)" },
    { source: 120, text: "Mr. Colin Lee (Malaysia)" },
    { source: 121, text: "Ms. May Thu Hlaing (Myanmar)" },
    { source: 122, text: "Ms. Anh Le (Vietnam)" },
    { source: 123, text: "Mr. Pritesh Pandya (India)" },
    { source: 124, text: "Ms. Brinda Soni (India)" },
    { source: 125, text: "Ms. Unknown (Thailand)" },
    { source: 126, text: "Mr. Unknown (Phillipines)" },
    { source: 127, text: "Mr. Unknown (Indonesia)" },
  ],
  contactCompany: { source: 132, text: "360 FIVE GROUP PTE. LTD." },
  contactTiles: [
    { title: { source: 133, text: "Regional Headquarters: Singapore" }, lines: [{ source: 134, text: "37 Kallang Pudding Road, #03-01,\nTong Lee Building Block B,\nSingapore 349315" }] },
    { title: { source: 135, text: "Address (India)" }, lines: [{ source: 137, text: "A-1101, 1102 & 1103, Solitaire Corporate Park, " }, { source: 138, text: "Beside Divya Bhaskar Presss, " }, { source: 139, text: "S.G. Highway, Sarkhej, " }, { source: 140, text: "Ahmedabad \u2013 380051, Gujarat, India." }] },
    { title: { source: 142, text: "Address (Cambodia):" }, lines: [{ source: 144, text: "Morgan Tower, 8th Floor, Office No.8F-01/17B, " }, { source: 145, text: "Koh Pich/Diamond Island, Sangkat Tonle Bassac,\u00a0" }, { source: 146, text: "Khan Chamkarmon,\nPhnom Penh, 120101, Cambodia" }] },
  ],
  website: { source: 149, prefix: "Website: ", href: "https://www.360fivegroup.com", text: "www.360fivegroup.com" },
} as const;
