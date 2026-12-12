export function lessonMeta(lessonCount: number, estimatedMinutes: number): string {
  const lessons = lessonCount === 1 ? "1 lesson" : `${lessonCount} lessons`;
  return `${lessons} · about ${estimatedMinutes} min`;
}
