import type { Metadata } from "next";
import { Suspense } from "react";
import { RequireLearner } from "@/components/auth/require-learner";
import { AssessmentSession } from "@/components/assessment/assessment-session";
import { RequireConsent } from "@/components/assessment/require-consent";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { postAssessmentIntro } from "@/data/consent";
import { getCourseAssessmentQuestions, getCourseModules } from "@/lib/course-content";

export const metadata: Metadata = {
  title: postAssessmentIntro.title,
  description: postAssessmentIntro.description,
};

export default function PostAssessmentPage() {
  return (
    <Suspense fallback={<AssessmentStatus />}>
      <PostAssessmentContent />
    </Suspense>
  );
}

async function PostAssessmentContent() {
  const [questions, modules] = await Promise.all([
    getCourseAssessmentQuestions("post"),
    getCourseModules(),
  ]);

  return (
    <RequireLearner>
    <RequireConsent>
      <main className="py-8 sm:py-12">
        <Container className="flex max-w-2xl flex-col gap-6">
          <Breadcrumb
            items={[
              { label: "Modules", href: "/modules" },
              { label: postAssessmentIntro.title },
            ]}
          />
          <AssessmentSession
            phase="post"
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
