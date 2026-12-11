import type { Metadata } from "next";
import { RequireLearner } from "@/components/auth/require-learner";
import { ConsentFlow } from "@/components/consent/consent-flow";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { consentNotice } from "@/data/consent";

export const metadata: Metadata = {
  title: "Consent",
  description: consentNotice.intro,
};

export default function ConsentPage() {
  return (
    <RequireLearner>
    <main className="py-8 sm:py-12">
      <Container className="flex flex-col gap-6">
        <Breadcrumb items={[{ label: "Consent" }]} />
        <ConsentFlow />
      </Container>
    </main>
    </RequireLearner>
  );
}
