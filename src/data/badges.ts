import type { Badge } from "@/types/badge";

/**
 * Engagement badges. The local progress service awards these from lessons,
 * practice quizzes, finished modules, and the learning streak.
 */
export const badges = [
  {
    id: "first-lesson",
    title: "First Lesson",
    description: "You finished your first lesson.",
    rule: "first-lesson",
  },
  {
    id: "phishing-pro",
    title: "Phishing Pro",
    description: "You finished the Phishing module.",
    rule: "module-complete",
    moduleId: "phishing",
  },
  {
    id: "password-master",
    title: "Password Master",
    description: "You finished the Password hygiene module.",
    rule: "module-complete",
    moduleId: "password-hygiene",
  },
  {
    id: "perfect-quiz",
    title: "Perfect Quiz",
    description: "You scored 100% on a practice quiz.",
    rule: "perfect-quiz",
  },
  {
    id: "completed-all-modules",
    title: "Completed All Modules",
    description: "You finished every module.",
    rule: "all-modules",
  },
  {
    id: "streak-3",
    title: "3-day streak",
    description: "You finished a lesson or quiz on 3 days in a row.",
    rule: "streak",
    streakDays: 3,
  },
  {
    id: "streak-7",
    title: "7-day streak",
    description: "You finished a lesson or quiz on 7 days in a row.",
    rule: "streak",
    streakDays: 7,
  },
] as const satisfies readonly Badge[];
