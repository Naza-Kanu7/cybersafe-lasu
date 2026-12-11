import { glossaryEntries, glossaryIntro, resourcesSection } from "@/data/resources";

function formatModuleList(modules: readonly string[]) {
  if (modules.length <= 1) {
    return modules[0] ?? "";
  }

  if (modules.length === 2) {
    return `${modules[0]} and ${modules[1]}`;
  }

  return `${modules.slice(0, -1).join(", ")}, and ${modules.at(-1)}`;
}

export function GlossaryList() {
  const section = resourcesSection.glossary;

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
      <p className="mt-3 text-base leading-7 text-muted-foreground">{glossaryIntro}</p>
      <dl className="mt-6 divide-y divide-border border-y border-border">
        {glossaryEntries.map((entry) => (
          <div key={entry.id} className="py-4">
            <dt className="text-lg font-semibold tracking-tight">{entry.term}</dt>
            <dd className="mt-2 text-base leading-7 text-muted-foreground">
              {entry.definition}
              <p className="mt-2 text-sm leading-6 text-foreground">
                <span className="font-medium">Used in </span>
                {formatModuleList(entry.modules)}
              </p>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
