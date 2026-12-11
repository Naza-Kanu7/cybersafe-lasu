import type {
  GlossaryEntry,
  PrivacySection,
  ReportAuthority,
  ScamStep,
} from "@/types/resources";

export const resourcesSection = {
  glossary: { id: "glossary", label: "Glossary" },
  scammed: { id: "scammed", label: "If you've been scammed" },
  report: { id: "report", label: "Report it" },
  privacy: { id: "privacy", label: "Privacy notice" },
} as const;

export const resourcesSectionList = [
  resourcesSection.glossary,
  resourcesSection.scammed,
  resourcesSection.report,
  resourcesSection.privacy,
] as const;

/** Footer target for the privacy notice on this page. */
export const resourcesPrivacyHref = `/resources#${resourcesSection.privacy.id}`;

/** Shown on every contact line that still needs checking. */
export const unverifiedContactLabel = "Placeholder — verify before use";

export const resourcesContent = {
  title: "Resources",
  description:
    "Glossary, what to do after a scam, where to report it, and the CyberSafe LASU privacy notice.",
  intro:
    "Short notes you can use during the modules or after a suspicious message. Terms match the lessons. Phone numbers, emails, and office locations on this page are placeholders until they are checked.",
} as const;

export const glossaryIntro =
  "These are the words the modules use. Each line says which module it comes from.";

export const glossaryEntries = [
  {
    id: "apk",
    term: "APK",
    definition:
      "An Android app file. A 'free' AI tool shared as a file in WhatsApp or Telegram can be built to collect your login. Install apps from the company's own site or the official store.",
    modules: ["Safe AI usage"],
  },
  {
    id: "authenticator-app",
    term: "Authenticator app",
    definition:
      "An app that creates a login code on your phone. Prefer it to a code by SMS. An SMS code can be taken if someone moves your phone number onto their SIM.",
    modules: ["Password hygiene"],
  },
  {
    id: "bvn",
    term: "Bank Verification Number (BVN)",
    definition:
      "The 11-digit number that links your bank accounts to you. It does not prove you are a student, and a chat is the wrong place to send it. With your name, phone number, and BVN, a stranger can try to open an account or take a loan in your name.",
    modules: [
      "Phishing",
      "Password hygiene",
      "Safe AI usage",
      "Social engineering",
      "Spot an AI scam",
    ],
  },
  {
    id: "breach",
    term: "Breach",
    definition:
      "A leak of passwords or other account details from a service. If a service says your password appeared in a breach, change it there and on every account where you reused it.",
    modules: ["Password hygiene"],
  },
  {
    id: "browser-extension",
    term: "Browser extension",
    definition:
      "A small program added to your browser. One that can read and change every website can see your student portal after you sign in. Read what it wants to open before you allow it.",
    modules: ["Safe AI usage"],
  },
  {
    id: "chatbot",
    term: "Chatbot",
    definition:
      "An AI chat you type into. That text can be stored or reviewed. Leave out passwords, one-time codes, card numbers, your BVN or NIN, and another student's records.",
    modules: ["Safe AI usage"],
  },
  {
    id: "deepfake",
    term: "Deepfake",
    definition:
      "Audio or video made to imitate a real person. A voice note can sound like a lecturer or a relative after someone uses a short public clip. Call them on a number already saved in your phone before you pay or send a code.",
    modules: ["Spot an AI scam"],
  },
  {
    id: "display-name",
    term: "Display name",
    definition:
      "The name shown on an email or a chat. It can say 'LASU Bursary' while the address belongs to someone else. On WhatsApp, the name and the photo are chosen by whoever holds that number.",
    modules: ["Phishing"],
  },
  {
    id: "domain",
    term: "Domain",
    definition:
      "The site name in a web or email address. A message can use a university logo while the domain is a personal mailbox or an unrelated site. Read it character by character.",
    modules: ["Phishing"],
  },
  {
    id: "lookalike-address",
    term: "Lookalike address",
    definition:
      "A web address copied from a real one. It may start with lasu.edu.ng, or hide those letters in the middle, and still be a different site. A real LASU page ends with lasu.edu.ng. Type that address yourself.",
    modules: ["Phishing"],
  },
  {
    id: "nin",
    term: "National Identification Number (NIN)",
    definition:
      "The number on your national ID. Treat it like your BVN: leave it out of a chatbot, and do not send it in a chat.",
    modules: ["Password hygiene", "Safe AI usage"],
  },
  {
    id: "otp",
    term: "One-time password (OTP)",
    definition:
      "A short code, also called a one-time code, sent to check that the person signing in has your phone or authenticator app. It works for a few minutes. Anyone you read it to can enter the account while it still works.",
    modules: ["Phishing", "Password hygiene", "Social engineering", "Spot an AI scam"],
  },
  {
    id: "passphrase",
    term: "Passphrase",
    definition:
      "Four or more unrelated words you choose at random, used as a password. A long set of words is harder to guess than a short name with a year and a symbol. Use a different passphrase for each important account.",
    modules: ["Password hygiene"],
  },
  {
    id: "password-manager",
    term: "Password manager",
    definition:
      "An app that stores your passphrases. You remember one master passphrase. The manager stores the rest, so you do not reuse one password on the portal, your email, and your bank.",
    modules: ["Password hygiene"],
  },
  {
    id: "pin",
    term: "Personal Identification Number (PIN)",
    definition:
      "The secret number for your bank card. Leave a page that asks for your card PIN before it shows an invoice you recognise.",
    modules: ["Phishing", "Password hygiene"],
  },
  {
    id: "phishing",
    term: "Phishing",
    definition:
      "A message that pretends to come from a school, a bank, or another service you trust, so you will open a link, sign in, or pay the wrong account. It may arrive by email, SMS, or a class WhatsApp group.",
    modules: ["Phishing"],
  },
  {
    id: "sim-swap",
    term: "SIM swap",
    definition:
      "When someone moves your phone number onto a SIM they control. SMS codes can then reach them. That is one reason to prefer an authenticator app when a bank or portal offers one.",
    modules: ["Password hygiene"],
  },
  {
    id: "social-engineering",
    term: "Social engineering",
    definition:
      "A trick aimed at a person. The message may contain no strange link. It uses trust, fear, or hurry so you will pay, share a code, or skip the check you would normally make.",
    modules: ["Social engineering"],
  },
] as const satisfies readonly GlossaryEntry[];

export const scamTitle = "What to do if you've been scammed";

export const scamIntro =
  "Use this if you have already paid, signed in from a chat, or sent a code or an ID. Work through the steps in order. Your bank's own app is the first real contact. The offices further down are listed with placeholders until their details are checked.";

export const scamSteps = [
  {
    id: "stop",
    title: "Stop in the chat",
    body: "Leave without sending more money, another code, or a photo of your ID. If someone is on the phone waiting for a code, hang up. Call people back only on a number you already had saved.",
  },
  {
    id: "record",
    title: "Save the record",
    body: "Screenshot the chat, the account number, the account name, the amount, and the bank alert before you delete anything. Write down the date, the time, and the phone number that contacted you. You will need these for your bank and for any report.",
  },
  {
    id: "bank",
    title: "Tell your bank the same day",
    body: "If you transferred money, or you shared a card PIN, a bank OTP, or your BVN, open your bank's own app or go to a branch. Ask them to recall or flag the transfer. Use the phone number inside the app or on your card. Keep the reference they give you.",
  },
  {
    id: "lock",
    title: "Change what you exposed",
    body: "If you typed a password or read out an OTP, open the real site yourself and change that password. Sign out other sessions if the service lists them. When that password was also your email password, change the email password first, then the others you reused. Remove any app or browser extension you installed from the message.",
  },
  {
    id: "warn",
    title: "Warn your class",
    body: "Tell your course rep in one line so the same message is not forwarded. In WhatsApp, report the chat, then block the number.",
  },
  {
    id: "report",
    title: "Report it outside the chat",
    body: "Tell LASU ICT if the message used the university, the portal, student email, campus Wi-Fi, or a fake lecturer. Report the fraud to the police or the EFCC, and take your bank reference with you. Use a number you looked up yourself. The contacts below are placeholders.",
  },
] as const satisfies readonly ScamStep[];

export const reportTitle = "How to report it";

export const reportIntro =
  "Report a message that used LASU, your money, or your identity. Each phone number, email, office, and web page below is a placeholder for a detail that still has to be checked.";

export const reportWarning =
  "Placeholder — verify before use. None of these contacts is confirmed. Replace each one, or remove it, before students are asked to rely on this page. Ignore any phone number written inside the scam message.";

export const reportAuthorities = [
  {
    id: "lasu-ict",
    name: "LASU ICT",
    when: "The message used the university, the student portal, a student email, campus Wi-Fi, or someone claiming to be a lecturer or the ICT desk.",
    guidance:
      "Take your screenshots. Say whether you paid, signed in, or shared a code, and ask them to warn other students if the same message is going round.",
    contacts: [
      {
        id: "lasu-ict-office",
        label: "Office",
        prompt: "Office name and campus location",
      },
      {
        id: "lasu-ict-phone",
        label: "Phone",
        prompt: "Help desk phone number",
      },
      {
        id: "lasu-ict-email",
        label: "Email",
        prompt: "Help desk email address",
      },
      {
        id: "lasu-ict-hours",
        label: "Hours",
        prompt: "Days and times the desk is open",
      },
    ],
  },
  {
    id: "your-bank",
    name: "Your bank",
    when: "You sent money, a card PIN, a bank OTP, or your BVN.",
    guidance:
      "Contact the bank the same day. The number to use is the one in your bank's app, on the back of your card, or at a branch. This page does not list bank numbers, because each bank publishes its own.",
    contacts: [
      {
        id: "bank-number",
        label: "Fraud desk",
        prompt: "The number printed in your own bank app or on your card",
      },
    ],
  },
  {
    id: "efcc",
    name: "Economic and Financial Crimes Commission (EFCC)",
    when: "You lost money to a scam, including a fake school fee, scholarship, or internship payment.",
    guidance:
      "Report after you have spoken to your bank. Keep the bank's reference, the account you paid, and the screenshots.",
    contacts: [
      {
        id: "efcc-web",
        label: "Website",
        prompt: "Official EFCC page for reporting fraud",
      },
      {
        id: "efcc-phone",
        label: "Phone",
        prompt: "Phone number published by the EFCC",
      },
      {
        id: "efcc-email",
        label: "Email",
        prompt: "Email address published by the EFCC",
      },
    ],
  },
  {
    id: "npf",
    name: "Nigeria Police Force",
    when: "You want a police report, the scam included a threat, or your bank asks for a report.",
    guidance:
      "You can start at the police division nearest you, or at the Nigeria Police Force National Cybercrime Centre. Ask what to bring. Take your screenshots and the bank alert.",
    contacts: [
      {
        id: "npf-unit",
        label: "Unit",
        prompt: "Name of the unit or station students should use",
      },
      {
        id: "npf-phone",
        label: "Phone",
        prompt: "Phone number published by that unit",
      },
      {
        id: "npf-email",
        label: "Email",
        prompt: "Email address published by that unit",
      },
    ],
  },
  {
    id: "mobile-network",
    name: "Your mobile network",
    when: "You think your phone number was moved to another SIM, or scam texts keep arriving after you blocked the sender.",
    guidance:
      "Use the number on your network's own app, website, or SIM pack. Ask them to check whether your line was swapped. If they do not resolve it, the Nigerian Communications Commission is the next office.",
    contacts: [
      {
        id: "network-support",
        label: "Your network",
        prompt: "Customer-care number or short code from your own network",
      },
      {
        id: "ncc",
        label: "Nigerian Communications Commission",
        prompt: "Phone number or official page published by the NCC",
      },
    ],
  },
  {
    id: "nimc",
    name: "National Identity Management Commission (NIMC)",
    when: "You sent your NIN, or a photo of your national ID, and you are worried it is being misused.",
    guidance:
      "Tell your bank as well. An account opened in your name is a problem for the bank and for the identity office.",
    contacts: [
      {
        id: "nimc-phone",
        label: "Phone",
        prompt: "Phone number published by NIMC",
      },
      {
        id: "nimc-web",
        label: "Website",
        prompt: "Official NIMC page for a misused NIN",
      },
    ],
  },
] as const satisfies readonly ReportAuthority[];

export const privacyNotice = {
  version: "1",
  intro:
    "This notice describes what CyberSafe LASU stores in this version of the app. The consent page, shown before the pre-assessment, is the agreement for the study.",
  sections: [
    {
      id: "training",
      title: "What this training is",
      paragraphs: [
        "CyberSafe LASU is a self-paced cybersecurity training for Lagos State University students, and a study of whether that training changes what students know.",
        "It is not a course grade, and it does not ask you to pay a fee.",
      ],
    },
    {
      id: "browser",
      title: "What stays in this browser",
      paragraphs: [
        "If you continue as a guest, your progress, quiz answers, consent, and survey answers stay in this browser. They are saved with an anonymous id.",
        "Clearing this site's data in the browser removes them. In this version they are not sent to a server.",
      ],
    },
    {
      id: "account",
      title: "If you create an account",
      paragraphs: [
        "Registration asks for your full name, your LASU email, your matric number, and a password. Those details, and any progress already in this browser, are saved in this browser for now.",
        "A later version may store an account on a university server. This notice will be updated before that happens.",
      ],
    },
    {
      id: "study",
      title: "What the study records",
      paragraphs: [
        "Before the pre-assessment, the app asks for your level, faculty, whether you have had cybersecurity training before, and the device you use most.",
        "It also saves which parts of the modules you finish, your quiz answers, and your survey ratings.",
        "Leave your name, matric number, and passwords out of quiz and survey answers.",
      ],
    },
    {
      id: "limits",
      title: "What this app does not collect",
      paragraphs: [
        "The training does not ask for your BVN, NIN, card number, or bank details.",
        "It does not sell data. A report you make to a bank, to LASU ICT, or to the police happens outside this app, under that office's own notice.",
      ],
    },
  ] as const satisfies readonly PrivacySection[],
  contactTitle: "Questions about this notice",
  contactBody:
    "The study contact is not filled in yet. Use it only after the name and email below have been checked.",
  contacts: [
    {
      id: "study-name",
      label: "Name",
      prompt: "Name of the researcher or supervisor",
    },
    {
      id: "study-email",
      label: "Email",
      prompt: "Email address for questions about this notice",
    },
  ],
} as const;
