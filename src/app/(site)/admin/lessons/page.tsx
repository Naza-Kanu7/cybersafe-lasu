import type { Metadata } from "next";
import { LessonsManager } from "@/components/admin/lessons-manager";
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

  return <LessonsManager initialModuleId={requested ?? ""} />;
}
