import TechnicalPlaceholder from "@/components/foundation/TechnicalPlaceholder";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("contact");

export default function ContactPage() {
  return (
    <main id="main" tabIndex={-1} data-page="contact">
      <div className="wrap">
        <TechnicalPlaceholder title="Contact Us" />
      </div>
    </main>
  );
}
