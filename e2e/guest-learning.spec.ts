import { expect, test, type Page } from "@playwright/test";
import { modules } from "../src/data/modules";
import { phishingPracticeQuestions } from "../src/data/questions/phishing";

const lessonTitle = "Fake school-fees links";
const completedSteps = 2;

test("guest starts a module, passes a quiz, and sees dashboard progress", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Continue as Guest" }).click();
  await expect(page).toHaveURL(/\/modules$/);
  await expect(page.getByRole("heading", { level: 1, name: "Modules" })).toBeVisible();

  await page.getByRole("link", { name: /Phishing/ }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Phishing" })).toBeVisible();

  await page.getByRole("link", { name: new RegExp(lessonTitle) }).click();
  await expect(page.getByRole("heading", { level: 1, name: lessonTitle })).toBeVisible();
  await page.getByRole("button", { name: "Mark complete" }).click();
  await expect(page.getByRole("status")).toHaveText("Lesson complete");

  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Phishing" }).click();
  await page.getByRole("link", { name: /Practice quiz/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Practice quiz" })).toBeVisible();

  for (const question of phishingPracticeQuestions) {
    await answerCorrectly(page, question.prompt, correctOptionText(question));
  }

  const questionCount = phishingPracticeQuestions.length;
  await expect(page.getByRole("heading", { name: `${questionCount} of ${questionCount} correct` })).toBeVisible();
  await expect(page.getByText("You answered every question correctly.")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Result saved on this device.");

  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();

  const lessonCount = modules.reduce((sum, courseModule) => sum + courseModule.lessons.length, 0);
  const totalSteps = lessonCount + modules.length * 2;
  const percentage = Math.round((completedSteps / totalSteps) * 100);
  const phishing = modules.find((courseModule) => courseModule.id === "phishing");
  const phishingSteps = (phishing?.lessons.length ?? 0) + 2;

  await expect(page.getByRole("link", { name: `Phishing · ${lessonTitle}` })).toBeVisible();
  await expect(page.getByRole("link", { name: `Phishing · Quiz · ${questionCount} of ${questionCount}` })).toBeVisible();

  const course = page.getByRole("progressbar", { name: "Course progress" });
  await expect(course).toHaveAttribute("aria-valuenow", String(percentage));
  await expect(course).toHaveAttribute("aria-valuetext", `${completedSteps} of ${totalSteps} steps`);

  const phishingCard = page.getByRole("link", { name: /In progress Module 1/ });
  await expect(phishingCard).toContainText("In progress");
  await expect(phishingCard.getByRole("progressbar", { name: "Progress" })).toHaveAttribute(
    "aria-valuetext",
    `${completedSteps} of ${phishingSteps} steps`,
  );
});

function correctOptionText(question: (typeof phishingPracticeQuestions)[number]): string {
  const correct = question.options.find((option) => option.id === question.correctOptionId);
  if (!correct) {
    throw new Error(`Question ${question.id} has no correct option.`);
  }
  return correct.text;
}

async function answerCorrectly(page: Page, prompt: string, answer: string): Promise<void> {
  await expect(page.getByRole("heading", { level: 2, name: prompt })).toBeVisible();
  await page.getByRole("radio", { name: answer, exact: true }).locator("xpath=..").click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toContainText("Correct");
  await page.getByRole("button", { name: "Next", exact: true }).click();
}
