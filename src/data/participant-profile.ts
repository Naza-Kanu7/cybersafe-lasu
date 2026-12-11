import type { MainDevice, StudyLevel } from "@/types/participant";

export const studyLevelOptions = [
  { value: "100", label: "100 level" },
  { value: "200", label: "200 level" },
  { value: "300", label: "300 level" },
  { value: "400", label: "400 level" },
  { value: "500", label: "500 level" },
  { value: "postgraduate", label: "Postgraduate" },
] as const satisfies readonly { value: StudyLevel; label: string }[];

export const facultyOptions = [
  { value: "allied-health-sciences", label: "Faculty of Allied Health Sciences" },
  { value: "arts", label: "Faculty of Arts" },
  { value: "basic-medical-sciences", label: "Faculty of Basic Medical Sciences" },
  { value: "clinical-sciences", label: "Faculty of Clinical Sciences" },
  { value: "communication", label: "Faculty of Communication and Media Studies" },
  { value: "computing", label: "Faculty of Computing and Information Technology" },
  { value: "dentistry", label: "Faculty of Dentistry" },
  { value: "education", label: "Faculty of Education" },
  { value: "engineering", label: "Faculty of Engineering" },
  { value: "environmental-sciences", label: "Faculty of Environmental Sciences" },
  { value: "law", label: "Faculty of Law" },
  { value: "management-sciences", label: "Faculty of Management Sciences" },
  { value: "science", label: "Faculty of Science" },
  { value: "social-sciences", label: "Faculty of Social Sciences" },
  { value: "agriculture", label: "School of Agriculture" },
  {
    value: "library",
    label: "School of Library, Archival and Information Science",
  },
  { value: "transport", label: "School of Transport and Logistics" },
  { value: "other", label: "Other" },
] as const;

export const priorTrainingOptions = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
] as const;

export const mainDeviceOptions = [
  { value: "phone", label: "Phone" },
  { value: "tablet", label: "Tablet" },
  { value: "laptop", label: "Laptop" },
  { value: "desktop", label: "Desktop computer" },
] as const satisfies readonly { value: MainDevice; label: string }[];

export type FacultyLabel = (typeof facultyOptions)[number]["label"];
export type PriorTrainingAnswer = (typeof priorTrainingOptions)[number]["value"];

export const profileFormCopy = {
  sectionTitle: "About you",
  sectionIntro: "This is saved with your anonymous id. It is not your name.",
  levelLabel: "Level",
  levelPlaceholder: "Select your level",
  levelError: "Select your level.",
  facultyLabel: "Faculty",
  facultyPlaceholder: "Select your faculty",
  facultyError: "Select your faculty.",
  priorTrainingLabel: "Have you taken cybersecurity training before?",
  priorTrainingError: "Select yes or no.",
  deviceLabel: "Main device",
  deviceHint: "The device you use most for schoolwork.",
  deviceError: "Select the device you use most.",
  agreeError: "Tick the agreement box before you continue.",
  submit: "Save and continue",
  saving: "Saving",
  saveError: "Your answers could not be saved in this browser. Try again.",
} as const;

export function isStudyLevel(value: string): value is StudyLevel {
  return studyLevelOptions.some((option) => option.value === value);
}

export function isFacultyLabel(value: string): value is FacultyLabel {
  return facultyOptions.some((option) => option.label === value);
}

export function isPriorTrainingAnswer(value: string): value is PriorTrainingAnswer {
  return priorTrainingOptions.some((option) => option.value === value);
}

export function isMainDevice(value: string): value is MainDevice {
  return mainDeviceOptions.some((option) => option.value === value);
}
