import { AdminOverview } from "@/components/admin/admin-overview";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { adminCopy } from "@/data/admin";

export default function AdminPage() {
  return (
    <>
      <Breadcrumb items={[{ label: adminCopy.title }]} />
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{adminCopy.title}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{adminCopy.intro}</p>
      </header>
      <AdminOverview />
    </>
  );
}
