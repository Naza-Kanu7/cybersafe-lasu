import { UnverifiedContactCard } from "@/components/resources/unverified-contact";
import { SectionHeading } from "@/components/layout/section-heading";
import {
  reportAuthorities,
  reportIntro,
  reportTitle,
  reportWarning,
  resourcesSection,
} from "@/data/resources";

export function ReportContacts() {
  const section = resourcesSection.report;

  return (
    <section
      id={section.id}
      tabIndex={-1}
      aria-labelledby={`${section.id}-heading`}
      className="scroll-mt-24 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <SectionHeading id={`${section.id}-heading`} title={reportTitle} description={reportIntro} />
      <p className="mt-4 rounded-2xl border border-lasu-gold bg-lasu-gold-50 p-4 text-sm leading-6 text-foreground">
        {reportWarning}
      </p>
      <div className="mt-6 flex flex-col gap-4">
        {reportAuthorities.map((authority) => (
          <article key={authority.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <h3 className="font-heading text-lg font-semibold tracking-tight">{authority.name}</h3>
            <p className="mt-2 text-base leading-7 text-muted-foreground">{authority.when}</p>
            <p className="mt-2 text-base leading-7 text-foreground">{authority.guidance}</p>
            <ul className="mt-4 flex flex-col gap-3">
              {authority.contacts.map((contact) => (
                <li key={contact.id}>
                  <UnverifiedContactCard contact={contact} />
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
