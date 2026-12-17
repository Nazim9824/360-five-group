import PageHero from "@/components/layout/PageHero";
import ContactDetails from "@/components/contact/ContactDetails";
import { CONTACT_HERO } from "@/data/contact-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("contact");

export default function ContactPage() {
  return (
    <main id="main" tabIndex={-1} data-page="contact">
      <PageHero banner="contact" title={CONTACT_HERO.title} paragraphs={CONTACT_HERO.paragraphs} />
      <ContactDetails />
    </main>
  );
}
