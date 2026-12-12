import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { OfflineBanner } from "@/components/layout/offline-banner";
import { PageTransition } from "@/components/layout/page-transition";

/** Navbar, page body, and footer for every route outside the auth screens. */
export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col">
      <div className="sticky top-0 z-40 print:hidden" data-site-chrome="">
        <OfflineBanner />
        <Navbar />
      </div>
      <div id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        <PageTransition>{children}</PageTransition>
      </div>
      <Footer />
    </div>
  );
}
