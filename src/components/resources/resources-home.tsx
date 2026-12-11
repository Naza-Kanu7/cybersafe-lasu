import Link from "next/link";
import { GlossaryList } from "@/components/resources/glossary-list";
import { PrivacyNotice } from "@/components/resources/privacy-notice";
import { ReportContacts } from "@/components/resources/report-contacts";
import { ScamSteps } from "@/components/resources/scam-steps";
import { resourcesContent, resourcesSectionList } from "@/data/resources";

export function ResourcesHome() {
  return (
    <div className="flex flex-col gap-10">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{resourcesContent.title}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{resourcesContent.intro}</p>
      </header>
      <nav aria-label="On this page">
        <ul className="flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-2">
          {resourcesSectionList.map((section) => (
            <li key={section.id}>
              <Link
                href={`/resources#${section.id}`}
                className="inline-flex min-h-11 items-center rounded-md px-1 text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-2"
              >
                {section.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <GlossaryList />
      <ScamSteps />
      <ReportContacts />
      <PrivacyNotice />
    </div>
  );
}
