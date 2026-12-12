import { UnverifiedContactCard } from "@/components/resources/unverified-contact";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/layout/section-heading";
import { privacyNotice, resourcesSection } from "@/data/resources";

export function PrivacyNotice() {
  const section = resourcesSection.privacy;

  return (
    <section
      id={section.id}
      tabIndex={-1}
      aria-labelledby={`${section.id}-heading`}
      className="scroll-mt-24 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <SectionHeading id={`${section.id}-heading`} title={section.label} description={privacyNotice.intro} />
      <Badge variant="gold" className="mt-3">
        Version {privacyNotice.version}
      </Badge>
      <div className="mt-5 flex flex-col gap-4">
        {privacyNotice.sections.map((part) => (
          <div key={part.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h3 className="font-heading text-lg font-semibold tracking-tight">{part.title}</h3>
            {part.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-2 text-base leading-7 text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h3 className="font-heading text-lg font-semibold tracking-tight">{privacyNotice.contactTitle}</h3>
        <p className="mt-2 text-base leading-7 text-muted-foreground">{privacyNotice.contactBody}</p>
        <ul className="mt-4 flex flex-col gap-3">
          {privacyNotice.contacts.map((contact) => (
            <li key={contact.id}>
              <UnverifiedContactCard contact={contact} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
