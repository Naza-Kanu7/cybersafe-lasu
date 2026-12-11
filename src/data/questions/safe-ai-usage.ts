import { safeAiUsageModule } from "@/data/safe-ai-usage";
import { practiceQuestion } from "@/data/questions/build";

const moduleId = safeAiUsageModule.id;

/** Practice quiz for Safe AI usage. Ordered from easy to hard. */
export const safeAiUsagePracticeQuestions = [
  practiceQuestion({
    moduleId,
    number: 1,
    difficulty: "easy",
    prompt:
      "You want a chatbot to explain a message from your bank. Which of these should stay out of the chat?",
    options: [
      "A short description of what the message asked you to do",
      "Your card number, BVN, password, or one-time code",
      "The question you would like answered, written in your own words",
      "The fact that the message arrived by SMS",
    ],
    correctIndex: 1,
    explanation:
      "An AI chat is text you type into someone else's system. It can be stored or reviewed. Leave out passwords, one-time codes, card numbers, and your BVN or NIN.",
  }),
  practiceQuestion({
    moduleId,
    number: 2,
    difficulty: "easy",
    prompt:
      "You want help judging a link that claims to be the student portal. What is safe to paste into the chatbot?",
    options: [
      "The web address, without the password you would type there",
      "Your portal password, so the tool can try the login for you",
      "A screenshot of the signed-in portal that shows your phone number and matric number",
      "The one-time code the page just sent to your phone",
    ],
    correctIndex: 0,
    explanation:
      "You can paste a suspicious web address and ask which parts look like a lookalike. Paste the address, not your login, and do not include a code or a full screenshot of your records.",
  }),
  practiceQuestion({
    moduleId,
    number: 3,
    difficulty: "easy",
    prompt:
      'A site shared in a Telegram group offers a "free GPT". The next screen asks you to type your email password so it can continue. What is that request?',
    options: [
      "A normal step, because every AI tool needs your email password",
      "Safe if the page uses a blue button and mentions Google",
      "The theft. Use the product's own website or its app from the official store",
      "Safe if you use a password you also use for a game, not for email",
    ],
    correctIndex: 2,
    explanation:
      "A free GPT website, a Telegram bot, or an Android file shared in a group is a common way logins are stolen. A request for your email password so the page can go on is the theft.",
  }),
  practiceQuestion({
    moduleId,
    number: 4,
    difficulty: "medium",
    prompt:
      "A chatbot describes a LASU fee deadline in clear, confident sentences, and names a form you have never seen. What should you do before you follow it?",
    options: [
      "Hand in that version, because a fluent answer has already checked the facts",
      "Open lasu.edu.ng or ask the office. Do not treat the tool's version of the process as the rule",
      "Ask the same chatbot to confirm itself, and follow it if it repeats the date",
      "Post the answer in the class group so others can pay from it",
    ],
    correctIndex: 1,
    explanation:
      "AI tools write in a confident voice even when the content is invented. For a school rule, a fee, or a deadline, open lasu.edu.ng or ask the office.",
  }),
  practiceQuestion({
    moduleId,
    number: 5,
    difficulty: "medium",
    prompt:
      "A chatbot names a book and a page number for your assignment. You cannot find the book. What should you do?",
    options: [
      "Cite it anyway, because the tool would not invent a title",
      "Cite it if the sentences around the title sound academic",
      "Do not cite it. If you cannot find the book, paper, or section, it is not a source",
      "Cite it, then ask the tool for a second book so the list looks longer",
    ],
    correctIndex: 2,
    explanation:
      "Go back to the course material and look up any source the tool names. If you cannot find the book, paper, or section, do not cite it.",
  }),
  practiceQuestion({
    moduleId,
    number: 6,
    difficulty: "medium",
    prompt:
      "A WhatsApp message says the bursary account has changed. You ask a chatbot to rewrite the message in better English. What is still true?",
    options: [
      "The rewrite makes the new account real, because the facts were checked",
      "The new account is real only if the rewrite is longer than the original",
      "Rewriting the message does not make the new account real. Check the notice where the university published it",
      "The account is safe to pay if the chatbot removes the spelling errors",
    ],
    correctIndex: 2,
    explanation:
      "Asking an AI to rewrite a message does not check whether the account exists. Confirm a fee or a new account on lasu.edu.ng or with the office.",
  }),
  practiceQuestion({
    moduleId,
    number: 7,
    difficulty: "medium",
    prompt:
      "A class group shares an APK that claims to unlock a paid AI model for free. Where should you install an AI app instead?",
    options: [
      "From the company's own site or the official store, not from a file in WhatsApp or Telegram",
      "From the group, if at least two course mates say the file opened",
      "From any browser extension the chat link installs",
      "From a forwarded file, as long as the icon looks like a known chatbot",
    ],
    correctIndex: 0,
    explanation:
      "Unofficial copies are a common way logins are collected. Install apps from the company's own site or the official store, not from a file in a chat.",
  }),
  practiceQuestion({
    moduleId,
    number: 8,
    difficulty: "hard",
    prompt:
      "An extension offered in a chat asks to read and change data on all websites, then tells you to sign in to the student portal through it. What can that extension do after you sign in?",
    options: [
      "Nothing. An extension can only change the colour of the page",
      "See the student portal, because it can read the sites you open",
      "Only see pages you have not signed in to",
      "Only see the chatbot, even if you allow it on all websites",
    ],
    correctIndex: 1,
    explanation:
      "An extension that can read and change data on all websites can see your student portal after you sign in. Refuse that access unless you opened the company's own site and you know which files it will see.",
  }),
  practiceQuestion({
    moduleId,
    number: 9,
    difficulty: "hard",
    prompt:
      "You signed in to a fake AI app with the same password you use for email. What should you change first, and why?",
    options: [
      "Nothing, if you have already deleted the chat message",
      "The email password first. Email resets are how a stolen login spreads to your other accounts",
      "Only the fake app's password, because the email password cannot be reused from there",
      "A forum password, and leave the email password until the end of the semester",
    ],
    correctIndex: 1,
    explanation:
      "Change the password on the real site, remove the app, and sign out other sessions. If that password was also your email password, change the email password first, because resets for your other accounts arrive there.",
  }),
  practiceQuestion({
    moduleId,
    number: 10,
    difficulty: "hard",
    prompt:
      "Your department told you to keep an exam question private. A chatbot could draft the answer in a few seconds. What is the problem with pasting the question and submitting the draft unread?",
    options: [
      "There is no problem if the draft is fluent",
      "The only problem is the time it saves, not the question or the unread text",
      "Pasting a question you were told to keep private, or submitting text you have not read, can create an academic problem on top of a wrong answer",
      "It is fine if you add your matric number so the tool can personalise the draft",
    ],
    correctIndex: 2,
    explanation:
      "Your department's rules on AI still apply. A fluent draft can also be wrong. Pasting a private exam question, or handing in text you have not read, adds an academic problem to a factual one.",
  }),
];
