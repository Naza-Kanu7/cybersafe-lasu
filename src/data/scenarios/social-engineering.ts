import type { ChatSimScenario } from "@/types/scenario";

/** Practice chats for social engineering. Names, codes, and account numbers are fictional. */
export const socialEngineeringScenarios = [
  {
    id: "social-engineering-ict-password",
    moduleId: "social-engineering",
    type: "chat-sim",
    title: "ICT asks for your portal password",
    prompt:
      "A chat says your portal will be locked tonight. Pick a reply. The next message depends on what you send.",
    contactName: "LASU ICT Desk",
    channel: "WhatsApp",
    steps: [
      {
        id: "ict-open",
        lines: [
          {
            id: "ict-open-lock",
            speaker: "contact",
            text: "Good evening. This is LASU ICT. Your student portal will be locked at midnight for a server move.",
          },
          {
            id: "ict-open-ask",
            speaker: "contact",
            text: "Reply with your portal password so we can migrate the account. Do not tell your course mates. The official page is down.",
          },
        ],
        choices: [
          {
            id: "ict-open-send",
            text: "My portal password is BlueLagos2024.",
            safe: false,
            feedback:
              "An ICT desk can reset an account without your password. A password sent in chat is a key you cannot take back.",
            nextStepId: "ict-after-password",
          },
          {
            id: "ict-open-refuse",
            text: "I will not send a password here. I will use the ICT contact on lasu.edu.ng.",
            safe: true,
            feedback:
              "A real office can explain the same request on a channel you look up yourself. Refusing this chat is the safer reply.",
            nextStepId: "ict-after-refuse",
          },
          {
            id: "ict-open-question",
            text: "Can you reset it without my password? Which office number is this?",
            safe: true,
            feedback:
              "Asking for a reset, instead of sending the password, is a safer first reply. You still need to check who this is outside the chat.",
            nextStepId: "ict-after-question",
          },
        ],
      },
      {
        id: "ict-after-password",
        lines: [
          {
            id: "ict-password-code-ask",
            speaker: "contact",
            text: "Received. A code just went to your phone. Read it out so I can finish before midnight.",
          },
          {
            id: "ict-password-quiet",
            speaker: "contact",
            text: "I am using a colleague's line. Do not tell anyone else about this chat.",
          },
        ],
        choices: [
          {
            id: "ict-password-code",
            text: "The code is 481293.",
            safe: false,
            feedback:
              "That code is the check that you are signing in. Reading it out lets the person in this chat finish the sign-in as you.",
            nextStepId: "ict-ending-taken",
          },
          {
            id: "ict-password-stop",
            text: "I will not read out a code. I am leaving this chat and going to the ICT office.",
            safe: true,
            feedback:
              "Stopping now still helps. Do not send the code. Change the password from the official site, because this chat already has it.",
            nextStepId: "ict-ending-stopped",
          },
        ],
      },
      {
        id: "ict-after-refuse",
        lines: [
          {
            id: "ict-refuse-drop",
            speaker: "contact",
            text: "The site cannot do this migration. If you wait until morning, your courses will be dropped before class.",
          },
          {
            id: "ict-refuse-only",
            speaker: "contact",
            text: "Send the password to this chat only.",
          },
        ],
        choices: [
          {
            id: "ict-refuse-cave",
            text: "Fine. The password is BlueLagos2024, so my courses are not dropped.",
            safe: false,
            feedback: "A deadline in a chat is the push. It is not a reason to send a password.",
            nextStepId: "ict-ending-caved",
          },
          {
            id: "ict-refuse-hold",
            text: "A real ICT desk does not need my password. I will confirm this in person.",
            safe: true,
            feedback:
              "You kept the password and refused the hurry. Confirm the story with the ICT office, or the contact published on lasu.edu.ng.",
            nextStepId: "ict-ending-held",
          },
        ],
      },
      {
        id: "ict-after-question",
        lines: [
          {
            id: "ict-question-friend",
            speaker: "contact",
            text: "I am using a friend's phone because the office line is busy.",
          },
          {
            id: "ict-question-help",
            speaker: "contact",
            text: "Just send the password and the code that arrives. I am trying to help you.",
          },
        ],
        choices: [
          {
            id: "ict-question-call",
            text: "That is not how a reset works. I will call the number on lasu.edu.ng myself.",
            safe: true,
            feedback:
              "A new number and a request for your password are reasons to stop. Use the contact you looked up, not the one inside this chat.",
            nextStepId: "ict-ending-checked",
          },
          {
            id: "ict-question-give",
            text: "Alright. My portal password is BlueLagos2024.",
            safe: false,
            feedback: "A polite reason is not proof. The password still stays out of the chat.",
            nextStepId: "ict-after-password",
          },
        ],
      },
      {
        id: "ict-ending-taken",
        lines: [
          {
            id: "ict-taken-line",
            speaker: "contact",
            text: "That is enough. Stay out of the portal tonight, and do not tell the ICT office about this chat.",
          },
        ],
        choices: [],
      },
      {
        id: "ict-ending-stopped",
        lines: [
          {
            id: "ict-stopped-line",
            speaker: "contact",
            text: "Then I cannot help you. The lock happens at midnight whether you visit the office or not.",
          },
        ],
        choices: [],
      },
      {
        id: "ict-ending-caved",
        lines: [
          {
            id: "ict-caved-line",
            speaker: "contact",
            text: "Good. A code is on its way to your phone. Read it here when it arrives, and do not call the office.",
          },
        ],
        choices: [],
      },
      {
        id: "ict-ending-held",
        lines: [
          {
            id: "ict-held-line",
            speaker: "contact",
            text: "You are delaying your own registration. Do not say I did not warn you.",
          },
        ],
        choices: [],
      },
      {
        id: "ict-ending-checked",
        lines: [
          {
            id: "ict-checked-line",
            speaker: "contact",
            text: "The office will not answer tonight. This chat is your only chance.",
          },
        ],
        choices: [],
      },
    ],
  },
  {
    id: "social-engineering-internship-fee",
    moduleId: "social-engineering",
    type: "chat-sim",
    title: "An internship offer asks you to pay",
    prompt:
      "A chat says you were shortlisted for an internship. Pick a reply. The next message depends on what you send.",
    contactName: "Adaobi from Harbourline",
    channel: "WhatsApp",
    steps: [
      {
        id: "intern-open",
        lines: [
          {
            id: "intern-open-offer",
            speaker: "contact",
            text: "Congratulations. Harbourline Technologies shortlisted you from Computer Science for a paid internship. The stipend starts next month.",
          },
          {
            id: "intern-open-fee",
            speaker: "contact",
            text: "To hold the place, pay 15,000 naira for your ID card and medical form before 6 pm. Personal account 0123456789, Ifeanyi Nwosu. Then send your BVN so payroll can be set up.",
          },
        ],
        choices: [
          {
            id: "intern-open-pay",
            text: "I have paid 15,000 naira. My BVN is 22301938475.",
            safe: false,
            feedback:
              "A real employer does not charge a fee to hold a place, and it does not ask for your BVN on WhatsApp. Money sent to a personal account is difficult to recover.",
            nextStepId: "intern-after-pay",
          },
          {
            id: "intern-open-verify",
            text: "I will find Harbourline's own website and ask them before I pay anyone.",
            safe: true,
            feedback:
              "Look the company up yourself, and use the phone or email on its website. Do not trust an answer that stays inside this chat.",
            nextStepId: "intern-after-verify",
          },
          {
            id: "intern-open-ask",
            text: "I will ask my department before I pay or send a BVN. I am not sending either in this chat.",
            safe: true,
            feedback:
              "Checking with your department, and refusing the fee, keeps the decision out of the chat that is rushing you.",
            nextStepId: "intern-after-department",
          },
        ],
      },
      {
        id: "intern-after-pay",
        lines: [
          {
            id: "intern-pay-more",
            speaker: "contact",
            text: "Payment seen. Send a clear photo of your LASU ID, and the one-time code your bank just sent, so we can release the offer letter tonight.",
          },
        ],
        choices: [
          {
            id: "intern-pay-id",
            text: "I am sending my ID photo, and the bank code is 905511.",
            safe: false,
            feedback:
              "An ID photo and a bank code are enough for someone to pretend to be you. Stop, contact your bank, and keep this chat.",
            nextStepId: "intern-ending-exposed",
          },
          {
            id: "intern-pay-bank",
            text: "I will not send an ID or a bank code. I am calling my bank about the transfer.",
            safe: true,
            feedback:
              "If you already paid, contact your bank quickly and keep the chat. Do not send anything more.",
            nextStepId: "intern-ending-reported",
          },
        ],
      },
      {
        id: "intern-after-verify",
        lines: [
          {
            id: "intern-verify-hour",
            speaker: "contact",
            text: "Do not use the website. Recruiting for this list happens in this chat only, and the form closes in one hour.",
          },
          {
            id: "intern-verify-else",
            speaker: "contact",
            text: "Pay the personal account now or the place goes to someone else.",
          },
        ],
        choices: [
          {
            id: "intern-verify-pay",
            text: "I will pay the personal account now so I do not lose the place.",
            safe: false,
            feedback:
              "A short deadline and a personal account are the warning. An offer you cannot confirm outside this chat is not worth the fee.",
            nextStepId: "intern-ending-paid",
          },
          {
            id: "intern-verify-refuse",
            text: "I will not pay a personal account. If the offer is real, send it from an address I can check.",
            safe: true,
            feedback:
              "A real offer does not depend on a fee. Payroll details come after you have accepted, on the company's own form.",
            nextStepId: "intern-ending-refused",
          },
        ],
      },
      {
        id: "intern-after-department",
        lines: [
          {
            id: "intern-dept-secret",
            speaker: "contact",
            text: "Your department already approved this list. Do not ask the course rep.",
          },
          {
            id: "intern-dept-pay",
            speaker: "contact",
            text: "Pay from this chat so we can send the letter before the list closes.",
          },
        ],
        choices: [
          {
            id: "intern-dept-check",
            text: "I will ask in the department office anyway. I am not paying from this chat.",
            safe: true,
            feedback:
              "An account number that exists only in one chat is a reason to stop. Ask in person, even when the message says not to.",
            nextStepId: "intern-ending-checked",
          },
          {
            id: "intern-dept-pay-choice",
            text: "If the department approved it, I will pay the personal account today.",
            safe: false,
            feedback:
              "This chat cannot prove the department approved anything. Confirm that in the office before you pay or upload an ID.",
            nextStepId: "intern-ending-paid",
          },
        ],
      },
      {
        id: "intern-ending-exposed",
        lines: [
          {
            id: "intern-exposed-line",
            speaker: "contact",
            text: "Received. Welcome to the programme. Do not contact the company switchboard about this chat.",
          },
        ],
        choices: [],
      },
      {
        id: "intern-ending-reported",
        lines: [
          {
            id: "intern-reported-line",
            speaker: "contact",
            text: "Calling the bank will cancel your place. Send the code if you still want the internship.",
          },
        ],
        choices: [],
      },
      {
        id: "intern-ending-paid",
        lines: [
          {
            id: "intern-paid-line",
            speaker: "contact",
            text: "Send the receipt to this chat. We will ask for your BVN and a photo of your ID next.",
          },
        ],
        choices: [],
      },
      {
        id: "intern-ending-refused",
        lines: [
          {
            id: "intern-refused-line",
            speaker: "contact",
            text: "Then the place is gone. Do not message this number again.",
          },
        ],
        choices: [],
      },
      {
        id: "intern-ending-checked",
        lines: [
          {
            id: "intern-checked-line",
            speaker: "contact",
            text: "The office will not know this list. You are giving the place away.",
          },
        ],
        choices: [],
      },
    ],
  },
] as const satisfies readonly ChatSimScenario[];
