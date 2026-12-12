"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, MessagesSquare, Plus } from "lucide-react";
import { adminCopy, scenarioTypeLabels } from "@/data/admin";
import { adminControlClass } from "@/components/admin/admin-fields";
import { AdminDataTable } from "@/components/admin/admin-data-table";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminAlert, AdminLoading, AdminNotice } from "@/components/admin/admin-status";
import { ScenarioForm } from "@/components/admin/scenario-form";
import { EmptyState } from "@/components/layout/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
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
      return <AdminAlert message={loadError} />;
    }
    return <AdminLoading label={adminCopy.loadingModules} />;
  }

  if (modules.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen className="size-5" aria-hidden="true" />}
        title={adminCopy.emptyModulesTitle}
        description={adminCopy.noModules}
        action={
          <Link href="/admin/modules" className={cn(buttonVariants({ size: "lg" }), "h-11 px-4")}>
            {adminCopy.noModulesLink}
          </Link>
        }
      />
    );
  }

  const editing = typeof editor === "string" ? (scenarios?.find((scenario) => scenario.id === editor) ?? null) : null;

  return (
    <div className="flex flex-col gap-6">
      {notice ? <AdminNotice message={notice} noticeRef={noticeRef} /> : null}
      {actionError ? <AdminAlert message={actionError} /> : null}
      <div className="max-w-md rounded-2xl border border-border bg-card p-4 shadow-xs">
        <label htmlFor={moduleFilterId} className="text-sm font-medium">
          {adminCopy.moduleLabel}
        </label>
        <select
          id={moduleFilterId}
          value={moduleId}
          className={cn("mt-2", adminControlClass)}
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
      {loadError ? <AdminAlert message={loadError} /> : null}
      {!scenarios && !loadError ? <AdminLoading label={adminCopy.loadingScenarios} /> : null}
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
              <Plus aria-hidden="true" />
              {adminCopy.addScenario}
            </Button>
          )}
          <AdminDataTable
            rows={scenarios}
            rowKey={(scenario) => scenario.id}
            caption={adminCopy.scenarios}
            minWidthClassName="min-w-[40rem]"
            emptyTitle={adminCopy.emptyScenariosTitle}
            emptyDescription={adminCopy.emptyScenarios}
            emptyIcon={<MessagesSquare className="size-5" aria-hidden="true" />}
            searchText={(scenario) => `${scenario.title} ${scenarioTypeLabels[scenario.type]}`}
            columns={[
              {
                id: "type",
                header: adminCopy.typeLabel,
                sortValue: (scenario) => scenarioTypeLabels[scenario.type],
                className: "whitespace-nowrap",
                cell: (scenario) => <Badge variant="info">{scenarioTypeLabels[scenario.type]}</Badge>,
              },
              {
                id: "title",
                header: adminCopy.titleLabel,
                rowHeader: true,
                sortValue: (scenario) => scenario.title,
                cell: (scenario) => <span className="font-medium">{scenario.title}</span>,
              },
              {
                id: "actions",
                header: adminCopy.actionsColumn,
                cell: (scenario) => (
                  <AdminRowActions
                    confirming={confirmDeleteId === scenario.id}
                    confirmText={adminCopy.deleteScenarioAsk}
                    pending={pendingDelete}
                    onEdit={() => {
                      setNotice(null);
                      setEditor(scenario.id);
                    }}
                    onAskDelete={() => {
                      setNotice(null);
                      setConfirmDeleteId(scenario.id);
                    }}
                    onConfirmDelete={() => {
                      void removeScenario(scenario.id);
                    }}
                    onCancel={() => setConfirmDeleteId(null)}
                  />
                ),
              },
            ]}
          />
        </>
      ) : null}
    </div>
  );
}
