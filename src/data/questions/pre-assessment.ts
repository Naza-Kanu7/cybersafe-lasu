import { assessmentQuestion } from "@/data/questions/build";
import { assessmentStems } from "@/data/questions/stems";

/** Pre-assessment. Ten items, two per module, paired with the post-assessment by stemId. */
export const preAssessmentQuestions = [
  assessmentQuestion({
    phase: "pre",
    ...assessmentStems.phishingLookalike,
    prompt:
      "A school-fees text links to lasu.edu.ng.login-secure.com. The page uses familiar colours and a Pay now button. Which check shows this is not the university site?",
    options: [
      "The colours are slightly different, so the page must be unofficial",
      "Pay now buttons are only used on fake pages",
      "The address does not end with lasu.edu.ng. The university name sits in the middle of a longer address",
      "Any link in a text is official if it includes the letters lasu",
    ],
    correctIndex: 2,
    explanation:
      "A lookalike can put lasu.edu.ng at the start and a different ending after it, as in lasu.edu.ng.login-secure.com. The real site ends with lasu.edu.ng. Colours and a Pay now button can be copied.",
  }),
  assessmentQuestion({
    phase: "pre",
    ...assessmentStems.phishingAwardFee,
    prompt:
      "A WhatsApp message says you have been selected for a state bursary. It tells you to pay a processing fee in the chat today so the money can be released. It includes a logo and a reference number. What should you do?",
    options: [
      "Pay the fee. A reference number means the bursary has already approved you",
      "Do not pay. A real award does not ask for a fee before the money is released. Confirm it on a number you looked up yourself",
      "Pay if the logo matches one you have seen on campus",
      "Send your BVN instead of the fee, so they can verify you without a transfer",
    ],
    correctIndex: 1,
    explanation:
      "The fee is the clue, not the logo or the reference number. A real award does not ask you to pay before the money can be released, and it does not collect your BVN in the chat.",
  }),
  assessmentQuestion({
    phase: "pre",
    ...assessmentStems.passwordReuse,
    prompt:
      "You use one password for the student portal, your email, and your bank app. A fake fees page collects the portal password. What else is at risk, and why?",
    options: [
      "The email and the bank app, because attackers try a stolen password on other services",
      "Nothing else. A password works only on the site that was copied",
      "Only the bank app, because email passwords cannot be reused",
      "Only accounts you open in the same hour",
    ],
    correctIndex: 0,
    explanation:
      "Reused passwords are what make one stolen login spread. Attackers try that password on every service they can find, including email and banking.",
  }),
  assessmentQuestion({
    phase: "pre",
    ...assessmentStems.passwordOtp,
    prompt:
      "A caller says they are from your bank and asks you to read out the code that has just arrived by SMS. They stay on the line while you look at it. What should you do?",
    options: [
      "Read the code. The bank can only confirm it is you if you say it aloud",
      "Read the code if they already know your name",
      "Type the code into a page they text you while they wait",
      "Hang up. The code lets whoever hears it enter the account while it still works, and your bank does not need you to read it out",
    ],
    correctIndex: 3,
    explanation:
      "A one-time code is the key for those few minutes. Anyone you read it to can use it. A code that arrives while someone is waiting on the phone is the moment to hang up.",
  }),
  assessmentQuestion({
    phase: "pre",
    ...assessmentStems.safeAiPaste,
    prompt:
      "You want a chatbot to help you judge a link that claims to be the student portal. What can you paste into the chat?",
    options: [
      "Your portal password, so the tool can test whether the login works",
      "The web address only. Leave out the password and any one-time code",
      "A screenshot of the signed-in portal that shows your matric number and phone number",
      "Your BVN, so the tool can tell whether the fees page is real",
    ],
    correctIndex: 1,
    explanation:
      "You can paste a suspicious address and ask which parts look like a lookalike. The chat can be stored. Leave out passwords, one-time codes, card numbers, and your BVN or NIN.",
  }),
  assessmentQuestion({
    phase: "pre",
    ...assessmentStems.safeAiFakeLogin,
    prompt:
      'A class group shares an Android file that offers a paid AI model for free. After it opens, the screen says "Continue with Google" and asks for your email password. What is going on?',
    options: [
      "A normal install step. Every unofficial copy still signs you in safely",
      "Safe, because the button mentions Google",
      "A login trap. That request is how the password is stolen. Use the product's own site or the official store",
      "Safe if you enter a password you also use for a game",
    ],
    correctIndex: 2,
    explanation:
      "An APK, a Telegram bot, or a browser extension shared in a group is a common way logins are collected. Do not type your LASU, Google, or bank password into a page a chat opened.",
  }),
  assessmentQuestion({
    phase: "pre",
    ...assessmentStems.socialPersonalAccount,
    prompt:
      "A message says the school-fees account is down, so you should transfer the fee to a personal account within the hour. There is no link. What is the safest response?",
    options: [
      "Do not pay from the message. A real office can explain the same request on a channel you already use, such as lasu.edu.ng or the department",
      "Pay, because the lack of a link means the message is not a scam",
      "Pay the personal account and tell the course rep afterwards",
      "Send half now so the portal will not lock, and check the rest tomorrow",
    ],
    correctIndex: 0,
    explanation:
      "The push is to decide now and use the account number in the chat. \"The official account is down, so pay this personal account\" is a reason to pause, even when the message has no link.",
  }),
  assessmentQuestion({
    phase: "pre",
    ...assessmentStems.socialFakeIct,
    prompt:
      "An unsaved WhatsApp number uses a staff photo and says your student email will be deleted tonight unless you reply with the code on your phone. How can ICT reset an account?",
    options: [
      "Only if you send your current password in the chat",
      "Only if you read the code aloud and keep the call open",
      "Only if you open the link in the warning and sign in there",
      "Without your password, and without you reading a code aloud. Confirm this with the ICT office or the contact on lasu.edu.ng",
    ],
    correctIndex: 3,
    explanation:
      "A copied photo and a deadline do not make the sender ICT. The desk can reset an account without your password or a code you read out. Use the contact published on lasu.edu.ng, not the number that messaged you.",
  }),
  assessmentQuestion({
    phase: "pre",
    ...assessmentStems.spotPolishedNotice,
    prompt:
      "A bursary notice in the class group is well written and formal. It asks you to pay a new account number before the end of the day. What does the writing quality tell you?",
    options: [
      "The notice is genuine, because a scam would contain spelling errors",
      "The notice is genuine if it sounds like a lecturer",
      "Nothing about whether it is genuine. A tidy paragraph can still be a scam. Confirm the account outside the chat",
      "The notice is genuine because a group admin can only post official text",
    ],
    correctIndex: 2,
    explanation:
      "Tools can produce a polished bursary notice in seconds. Correct grammar no longer shows that a message is real. Judge the request to pay a new account, and confirm it where the university publishes notices.",
  }),
  assessmentQuestion({
    phase: "pre",
    ...assessmentStems.spotClonedVoice,
    prompt:
      "A voice note sounds like your lecturer. It says a levy must be paid tonight and that they will explain in class. The number is not saved on your phone. You cannot hear a glitch. What should you do?",
    options: [
      "Pay, because a familiar voice with no glitch is enough",
      "Leave the chat and call the lecturer on the number already saved. Do not pay from the voice note",
      "Reply in that chat and pay if they repeat your course code",
      "Forward the note to the group so others can pay before the deadline",
    ],
    correctIndex: 1,
    explanation:
      "A voice can be built from a short public clip, and you will not always hear a mistake. Call the person on the number already saved in your phone. A reply in the suspicious chat is not confirmation.",
  }),
];
