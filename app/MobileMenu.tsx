"use client";

import type { ReactNode } from "react";

export function MobileMenu({ children }: { children: ReactNode }) {
  return (
    <details
      className="mobile-menu"
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest("a")) {
          event.currentTarget.open = false;
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label="Menu">
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M3 5h16" /><path d="M3 11h16" /><path d="M3 17h16" />
        </svg>
      </summary>
      <div className="nav-links mobile-links">{children}</div>
    </details>
  );
}
