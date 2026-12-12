"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PAGES } from "@/lib/routes";

/** Page links with aria-current on the active page (the static site set it from the hash). */
export default function MainNav({ className }: { className?: string }) {
  const pathname = usePathname();
  const current = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return (
    <nav aria-label="Main navigation" className={className}>
      {PAGES.map((page) => (
        <Link key={page.key} href={page.path} aria-current={current === page.path ? "page" : undefined}>
          {page.label}
        </Link>
      ))}
    </nav>
  );
}
