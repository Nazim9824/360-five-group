import styles from "./icons.module.css";

/** Diagonal arrow used in buttons and cards. Decorative: hidden from screen readers. */
export function ArrowUpRight({ className = styles.inline }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 16 16">
      <path d="M4 12 12 4M5 4h7v7" />
    </svg>
  );
}

/** Right arrow used on the regional presence cards. Decorative. */
export function ArrowRight({ className }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 24 24">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
