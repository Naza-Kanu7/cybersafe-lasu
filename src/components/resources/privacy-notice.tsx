import { UnverifiedContactCard } from "@/components/resources/unverified-contact";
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
      <h2 id={`${section.id}-heading`} className="text-2xl font-semibold tracking-tight">
        {section.label}
      </h2>
      <p className="mt-2 text-sm font-medium text-foreground">Version {privacyNotice.version}</p>
      <p className="mt-3 text-base leading-7 text-muted-foreground">{privacyNotice.intro}</p>
      <div className="mt-2 flex flex-col gap-5">
        {privacyNotice.sections.map((part) => (
          <div key={part.id} className="border-t border-border pt-5">
            <h3 className="text-lg font-semibold tracking-tight">{part.title}</h3>
            {part.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-2 text-base leading-7 text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </div>
        ))}
      </div>
      <div className="mt-5 border-t border-border pt-5">
        <h3 className="text-lg font-semibold tracking-tight">{privacyNotice.contactTitle}</h3>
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
