import { UnverifiedContactCard } from "@/components/resources/unverified-contact";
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
      <h2 id={`${section.id}-heading`} className="text-2xl font-semibold tracking-tight">
        {reportTitle}
      </h2>
      <p className="mt-3 text-base leading-7 text-muted-foreground">{reportIntro}</p>
      <p className="mt-4 rounded-xl border border-dashed border-lasu-gold-deep bg-secondary p-4 text-sm leading-6 text-secondary-foreground">
        {reportWarning}
      </p>
      <div className="mt-6 flex flex-col gap-4">
        {reportAuthorities.map((authority) => (
          <article key={authority.id} className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <h3 className="text-lg font-semibold tracking-tight">{authority.name}</h3>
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
