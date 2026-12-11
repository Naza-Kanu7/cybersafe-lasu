import { mockStudyRecords, type MockStudyRecord } from "@/data/admin-cohort";
import { moduleSummaries } from "@/data/modules";
import { postAssessmentQuestions } from "@/data/questions/post-assessment";
import { preAssessmentQuestions } from "@/data/questions/pre-assessment";
import { toCsv } from "@/lib/csv";
import { quizPercentage } from "@/lib/quiz-score";
import { susScore } from "@/lib/sus-score";
import type { AdminOverview, CompletionRate, SusBandCount } from "@/types/admin";
import type { AssessmentPhase } from "@/types/assessment";

const ASSESSMENT_HEADERS = [
  "participantId",
  "phase",
  "correctCount",
  "questionCount",
  "percentage",
  "completedAt",
] as const;

const SURVEY_HEADERS = [
  "participantId",
  "score",
  "item1",
  "item2",
  "item3",
  "item4",
  "item5",
  "item6",
  "item7",
  "item8",
  "item9",
  "item10",
  "useful",
  "difficult",
  "improve",
  "submittedAt",
] as const;

function questionCount(): number {
  if (preAssessmentQuestions.length !== postAssessmentQuestions.length) {
    throw new Error("Pre and post assessments must have the same number of questions.");
  }

  return preAssessmentQuestions.length;
}

function roundTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

function meanPercentage(correctCounts: readonly number[], totalQuestions: number): number | null {
  if (correctCounts.length === 0) {
    return null;
  }

  const total = correctCounts.reduce(
    (sum, correct) => sum + quizPercentage(correct, totalQuestions),
    0,
  );
  return roundTenth(total / correctCounts.length);
}

function rate(id: string, label: string, completed: number, total: number): CompletionRate {
  return {
    id,
    label,
    completed,
    total,
    percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

function susBands(scores: readonly number[]): readonly SusBandCount[] {
  const bands = [
    { id: "under-68", label: "Under 68", count: 0 },
    { id: "68-to-80", label: "68 to 80", count: 0 },
    { id: "over-80", label: "Over 80", count: 0 },
  ];

  for (const score of scores) {
    if (score < 68) {
      bands[0].count += 1;
    } else if (score <= 80) {
      bands[1].count += 1;
    } else {
      bands[2].count += 1;
    }
  }

  return bands;
}

/** Completion, score averages, and SUS bands for the fixed mock cohort. */
export function buildAdminOverview(
  records: readonly MockStudyRecord[] = mockStudyRecords,
): AdminOverview {
  const totalQuestions = questionCount();
  const total = records.length;
  const preCorrect = records.flatMap((record) =>
    record.preCorrect == null ? [] : [record.preCorrect],
  );
  const postCorrect = records.flatMap((record) =>
    record.postCorrect == null ? [] : [record.postCorrect],
  );
  const scores = records.flatMap((record) => (record.susItems ? [susScore(record.susItems)] : []));
  const moduleIds = new Set(moduleSummaries.map((module) => module.id));
  const finishedCourse = records.filter((record) =>
    [...moduleIds].every((id) => record.completedModuleIds.includes(id)),
  ).length;

  return {
    participantCount: total,
    milestones: [
      rate("pre", "Pre-assessment", preCorrect.length, total),
      rate("course", "All modules", finishedCourse, total),
      rate("post", "Post-assessment", postCorrect.length, total),
      rate("sus", "SUS survey", scores.length, total),
    ],
    moduleCompletion: moduleSummaries.map((module) =>
      rate(
        module.id,
        module.title,
        records.filter((record) => record.completedModuleIds.includes(module.id)).length,
        total,
      ),
    ),
    preAverage: meanPercentage(preCorrect, totalQuestions),
    postAverage: meanPercentage(postCorrect, totalQuestions),
    preCount: preCorrect.length,
    postCount: postCorrect.length,
    averageSusScore:
      scores.length === 0 ? null : roundTenth(scores.reduce((sum, score) => sum + score, 0) / scores.length),
    susResponseCount: scores.length,
    susBands: susBands(scores),
  };
}

type AssessmentRow = {
  participantId: string;
  phase: AssessmentPhase;
  correctCount: number;
  completedAt: string;
};

/** One row per saved pre or post result in the mock cohort. */
export function assessmentResultsCsv(
  records: readonly MockStudyRecord[] = mockStudyRecords,
): string {
  const totalQuestions = questionCount();
  const rows: AssessmentRow[] = [];

  for (const record of records) {
    if (record.preCorrect != null && record.preCompletedAt) {
      rows.push({
        participantId: record.participantId,
        phase: "pre",
        correctCount: record.preCorrect,
        completedAt: record.preCompletedAt,
      });
    }
    if (record.postCorrect != null && record.postCompletedAt) {
      rows.push({
        participantId: record.participantId,
        phase: "post",
        correctCount: record.postCorrect,
        completedAt: record.postCompletedAt,
      });
    }
  }

  rows.sort((left, right) => {
    const byId = left.participantId.localeCompare(right.participantId);
    if (byId !== 0) {
      return byId;
    }

    return left.phase === right.phase ? 0 : left.phase === "pre" ? -1 : 1;
  });

  return toCsv(
    ASSESSMENT_HEADERS,
    rows.map((row) => [
      row.participantId,
      row.phase,
      row.correctCount,
      totalQuestions,
      quizPercentage(row.correctCount, totalQuestions),
      row.completedAt,
    ]),
  );
}

/** One row per mock SUS response, with the ten ratings and the calculated score. */
export function surveyResponsesCsv(
  records: readonly MockStudyRecord[] = mockStudyRecords,
): string {
  const rows = records
    .flatMap((record) => {
      if (!record.susItems || !record.comments || !record.susSubmittedAt) {
        return [];
      }

      return [
        [
          record.participantId,
          susScore(record.susItems),
          ...record.susItems,
          record.comments.useful,
          record.comments.difficult,
          record.comments.improve,
          record.susSubmittedAt,
        ],
      ];
    })
    .sort((left, right) => String(left[0]).localeCompare(String(right[0])));

  return toCsv(SURVEY_HEADERS, rows);
}
