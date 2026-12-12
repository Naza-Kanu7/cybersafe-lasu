"use client";

import { useEffect, useId, useMemo, useState, type FormEvent } from "react";
import { adminCopy, scenarioTypeLabels } from "@/data/admin";
import { AdminEditorHeading, adminAreaClass, adminControlClass, adminFormClass } from "@/components/admin/admin-fields";
import { Notice } from "@/components/layout/notice";
import { Button } from "@/components/ui/button";
import {
  formatScenarioJson,
  isScenarioType,
  parseScenarioJson,
  scenarioLimits,
  scenarioTemplateJson,
  scenarioTypeValues,
} from "@/lib/scenario-json";
import { adminService } from "@/services";
import type { Scenario } from "@/types/scenario";

type ScenarioFormProps = {
  moduleId: string;
  scenarioIds: readonly string[];
  editing: Scenario | null;
  onCancel: () => void;
  onSaved: () => void;
};

function newScenarioId(type: Scenario["type"]): string {
  const suffix = Math.random().toString(36).slice(2, 8);
  return `custom-${type}-${suffix}`;
}

export function ScenarioForm({ moduleId, scenarioIds, editing, onCancel, onSaved }: ScenarioFormProps) {
  const formId = useId();
  const jsonId = useId();
  const hintId = useId();
  const templateId = useId();
  const issuesId = useId();
  const [templateType, setTemplateType] = useState<Scenario["type"]>(editing?.type ?? "email-simulator");
  const [json, setJson] = useState(() =>
    editing ? formatScenarioJson(editing) : scenarioTemplateJson("email-simulator", moduleId, newScenarioId("email-simulator")),
  );
  const [pending, setPending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [announceIssues, setAnnounceIssues] = useState(false);

  const parsed = useMemo(
    () =>
      parseScenarioJson(json, {
        moduleIds: [moduleId],
        takenIds: scenarioIds.filter((id) => id !== editing?.id),
        lockedId: editing?.id,
        requiredModuleId: moduleId,
      }),
    [json, moduleId, scenarioIds, editing?.id],
  );

  useEffect(() => {
    document.getElementById(formId)?.scrollIntoView({ block: "nearest" });
  }, [formId]);

  useEffect(() => {
    if (announceIssues) {
      document.getElementById(issuesId)?.focus();
    }
  }, [announceIssues, issuesId]);

  function applyTemplate() {
    setJson(scenarioTemplateJson(templateType, moduleId, newScenarioId(templateType)));
    setSubmitError(null);
    setAnnounceIssues(false);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!parsed.ok) {
      setAnnounceIssues(true);
      document.getElementById(issuesId)?.focus();
      return;
    }
    setPending(true);
    setSubmitError(null);
    try {
      if (editing) {
        await adminService.updateScenario(editing.id, json);
      } else {
        await adminService.createScenario(json);
      }
      onSaved();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "The scenario could not be saved. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      id={formId}
      className={adminFormClass}
      noValidate
      aria-busy={pending}
      onSubmit={onSubmit}
    >
      <AdminEditorHeading>{editing ? adminCopy.editScenario : adminCopy.addScenario}</AdminEditorHeading>
      {editing ? null : (
        <div>
          <label htmlFor={templateId} className="text-sm font-medium">
            {adminCopy.scenarioTemplateLabel}
          </label>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{adminCopy.scenarioTemplateHint}</p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              id={templateId}
              value={templateType}
              className={adminControlClass}
              onChange={(event) => {
                const next = event.target.value;
                if (isScenarioType(next)) {
                  setTemplateType(next);
                }
              }}
            >
              {scenarioTypeValues.map((type) => (
                <option key={type} value={type}>
                  {scenarioTypeLabels[type]}
                </option>
              ))}
            </select>
            <Button type="button" variant="outline" className="h-11 bg-card px-4" onClick={applyTemplate}>
              {adminCopy.scenarioUseTemplate}
            </Button>
          </div>
        </div>
      )}
      <div>
        <label htmlFor={jsonId} className="text-sm font-medium">
          {adminCopy.scenarioJsonLabel}
        </label>
        <p id={hintId} className="mt-1 text-sm leading-6 text-muted-foreground">
          {adminCopy.scenarioJsonHint} {adminCopy.scenarioModuleHint} {moduleId}.
        </p>
        <textarea
          id={jsonId}
          value={json}
          rows={18}
          maxLength={scenarioLimits.json}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-required="true"
          aria-invalid={!parsed.ok ? true : undefined}
          aria-describedby={`${hintId} ${issuesId}`}
          className={`mt-2 ${adminAreaClass} min-h-80 font-mono text-sm`}
          onChange={(event) => {
            setJson(event.target.value);
            setSubmitError(null);
            setAnnounceIssues(false);
          }}
        />
      </div>
      <div id={issuesId} tabIndex={-1} role={announceIssues ? "alert" : undefined} className="outline-none">
        {parsed.ok ? (
          <p className="rounded-xl border border-success-200 bg-success-50 px-4 py-3 text-sm font-medium text-success-800">
            {`${adminCopy.scenarioValid} ${scenarioTypeLabels[parsed.scenario.type]}.`}
          </p>
        ) : (
          <div className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3">
            <p className="text-sm font-medium text-danger">{adminCopy.scenarioProblems}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-danger">
              {parsed.issues.map((issue, index) => (
                <li key={`${index}-${issue}`}>{issue}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {submitError ? (
        <Notice tone="danger" role="alert">
          {submitError}
        </Notice>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" className="h-11 px-4" disabled={pending}>
          {pending ? adminCopy.savingScenario : adminCopy.saveScenario}
        </Button>
        <Button type="button" variant="outline" className="h-11 bg-card px-4" disabled={pending} onClick={onCancel}>
          {adminCopy.cancel}
        </Button>
      </div>
    </form>
  );
}
