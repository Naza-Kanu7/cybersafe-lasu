export const consentNotice = {
  version: "1",
  title: "Consent",
  intro:
    "Read this before the pre-assessment. You can take part only after you agree.",
  sections: [
    {
      id: "purpose",
      title: "Purpose of the study",
      paragraphs: [
        "CyberSafe LASU is a study of whether a short, self-paced training changes what Lagos State University students know about cybersecurity.",
        "You will be asked to take a quiz before the modules and the same kind of quiz after them, then a short survey about how easy the training was to use.",
      ],
    },
    {
      id: "data",
      title: "What is collected",
      paragraphs: [
        "This form asks for your level, faculty, whether you have had cybersecurity training before, and the device you use most.",
        "The app also saves your quiz answers, which parts of the modules you finish, and your survey ratings.",
        "It does not ask for your name, matric number, email address, or phone number.",
      ],
    },
    {
      id: "voluntary",
      title: "Taking part is voluntary",
      paragraphs: [
        "You do not have to take part, and you can stop at any time.",
        "This training is not a course requirement. Your answers are not a grade.",
      ],
    },
    {
      id: "anonymity",
      title: "Anonymity",
      paragraphs: [
        "Your answers are saved on this device with an anonymous id. That id is not your name.",
        "Do not type your name, matric number, or a password into any answer.",
      ],
    },
  ],
  agreeLabel:
    "I agree to take part, and for my anonymous answers to be used in this study.",
  recordedTitle: "You have already agreed",
  recordedBody:
    "Your consent and profile are saved on this device. They are stored with an anonymous id, not your name.",
  continueLabel: "Continue to the pre-assessment",
  loadingLabel: "Loading your consent",
} as const;

export const preAssessmentIntro = {
  title: "Pre-assessment",
  description:
    "A short quiz on what you already know, taken after you give consent.",
  body: "Your consent is saved on this device. This quiz is for the study, not a course grade. You can take it once.",
  completedBody: "You have completed the pre-assessment. It can only be taken once.",
  savedNote: "This result is saved. The pre-assessment can only be taken once.",
  checkingLabel: "Checking your consent",
} as const;

export const postAssessmentIntro = {
  title: "Post-assessment",
  description:
    "A short quiz after the modules, compared with your pre-assessment.",
  body: "The questions cover the same topics as the pre-assessment, with different wording. This quiz is for the study, not a course grade.",
  noPreComparison:
    "There is no pre-assessment saved on this device, so these scores cannot be compared.",
  retakeLabel: "Retake post-assessment",
} as const;
