import { unverifiedContactLabel } from "@/data/resources";
import type { UnverifiedContact } from "@/types/resources";

type UnverifiedContactCardProps = {
  contact: UnverifiedContact;
};

export function UnverifiedContactCard({ contact }: UnverifiedContactCardProps) {
  return (
    <div className="rounded-xl border border-dashed border-lasu-gold-deep bg-lasu-gold-50 p-3">
      <p className="text-sm font-semibold text-lasu-gold-800">{unverifiedContactLabel}</p>
      <p className="mt-2 text-sm font-medium text-foreground">{contact.label}</p>
      <p className="mt-1 text-sm leading-6 text-secondary-foreground">{contact.prompt}</p>
    </div>
  );
}
