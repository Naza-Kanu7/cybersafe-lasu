"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, Plus } from "lucide-react";
import { adminCopy, moduleKindLabels } from "@/data/admin";
import { AdminDataTable } from "@/components/admin/admin-data-table";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminAlert, AdminLoading, AdminNotice } from "@/components/admin/admin-status";
import { ModuleForm } from "@/components/admin/module-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { nextPosition } from "@/lib/admin-content";
import { adminService } from "@/services";
import type { Module } from "@/types/module";

const textLinkClass =
  "inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function ModulesManager() {
  const [modules, setModules] = useState<readonly Module[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editor, setEditor] = useState<"create" | string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    let cancelled = false;
    void adminService.listModules().then(
      (next) => {
        if (!cancelled) {
          setModules(next);
        }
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
  }, []);

  useEffect(() => {
    if (notice) {
      noticeRef.current?.focus();
    }
  }, [notice]);

  async function refresh(message: string) {
    const next = await adminService.listModules();
    setModules(next);
    setEditor(null);
    setConfirmDeleteId(null);
    setNotice(message);
    setActionError(null);
  }

  async function removeModule(id: string) {
    setPendingDelete(true);
    setActionError(null);
    try {
      await adminService.deleteModule(id);
      await refresh(adminCopy.moduleDeleted);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "The module could not be deleted. Try again.");
    } finally {
      setPendingDelete(false);
    }
  }

  if (loadError) {
    return <AdminAlert message={loadError} />;
  }

  if (!modules) {
    return <AdminLoading label={adminCopy.loadingModules} />;
  }

  const editing = typeof editor === "string" ? (modules.find((courseModule) => courseModule.id === editor) ?? null) : null;
  const nextOrder = nextPosition(modules.map((courseModule) => courseModule.order));

  return (
    <div className="flex flex-col gap-6">
      {notice ? <AdminNotice message={notice} noticeRef={noticeRef} /> : null}
      {actionError ? <AdminAlert message={actionError} /> : null}
      {editor === "create" || editing ? (
        <ModuleForm
          key={editing?.id ?? "new"}
          modules={modules}
          editing={editing}
          nextOrder={nextOrder}
          onCancel={() => setEditor(null)}
          onSaved={() => {
            void refresh(adminCopy.moduleSaved).catch((error: unknown) => {
              setActionError(error instanceof Error ? error.message : "The module list could not be refreshed. Try again.");
            });
          }}
        />
      ) : (
        <Button type="button" className="h-11 w-fit px-4" onClick={() => setEditor("create")}>
          <Plus aria-hidden="true" />
          {adminCopy.addModule}
        </Button>
      )}
      <AdminDataTable
        rows={modules}
        rowKey={(courseModule) => courseModule.id}
        caption={adminCopy.modules}
        minWidthClassName="min-w-[44rem]"
        emptyTitle={adminCopy.emptyModulesTitle}
        emptyDescription={adminCopy.emptyModules}
        emptyIcon={<BookOpen className="size-5" aria-hidden="true" />}
        searchText={(courseModule) =>
          `${courseModule.title} ${courseModule.order} ${moduleKindLabels[courseModule.kind]} ${courseModule.lessons.length}`
        }
        columns={[
          {
            id: "order",
            header: adminCopy.positionLabel,
            sortValue: (courseModule) => courseModule.order,
            className: "whitespace-nowrap tabular-nums",
            cell: (courseModule) => courseModule.order,
          },
          {
            id: "title",
            header: adminCopy.titleLabel,
            rowHeader: true,
            sortValue: (courseModule) => courseModule.title,
            cell: (courseModule) => (
              <div>
                <p className="font-medium">{courseModule.title}</p>
                <p className="mt-1 flex flex-wrap gap-x-4">
                  <Link className={textLinkClass} href={`/admin/lessons?module=${encodeURIComponent(courseModule.id)}`}>
                    {adminCopy.openLessons}
                  </Link>
                  <Link className={textLinkClass} href={`/admin/scenarios?module=${encodeURIComponent(courseModule.id)}`}>
                    {adminCopy.openScenarios}
                  </Link>
                </p>
              </div>
            ),
          },
          {
            id: "kind",
            header: adminCopy.kindLabel,
            sortValue: (courseModule) => moduleKindLabels[courseModule.kind],
            className: "whitespace-nowrap",
            cell: (courseModule) => (
              <Badge variant={courseModule.kind === "core" ? "default" : "gold"}>
                {moduleKindLabels[courseModule.kind]}
              </Badge>
            ),
          },
          {
            id: "lessons",
            header: adminCopy.lessonCount,
            sortValue: (courseModule) => courseModule.lessons.length,
            className: "whitespace-nowrap tabular-nums",
            cell: (courseModule) => courseModule.lessons.length,
          },
          {
            id: "actions",
            header: adminCopy.actionsColumn,
            cell: (courseModule) => (
              <AdminRowActions
                confirming={confirmDeleteId === courseModule.id}
                confirmText={adminCopy.deleteModuleAsk}
                pending={pendingDelete}
                onEdit={() => {
                  setNotice(null);
                  setEditor(courseModule.id);
                }}
                onAskDelete={() => {
                  setNotice(null);
                  setConfirmDeleteId(courseModule.id);
                }}
                onConfirmDelete={() => {
                  void removeModule(courseModule.id);
                }}
                onCancel={() => setConfirmDeleteId(null)}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
