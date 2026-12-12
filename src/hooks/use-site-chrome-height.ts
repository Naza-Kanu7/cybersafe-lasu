"use client";

import { useEffect, useState } from "react";

/** Navbar height before the sticky header is measured. Matches the gold rule plus the bar. */
const FALLBACK_HEIGHT = 66;

/** Height of the sticky site header, including the offline banner when it is open. */
export function useSiteChromeHeight(): number {
  const [height, setHeight] = useState(FALLBACK_HEIGHT);

  useEffect(() => {
    const node = document.querySelector("[data-site-chrome]");
    if (!(node instanceof HTMLElement)) {
      return;
    }

    function measure() {
      if (node instanceof HTMLElement) {
        setHeight(Math.round(node.getBoundingClientRect().height));
      }
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return height;
}
