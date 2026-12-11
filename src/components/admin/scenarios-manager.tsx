"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { adminCopy, scenarioTypeLabels } from "@/data/admin";
import { ScenarioForm } from "@/components/admin/scenario-form";
import { controlClass } from "@/components/auth/auth-fields";
import { Button } from "@/components/ui/button";
import { adminService } from "@/services";
import type { Module } from "@/types/module";
import type { Scenario } from "@/types/scenario";

type ScenariosManagerProps = {
  initialModuleId?: string;
};

export function ScenariosManager({ initialModuleId = "" }: ScenariosManagerProps) {
  const [modules, setModules] = useState<readonly Module[] | null>(null);
  const [moduleId, setModuleId] = useState(initialModuleId);
  const [scenarios, setScenarios] = useState<readonly Scenario[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editor, setEditor] = useState<"create" | string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeRef = useRef<HTMLParagraphElement>(null);
  const moduleFilterId = useId();

  useEffect(() => {
    let cancelled = false;
    void adminService.listModules().then(
      (next) => {
        if (cancelled) {
          return;
        }
        setModules(next);
        setModuleId((current) => {
          const preferred = current || initialModuleId;
          if (preferred && next.some((courseModule) => courseModule.id === preferred)) {
            return preferred;
          }
          return next[0]?.id ?? "";
        });
      },
      (error: unknown) => {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : adminCopy.loadingModules);
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [initialModuleId]);

  useEffect(() => {
    if (!moduleId) {
      return;
    }
    let cancelled = false;
    void adminService.listScenarios(moduleId).then(
      (next) => {
        if (!cancelled) {
          setScenarios(next);
          setLoadError(null);
        }
      },
      (error: unknown) => {
        if (!cancelled) {
          setScenarios(null);
          setLoadError(error instanceof Error ? error.message : adminCopy.loadingScenarios);
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [moduleId]);

  useEffect(() => {
    if (notice) {
      noticeRef.current?.focus();
    }
  }, [notice]);

  async function refresh(message: string) {
    const next = await adminService.listScenarios(moduleId);
    setScenarios(next);
    setEditor(null);
    setConfirmDeleteId(null);
    setNotice(message);
    setActionError(null);
  }

  async function removeScenario(id: string) {
    setPendingDelete(true);
    setActionError(null);
    try {
      await adminService.deleteScenario(id);
      await refresh(adminCopy.scenarioDeleted);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "The scenario could not be deleted. Try again.");
    } finally {
      setPendingDelete(false);
    }
  }

  if (!modules) {
    if (loadError) {
      return (
        <p role="alert" className="text-sm text-destructive">
          {loadError}
        </p>
      );
    }
    return (
      <p role="status" className="text-base text-muted-foreground">
        {adminCopy.loadingModules}
      </p>
    );
  }

  if (modules.length === 0) {
    return (
      <p className="text-base text-muted-foreground">
        {adminCopy.noModules}{" "}
        <Link
          href="/admin/modules"
          className="font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {adminCopy.noModulesLink}
        </Link>
      </p>
    );
  }

  const editing = typeof editor === "string" ? (scenarios?.find((scenario) => scenario.id === editor) ?? null) : null;

  return (
    <div className="flex flex-col gap-6">
      {notice ? (
        <p ref={noticeRef} tabIndex={-1} role="status" className="text-sm font-medium text-foreground outline-none">
          {notice}
        </p>
      ) : null}
      {actionError ? (
        <p role="alert" className="text-sm text-destructive">
          {actionError}
        </p>
      ) : null}
      <div className="max-w-md">
        <label htmlFor={moduleFilterId} className="text-sm font-medium">
          {adminCopy.moduleLabel}
        </label>
        <select
          id={moduleFilterId}
          value={moduleId}
          className={`mt-2 ${controlClass}`}
          onChange={(event) => {
            setModuleId(event.target.value);
            setScenarios(null);
            setEditor(null);
            setConfirmDeleteId(null);
            setNotice(null);
            setActionError(null);
            setLoadError(null);
          }}
        >
          {modules.map((courseModule) => (
            <option key={courseModule.id} value={courseModule.id}>
              {courseModule.title}
            </option>
          ))}
        </select>
      </div>
      {loadError ? (
        <p role="alert" className="text-sm text-destructive">
          {loadError}
        </p>
      ) : null}
      {!scenarios && !loadError ? (
        <p role="status" className="text-base text-muted-foreground">
          {adminCopy.loadingScenarios}
        </p>
      ) : null}
      {scenarios ? (
        <>
          {editor === "create" || editing ? (
            <ScenarioForm
              key={editing?.id ?? `new-${moduleId}`}
              moduleId={moduleId}
              scenarioIds={scenarios.map((scenario) => scenario.id)}
              editing={editing}
              onCancel={() => setEditor(null)}
              onSaved={() => {
                void refresh(adminCopy.scenarioSaved).catch((error: unknown) => {
                  setActionError(
                    error instanceof Error ? error.message : "The scenario list could not be refreshed. Try again.",
                  );
                });
              }}
            />
          ) : (
            <Button type="button" className="h-11 w-fit px-4" onClick={() => setEditor("create")}>
              {adminCopy.addScenario}
            </Button>
          )}
          {scenarios.length === 0 ? (
            <p className="text-base text-muted-foreground">{adminCopy.emptyScenarios}</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border bg-card">
              <p className="px-4 pt-4 text-sm text-muted-foreground md:sr-only">{adminCopy.scrollHint}</p>
              <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
                <caption className="sr-only">{adminCopy.scenarios}</caption>
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className="px-4 py-3 font-medium">
                      {adminCopy.typeLabel}
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      {adminCopy.titleLabel}
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      {adminCopy.actionsColumn}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {scenarios.map((scenario) => {
                    const confirming = confirmDeleteId === scenario.id;
                    return (
                      <tr key={scenario.id} className="border-b border-border last:border-b-0">
                        <td className="px-4 py-3 align-top whitespace-nowrap">{scenarioTypeLabels[scenario.type]}</td>
                        <th scope="row" className="px-4 py-3 text-left align-top font-normal">
                          {scenario.title}
                        </th>
                        <td className="px-4 py-3 align-top">
                          {confirming ? (
                            <div className="flex flex-col gap-2">
                              <p className="text-sm">{adminCopy.deleteScenarioAsk}</p>
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  type="button"
                                  variant="destructive"
                                  className="h-11 px-3"
                                  disabled={pendingDelete}
                                  onClick={() => {
                                    void removeScenario(scenario.id);
                                  }}
                                >
                                  {adminCopy.confirmDelete}
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="h-11 bg-card px-3"
                                  disabled={pendingDelete}
                                  onClick={() => setConfirmDeleteId(null)}
                                >
                                  {adminCopy.cancel}
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                className="h-11 bg-card px-3"
                                onClick={() => {
                                  setNotice(null);
                                  setEditor(scenario.id);
                                }}
                              >
                                {adminCopy.edit}
                              </Button>
                              <Button
                                type="button"
                                variant="destructive"
                                className="h-11 px-3"
                                onClick={() => {
                                  setNotice(null);
                                  setConfirmDeleteId(scenario.id);
                                }}
                              >
                                {adminCopy.delete}
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
