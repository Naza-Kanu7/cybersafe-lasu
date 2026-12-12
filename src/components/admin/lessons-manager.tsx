"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, FileText, Plus } from "lucide-react";
import { adminCopy } from "@/data/admin";
import { adminControlClass } from "@/components/admin/admin-fields";
import { AdminDataTable } from "@/components/admin/admin-data-table";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminAlert, AdminLoading, AdminNotice } from "@/components/admin/admin-status";
import { LessonForm } from "@/components/admin/lesson-form";
import { EmptyState } from "@/components/layout/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { nextPosition } from "@/lib/admin-content";
import { cn } from "@/lib/utils";
import { adminService } from "@/services";
import type { Lesson } from "@/types/lesson";
import type { Module } from "@/types/module";

type LessonsManagerProps = {
  initialModuleId?: string;
};

export function LessonsManager({ initialModuleId = "" }: LessonsManagerProps) {
  const [modules, setModules] = useState<readonly Module[] | null>(null);
  const [moduleId, setModuleId] = useState(initialModuleId);
  const [lessons, setLessons] = useState<readonly Lesson[] | null>(null);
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
    void adminService.listLessons(moduleId).then(
      (next) => {
        if (!cancelled) {
          setLessons(next);
          setLoadError(null);
        }
      },
      (error: unknown) => {
        if (!cancelled) {
          setLessons(null);
          setLoadError(error instanceof Error ? error.message : adminCopy.loadingLessons);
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
    const [nextModules, nextLessons] = await Promise.all([
      adminService.listModules(),
      adminService.listLessons(moduleId),
    ]);
    setModules(nextModules);
    setLessons(nextLessons);
    setEditor(null);
    setConfirmDeleteId(null);
    setNotice(message);
    setActionError(null);
  }

  async function removeLesson(id: string) {
    setPendingDelete(true);
    setActionError(null);
    try {
      await adminService.deleteLesson(id);
      await refresh(adminCopy.lessonDeleted);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "The lesson could not be deleted. Try again.");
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

  const editing = typeof editor === "string" ? (lessons?.find((lesson) => lesson.id === editor) ?? null) : null;
  const nextOrder = nextPosition((lessons ?? []).map((lesson) => lesson.order));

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
            setLessons(null);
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
      {!lessons && !loadError ? <AdminLoading label={adminCopy.loadingLessons} /> : null}
      {lessons ? (
        <>
          {editor === "create" || editing ? (
            <LessonForm
              key={editing?.id ?? "new"}
              modules={modules}
              editing={editing}
              moduleId={moduleId}
              nextOrder={nextOrder}
              onCancel={() => setEditor(null)}
              onSaved={() => {
                void refresh(adminCopy.lessonSaved).catch((error: unknown) => {
                  setActionError(
                    error instanceof Error ? error.message : "The lesson list could not be refreshed. Try again.",
                  );
                });
              }}
            />
          ) : (
            <Button type="button" className="h-11 w-fit px-4" onClick={() => setEditor("create")}>
              <Plus aria-hidden="true" />
              {adminCopy.addLesson}
            </Button>
          )}
          <AdminDataTable
            rows={lessons}
            rowKey={(lesson) => lesson.id}
            caption={adminCopy.lessons}
            minWidthClassName="min-w-[40rem]"
            emptyTitle={adminCopy.emptyLessonsTitle}
            emptyDescription={adminCopy.emptyLessons}
            emptyIcon={<FileText className="size-5" aria-hidden="true" />}
            searchText={(lesson) => `${lesson.title} ${lesson.order} ${lesson.estimatedMinutes}`}
            columns={[
              {
                id: "order",
                header: adminCopy.positionLabel,
                sortValue: (lesson) => lesson.order,
                className: "whitespace-nowrap tabular-nums",
                cell: (lesson) => lesson.order,
              },
              {
                id: "title",
                header: adminCopy.titleLabel,
                rowHeader: true,
                sortValue: (lesson) => lesson.title,
                cell: (lesson) => <span className="font-medium">{lesson.title}</span>,
              },
              {
                id: "minutes",
                header: adminCopy.minutesLabel,
                sortValue: (lesson) => lesson.estimatedMinutes,
                className: "whitespace-nowrap tabular-nums",
                cell: (lesson) => lesson.estimatedMinutes,
              },
              {
                id: "actions",
                header: adminCopy.actionsColumn,
                cell: (lesson) => (
                  <AdminRowActions
                    confirming={confirmDeleteId === lesson.id}
                    confirmText={adminCopy.deleteLessonAsk}
                    pending={pendingDelete}
                    onEdit={() => {
                      setNotice(null);
                      setEditor(lesson.id);
                    }}
                    onAskDelete={() => {
                      setNotice(null);
                      setConfirmDeleteId(lesson.id);
                    }}
                    onConfirmDelete={() => {
                      void removeLesson(lesson.id);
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
