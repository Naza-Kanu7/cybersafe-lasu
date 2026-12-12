import type { Metadata } from "next";
import { QuestionsManager } from "@/components/admin/questions-manager";
import { adminCopy } from "@/data/admin";
import { contentService } from "@/services";

export const metadata: Metadata = {
  title: "Questions | Admin",
  description: adminCopy.questionsIntro,
};

export default async function AdminQuestionsPage() {
  const modules = await contentService.getModuleSummaries();

  return (
    <QuestionsManager modules={modules.map((module) => ({ id: module.id, title: module.title }))} />
  );
}
