"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { adminCopy } from "@/data/admin";
import { LessonForm } from "@/components/admin/lesson-form";
import { controlClass } from "@/components/auth/auth-fields";
import { Button } from "@/components/ui/button";
import { nextPosition } from "@/lib/admin-content";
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

  const editing = typeof editor === "string" ? (lessons?.find((lesson) => lesson.id === editor) ?? null) : null;
  const nextOrder = nextPosition((lessons ?? []).map((lesson) => lesson.order));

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
      {loadError ? (
        <p role="alert" className="text-sm text-destructive">
          {loadError}
        </p>
      ) : null}
      {!lessons && !loadError ? (
        <p role="status" className="text-base text-muted-foreground">
          {adminCopy.loadingLessons}
        </p>
      ) : null}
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
              {adminCopy.addLesson}
            </Button>
          )}
          {lessons.length === 0 ? (
            <p className="text-base text-muted-foreground">{adminCopy.emptyLessons}</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border bg-card">
              <p className="px-4 pt-4 text-sm text-muted-foreground md:sr-only">{adminCopy.scrollHint}</p>
              <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
                <caption className="sr-only">{adminCopy.lessons}</caption>
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className="px-4 py-3 font-medium">
                      {adminCopy.positionLabel}
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      {adminCopy.titleLabel}
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      {adminCopy.minutesLabel}
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      {adminCopy.actionsColumn}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {lessons.map((lesson) => {
                    const confirming = confirmDeleteId === lesson.id;
                    return (
                      <tr key={lesson.id} className="border-b border-border last:border-b-0">
                        <td className="px-4 py-3 align-top whitespace-nowrap">{lesson.order}</td>
                        <th scope="row" className="px-4 py-3 text-left align-top font-normal">
                          {lesson.title}
                        </th>
                        <td className="px-4 py-3 align-top whitespace-nowrap">{lesson.estimatedMinutes}</td>
                        <td className="px-4 py-3 align-top">
                          {confirming ? (
                            <div className="flex flex-col gap-2">
                              <p className="text-sm">{adminCopy.deleteLessonAsk}</p>
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  type="button"
                                  variant="destructive"
                                  className="h-11 px-3"
                                  disabled={pendingDelete}
                                  onClick={() => {
                                    void removeLesson(lesson.id);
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
                                  setEditor(lesson.id);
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
                                  setConfirmDeleteId(lesson.id);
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
