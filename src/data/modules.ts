import type { Module, ModuleSummary } from "@/types/module";
import { passwordHygieneModule } from "@/data/password-hygiene";
import { phishingModule } from "@/data/phishing";
import { safeAiUsageModule } from "@/data/safe-ai-usage";
import { socialEngineeringModule } from "@/data/social-engineering";
import { spotAiScamModule } from "@/data/spot-ai-scam";

export const modules = [
  phishingModule,
  passwordHygieneModule,
  safeAiUsageModule,
  socialEngineeringModule,
  spotAiScamModule,
] as const satisfies readonly Module[];

export const moduleSummaries: readonly ModuleSummary[] = modules.map(
  ({ id, title, description, kind, label, icon }) => ({
    id,
    title,
    description,
    kind,
    label,
    icon,
  }),
);

export {
  passwordHygieneModule,
  phishingModule,
  safeAiUsageModule,
  socialEngineeringModule,
  spotAiScamModule,
};
