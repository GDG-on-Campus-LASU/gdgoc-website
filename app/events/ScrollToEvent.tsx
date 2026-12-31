"use client";

import { useEffect } from "react";

/** The events arrive after the page has opened, too late for a link to one of them to scroll there by itself. */
export function ScrollToEvent() {
  useEffect(() => {
    // Someone who has already scrolled, or come back to their place, stays where they are.
    if (location.hash && scrollY < 5) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
  return null;
}
