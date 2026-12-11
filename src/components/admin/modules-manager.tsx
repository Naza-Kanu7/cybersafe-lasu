"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { adminCopy, moduleKindLabels } from "@/data/admin";
import { ModuleForm } from "@/components/admin/module-form";
import { Button } from "@/components/ui/button";
import { nextPosition } from "@/lib/admin-content";
import { adminService } from "@/services";
import type { Module } from "@/types/module";

const textLinkClass =
  "inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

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
    return (
      <p role="alert" className="text-sm text-destructive">
        {loadError}
      </p>
    );
  }

  if (!modules) {
    return (
      <p role="status" className="text-base text-muted-foreground">
        {adminCopy.loadingModules}
      </p>
    );
  }

  const editing = typeof editor === "string" ? (modules.find((courseModule) => courseModule.id === editor) ?? null) : null;
  const nextOrder = nextPosition(modules.map((courseModule) => courseModule.order));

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
          {adminCopy.addModule}
        </Button>
      )}
      {modules.length === 0 ? (
        <p className="text-base text-muted-foreground">{adminCopy.emptyModules}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <p className="px-4 pt-4 text-sm text-muted-foreground md:sr-only">{adminCopy.scrollHint}</p>
          <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
            <caption className="sr-only">{adminCopy.modules}</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="px-4 py-3 font-medium">
                  {adminCopy.positionLabel}
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  {adminCopy.titleLabel}
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  {adminCopy.kindLabel}
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  {adminCopy.lessonCount}
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  {adminCopy.actionsColumn}
                </th>
              </tr>
            </thead>
            <tbody>
              {modules.map((courseModule) => {
                const confirming = confirmDeleteId === courseModule.id;
                return (
                  <tr key={courseModule.id} className="border-b border-border last:border-b-0">
                    <td className="px-4 py-3 align-top whitespace-nowrap">{courseModule.order}</td>
                    <th scope="row" className="px-4 py-3 text-left align-top font-normal">
                      <p className="font-medium">{courseModule.title}</p>
                      <p className="mt-1 flex flex-wrap gap-x-4">
                        <Link className={textLinkClass} href={`/admin/lessons?module=${encodeURIComponent(courseModule.id)}`}>
                          {adminCopy.openLessons}
                        </Link>
                        <Link className={textLinkClass} href={`/admin/scenarios?module=${encodeURIComponent(courseModule.id)}`}>
                          {adminCopy.openScenarios}
                        </Link>
                      </p>
                    </th>
                    <td className="px-4 py-3 align-top whitespace-nowrap">{moduleKindLabels[courseModule.kind]}</td>
                    <td className="px-4 py-3 align-top whitespace-nowrap">{courseModule.lessons.length}</td>
                    <td className="px-4 py-3 align-top">
                      {confirming ? (
                        <div className="flex max-w-xs flex-col gap-2">
                          <p className="text-sm">{adminCopy.deleteModuleAsk}</p>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              variant="destructive"
                              className="h-11 px-3"
                              disabled={pendingDelete}
                              onClick={() => {
                                void removeModule(courseModule.id);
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
                              setEditor(courseModule.id);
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
                              setConfirmDeleteId(courseModule.id);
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
    </div>
  );
}
