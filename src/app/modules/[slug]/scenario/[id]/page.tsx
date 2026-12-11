import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { ChatSimulation } from "@/components/learning/chat-simulation";
import { EmailSimulator } from "@/components/learning/email-simulator";
import { PassphraseBuilder } from "@/components/learning/passphrase-builder";
import { PasteDecision } from "@/components/learning/paste-decision";
import { ScamCards } from "@/components/learning/scam-cards";
import {
  getCourseModule,
  getCourseModules,
  getCourseScenario,
  getCourseScenarios,
} from "@/lib/course-content";
import { modulePath, scenarioPath } from "@/lib/learning-paths";
import type {
  ChatSimScenario,
  EmailSimulatorScenario,
  PasswordBuilderScenario,
  PasteDecisionScenario,
  ScamCardsScenario,
  Scenario,
} from "@/types/scenario";

export async function generateStaticParams() {
  const modules = await getCourseModules();
  const params: { slug: string; id: string }[] = [];
  for (const courseModule of modules) {
    const scenarios = await getCourseScenarios(courseModule.id);
    for (const scenario of scenarios) {
      if (isPlayableScenario(scenario)) {
        params.push({ slug: courseModule.id, id: scenario.id });
      }
    }
  }
  return params;
}

export async function generateMetadata(
  props: PageProps<"/modules/[slug]/scenario/[id]">,
): Promise<Metadata> {
  const { slug, id } = await props.params;
  const courseModule = await getCourseModule(slug);
  const scenario = courseModule ? await getCourseScenario(slug, id) : null;
  if (!courseModule || !scenario) {
    return { title: "Scenario not found" };
  }

  return {
    title: scenario.title,
    description: scenario.prompt,
  };
}

export default function ScenarioPage(props: PageProps<"/modules/[slug]/scenario/[id]">) {
  return (
    <Suspense fallback={<ScenarioStatus />}>
      <ScenarioContent params={props.params} />
    </Suspense>
  );
}

async function ScenarioContent({
  params,
}: {
  params: PageProps<"/modules/[slug]/scenario/[id]">["params"];
}) {
  const { slug, id } = await params;
  const courseModule = await getCourseModule(slug);
  const scenario = courseModule ? await getCourseScenario(slug, id) : null;
  if (!courseModule || !scenario || !isPlayableScenario(scenario)) {
    notFound();
  }

  return (
    <main className="py-8 sm:py-12">
      <Container className="flex flex-col gap-6">
        <Breadcrumb
          items={[
            { label: "Modules", href: "/modules" },
            { label: courseModule.title, href: modulePath(courseModule.id) },
            { label: "Scenarios", href: scenarioPath(courseModule.id) },
            { label: scenario.title },
          ]}
        />
        <ScenarioPlayer
          key={scenario.id}
          scenario={scenario}
          moduleTitle={courseModule.title}
        />
      </Container>
    </main>
  );
}

function isPlayableScenario(
  scenario: Scenario,
): scenario is
  | EmailSimulatorScenario
  | PasswordBuilderScenario
  | PasteDecisionScenario
  | ChatSimScenario
  | ScamCardsScenario {
  return (
    scenario.type === "email-simulator" ||
    scenario.type === "password-builder" ||
    scenario.type === "paste-decision" ||
    scenario.type === "chat-sim" ||
    scenario.type === "scam-cards"
  );
}

function ScenarioPlayer({
  scenario,
  moduleTitle,
}: {
  scenario:
    | EmailSimulatorScenario
    | PasswordBuilderScenario
    | PasteDecisionScenario
    | ChatSimScenario
    | ScamCardsScenario;
  moduleTitle: string;
}) {
  if (scenario.type === "email-simulator") {
    return <EmailSimulator scenario={scenario} moduleTitle={moduleTitle} />;
  }

  if (scenario.type === "password-builder") {
    return <PassphraseBuilder scenario={scenario} moduleTitle={moduleTitle} />;
  }

  if (scenario.type === "chat-sim") {
    return <ChatSimulation scenario={scenario} moduleTitle={moduleTitle} />;
  }

  if (scenario.type === "scam-cards") {
    return <ScamCards scenario={scenario} moduleTitle={moduleTitle} />;
  }

  return <PasteDecision scenario={scenario} moduleTitle={moduleTitle} />;
}

function ScenarioStatus() {
  return (
    <main className="py-8 sm:py-12">
      <Container>
        <p role="status" className="text-base text-muted-foreground">
          Loading scenario
        </p>
      </Container>
    </main>
  );
}
