"use client";

import { useEffect, useId, useRef, useState } from "react";
import { adminCopy, difficultyLabels, questionTypeLabels } from "@/data/admin";
import { QuestionForm, type QuestionModuleOption } from "@/components/admin/question-form";
import { controlClass } from "@/components/auth/auth-fields";
import { Button } from "@/components/ui/button";
import { adminService } from "@/services";
import type { Question, QuestionType } from "@/types/question";

type QuestionsManagerProps = {
  modules: readonly QuestionModuleOption[];
};

type TypeFilter = "all" | QuestionType;

export function QuestionsManager({ modules }: QuestionsManagerProps) {
  const [questions, setQuestions] = useState<readonly Question[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [editor, setEditor] = useState<"create" | string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeRef = useRef<HTMLParagraphElement>(null);
  const typeFilterId = useId();
  const moduleFilterId = useId();

  useEffect(() => {
    let cancelled = false;

    void adminService.listQuestions().then(
      (next) => {
        if (!cancelled) {
          setQuestions(next);
        }
      },
      (error: unknown) => {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : adminCopy.loadingQuestions);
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
    const next = await adminService.listQuestions();
    setQuestions(next);
    setEditor(null);
    setConfirmDeleteId(null);
    setNotice(message);
    setActionError(null);
  }

  async function removeQuestion(id: string) {
    setPendingDelete(true);
    setActionError(null);
    try {
      await adminService.deleteQuestion(id);
      await refresh(adminCopy.deleted);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "The question could not be deleted. Try again.");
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

  if (!questions) {
    return (
      <p role="status" className="text-base text-muted-foreground">
        {adminCopy.loadingQuestions}
      </p>
    );
  }

  const moduleTitle = new Map(modules.map((module) => [module.id, module.title]));
  const visible = questions.filter((question) => {
    if (typeFilter !== "all" && question.type !== typeFilter) {
      return false;
    }
    if (moduleFilter !== "all" && question.moduleId !== moduleFilter) {
      return false;
    }
    return true;
  });
  const editing = typeof editor === "string" ? (questions.find((question) => question.id === editor) ?? null) : null;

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
        <QuestionForm
          key={editing?.id ?? "new"}
          modules={modules}
          questions={questions}
          editing={editing}
          onCancel={() => setEditor(null)}
          onSaved={() => {
            void refresh(adminCopy.saved).catch((error: unknown) => {
              setActionError(error instanceof Error ? error.message : "The question list could not be refreshed. Try again.");
            });
          }}
        />
      ) : (
        <Button type="button" className="h-11 w-fit px-4" onClick={() => setEditor("create")}>
          {adminCopy.addQuestion}
        </Button>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={typeFilterId} className="text-sm font-medium">
            {adminCopy.filterType}
          </label>
          <select
            id={typeFilterId}
            value={typeFilter}
            className={`mt-2 ${controlClass}`}
            onChange={(event) => setTypeFilter(event.target.value as TypeFilter)}
          >
            <option value="all">{adminCopy.filterAllTypes}</option>
            <option value="practice">{questionTypeLabels.practice}</option>
            <option value="pre">{questionTypeLabels.pre}</option>
            <option value="post">{questionTypeLabels.post}</option>
          </select>
        </div>
        <div>
          <label htmlFor={moduleFilterId} className="text-sm font-medium">
            {adminCopy.filterModule}
          </label>
          <select
            id={moduleFilterId}
            value={moduleFilter}
            className={`mt-2 ${controlClass}`}
            onChange={(event) => setModuleFilter(event.target.value)}
          >
            <option value="all">{adminCopy.filterAllModules}</option>
            {modules.map((module) => (
              <option key={module.id} value={module.id}>
                {module.title}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Showing {visible.length} of {questions.length}
      </p>
      {questions.length === 0 ? (
        <p className="text-base text-muted-foreground">{adminCopy.emptyList}</p>
      ) : visible.length === 0 ? (
        <p className="text-base text-muted-foreground">{adminCopy.emptyFilter}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <p className="px-4 pt-4 text-sm text-muted-foreground md:sr-only">{adminCopy.scrollHint}</p>
          <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
            <caption className="sr-only">{adminCopy.questions}</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="px-4 py-3 font-medium">
                  {adminCopy.typeLabel}
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  {adminCopy.moduleLabel}
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  {adminCopy.difficultyLabel}
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  {adminCopy.promptLabel}
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  {adminCopy.actionsColumn}
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((question) => {
                const confirming = confirmDeleteId === question.id;
                return (
                  <tr key={question.id} className="border-b border-border last:border-b-0">
                    <td className="px-4 py-3 align-top whitespace-nowrap">{questionTypeLabels[question.type]}</td>
                    <td className="px-4 py-3 align-top whitespace-nowrap">
                      {moduleTitle.get(question.moduleId) ?? question.moduleId}
                    </td>
                    <td className="px-4 py-3 align-top whitespace-nowrap">{difficultyLabels[question.difficulty]}</td>
                    <th scope="row" className="max-w-md px-4 py-3 text-left align-top font-normal">
                      <p className="line-clamp-3">{question.prompt}</p>
                    </th>
                    <td className="px-4 py-3 align-top">
                      {confirming ? (
                        <div className="flex flex-col gap-2">
                          <p className="text-sm">{adminCopy.deleteAsk}</p>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              variant="destructive"
                              className="h-11 px-3"
                              disabled={pendingDelete}
                              onClick={() => {
                                void removeQuestion(question.id);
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
                              setEditor(question.id);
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
                              setConfirmDeleteId(question.id);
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
