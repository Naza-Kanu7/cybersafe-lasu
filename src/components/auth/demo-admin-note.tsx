"use client";

import { adminCopy, demoAdminAccount } from "@/data/admin";

/** Closed by default so the student login stays the main action. */
export function DemoAdminNote() {
  return (
    <details className="rounded-xl border border-border bg-card px-4 py-2">
      <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        {adminCopy.demoSummary}
      </summary>
      <div className="pb-3">
        <p className="text-sm leading-6 text-muted-foreground">{adminCopy.demoBody}</p>
        <p className="mt-3 text-sm">
          <span className="text-muted-foreground">{adminCopy.demoEmail}: </span>
          <span className="font-medium">{demoAdminAccount.email}</span>
        </p>
        <p className="mt-1 text-sm">
          <span className="text-muted-foreground">{adminCopy.demoPassword}: </span>
          <span className="font-medium">{demoAdminAccount.password}</span>
        </p>
      </div>
    </details>
  );
}
