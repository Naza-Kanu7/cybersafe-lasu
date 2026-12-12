import type { Metadata } from "next";
import { AdminFrame } from "@/components/admin/admin-frame";
import { RequireAdmin } from "@/components/admin/require-admin";
import { adminCopy } from "@/data/admin";

export const metadata: Metadata = {
  title: "Admin",
  description: adminCopy.intro,
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <RequireAdmin>
      <AdminFrame>{children}</AdminFrame>
    </RequireAdmin>
  );
}
