import type { Metadata } from "next";
import { ScenariosManager } from "@/components/admin/scenarios-manager";
import { adminCopy } from "@/data/admin";

export const metadata: Metadata = {
  title: "Scenarios | Admin",
  description: adminCopy.scenariosIntro,
};

type AdminScenariosPageProps = {
  searchParams: Promise<{ module?: string | string[] }>;
};

export default async function AdminScenariosPage({ searchParams }: AdminScenariosPageProps) {
  const params = await searchParams;
  const requested = Array.isArray(params.module) ? params.module[0] : params.module;

  return <ScenariosManager initialModuleId={requested ?? ""} />;
}
