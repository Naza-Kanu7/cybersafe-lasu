"use client";

import { useEffect, useState } from "react";
import { useOffline } from "next/offline";

/**
 * Cached lessons still load while the radio is off, so a cache hit can clear the
 * framework offline flag. The browser's own offline flag keeps the banner visible.
 */
export function OfflineBanner() {
  const frameworkOffline = useOffline();
  const [browserOffline, setBrowserOffline] = useState(false);

  useEffect(() => {
    function sync() {
      setBrowserOffline(navigator.onLine === false);
    }

    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  if (!frameworkOffline && !browserOffline) {
    return null;
  }

  return (
    <div
      role="status"
      className="bg-lasu-gold px-4 py-2 text-center text-sm font-medium text-balance text-accent-foreground"
    >
      You are offline. Lessons saved on this device still open.
    </div>
  );
}
