import { z } from "zod";
import { consentNotice } from "@/data/consent";
import {
  isFacultyLabel,
  isMainDevice,
  isPriorTrainingAnswer,
  isStudyLevel,
  profileFormCopy,
} from "@/data/participant-profile";
import type { ParticipationInput } from "@/services/assessment-service";

export const consentFormSchema = z
  .object({
    agreed: z.boolean(),
    level: z.string(),
    faculty: z.string(),
    priorTraining: z.string(),
    mainDevice: z.string(),
  })
  .superRefine((value, ctx) => {
    if (!value.agreed) {
      ctx.addIssue({
        code: "custom",
        message: profileFormCopy.agreeError,
        path: ["agreed"],
      });
    }
    if (!isStudyLevel(value.level)) {
      ctx.addIssue({
        code: "custom",
        message: profileFormCopy.levelError,
        path: ["level"],
      });
    }
    if (!isFacultyLabel(value.faculty)) {
      ctx.addIssue({
        code: "custom",
        message: profileFormCopy.facultyError,
        path: ["faculty"],
      });
    }
    if (!isPriorTrainingAnswer(value.priorTraining)) {
      ctx.addIssue({
        code: "custom",
        message: profileFormCopy.priorTrainingError,
        path: ["priorTraining"],
      });
    }
    if (!isMainDevice(value.mainDevice)) {
      ctx.addIssue({
        code: "custom",
        message: profileFormCopy.deviceError,
        path: ["mainDevice"],
      });
    }
  });

export type ConsentFormValues = z.infer<typeof consentFormSchema>;

/** Maps a schema-valid form onto the assessment service input. */
export function toParticipationInput(values: ConsentFormValues): ParticipationInput {
  if (
    !values.agreed ||
    !isStudyLevel(values.level) ||
    !isFacultyLabel(values.faculty) ||
    !isPriorTrainingAnswer(values.priorTraining) ||
    !isMainDevice(values.mainDevice)
  ) {
    throw new Error("Consent form values failed validation.");
  }

  return {
    noticeVersion: consentNotice.version,
    faculty: values.faculty,
    level: values.level,
    priorTraining: values.priorTraining === "yes",
    mainDevice: values.mainDevice,
  };
}
