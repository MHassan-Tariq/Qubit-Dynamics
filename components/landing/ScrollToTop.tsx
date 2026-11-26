"use client";

import { useEffect } from "react";

/** Landing page always opens at the top unless the URL targets a section (#pricing, ...). */
export function ScrollToTop() {
  useEffect(() => {
    if (!window.location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);
  return null;
}
