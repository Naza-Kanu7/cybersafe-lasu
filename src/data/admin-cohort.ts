import { moduleSummaries } from "@/data/modules";
import { postAssessmentQuestions } from "@/data/questions/post-assessment";
import { preAssessmentQuestions } from "@/data/questions/pre-assessment";
import { isSusItems } from "@/lib/sus-score";
import type { IsoDateTime } from "@/types/common";
import type { SusItems, SurveyComments } from "@/types/survey";

/**
 * One fictional participant in the admin mock cohort.
 * Scores are correct answers out of the shared pre/post length.
 * SUS items are the ten ratings; the score is calculated, not stored.
 */
export type MockStudyRecord = {
  participantId: string;
  completedModuleIds: readonly string[];
  preCorrect: number | null;
  postCorrect: number | null;
  preCompletedAt: IsoDateTime | null;
  postCompletedAt: IsoDateTime | null;
  susItems: SusItems | null;
  comments: SurveyComments | null;
  susSubmittedAt: IsoDateTime | null;
};

const moduleIds = moduleSummaries.map((module) => module.id);

function ratings(
  first: SusItems[0],
  second: SusItems[1],
  third: SusItems[2],
  fourth: SusItems[3],
  fifth: SusItems[4],
  sixth: SusItems[5],
  seventh: SusItems[6],
  eighth: SusItems[7],
  ninth: SusItems[8],
  tenth: SusItems[9],
): SusItems {
  return [first, second, third, fourth, fifth, sixth, seventh, eighth, ninth, tenth];
}

type CohortRow = {
  id: string;
  /** How many modules from the start of the course are finished. */
  modules: number;
  pre: number | null;
  post: number | null;
  day: number;
  sus?: SusItems;
  useful?: string;
  difficult?: string;
  improve?: string;
};

const rows: readonly CohortRow[] = [
  {
    id: "study-01",
    modules: 5,
    pre: 4,
    post: 8,
    day: 2,
    sus: ratings(5, 1, 5, 1, 5, 2, 5, 1, 4, 2),
    useful: "The fee-page examples matched messages I get.",
    difficult: "Remembering which web address ending is the real one.",
    improve: "A short checklist I can save on my phone.",
  },
  {
    id: "study-02",
    modules: 5,
    pre: 5,
    post: 9,
    day: 3,
    sus: ratings(5, 1, 5, 2, 4, 1, 5, 2, 5, 1),
    useful: "Building a passphrase was practical.",
    difficult: "The chat scenario had many steps.",
    improve: "Show the passphrase example earlier.",
  },
  {
    id: "study-03",
    modules: 5,
    pre: 6,
    post: 9,
    day: 3,
    sus: ratings(4, 2, 4, 2, 4, 2, 4, 2, 4, 2),
    useful: "I can spot a lookalike link more quickly.",
    difficult: "The feedback questions felt repetitive.",
    improve: "Keep the modules this short.",
  },
  {
    id: "study-04",
    modules: 5,
    pre: 3,
    post: 7,
    day: 4,
    sus: ratings(4, 2, 3, 2, 4, 3, 4, 2, 3, 2),
    useful: "The internship offer example was useful.",
    difficult: "Some quiz wording was long on my phone.",
    improve: "Keep quiz answers short.",
  },
  {
    id: "study-05",
    modules: 5,
    pre: 7,
    post: 10,
    day: 4,
    sus: ratings(5, 1, 5, 1, 5, 1, 5, 1, 5, 1),
    useful: "I finished it between lectures.",
    difficult: "Nothing was hard to follow.",
    improve: "Add one example about a fake voice note.",
  },
  {
    id: "study-06",
    modules: 5,
    pre: 5,
    post: 8,
    day: 5,
    sus: ratings(4, 2, 4, 3, 3, 2, 4, 2, 4, 3),
    useful: "The pre and post tests used familiar situations.",
    difficult: "I was unsure about pasting a matric number.",
    improve: "Repeat the do-not-paste rule in the quiz.",
  },
  {
    id: "study-07",
    modules: 5,
    pre: 4,
    post: 7,
    day: 5,
  },
  {
    id: "study-08",
    modules: 5,
    pre: 6,
    post: 8,
    day: 6,
    sus: ratings(5, 2, 4, 1, 5, 2, 4, 1, 5, 2),
    useful: "The module order made sense.",
    difficult: "I wanted to skip back during a scenario.",
    improve: "A clearer way back inside a scenario.",
  },
  { id: "study-09", modules: 4, pre: 5, post: null, day: 6 },
  { id: "study-10", modules: 4, pre: 3, post: null, day: 7 },
  { id: "study-11", modules: 3, pre: 4, post: null, day: 8 },
  { id: "study-12", modules: 3, pre: 6, post: null, day: 8 },
  { id: "study-13", modules: 2, pre: 5, post: null, day: 9 },
  { id: "study-14", modules: 2, pre: 2, post: null, day: 9 },
  { id: "study-15", modules: 1, pre: 4, post: null, day: 10 },
  { id: "study-16", modules: 1, pre: 7, post: null, day: 10 },
  { id: "study-17", modules: 0, pre: 3, post: null, day: 11 },
  { id: "study-18", modules: 0, pre: 5, post: null, day: 11 },
  { id: "study-19", modules: 0, pre: null, post: null, day: 12 },
  { id: "study-20", modules: 0, pre: null, post: null, day: 12 },
];

function at(day: number, hour: number): IsoDateTime {
  const date = String(day).padStart(2, "0");
  const clock = String(hour).padStart(2, "0");
  return `2026-11-${date}T${clock}:15:00.000Z`;
}

function toRecord(row: CohortRow, index: number): MockStudyRecord {
  const hour = 8 + (index % 6);
  const comments =
    row.sus && row.useful && row.difficult && row.improve
      ? { useful: row.useful, difficult: row.difficult, improve: row.improve }
      : null;

  return {
    participantId: row.id,
    completedModuleIds: moduleIds.slice(0, row.modules),
    preCorrect: row.pre,
    postCorrect: row.post,
    preCompletedAt: row.pre == null ? null : at(row.day, hour),
    postCompletedAt: row.post == null ? null : at(row.day, hour + 2),
    susItems: row.sus ?? null,
    comments,
    susSubmittedAt: comments ? at(row.day, hour + 3) : null,
  };
}

function isWholeScore(value: number, questionCount: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= questionCount;
}

function assertCohort(records: readonly MockStudyRecord[], questionCount: number): void {
  const seen = new Set<string>();
  for (const record of records) {
    if (seen.has(record.participantId)) {
      throw new Error(`Duplicate mock participant ${record.participantId}.`);
    }
    seen.add(record.participantId);

    const unknownModule = record.completedModuleIds.some((id) => !moduleIds.includes(id));
    if (unknownModule) {
      throw new Error(`Unknown module on ${record.participantId}.`);
    }

    if (record.preCorrect == null) {
      if (record.preCompletedAt) {
        throw new Error(`${record.participantId} has a pre-test time and no score.`);
      }
    } else if (!isWholeScore(record.preCorrect, questionCount) || !record.preCompletedAt) {
      throw new Error(`${record.participantId} has an invalid pre-test score.`);
    }

    if (record.postCorrect == null) {
      if (record.postCompletedAt) {
        throw new Error(`${record.participantId} has a post-test time and no score.`);
      }
    } else if (!isWholeScore(record.postCorrect, questionCount) || !record.postCompletedAt) {
      throw new Error(`${record.participantId} has an invalid post-test score.`);
    }

    const hasItems = record.susItems != null;
    const hasComments = record.comments != null;
    const hasTime = record.susSubmittedAt != null;
    if (hasItems !== hasComments || hasItems !== hasTime) {
      throw new Error(`Incomplete SUS record for ${record.participantId}.`);
    }
    if (record.susItems && !isSusItems([...record.susItems])) {
      throw new Error(`SUS items for ${record.participantId} are not valid.`);
    }
  }
}

const questionCount = preAssessmentQuestions.length;
if (questionCount !== postAssessmentQuestions.length || questionCount !== 10) {
  throw new Error("Mock study records assume 10 pre questions and 10 post questions.");
}

/** Fixed class of 20 fictional participants for the admin overview and CSV exports. */
export const mockStudyRecords: readonly MockStudyRecord[] = rows.map(toRecord);

assertCohort(mockStudyRecords, questionCount);
