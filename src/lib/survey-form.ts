import { z } from "zod";
import { surveyCommentMaxLength, surveyCopy, surveyOpenQuestions } from "@/data/survey";
import type { RecordSurveyInput } from "@/services/survey-service";
import type { SusItems, SusRating, SurveyComments } from "@/types/survey";

const ratingToken = {
  "1": 1,
  "2": 2,
  "3": 3,
  "4": 4,
  "5": 5,
} as const;

type RatingToken = keyof typeof ratingToken;

const ratingField = z.string();

export const surveyFormSchema = z
  .object({
    ratings: z.tuple([
      ratingField,
      ratingField,
      ratingField,
      ratingField,
      ratingField,
      ratingField,
      ratingField,
      ratingField,
      ratingField,
      ratingField,
    ]),
    useful: z.string(),
    difficult: z.string(),
    improve: z.string(),
  })
  .superRefine((value, ctx) => {
    value.ratings.forEach((rating, index) => {
      if (!isRatingToken(rating)) {
        ctx.addIssue({
          code: "custom",
          message: surveyCopy.ratingError,
          path: ["ratings", index],
        });
      }
    });

    for (const question of surveyOpenQuestions) {
      const answer = value[question.name].trim();
      if (answer.length === 0) {
        ctx.addIssue({
          code: "custom",
          message: surveyCopy.commentRequired,
          path: [question.name],
        });
        continue;
      }
      if (answer.length > surveyCommentMaxLength) {
        ctx.addIssue({
          code: "custom",
          message: surveyCopy.commentTooLong,
          path: [question.name],
        });
      }
    }
  });

export type SurveyFormValues = z.infer<typeof surveyFormSchema>;

export const emptySurveyFormValues: SurveyFormValues = {
  ratings: ["", "", "", "", "", "", "", "", "", ""],
  useful: "",
  difficult: "",
  improve: "",
};

function isRatingToken(value: string): value is RatingToken {
  return value === "1" || value === "2" || value === "3" || value === "4" || value === "5";
}

function toRating(value: string): SusRating {
  if (!isRatingToken(value)) {
    throw new Error("Survey ratings failed validation.");
  }

  return ratingToken[value];
}

/** Maps a schema-valid form onto the survey service input. The service scores it. */
export function toSurveyInput(values: SurveyFormValues): RecordSurveyInput {
  const items: SusItems = [
    toRating(values.ratings[0]),
    toRating(values.ratings[1]),
    toRating(values.ratings[2]),
    toRating(values.ratings[3]),
    toRating(values.ratings[4]),
    toRating(values.ratings[5]),
    toRating(values.ratings[6]),
    toRating(values.ratings[7]),
    toRating(values.ratings[8]),
    toRating(values.ratings[9]),
  ];

  const comments: SurveyComments = {
    useful: values.useful.trim(),
    difficult: values.difficult.trim(),
    improve: values.improve.trim(),
  };

  if (
    comments.useful.length === 0 ||
    comments.difficult.length === 0 ||
    comments.improve.length === 0 ||
    comments.useful.length > surveyCommentMaxLength ||
    comments.difficult.length > surveyCommentMaxLength ||
    comments.improve.length > surveyCommentMaxLength
  ) {
    throw new Error("Survey comments failed validation.");
  }

  return { items, comments };
}
