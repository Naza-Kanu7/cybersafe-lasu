import type { Metadata } from "next";
import { ScenariosManager } from "@/components/admin/scenarios-manager";
import { Breadcrumb } from "@/components/learning/breadcrumb";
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

  return (
    <>
      <Breadcrumb items={[{ label: adminCopy.title, href: "/admin" }, { label: adminCopy.scenarios }]} />
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{adminCopy.scenarios}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{adminCopy.scenariosIntro}</p>
      </header>
      <ScenariosManager initialModuleId={requested ?? ""} />
    </>
  );
}
