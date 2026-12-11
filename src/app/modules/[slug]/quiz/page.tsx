import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { ModuleQuiz } from "@/components/learning/module-quiz";
import { getCourseModule, getCourseModules, getCoursePracticeQuestions } from "@/lib/course-content";
import { modulePath } from "@/lib/learning-paths";

export async function generateStaticParams() {
  const modules = await getCourseModules();
  return modules.map((courseModule) => ({ slug: courseModule.id }));
}

export async function generateMetadata(
  props: PageProps<"/modules/[slug]/quiz">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const courseModule = await getCourseModule(slug);
  if (!courseModule) {
    return { title: "Quiz not found" };
  }

  return {
    title: `${courseModule.title} quiz`,
    description: `Practice quiz for ${courseModule.title}.`,
  };
}

export default function QuizPage(props: PageProps<"/modules/[slug]/quiz">) {
  return (
    <Suspense fallback={<QuizStatus />}>
      <QuizContent params={props.params} />
    </Suspense>
  );
}

async function QuizContent({
  params,
}: {
  params: PageProps<"/modules/[slug]/quiz">["params"];
}) {
  const { slug } = await params;
  const courseModule = await getCourseModule(slug);
  if (!courseModule) {
    notFound();
  }

  const questions = await getCoursePracticeQuestions(courseModule.id);

  return (
    <main className="py-8 sm:py-12">
      <Container className="flex flex-col gap-6">
        <Breadcrumb
          items={[
            { label: "Modules", href: "/modules" },
            { label: courseModule.title, href: modulePath(courseModule.id) },
            { label: "Practice quiz" },
          ]}
        />
        <ModuleQuiz
          key={courseModule.id}
          moduleId={courseModule.id}
          moduleTitle={courseModule.title}
          questions={questions}
        />
      </Container>
    </main>
  );
}

function QuizStatus() {
  return (
    <main className="py-8 sm:py-12">
      <Container>
        <p role="status" className="text-base text-muted-foreground">
          Loading quiz
        </p>
      </Container>
    </main>
  );
}
