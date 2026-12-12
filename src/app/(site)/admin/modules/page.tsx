import type { Metadata } from "next";
import { ModulesManager } from "@/components/admin/modules-manager";
import { adminCopy } from "@/data/admin";

export const metadata: Metadata = {
  title: "Modules | Admin",
  description: adminCopy.modulesIntro,
};

export default function AdminModulesPage() {
  return <ModulesManager />;
}
