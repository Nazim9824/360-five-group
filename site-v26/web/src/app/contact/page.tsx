import PageHero from "@/components/sections/PageHero";
import ContactDetails from "@/components/sections/contact/ContactDetails";
import { CONTACT_HERO } from "@/content/contact-page";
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
