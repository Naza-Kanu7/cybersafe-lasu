import type { Module } from "@/types/module";

export const safeAiUsageModule = {
  id: "safe-ai-usage",
  title: "Safe AI usage",
  description:
    "Use AI tools for your work without pasting secrets, trusting a made-up answer, or handing over your account.",
  kind: "core",
  label: "Module 3",
  icon: "shield",
  order: 3,
  lessons: [
    {
      id: "safe-ai-usage-what-not-to-paste",
      moduleId: "safe-ai-usage",
      order: 1,
      title: "What not to paste into a chatbot",
      estimatedMinutes: 4,
      content: `
An AI chat is text you type into someone else's system. Depending on the tool, that text can be stored, reviewed for safety, or used to improve the product. Treat the chat as something a stranger could read later.

## Leave these out of the box

- Passwords, one-time codes, card numbers, and your BVN or NIN
- A full screenshot of your student portal, bank app, or result slip when it shows your phone number, address, or matric number
- Another student's records, medical notes, or private chats
- A voice note or an ID photo, pasted just to "see what it says"

You can still use AI for study. Summarise a lecture in your own words, ask for practice questions on a topic, or paste a suspicious web address and ask which parts look like a lookalike. Paste the address, not your login.

A "free GPT" website, a Telegram bot, or an Android file shared in a group is a common way these details are stolen. The page then asks you to continue with Google or to type your email password "so it can go on". That request is the theft. Use the product's own website or its app from the official store, and read what a browser extension wants to open before you allow it.
      `.trim(),
    },
    {
      id: "safe-ai-usage-check-the-answer",
      moduleId: "safe-ai-usage",
      order: 2,
      title: "A fluent answer can still be wrong",
      estimatedMinutes: 4,
      content: `
AI tools write in a confident voice even when the content is invented. They can name a book that does not exist, give the wrong date, or describe a LASU process that no office uses. Clear sentences are not a check on the facts.

Use the tool for a draft, then check the parts that would matter if they were wrong.

- For a school rule, a fee, or a deadline, open lasu.edu.ng or ask the office. Do not hand in the tool's version of the process.
- For an assignment, go back to the course material and look up any source the tool names. If you cannot find the book, paper, or section, do not cite it.
- For a calculation or a piece of code, run it yourself.

Your department's rules on AI still apply. Pasting an exam question you were told to keep private, or submitting text you have not read, can create an academic problem on top of a wrong answer.

The same habit helps with scams. If a WhatsApp message says the bursary account has changed, asking an AI to rewrite that message does not make the new account real. Check the notice in the place the university published it.
      `.trim(),
    },
    {
      id: "safe-ai-usage-login-traps",
      moduleId: "safe-ai-usage",
      order: 3,
      title: "Free AI apps that ask for your login",
      estimatedMinutes: 4,
      content: `
Some unofficial AI apps are built to collect logins. A group post offers a paid model for free. The link is an APK or a browser extension. The next screen says "Continue with Google" or asks for your email password. An extension that can read and change data on all websites can see your student portal after you sign in.

Keep the login on the real service.

- Install apps from the company's own site or the official store, not from a file in WhatsApp or Telegram.
- Do not type your LASU, Google, or bank password into a chat, a bot, or a page that an AI link opened for you.
- If a tool asks to read your mail or your files, refuse unless you opened that company's site yourself and you know which files it will see.

If you have already signed in through one of these apps, change that password on the real site, remove the app, and sign out other sessions. If that password was also your email password, change the email password first. Email resets are how a stolen login spreads to your other accounts.
      `.trim(),
    },
  ],
} as const satisfies Module;
