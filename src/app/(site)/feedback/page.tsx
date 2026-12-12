import type { Metadata } from "next";
import { RequireLearner } from "@/components/auth/require-learner";
import { RequireConsent } from "@/components/assessment/require-consent";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { SurveyFlow } from "@/components/survey/survey-flow";
import { surveyCopy } from "@/data/survey";

export const metadata: Metadata = {
  title: surveyCopy.title,
  description: surveyCopy.description,
};

export default function FeedbackPage() {
  return (
    <RequireLearner>
      <RequireConsent>
        <main className="py-8 sm:py-12">
          <Container className="flex max-w-2xl flex-col gap-6">
            <Breadcrumb
              items={[{ label: "Dashboard", href: "/dashboard" }, { label: surveyCopy.title }]}
            />
            <SurveyFlow />
          </Container>
        </main>
      </RequireConsent>
    </RequireLearner>
  );
}
