"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CircleHelp, Plus } from "lucide-react";
import { adminCopy, difficultyLabels, questionTypeLabels } from "@/data/admin";
import { adminControlClass } from "@/components/admin/admin-fields";
import { AdminDataTable } from "@/components/admin/admin-data-table";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminAlert, AdminLoading, AdminNotice } from "@/components/admin/admin-status";
import { QuestionForm, type QuestionModuleOption } from "@/components/admin/question-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { adminService } from "@/services";
import type { Question, QuestionDifficulty, QuestionType } from "@/types/question";

type QuestionsManagerProps = {
  modules: readonly QuestionModuleOption[];
};

type TypeFilter = "all" | QuestionType;

const difficultyRank: Record<QuestionDifficulty, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
};

const difficultyVariant: Record<QuestionDifficulty, "success" | "warning" | "danger"> = {
  easy: "success",
  medium: "warning",
  hard: "danger",
};

const typeVariant: Record<QuestionType, "info" | "default" | "gold"> = {
  practice: "info",
  pre: "default",
  post: "gold",
};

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
    return <AdminAlert message={loadError} />;
  }

  if (!questions) {
    return <AdminLoading label={adminCopy.loadingQuestions} />;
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
  const listEmpty = questions.length === 0;

  return (
    <div className="flex flex-col gap-6">
      {notice ? <AdminNotice message={notice} noticeRef={noticeRef} /> : null}
      {actionError ? <AdminAlert message={actionError} /> : null}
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
          <Plus aria-hidden="true" />
          {adminCopy.addQuestion}
        </Button>
      )}
      <div className="grid gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:grid-cols-2">
        <div>
          <label htmlFor={typeFilterId} className="text-sm font-medium">
            {adminCopy.filterType}
          </label>
          <select
            id={typeFilterId}
            value={typeFilter}
            className={cn("mt-2", adminControlClass)}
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
            className={cn("mt-2", adminControlClass)}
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
      <AdminDataTable
        rows={visible}
        totalCount={questions.length}
        rowKey={(question) => question.id}
        caption={adminCopy.questions}
        minWidthClassName="min-w-[44rem]"
        emptyTitle={listEmpty ? adminCopy.emptyQuestionsTitle : adminCopy.emptyFilterTitle}
        emptyDescription={listEmpty ? adminCopy.emptyList : adminCopy.emptyFilter}
        emptyIcon={<CircleHelp className="size-5" aria-hidden="true" />}
        searchText={(question) =>
          `${question.prompt} ${questionTypeLabels[question.type]} ${difficultyLabels[question.difficulty]} ${moduleTitle.get(question.moduleId) ?? question.moduleId}`
        }
        columns={[
          {
            id: "type",
            header: adminCopy.typeLabel,
            sortValue: (question) => questionTypeLabels[question.type],
            className: "whitespace-nowrap",
            cell: (question) => <Badge variant={typeVariant[question.type]}>{questionTypeLabels[question.type]}</Badge>,
          },
          {
            id: "module",
            header: adminCopy.moduleLabel,
            sortValue: (question) => moduleTitle.get(question.moduleId) ?? question.moduleId,
            className: "whitespace-nowrap",
            cell: (question) => moduleTitle.get(question.moduleId) ?? question.moduleId,
          },
          {
            id: "difficulty",
            header: adminCopy.difficultyLabel,
            sortValue: (question) => difficultyRank[question.difficulty],
            className: "whitespace-nowrap",
            cell: (question) => (
              <Badge variant={difficultyVariant[question.difficulty]}>{difficultyLabels[question.difficulty]}</Badge>
            ),
          },
          {
            id: "prompt",
            header: adminCopy.promptLabel,
            rowHeader: true,
            sortValue: (question) => question.prompt,
            className: "max-w-md",
            cell: (question) => <p className="line-clamp-3">{question.prompt}</p>,
          },
          {
            id: "actions",
            header: adminCopy.actionsColumn,
            cell: (question) => (
              <AdminRowActions
                confirming={confirmDeleteId === question.id}
                confirmText={adminCopy.deleteAsk}
                pending={pendingDelete}
                onEdit={() => {
                  setNotice(null);
                  setEditor(question.id);
                }}
                onAskDelete={() => {
                  setNotice(null);
                  setConfirmDeleteId(question.id);
                }}
                onConfirmDelete={() => {
                  void removeQuestion(question.id);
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
