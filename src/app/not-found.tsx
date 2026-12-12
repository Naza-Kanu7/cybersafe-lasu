import type { Metadata } from "next";
import Link from "next/link";
import { SiteFrame } from "@/components/layout/site-frame";
import { statusActionClass, statusSecondaryClass, StatusPage } from "@/components/layout/status-page";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <SiteFrame>
      <StatusPage
        title="Page not found"
        body="That address is not part of CyberSafe LASU. Check the link, or go back to the course."
      >
        <Link href="/" className={statusActionClass}>
          Back to home
        </Link>
        <Link href="/modules" className={statusSecondaryClass}>
          Browse modules
        </Link>
      </StatusPage>
    </SiteFrame>
  );
}
