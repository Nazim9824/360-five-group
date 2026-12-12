import Link from "next/link";
import { SITE } from "@/content/site";

export const metadata = { title: `${SITE.name}${SITE.titleSeparator}Page not found` };

/** FOUNDATION PLACEHOLDER 404 page (exported as out/404.html). Wording to be approved before launch. */
export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} data-page="not-found">
      <div className="wrap">
        <h1>Page not found</h1>
        <p className="fdn-notice" data-placeholder>
          Technical placeholder. <Link href="/">Home</Link>
        </p>
      </div>
    </main>
  );
}
