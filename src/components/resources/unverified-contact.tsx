import { unverifiedContactLabel } from "@/data/resources";
import type { UnverifiedContact } from "@/types/resources";

type UnverifiedContactCardProps = {
  contact: UnverifiedContact;
};

export function UnverifiedContactCard({ contact }: UnverifiedContactCardProps) {
  return (
    <div className="rounded-lg border border-dashed border-lasu-gold-deep bg-secondary p-3">
      <p className="text-sm font-semibold text-secondary-foreground">{unverifiedContactLabel}</p>
      <p className="mt-2 text-sm font-medium text-foreground">{contact.label}</p>
      <p className="mt-1 text-sm leading-6 text-secondary-foreground">{contact.prompt}</p>
    </div>
  );
}
