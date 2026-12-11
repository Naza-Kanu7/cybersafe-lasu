"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Container } from "@/components/layout/container";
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
        <Container>
          <p role="status" className="text-base text-muted-foreground">
            {preAssessmentIntro.checkingLabel}
          </p>
        </Container>
      </main>
    );
  }

  return children;
}
