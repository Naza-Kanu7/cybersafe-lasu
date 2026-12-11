import type { Metadata } from "next";
import { QuestionsManager } from "@/components/admin/questions-manager";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { adminCopy } from "@/data/admin";
import { contentService } from "@/services";

export const metadata: Metadata = {
  title: "Questions | Admin",
  description: adminCopy.questionsIntro,
};

export default async function AdminQuestionsPage() {
  const modules = await contentService.getModuleSummaries();

  return (
    <>
      <Breadcrumb
        items={[{ label: adminCopy.title, href: "/admin" }, { label: adminCopy.questions }]}
      />
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{adminCopy.questions}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{adminCopy.questionsIntro}</p>
      </header>
      <QuestionsManager
        modules={modules.map((module) => ({ id: module.id, title: module.title }))}
      />
    </>
  );
}
