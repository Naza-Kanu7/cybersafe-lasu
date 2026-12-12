import Link from "next/link";
import { BookOpen, Flag, Lock, ShieldAlert, type LucideIcon } from "lucide-react";
import { GlossaryList } from "@/components/resources/glossary-list";
import { PrivacyNotice } from "@/components/resources/privacy-notice";
import { ReportContacts } from "@/components/resources/report-contacts";
import { ScamSteps } from "@/components/resources/scam-steps";
import { PageHeader } from "@/components/layout/page-header";
import { resourcesContent, resourcesSection, resourcesSectionList } from "@/data/resources";

const sectionIcons = {
  [resourcesSection.glossary.id]: BookOpen,
  [resourcesSection.scammed.id]: ShieldAlert,
  [resourcesSection.report.id]: Flag,
  [resourcesSection.privacy.id]: Lock,
} as const satisfies Record<(typeof resourcesSectionList)[number]["id"], LucideIcon>;

export function ResourcesHome() {
  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        kicker="Keep these handy"
        title={resourcesContent.title}
        description={resourcesContent.intro}
      />
      <nav aria-label="On this page">
        <ul className="grid list-none gap-3 sm:grid-cols-2">
          {resourcesSectionList.map((section) => {
            const Icon = sectionIcons[section.id];

            return (
              <li key={section.id}>
                <Link
                  href={`/resources#${section.id}`}
                  className="flex min-h-16 items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm outline-none transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-lasu-blue-50 active:shadow-xs"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lasu-blue-50 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-medium">{section.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <GlossaryList />
      <ScamSteps />
      <ReportContacts />
      <PrivacyNotice />
    </div>
  );
}
