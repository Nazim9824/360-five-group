import Link from "next/link";
import MainNav from "@/components/layout/MainNav";
import { SITE } from "@/content/site";

/**
 * FOUNDATION PLACEHOLDER. A plain technical header used to test routing.
 * Replaced by the approved header (logo, Services mega menu, phone menu) when it is migrated.
 */
export default function SiteHeader() {
  return (
    <header className="fdn-header">
      <div className="wrap fdn-bar">
        <Link href="/">{SITE.name}</Link>
        <MainNav className="fdn-nav" />
      </div>
    </header>
  );
}
