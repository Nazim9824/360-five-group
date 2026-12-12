/** Same markup and behaviour target as the static site: jumps to <main id="main" tabIndex={-1}>. */
export default function SkipLink() {
  return (
    <a className="skip" href="#main">
      Skip to content
    </a>
  );
}
