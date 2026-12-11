import type { Metadata } from "next";
import { LessonsManager } from "@/components/admin/lessons-manager";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { adminCopy } from "@/data/admin";

export const metadata: Metadata = {
  title: "Lessons | Admin",
  description: adminCopy.lessonsIntro,
};

type AdminLessonsPageProps = {
  searchParams: Promise<{ module?: string | string[] }>;
};

export default async function AdminLessonsPage({ searchParams }: AdminLessonsPageProps) {
  const params = await searchParams;
  const requested = Array.isArray(params.module) ? params.module[0] : params.module;

  return (
    <>
      <Breadcrumb items={[{ label: adminCopy.title, href: "/admin" }, { label: adminCopy.lessons }]} />
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{adminCopy.lessons}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{adminCopy.lessonsIntro}</p>
      </header>
      <LessonsManager initialModuleId={requested ?? ""} />
    </>
  );
}
