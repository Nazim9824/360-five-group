import TechnicalPlaceholder from "@/components/foundation/TechnicalPlaceholder";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("team");

export default function TeamPage() {
  return (
    <main id="main" tabIndex={-1} data-page="team">
      <div className="wrap">
        <TechnicalPlaceholder title="Our Team" />
      </div>
    </main>
  );
}
