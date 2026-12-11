"use client";

import { useEffect } from "react";
import { shouldPrecacheAllModules, type DataConnection } from "@/lib/offline-content";

function readDataConnection(): DataConnection | undefined {
  const nav = navigator as Navigator & { connection?: DataConnection };
  return nav.connection;
}

/** Registers the production service worker and asks it to store module pages. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      return;
    }

    if (!("serviceWorker" in navigator)) {
      return;
    }

    let active = true;

    async function register() {
      try {
        await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });
        const registration = await navigator.serviceWorker.ready;
        if (!active) {
          return;
        }

        const worker = registration.active;
        if (!worker) {
          return;
        }

        const precacheAll = shouldPrecacheAllModules(readDataConnection());
        worker.postMessage({
          type: "cache-modules",
          precacheAll,
          revalidate: precacheAll,
        });
      } catch {
        // The lessons still open over the network if the worker is refused.
      }
    }

    void register();
    return () => {
      active = false;
    };
  }, []);

  return null;
}
