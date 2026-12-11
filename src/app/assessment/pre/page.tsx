import type { Metadata } from "next";
import { Suspense } from "react";
import { RequireLearner } from "@/components/auth/require-learner";
import { AssessmentSession } from "@/components/assessment/assessment-session";
import { RequireConsent } from "@/components/assessment/require-consent";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { preAssessmentIntro } from "@/data/consent";
import { getCourseAssessmentQuestions, getCourseModules } from "@/lib/course-content";
import { consentPath } from "@/lib/learning-paths";

export const metadata: Metadata = {
  title: preAssessmentIntro.title,
  description: preAssessmentIntro.description,
};

export default function PreAssessmentPage() {
  return (
    <Suspense fallback={<AssessmentStatus />}>
      <PreAssessmentContent />
    </Suspense>
  );
}

async function PreAssessmentContent() {
  const [questions, modules] = await Promise.all([
    getCourseAssessmentQuestions("pre"),
    getCourseModules(),
  ]);

  return (
    <RequireLearner>
    <RequireConsent>
      <main className="py-8 sm:py-12">
        <Container className="flex max-w-2xl flex-col gap-6">
          <Breadcrumb
            items={[
              { label: "Consent", href: consentPath },
              { label: preAssessmentIntro.title },
            ]}
          />
          <AssessmentSession
            phase="pre"
            questions={questions}
            modules={modules.map((item) => ({ id: item.id, title: item.title }))}
          />
        </Container>
      </main>
    </RequireConsent>
    </RequireLearner>
  );
}

function AssessmentStatus() {
  return (
    <main className="py-8 sm:py-12">
      <Container>
        <p role="status" className="text-base text-muted-foreground">
          Loading assessment
        </p>
      </Container>
    </main>
  );
}
