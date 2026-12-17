import { SERVICES } from "@/data/services";

/**
 * Shared header, Services menu and footer text.
 * Copied character-for-character from the approved static site
 * (frontend/tests/reference/static-site/index.html: <header class="site-header"> and <footer class="site-footer">).
 * Do not reword, correct or extend. tests/unit/navigation-content.spec.ts checks every string.
 */
export const HEADER = {
  logoLabel: "360 Five Group home",
  navLabel: "Main navigation",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  links: { home: "Home", services: "Services", team: "Our Team", contact: "Contact Us" },
} as const;

/**
 * Services mega menu. Only `services` is shown. The intro card (kicker, title, intro, allServices)
 * was removed from the phone menu in UI Update 01; its approved text is kept here, unchanged, for
 * the upcoming Services section redesign.
 */
export const MEGA_MENU = {
  kicker: "360 FIVE GROUP",
  title: "Services",
  intro:
    "We offer a range of business consulting and corporate support services to companies, investors and entrepreneurs seeking to establish, operate and expand their businesses across ASEAN and India.",
  allServices: "Services",
  /** The seven cards, in the approved order and with the approved names. */
  services: SERVICES.map(({ key, name }) => ({ key, name })),
} as const;

export const FOOTER = {
  emailLabel: "Email",
  email: "md@360fivegroup.com",
  logoLabel: "360 Five Group home",
  logoAlt: "360 Five",
  name: "360 Five Group Pte. Ltd.",
  description:
    "360 Five Group Pte. Ltd. is a Singapore based international business consulting and corporate services group focused on connecting businesses, investors and opportunities across Southeast Asia and India.",
  quickLinks: {
    title: "Quick Links",
    label: "Footer quick links",
    links: [
      { label: "About Us", href: "/#about" },
      { label: "Services", href: "/services/" },
      { label: "Our Team", href: "/team/" },
      { label: "Contact Us", href: "/contact/" },
    ],
  },
  presence: {
    title: "Current Presence",
    places: [
      { country: "Singapore", detail: "Regional Headquarters" },
      { country: "Cambodia", detail: "Phnom Penh" },
      { country: "India", detail: "Ahmedabad" },
    ],
  },
  services: { title: "Services", label: "Footer services" },
  /** Hidden on the static site until both pages exist (the list carries the hidden attribute). */
  legal: [
    { label: "Privacy Policy", href: "/#privacy" },
    { label: "Terms & Conditions", href: "/#terms" },
  ],
  /** Shown as: © <year> 360 Five Group Pte. Ltd. All rights reserved. */
  copyright: "360 Five Group Pte. Ltd. All rights reserved.",
  backToTop: "Back to top",
} as const;
