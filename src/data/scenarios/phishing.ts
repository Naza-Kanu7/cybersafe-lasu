import type { EmailSimulatorScenario } from "@/types/scenario";

export const phishingScenarios = [
  {
    id: "phishing-fees-invoice",
    moduleId: "phishing",
    type: "email-simulator",
    title: "School fees invoice",
    prompt:
      "A fees message has arrived. Mark each part that looks suspicious, then decide if the message is safe or phishing.",
    phishing: true,
    verdictExplanation:
      "This is a fake fees message. The sender is not a LASU address, the two-hour threat is there to rush you, and the link does not end at lasu.edu.ng.",
    message: {
      fromName: "LASU Bursary",
      fromAddress: "bursary@lasu-fees-pay.com",
      senderSuspicious: true,
      senderExplanation:
        "The display name says LASU Bursary, but the address ends with lasu-fees-pay.com. A university message uses an address that ends with lasu.edu.ng.",
      subject: "School fees invoice ready — pay today",
      displayTime: "Today, 8:42",
      wordings: [
        {
          id: "greeting",
          text: "Dear student",
          suspicious: false,
          explanation:
            "A greeting does not show who sent the message. The address and the link are the parts to check.",
        },
        {
          id: "portal-closes",
          text: "Your portal access closes in 2 hours",
          suspicious: true,
          explanation:
            "A short deadline is there to stop you checking the invoice on lasu.edu.ng yourself. A real due date can still be confirmed on the university site.",
        },
      ],
      links: [
        {
          id: "pay-now",
          label: "Open the student portal",
          url: "https://lasu.edu.ng.invoice-pay.com/login",
          suspicious: true,
          explanation:
            "The address starts with lasu.edu.ng and then continues into invoice-pay.com. The site that owns this link is invoice-pay.com, not lasu.edu.ng.",
        },
      ],
      attachments: [],
      segments: [
        { type: "wording", wordingId: "greeting" },
        {
          type: "text",
          text: ",\n\nYour school fees invoice for this session is ready. ",
        },
        { type: "wording", wordingId: "portal-closes" },
        { type: "text", text: " if the invoice is not paid.\n\n" },
        { type: "link", linkId: "pay-now" },
        { type: "text", text: "\n\nStudent accounts" },
      ],
    },
  },
  {
    id: "phishing-bursary-award",
    moduleId: "phishing",
    type: "email-simulator",
    title: "Bursary award letter",
    prompt:
      "An award message has arrived with a letter attached. Mark each part that looks suspicious, then decide if the message is safe or phishing.",
    phishing: true,
    verdictExplanation:
      "This is a scholarship scam. It asks for a fee, rushes you, and sends you away from LASU. The attached letter does not make the offer real.",
    message: {
      fromName: "LASU Scholarship Office",
      fromAddress: "awards@student-grant-ng.com",
      senderSuspicious: true,
      senderExplanation:
        "Scholarship Office is only the display name. student-grant-ng.com is not a LASU address. Confirm an award with the office, using a page or number you look up yourself.",
      subject: "You have been selected for a bursary award",
      displayTime: "Today, 11:05",
      wordings: [
        {
          id: "congrats",
          text: "Congratulations",
          suspicious: false,
          explanation:
            "A friendly opening is easy to copy. It does not show that an award exists.",
        },
        {
          id: "processing-fee",
          text: "A processing fee is required before the award can be released",
          suspicious: true,
          explanation:
            "A real award does not ask you to pay a fee before the money is released.",
        },
        {
          id: "three-hours",
          text: "Reply within 3 hours",
          suspicious: true,
          explanation:
            "A short deadline is meant to stop you checking with the scholarship office before you pay.",
        },
      ],
      links: [
        {
          id: "pay-fee",
          label: "pay the processing fee",
          url: "http://bursary-release.ng/claim",
          suspicious: true,
          explanation:
            "This link opens bursary-release.ng, not lasu.edu.ng, and it asks you to pay from the message. Leave it and check the offer with the scholarship office.",
        },
      ],
      attachments: [
        {
          id: "award-letter",
          fileName: "Award-Letter.pdf",
          suspicious: true,
          explanation:
            "A PDF in the message is not proof the award exists. An unexpected attachment can also carry a harmful file. Confirm the offer without opening it.",
        },
      ],
      segments: [
        { type: "wording", wordingId: "congrats" },
        { type: "text", text: ". You have been selected for a state bursary. " },
        { type: "wording", wordingId: "processing-fee" },
        { type: "text", text: ". " },
        { type: "wording", wordingId: "three-hours" },
        {
          type: "text",
          text: " or the award moves to the next candidate. Read the attached letter, then use the link below.\n\n",
        },
        { type: "link", linkId: "pay-fee" },
        { type: "text", text: "\n\nAwards desk" },
      ],
    },
  },
  {
    id: "phishing-portal-expiry",
    moduleId: "phishing",
    type: "email-simulator",
    title: "Portal password expiry",
    prompt:
      "A portal message asks you to confirm a password. Mark each part that looks suspicious, then decide if the message is safe or phishing.",
    phishing: true,
    verdictExplanation:
      "This is a phishing message. The sender only looks like LASU, the lockout threat is pressure, and the link is a password page on someone else's site.",
    message: {
      fromName: "LASU IT Support",
      fromAddress: "no-reply@lasu.edu.ng.login-secure.com",
      senderSuspicious: true,
      senderExplanation:
        "lasu.edu.ng appears in the middle of the address, then the domain continues as login-secure.com. The real ending is login-secure.com, so this mailbox is not the university.",
      subject: "Your portal password expires today",
      displayTime: "Today, 16:18",
      wordings: [
        {
          id: "new-device",
          text: "We noticed a sign-in from a new device.",
          suspicious: false,
          explanation:
            "A note about a new sign-in can appear in a real security message. On its own it is not a red flag. The sender and the link still have to match the university.",
        },
        {
          id: "lock-threat",
          text: "Confirm your password in the next 30 minutes or your admission record will be locked.",
          suspicious: true,
          explanation:
            "A threat that your admission will be locked in 30 minutes is pressure. Check a real deadline on lasu.edu.ng or with your department, without this link.",
        },
      ],
      links: [
        {
          id: "confirm-password",
          label: "Confirm your password",
          url: "https://login-secure.com/lasu/verify",
          suspicious: true,
          explanation:
            "The link opens login-secure.com, not lasu.edu.ng. A password page reached from this message can collect your login. Start from lasu.edu.ng if you want to check the account.",
        },
      ],
      attachments: [],
      segments: [
        { type: "text", text: "Hello,\n\n" },
        { type: "wording", wordingId: "new-device" },
        { type: "text", text: " " },
        { type: "wording", wordingId: "lock-threat" },
        { type: "text", text: "\n\n" },
        { type: "link", linkId: "confirm-password" },
        { type: "text", text: "\n\nDo not ignore this message.\n\nIT Support" },
      ],
    },
  },
] as const satisfies readonly EmailSimulatorScenario[];
