/**
 * FOUNDATION PLACEHOLDER. Marks a page whose approved design has not been migrated yet.
 * Delete this component when the real pages are migrated.
 * Without `title` it marks the rest of a page whose first sections are already migrated
 * (the page title is then in a migrated section).
 */
export default function TechnicalPlaceholder({ title }: { title?: string }) {
  return (
    <>
      {title && <h1>{title}</h1>}
      <p className="fdn-notice" data-placeholder>
        {title
          ? "Technical placeholder for the Next.js foundation. This is not a website design: the approved page has not been migrated yet. The approved static website is on the work/v26-design branch."
          : "Technical placeholder for the Next.js foundation. This is not a website design: the remaining sections of the approved page have not been migrated yet. The approved static website is on the work/v26-design branch."}
      </p>
    </>
  );
}
