import { assessmentQuestion } from "@/data/questions/build";
import { assessmentStems } from "@/data/questions/stems";

/** Post-assessment. Same stems and difficulties as the pre-assessment, with different wording. */
export const postAssessmentQuestions = [
  assessmentQuestion({
    phase: "post",
    ...assessmentStems.phishingLookalike,
    prompt:
      "A class group posts bursary-lasu.com as the place to pay a late charge. The page shows a LASU logo. Why is this still a different site from the university?",
    options: [
      "The address ends in .com, not lasu.edu.ng. A copied logo does not change the address",
      "It is the university site, because the name bursary-lasu appears in the address",
      "It is the university site if the logo matches a poster on campus",
      "It is the university site if several course mates have already opened it",
    ],
    correctIndex: 0,
    explanation:
      "bursary-lasu.com uses a different ending from lasu.edu.ng. The university name inside a longer or different address is a lookalike. The logo can be copied, so start from lasu.edu.ng yourself.",
  }),
  assessmentQuestion({
    phase: "post",
    ...assessmentStems.phishingAwardFee,
    prompt:
      'A chat says a company award is waiting for you. You must transfer a "release charge" within two hours or the award goes to another student. A PDF letter is attached. What is the right conclusion?',
    options: [
      "Pay the charge. A two-hour limit means the company is ready to send the money",
      "The PDF is proof, so the charge is a normal bank fee",
      "Send your BVN and a photo of your ID instead of paying",
      "Do not transfer. A real award does not make you pay a fee before the money is released, and a PDF in the chat is not proof",
    ],
    correctIndex: 3,
    explanation:
      "Urgency and a letterhead are easy to add. A real award does not ask for a release fee in the chat, and an attached PDF does not prove the offer exists. Check it on a page or phone number you looked up yourself.",
  }),
  assessmentQuestion({
    phase: "post",
    ...assessmentStems.passwordReuse,
    prompt:
      "The same password you use everywhere appears on a leaked list from one website. Why can that also expose your email?",
    options: [
      "It cannot. A leak affects only the website that was broken into",
      "It exposes your email only if the leak included your matric number",
      "If the email used that same password, attackers will try the leaked password there",
      "It exposes your email only when you open the leaked list yourself",
    ],
    correctIndex: 2,
    explanation:
      "Attackers try a leaked password on other services. Email is exposed when it shares that password, and email matters because resets for your other accounts arrive there.",
  }),
  assessmentQuestion({
    phase: "post",
    ...assessmentStems.passwordOtp,
    prompt:
      "Someone on WhatsApp says they are fixing your student portal. They want the one-time code currently on your screen, and they ask you not to use the code yourself. What should you do with it?",
    options: [
      "Send the code. Portal repairs require the student to read it out",
      "Do not send it. Whoever receives the code can enter the account while it still works",
      "Send it if they already know your course and your matric number",
      "Post it in the class group so the course rep can check the caller",
    ],
    correctIndex: 1,
    explanation:
      "An OTP is the key for those few minutes. A portal or a bank does not need you to hand that code to someone in a chat. Finish the task yourself on the official site.",
  }),
  assessmentQuestion({
    phase: "post",
    ...assessmentStems.safeAiPaste,
    prompt:
      "You want a chatbot to look at a scholarship link a stranger sent you. Which paste keeps your account and your identity out of the tool?",
    options: [
      "The address of the link, and nothing you would use to sign in or prove who you are",
      "The address plus your portal password, so the tool can compare them",
      "The address plus the one-time code the page just sent",
      "A photo of your ID, so the tool can tell whether the scholarship matches your name",
    ],
    correctIndex: 0,
    explanation:
      "Paste the address, not your login. Passwords, one-time codes, card numbers, your BVN or NIN, and ID photos do not belong in a chat that someone else operates.",
  }),
  assessmentQuestion({
    phase: "post",
    ...assessmentStems.safeAiFakeLogin,
    prompt:
      "A link in a Telegram group opens a page that promises a paid chatbot for free. Before it will start, the page asks you to type your email password. What should you do?",
    options: [
      "Type the email password. A free copy of a paid tool is safe once the page has loaded",
      "Type it if the page says Continue with Google",
      "Type a spare password you use for a game, and keep your email password private",
      "Close the page. Use the product's own website or its app from the official store, and do not type your email password into a page a chat opened",
    ],
    correctIndex: 3,
    explanation:
      "A page opened from a group should not receive your email password. That request is how the login is stolen. Use the product's own website or its app from the official store.",
  }),
  assessmentQuestion({
    phase: "post",
    ...assessmentStems.socialPersonalAccount,
    prompt:
      'Someone says a departmental due must be paid into their personal account before the class can enter the hall, and that you should not tell the course rep. The message has no link. What should you do?',
    options: [
      "Pay quietly so you can enter the hall",
      "Send the money and ask the course rep the next day",
      "Stop. Secrecy plus a personal account is a reason to confirm the due with the department or a notice you looked up, not with the sender",
      "Pay if they are using a friend's phone, because the office line is often busy",
    ],
    correctIndex: 2,
    explanation:
      "\"Do not tell the course rep\" and \"pay this personal account\" are both reasons to pause. A real office can explain the same request on a channel you already use. The lack of a link does not make the payment safe.",
  }),
  assessmentQuestion({
    phase: "post",
    ...assessmentStems.socialFakeIct,
    prompt:
      'A new number messages you to say they must "migrate" your portal login tonight. They want your password, and their photo matches a staff flyer. What does the ICT desk actually need from you?',
    options: [
      "Your current password, sent on WhatsApp, or the migration cannot finish",
      "Neither your password nor a code you read out. Check the claim through the contact published on lasu.edu.ng",
      "The password and the one-time code together",
      "A reply on that new number confirming you will send the password in the morning",
    ],
    correctIndex: 1,
    explanation:
      "An ICT desk can reset an account without your password and without an OTP you read aloud. A photo from a flyer can be copied. Use the contact on lasu.edu.ng, not the new number.",
  }),
  assessmentQuestion({
    phase: "post",
    ...assessmentStems.spotPolishedNotice,
    prompt:
      "A scholarship letter uses correct grammar, a formal tone, and a clean layout. It tells you to pay outside the portal tonight and to keep the request in the chat. Why is the tidy writing not enough?",
    options: [
      "Because correct grammar no longer shows a message is genuine. The payment request still has to be confirmed outside the chat",
      "Because only short messages can be genuine",
      "Because a formal tone always means a program generated the letter, so every formal letter is fake",
      "Because a clean layout is safe as long as the letter does not mention a deadline",
    ],
    correctIndex: 0,
    explanation:
      "Polished writing is easy to generate. Judge the request: paying outside the portal, and being told to keep it secret, still needs a check on a channel the sender does not control.",
  }),
  assessmentQuestion({
    phase: "post",
    ...assessmentStems.spotClonedVoice,
    prompt:
      "You receive a video call you did not start. The caller looks and sounds like a relative, says they have lost their phone, and asks you to send money to a friend. The picture is convincing. How do you check?",
    options: [
      "Send the money on the video call, then phone them later",
      "Ask a question only they would know, and accept the answer on this same call",
      "Trust the call if you cannot see a fault in the face or the voice",
      "Hang up and call the relative on the number already saved in your phone. Take the answer only on that call",
    ],
    correctIndex: 3,
    explanation:
      "A video can imitate someone from a short public clip, and you will not always see or hear a mistake. Hang up, then use the saved number. A reply on the suspicious call is not confirmation.",
  }),
];
