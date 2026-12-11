import type { ModuleIcon, ModuleKind } from "@/types/module";
import type { QuestionDifficulty, QuestionType } from "@/types/question";
import type { Scenario } from "@/types/scenario";

export const adminCopy = {
  title: "Admin",
  intro:
    "Completion, pre and post scores, and the SUS average for a mock cohort. Exports use these same records.",
  overview: "Overview",
  questions: "Questions",
  questionsIntro:
    "Practice, pre-assessment, and post-assessment questions. Edits are saved in this browser and do not change the quizzes students see.",
  modules: "Modules",
  modulesIntro:
    "Course modules, their order, and the short text on each card. Lessons and scenarios have their own screens. Edits are saved in this browser and do not change the course students see.",
  lessons: "Lessons",
  lessonsIntro:
    "Lesson text for one module. Write Markdown, and use the preview to check headings and lists. Edits are saved in this browser and do not change the course students see.",
  scenarios: "Scenarios",
  scenariosIntro:
    "Scenario JSON for one module. It is checked against the scenario types before it is saved. Edits are saved in this browser and do not change the course students see.",
  checking: "Checking your session",
  deniedTitle: "Administrators only",
  deniedBody: "This area is limited to accounts with the admin role.",
  deniedHome: "Back to dashboard",
  loadingOverview: "Loading the overview",
  loadingQuestions: "Loading questions",
  loadingModules: "Loading modules",
  loadingLessons: "Loading lessons",
  loadingScenarios: "Loading scenarios",
  loadingCharts: "Loading charts",
  participants: "Participants",
  participantsDetail: "In the mock cohort",
  courseCompletion: "Finished all modules",
  preAverage: "Average pre score",
  postAverage: "Average post score",
  susAverage: "Average SUS score",
  gain: "Average gain",
  gainDetail: "Post average minus pre average, in percentage points",
  notAvailable: "Not available",
  ofParticipants: "participants",
  responses: "responses, out of 100",
  completionTitle: "Completion rates",
  completionIntro: "Share of the cohort who completed each step and each module.",
  milestonesTitle: "Study steps",
  modulesTitle: "Modules",
  scoresTitle: "Pre and post scores",
  scoresIntro: "Mean percentage on the pre-assessment and the post-assessment.",
  susTitle: "SUS scores",
  susIntro: "Responses under 68, from 68 to 80, and over 80.",
  exportTitle: "Export",
  exportIntro: "Download the mock assessment results or SUS responses as a CSV file.",
  exportAssessments: "Export assessment results",
  exportSurvey: "Export SUS data",
  exporting: "Preparing the file",
  exportError: "The file could not be prepared. Try again.",
  addQuestion: "Add question",
  editQuestion: "Edit question",
  saveQuestion: "Save question",
  savingQuestion: "Saving question",
  cancel: "Cancel",
  saved: "Question saved.",
  deleted: "Question deleted.",
  addModule: "Add module",
  editModule: "Edit module",
  saveModule: "Save module",
  savingModule: "Saving module",
  moduleSaved: "Module saved.",
  moduleDeleted: "Module deleted.",
  deleteModuleAsk: "Delete this module? Its lessons and scenarios are removed from this admin list too.",
  addLesson: "Add lesson",
  editLesson: "Edit lesson",
  saveLesson: "Save lesson",
  savingLesson: "Saving lesson",
  lessonSaved: "Lesson saved.",
  lessonDeleted: "Lesson deleted.",
  deleteLessonAsk: "Delete this lesson?",
  addScenario: "Add scenario",
  editScenario: "Edit scenario",
  saveScenario: "Save scenario",
  savingScenario: "Saving scenario",
  scenarioSaved: "Scenario saved.",
  scenarioDeleted: "Scenario deleted.",
  deleteScenarioAsk: "Delete this scenario?",
  noModules: "Add a module before you add lessons or scenarios.",
  noModulesLink: "Go to modules",
  emptyModules: "No modules yet. Add one to start the list.",
  emptyLessons: "No lessons in this module yet.",
  emptyScenarios: "No scenarios in this module yet.",
  positionLabel: "Position",
  minutesLabel: "Minutes",
  lessonCount: "Lessons",
  idLabel: "Id",
  idHint: "Lowercase words separated by hyphens. It cannot be changed after you save.",
  idLockedHint: "This id cannot be changed.",
  titleLabel: "Title",
  descriptionLabel: "Description",
  descriptionHint: "One or two sentences for the module card.",
  kindLabel: "Kind",
  iconLabel: "Icon",
  labelLabel: "Label",
  labelHint: "Short text on the module card, such as Module 1.",
  orderHint: "Position in the course, from 1 to 99.",
  lessonOrderHint: "Position in this module, from 1 to 99.",
  minutesHint: "How long a learner should expect to spend, from 1 to 90.",
  moduleTitleHint: "The title on the module card.",
  lessonTitleHint: "The lesson title learners see.",
  lessonBodyLabel: "Lesson text",
  lessonBodyHint: "Markdown. Leave a blank line between paragraphs. Use ## for a heading, - for a list, or 1. for a numbered list.",
  lessonPreview: "Preview",
  lessonPreviewEmpty: "The preview appears as you write.",
  scenarioModuleHint: "moduleId in the JSON must be",
  scenarioJsonLabel: "Scenario JSON",
  scenarioJsonHint:
    "One scenario object. Include id, moduleId, type, title, and prompt, plus the fields for that type. Each wording and link in an email needs a matching segment.",
  scenarioTemplateLabel: "Template",
  scenarioTemplateHint: "Replaces the JSON in the editor. Change the id before you save another scenario of the same kind.",
  scenarioUseTemplate: "Use this template",
  scenarioProblems: "This JSON does not match a scenario yet.",
  scenarioValid: "This JSON matches the type:",
  openLessons: "Lessons",
  openScenarios: "Scenarios",
  deleteAsk: "Delete this question?",
  delete: "Delete",
  confirmDelete: "Confirm delete",
  edit: "Edit",
  filterType: "Type",
  filterModule: "Module",
  filterAllTypes: "All types",
  filterAllModules: "All modules",
  emptyFilter: "No questions match this filter.",
  emptyList: "No questions yet. Add one to start the list.",
  typeLabel: "Type",
  moduleLabel: "Module",
  difficultyLabel: "Difficulty",
  promptLabel: "Question",
  promptHint: "The stem the learner reads.",
  optionsLegend: "Options",
  optionsHint: "Enter four answers and mark the correct one.",
  explanationLabel: "Explanation",
  explanationHint: "Shown after the learner answers.",
  stemLabel: "Stem id",
  stemHint: "Shared by the pre and post copies of one item. Lowercase words separated by hyphens.",
  actionsColumn: "Actions",
  scrollHint: "On a small screen, scroll the table sideways.",
  demoSummary: "Demonstration admin account",
  demoBody:
    "This account is created in this browser so you can open the admin area. It is not a student account.",
  demoEmail: "Email",
  demoPassword: "Password",
} as const;

export const adminSectionLinks = [
  { href: "/admin", label: adminCopy.overview, exact: true },
  { href: "/admin/modules", label: adminCopy.modules, exact: false },
  { href: "/admin/lessons", label: adminCopy.lessons, exact: false },
  { href: "/admin/scenarios", label: adminCopy.scenarios, exact: false },
  { href: "/admin/questions", label: adminCopy.questions, exact: false },
] as const;

export const questionTypeLabels: Record<QuestionType, string> = {
  practice: "Practice",
  pre: "Pre-assessment",
  post: "Post-assessment",
};

export const difficultyLabels: Record<QuestionDifficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

export const moduleKindLabels: Record<ModuleKind, string> = {
  core: "Core",
  mini: "Mini",
};

export const moduleIconLabels: Record<ModuleIcon, string> = {
  mail: "Mail",
  key: "Key",
  shield: "Shield",
  lock: "Lock",
  bot: "Bot",
};

export const scenarioTypeLabels: Record<Scenario["type"], string> = {
  "email-simulator": "Email simulation",
  "password-builder": "Password builder",
  "paste-decision": "Paste decision",
  "chat-sim": "Chat simulation",
  "scam-cards": "Scam cards",
};

/**
 * Local demonstration account. The auth service adds it to this browser's mock user list.
 * The password meets the same rules as a student password.
 */
export const demoAdminAccount = {
  name: "Training Admin",
  email: "cybersafe.admin@lasu.edu.ng",
  matricNumber: "90000001",
  password: "Harbour-Cedar-91",
} as const;

export const assessmentExportFilename = "cybersafe-lasu-assessment-results.csv";
export const surveyExportFilename = "cybersafe-lasu-sus-responses.csv";
