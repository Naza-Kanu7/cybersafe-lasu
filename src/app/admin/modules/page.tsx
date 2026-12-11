import type { Metadata } from "next";
import { ModulesManager } from "@/components/admin/modules-manager";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { adminCopy } from "@/data/admin";

export const metadata: Metadata = {
  title: "Modules | Admin",
  description: adminCopy.modulesIntro,
};

export default function AdminModulesPage() {
  return (
    <>
      <Breadcrumb items={[{ label: adminCopy.title, href: "/admin" }, { label: adminCopy.modules }]} />
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{adminCopy.modules}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{adminCopy.modulesIntro}</p>
      </header>
      <ModulesManager />
    </>
  );
}
