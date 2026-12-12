/**
 * FOUNDATION PLACEHOLDER. Marks a page whose approved design has not been migrated yet.
 * Delete this component when the real pages are migrated.
 */
export default function TechnicalPlaceholder({ title }: { title: string }) {
  return (
    <>
      <h1>{title}</h1>
      <p className="fdn-notice" data-placeholder>
        Technical placeholder for the Next.js foundation. This is not a website design: the
        approved page has not been migrated yet. The approved static website is on the
        work/v26-design branch.
      </p>
    </>
  );
}
