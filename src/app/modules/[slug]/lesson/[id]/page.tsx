import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { LessonReader } from "@/components/learning/lesson-reader";
import { getCourseModule, getCourseModules } from "@/lib/course-content";
import { modulePath } from "@/lib/learning-paths";
import { toLessonReader } from "@/lib/module-view";

export async function generateStaticParams() {
  const modules = await getCourseModules();
  return modules.flatMap((module) =>
    module.lessons.map((lesson) => ({
      slug: module.id,
      id: lesson.id,
    })),
  );
}

export async function generateMetadata(
  props: PageProps<"/modules/[slug]/lesson/[id]">,
): Promise<Metadata> {
  const { slug, id } = await props.params;
  const courseModule = await getCourseModule(slug);
  const lesson = courseModule ? toLessonReader(courseModule, id) : null;
  if (!courseModule || !lesson) {
    return { title: "Lesson not found" };
  }

  return {
    title: lesson.title,
    description: `${lesson.title} in ${courseModule.title}.`,
  };
}

export default function LessonPage(props: PageProps<"/modules/[slug]/lesson/[id]">) {
  return (
    <Suspense fallback={<LessonStatus />}>
      <LessonContent params={props.params} />
    </Suspense>
  );
}

async function LessonContent({
  params,
}: {
  params: PageProps<"/modules/[slug]/lesson/[id]">["params"];
}) {
  const { slug, id } = await params;
  const courseModule = await getCourseModule(slug);
  const lesson = courseModule ? toLessonReader(courseModule, id) : null;
  if (!lesson) {
    notFound();
  }

  return (
    <main className="py-8 sm:py-12">
      <Container className="flex flex-col gap-6">
        <Breadcrumb
          items={[
            { label: "Modules", href: "/modules" },
            { label: lesson.moduleTitle, href: modulePath(lesson.moduleId) },
            { label: lesson.title },
          ]}
        />
        <LessonReader key={lesson.lessonId} lesson={lesson} />
      </Container>
    </main>
  );
}

function LessonStatus() {
  return (
    <main className="py-8 sm:py-12">
      <Container>
        <p role="status" className="text-base text-muted-foreground">
          Loading lesson
        </p>
      </Container>
    </main>
  );
}
