import {
  assertChatScenarios,
  assertEmailScenarios,
  assertPasswordScenarios,
  assertPasteScenarios,
  assertScamScenarios,
} from "@/data/scenarios/check";
import { passwordHygieneScenarios } from "@/data/scenarios/password-hygiene";
import { phishingScenarios } from "@/data/scenarios/phishing";
import { safeAiUsageScenarios } from "@/data/scenarios/safe-ai-usage";
import { socialEngineeringScenarios } from "@/data/scenarios/social-engineering";
import { spotAiScamScenarios } from "@/data/scenarios/spot-ai-scam";
import type { Scenario } from "@/types/scenario";

assertEmailScenarios();
assertPasswordScenarios();
assertPasteScenarios();
assertChatScenarios();
assertScamScenarios();

export function scenariosFor(moduleId: string): readonly Scenario[] {
  if (moduleId === "phishing") {
    return phishingScenarios;
  }

  if (moduleId === "password-hygiene") {
    return passwordHygieneScenarios;
  }

  if (moduleId === "safe-ai-usage") {
    return safeAiUsageScenarios;
  }

  if (moduleId === "social-engineering") {
    return socialEngineeringScenarios;
  }

  if (moduleId === "spot-ai-scam") {
    return spotAiScamScenarios;
  }

  return [];
}

export {
  passwordHygieneScenarios,
  phishingScenarios,
  safeAiUsageScenarios,
  socialEngineeringScenarios,
  spotAiScamScenarios,
};
