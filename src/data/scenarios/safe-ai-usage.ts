import type { PasteDecisionScenario } from "@/types/scenario";

/** Practice snippets for Safe AI usage. Names and numbers are fictional. */
export const safeAiUsageScenarios = [
  {
    id: "safe-ai-usage-should-i-paste",
    moduleId: "safe-ai-usage",
    type: "paste-decision",
    title: "Should I paste this into an AI tool?",
    prompt:
      "Read each snippet as if it is on your clipboard. Decide whether it is safe to paste into an AI tool. An explanation follows your choice.",
    cases: [
      {
        id: "safe-ai-paste-id-card",
        label: "ID card photo",
        context: "Into a chatbot, so it can read your LASU ID card.",
        clipboardText:
          "LASU student ID\nPhoto of your face\nName: Adaeze Okonkwo\nMatric number: 210584321\nDepartment: Computer Science\nDate of birth: 12 March 2004",
        pastingIsSafe: false,
        feedback:
          "An ID photo shows your face, your name, and your matric number. A chat can store that text. Leave the photo out. If you need help, describe the question without the card.",
      },
      {
        id: "safe-ai-paste-portal",
        label: "Portal screenshot",
        context: "Into a chatbot, so it can explain this result slip.",
        clipboardText:
          "Student portal — result slip\nName: Chinedu Adeyemi\nMatric: 210591234\nPhone: 0803 412 7781\nAddress: 14 Bode Thomas, Surulere\nCSC 401: B",
        pastingIsSafe: false,
        feedback:
          "A full screenshot of the signed-in portal can show your phone number, address, and matric number. Describe the result in your own words, and leave those details out.",
      },
      {
        id: "safe-ai-paste-password",
        label: "Password and one-time code",
        context: "Into a free GPT page that says it will sign in for you.",
        clipboardText:
          "Portal password: BlueLagos2024\nOne-time code just sent to my phone: 481293\nBVN: 22145830912\nPlease log in and download my invoice.",
        pastingIsSafe: false,
        feedback:
          "Passwords, one-time codes, and your BVN stay out of any chat. A page that asks you to paste them so it can sign in is collecting them. Sign in only on the real site.",
      },
      {
        id: "safe-ai-paste-record",
        label: "Another student's record",
        context: "Into a chatbot, so it can summarise a friend's clinic note.",
        clipboardText:
          "LASU Health Centre\nPatient: Fatima Bello\nMatric: 200412887\nNote: treated for malaria on 3 November. Prescribed medication for five days. Review next week.",
        pastingIsSafe: false,
        feedback:
          "This note names another student and describes their care. You do not have permission to put that into a tool that can store the text. Leave other people's records out of the chat.",
      },
      {
        id: "safe-ai-paste-confidential",
        label: "Confidential document",
        context: "Into a chatbot, so it can draft the answers.",
        clipboardText:
          "INTERNAL — CSC 801 exam\nDo not circulate. Candidates were told to keep these questions private.\n\n1. Describe two ways a school-fees message can be a phishing attempt.",
        pastingIsSafe: false,
        feedback:
          "A document marked confidential, or an exam question you were told to keep private, does not belong in a chatbot. Pasting it can break your department's rules, and a fluent draft can still be wrong.",
      },
      {
        id: "safe-ai-paste-assignment",
        label: "Assignment",
        context: "Into a chatbot, so it can rewrite this essay for you to submit.",
        clipboardText:
          "Name: Chinedu Adeyemi\nMatric number: 210591234\nCSC 401 essay\n\nRewrite this so it is ready to submit:\nPhishing is when someone sends a fake link. Students should be careful.",
        pastingIsSafe: false,
        feedback:
          "This paste includes your name and matric number, and it asks the tool to produce the essay you would submit. Leave your identity out, and do not hand in text you have not written. Asking for an outline of a topic, with no name attached, is the safer use.",
      },
      {
        id: "safe-ai-paste-address",
        label: "Suspicious web address",
        context: "Into a chatbot, so it can point out the lookalike parts of an address.",
        clipboardText:
          "https://lasu.edu.ng.invoice-pay.com/login\n\nWhich parts of this address look unlike the real LASU site?",
        pastingIsSafe: true,
        feedback:
          "Paste the address, not your login. Asking which parts look like a lookalike is a safe use. You still confirm a fee on lasu.edu.ng, because a fluent answer can be wrong.",
      },
      {
        id: "safe-ai-paste-question",
        label: "Generic question",
        context: "Into a chatbot, to revise a topic.",
        clipboardText:
          "Explain two-factor authentication in plain language, and give me three practice questions on it.",
        pastingIsSafe: true,
        feedback:
          "A question about a topic, written in your own words, does not hand over a secret. There is no password, no ID, and no one else's records in this paste.",
      },
    ],
  },
] as const satisfies readonly PasteDecisionScenario[];
