"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/layout/skeleton";
import { preAssessmentIntro } from "@/data/consent";
import { consentPath } from "@/lib/learning-paths";
import { assessmentService } from "@/services";

/**
 * Consent is stored in the browser, so this check runs after mount.
 * Until an accepted consent exists, the pre-assessment sends the learner to /consent.
 */
export function RequireConsent({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let active = true;

    assessmentService
      .getCurrentParticipation()
      .then((record) => {
        if (!active) {
          return;
        }
        if (!record?.consent.accepted) {
          router.replace(consentPath);
          return;
        }
        setAllowed(true);
      })
      .catch(() => {
        if (!active) {
          return;
        }
        router.replace(consentPath);
      });

    return () => {
      active = false;
    };
  }, [router]);

  if (!allowed) {
    return (
      <main className="py-8 sm:py-12">
        <Container className="max-w-3xl">
          <div role="status" className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground">{preAssessmentIntro.checkingLabel}</p>
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-48 w-full" />
          </div>
        </Container>
      </main>
    );
  }

  return children;
}
