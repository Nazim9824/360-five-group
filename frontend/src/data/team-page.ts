/**
 * Our Team page content, copied character-for-character from the approved static site
 * (frontend/tests/reference/static-site/index.html, <template id="page-team">). Do not reword, correct or extend:
 * the spaces at the end of some paragraphs, "Phillipines" and the "Unknown" partner placeholders
 * are the approved text. `source` is the paragraph number in the client Word document
 * (the static site's data-source). tests/unit/team-content.spec.ts checks every string.
 */
type Para = { readonly source: number; readonly text: string };

export type TeamMember = {
  readonly name: Para;
  readonly role: Para;
  readonly bio: readonly Para[];
};

export const TEAM_HERO = {
  title: { source: 92, text: "Experienced Professionals. Diverse Expertise. One Regional Network." },
  paragraphs: [
    { source: 93, text: "At 360 Five Group, we believe that successful international business expansion requires more than geographical presence. It requires experienced professionals who understand local markets, industry dynamics and the practical challenges of doing business across borders." },
    { source: 94, text: "Our team brings together senior professionals from diverse professional and industry backgrounds, with expertise spanning accounting, finance, taxation, corporate advisory, investment, legal and regulatory matters, business consulting and management." },
    { source: 95, text: "Our Singapore-based core leadership team is supported by six associate partners across different countries, providing clients with access to local expertise and specialised professional capabilities." },
  ],
} as const;

export const TEAM_LEADERSHIP: { readonly title: Para; readonly members: readonly TeamMember[] } = {
  title: { source: 96, text: "Core Leadership Team" },
  members: [
    {
      name: { source: 97, text: "MR. MICHAEL KOH" },
      role: { source: 98, text: "Director | Singapore " },
      bio: [
        { source: 99, text: "Michael Koh is an astute Certified Practising Accountant, Business Consultant, and Greenhouse Gas (GHG) Verifier with 30 years of experience based in Singapore." },
        { source: 100, text: "Throughout his career, he has advised both listed and private groups across diverse sectors, including renewable energy, manufacturing, construction, distribution, trading, and information technology." },
        { source: 101, text: "Having been stationed in China, Vietnam, and Cambodia with strong working networks in Malaysia and Indonesia. MK leverages his deep financial and commercial expertise to help Asian companies partner effectively with MNCs and government institutions." },
        { source: 102, text: "He holds a Master’s Degree and regional credentials as an ASEAN CPA, a Fellow of CPA Australia, a Certified Public Accountant of the Kampuchea Institute of Certified Public Accountants and Auditors (KICPAA), and a member of both Chartered Accountants ANZ and the Institute of Singapore Chartered Accountants (ISCA). " },
        { source: 103, text: "A committed community contributor, he received formal recognition from Vietnam’s Ministry of Trade in 2008 and Singapore’s People’s Association Youth Movement in 2004. " },
        { source: 104, text: "As an advocate for environmental sustainability, he also earned ISO’s GHG Accounting Verification & Validation (2024) and Lifecycle Assessment (2025) certifications." },
      ],
    },
    {
      name: { source: 108, text: "MR. BABULAL PARIHAR" },
      role: { source: 109, text: "Director | Singapore & Cambodia" },
      bio: [
        { source: 110, text: "Babulal Parihar is a Chartered Accountant from India, CPA Australia and MBA in Finance, with more than 15 years of professional experience in accounting, audit, taxation, financial management and business advisory." },
        { source: 111, text: "He has extensive professional experience in Cambodia, where he has been actively involved in developing and managing professional services businesses and advising companies across different industries." },
        { source: 112, text: "His expertise includes cross-border business advisory, financial strategy, taxation, audit and assurance, business expansion and professional services management." },
        { source: 113, text: "At 360 Five Group, he focuses on developing the Group's regional presence, building strategic business relationships and facilitating cross-border business and investment opportunities across ASEAN and India." },
      ],
    },
  ],
};

// Owner-approved display copy for the two portrait banners. Original Word biographies remain above.
export const TEAM_LEADERSHIP_BANNERS = [
  { name: { source: 97, text: "Michele Koah" }, role: { source: 98, text: "Director | Singapore" } },
  { name: { source: 108, text: "Babulal" }, role: { source: 109, text: "Director | Singapore & Cambodia" } },
] as const;

export const TEAM_PARTNERS = {
  title: { source: 114, text: "Associate Partners & Regional Network" },
  intro: [
    { source: 115, text: "Our associate partners are experienced professionals based in different countries, bringing specialised qualifications, industry knowledge and local market expertise to the Group." },
    { source: 116, text: "Through this network, we aim to provide clients with coordinated business support and access to reliable professional expertise across multiple jurisdictions." },
  ],
  // Temporary supplied portraits, in archive order; replace with verified individual photos before publication.
  partners: [
    { source: 117, text: "Ms. Sayo Yamaguchi (Japan)", photo: "/assets/team-temporary/temporary-team-01.webp" },
    { source: 118, text: "Ms. Try Somaphing (Cambodia)", photo: "/assets/team-temporary/temporary-team-02.webp" },
    { source: 119, text: "Mr. Pech Pheata (Cambodia)", photo: "/assets/team-temporary/temporary-team-03.webp" },
    { source: 120, text: "Mr. Colin Lee (Malaysia)", photo: "/assets/team-temporary/temporary-team-04.webp" },
    { source: 121, text: "Ms. May Thu Hlaing (Myanmar)", photo: "/assets/team-temporary/temporary-team-05.webp" },
    { source: 122, text: "Ms. Anh Le (Vietnam)", photo: "/assets/team-temporary/temporary-team-06.webp" },
    { source: 123, text: "Mr. Pritesh Pandya (India)", photo: "/assets/team-temporary/temporary-team-07.webp" },
    { source: 124, text: "Ms. Brinda Soni (India)", photo: "/assets/team-temporary/temporary-team-08.webp" },
    { source: 125, text: "Ms. Unknown (Thailand)", photo: "/assets/team-temporary/temporary-team-09.webp" },
    { source: 126, text: "Mr. Unknown (Phillipines)", photo: "/assets/team-temporary/temporary-team-10.webp" },
    { source: 127, text: "Mr. Unknown (Indonesia)", photo: "/assets/team-temporary/temporary-team-11.webp" },
  ],
  closing: { source: 128, text: "Together, our leadership team and associate partners form a collaborative professional network committed to helping businesses navigate markets, build relationships and pursue opportunities across borders." },
} as const;
