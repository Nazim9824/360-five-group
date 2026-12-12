/**
 * Contact Us page content, copied character-for-character from the approved static site
 * (site-v26/public/index.html, <template id="page-contact">). Do not reword, correct or extend:
 * the spaces at the end of address lines, the line breaks inside some lines and "Presss" are the
 * approved text. `source` is the paragraph number in the client Word document (the static site's
 * data-source); the page title has none on the static site. tests/unit/contact-content.spec.ts
 * checks every string.
 *
 * The approved page has no contact form: visitors write by email (the Email button opens their
 * mail app with mailto:). Nothing is sent or stored by the website.
 */
type Para = { readonly source: number; readonly text: string };

export const CONTACT_HERO = {
  title: { text: "Contact Us" },
  paragraphs: [
    { source: 131, text: "Whether you are an international investor looking to enter ASEAN, a Singapore-based company exploring opportunities in India or other Southeast Asian markets, or an established business seeking reliable corporate and financial support, we would be pleased to hear from you." },
  ],
} as const;

export type ContactOffice = { readonly title: Para; readonly lines: readonly Para[] };

export const CONTACT_DETAILS: {
  readonly company: Para;
  readonly offices: readonly ContactOffice[];
  readonly email: Para;
  readonly website: Para & { readonly prefix: string; readonly href: string; readonly label: string };
  readonly action: { readonly label: string; readonly href: string };
} = {
  company: { source: 132, text: "360 FIVE GROUP PTE. LTD." },
  offices: [
    {
      title: { source: 133, text: "Regional Headquarters: Singapore" },
      lines: [{ source: 134, text: "37 Kallang Pudding Road, #03-01,\nTong Lee Building Block B,\nSingapore 349315" }],
    },
    {
      title: { source: 135, text: "Address (India)" },
      lines: [
        { source: 137, text: "A-1101, 1102 & 1103, Solitaire Corporate Park, " },
        { source: 138, text: "Beside Divya Bhaskar Presss, " },
        { source: 139, text: "S.G. Highway, Sarkhej, " },
        { source: 140, text: "Ahmedabad – 380051, Gujarat, India." },
      ],
    },
    {
      title: { source: 142, text: "Address (Cambodia):" },
      lines: [
        { source: 144, text: "Morgan Tower, 8th Floor, Office No.8F-01/17B, " },
        { source: 145, text: "Koh Pich/Diamond Island, Sangkat Tonle Bassac,\u00a0" },
        { source: 146, text: "Khan Chamkarmon,\nPhnom Penh, 120101, Cambodia" },
      ],
    },
  ],
  email: { source: 148, text: "Email: md@360fivegroup.com" },
  website: { source: 149, text: "Website: www.360fivegroup.com", prefix: "Website: ", href: "https://www.360fivegroup.com", label: "www.360fivegroup.com" },
  action: { label: "Email", href: "mailto:md@360fivegroup.com" },
};
