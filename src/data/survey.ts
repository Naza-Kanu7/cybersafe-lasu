import type { SurveyCommentKey, SusRating } from "@/types/survey";

/** Stored comments are capped so a response stays a short note. */
export const surveyCommentMaxLength = 1000;

export const susScalePoints = [
  { value: 1, label: "Strongly disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neither agree nor disagree" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly agree" },
] as const satisfies readonly { value: SusRating; label: string }[];

/**
 * Standard System Usability Scale, in Brooke's order.
 * Odd and even positions are scored differently, so this order must stay fixed.
 */
export const susItemTexts = [
  "I think that I would like to use this system frequently.",
  "I found the system unnecessarily complex.",
  "I thought the system was easy to use.",
  "I think that I would need the support of a technical person to be able to use this system.",
  "I found the various functions in this system were well integrated.",
  "I thought there was too much inconsistency in this system.",
  "I would imagine that most people would learn to use this system very quickly.",
  "I found the system very cumbersome to use.",
  "I felt very confident using the system.",
  "I needed to learn a lot of things before I could get going with this system.",
] as const satisfies readonly [string, string, string, string, string, string, string, string, string, string];

export const surveyOpenQuestions = [
  {
    name: "useful",
    label: "What did you find most useful about this training?",
  },
  {
    name: "difficult",
    label: "What was difficult or confusing?",
  },
  {
    name: "improve",
    label: "What would you change?",
  },
] as const satisfies readonly { name: SurveyCommentKey; label: string }[];

export const surveyCopy = {
  title: "Feedback",
  description: "Ten usability ratings and three short questions about CyberSafe LASU.",
  intro:
    "There are no right answers. Rate each statement from strongly disagree to strongly agree. Your answers are not a grade.",
  scaleTitle: "System Usability Scale",
  scaleIntro: "For each statement, choose one number from 1 to 5.",
  lowLabel: "Strongly disagree",
  highLabel: "Strongly agree",
  commentsTitle: "In your own words",
  commentsIntro:
    "Answer each one. A sentence is enough. Do not include your name, matric number, or email.",
  ratingError: "Choose a rating from 1 to 5.",
  commentRequired: "Write a short answer.",
  commentTooLong: "Use 1,000 characters or fewer.",
  submit: "Submit feedback",
  saving: "Saving",
  saveError: "Your feedback could not be saved. Try again.",
  loadError: "Your feedback could not be loaded. Refresh the page and try again.",
  loading: "Loading your feedback",
  actionLabel: "Give feedback",
  promptLink: "Rate how easy this training was to use",
  thanksTitle: "Thank you",
  thanksBody:
    "Your feedback is saved on this device. It is stored with an anonymous id, and it is not a grade.",
  savedTitle: "Feedback received",
  savedBody:
    "You have already sent feedback. It stays on this device with your anonymous id.",
  scoreLabel: "Usability score",
  scoreNote: "This score is calculated from the 10 ratings. It is not a grade.",
  scoreOutOf: "out of 100",
  dashboard: "Back to dashboard",
  certificate: "View certificate",
} as const;
