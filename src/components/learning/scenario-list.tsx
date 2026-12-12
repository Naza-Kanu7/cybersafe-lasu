import Link from "next/link";
import { ClipboardPaste, KeyRound, Mail, MessagesSquare, ShieldAlert } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { scenarioPath } from "@/lib/learning-paths";
import type { Scenario } from "@/types/scenario";

type ScenarioListProps = {
  moduleId: string;
  moduleTitle: string;
  scenarios: readonly Scenario[];
};

export function ScenarioList({ moduleId, moduleTitle, scenarios }: ScenarioListProps) {
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <header>
        <p className="text-sm font-semibold text-primary">{moduleTitle}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Scenarios</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          {scenarioIntro(scenarios)}
        </p>
      </header>
      {scenarios.length === 0 ? (
        <EmptyState
          icon={<MessagesSquare className="size-5" aria-hidden="true" />}
          title="No scenarios yet"
          description="This module has no scenarios to practise."
        />
      ) : (
        <ol className="flex list-none flex-col gap-3">
        {scenarios.map((scenario, index) => (
          <li key={scenario.id}>
            <Link
              href={scenarioPath(moduleId, scenario.id)}
              className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm outline-none transition-shadow hover:border-primary/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-lasu-blue-50"
            >
              <ScenarioGlyph type={scenario.type} />
              <span className="min-w-0">
                <span className="sr-only">Scenario {index + 1}. </span>
                <span className="block font-medium">{scenario.title}</span>
                <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                  {scenario.prompt}
                </span>
              </span>
            </Link>
          </li>
        ))}
        </ol>
      )}
    </div>
  );
}

function scenarioIntro(scenarios: readonly Scenario[]): string {
  if (scenarios.every((scenario) => scenario.type === "email-simulator")) {
    return "Open each message, mark the parts that look suspicious, then decide if it is safe or phishing.";
  }

  if (scenarios.every((scenario) => scenario.type === "password-builder")) {
    return "Build a passphrase on this page. The strength check runs in your browser, and nothing is stored or sent.";
  }

  if (scenarios.every((scenario) => scenario.type === "paste-decision")) {
    return "Read each snippet and decide whether it is safe to paste into an AI tool. An explanation follows your choice.";
  }

  if (scenarios.every((scenario) => scenario.type === "chat-sim")) {
    return "Open a chat and pick a reply. The next message depends on what you send, and a summary follows the ending.";
  }

  if (scenarios.every((scenario) => scenario.type === "scam-cards")) {
    return "Read each card. It may be a message, a profile, or a voice-note transcript. Choose Real or Scam, then read the tells.";
  }

  return "Open a scenario and practise what the lessons described.";
}

function ScenarioGlyph({ type }: { type: Scenario["type"] }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lasu-blue-50 text-primary"
    >
      <ScenarioTypeIcon type={type} />
    </span>
  );
}

function ScenarioTypeIcon({ type }: { type: Scenario["type"] }) {
  if (type === "password-builder") {
    return <KeyRound className="size-5" />;
  }
  if (type === "email-simulator") {
    return <Mail className="size-5" />;
  }
  if (type === "paste-decision") {
    return <ClipboardPaste className="size-5" />;
  }
  if (type === "scam-cards") {
    return <ShieldAlert className="size-5" />;
  }
  return <MessagesSquare className="size-5" />;
}
