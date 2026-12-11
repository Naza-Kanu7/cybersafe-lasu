/** Award definition. Earned time is stored on progress, not here. */
type BadgeBase = {
  id: string;
  title: string;
  description: string;
};

export type Badge =
  | (BadgeBase & {
      rule: "first-lesson" | "perfect-quiz" | "all-modules";
    })
  | (BadgeBase & {
      rule: "module-complete";
      moduleId: string;
    })
  | (BadgeBase & {
      rule: "streak";
      /** Consecutive learning days required. */
      streakDays: number;
    });
