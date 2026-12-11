import { phishingModule } from "@/data/phishing";
import { practiceQuestion } from "@/data/questions/build";

const moduleId = phishingModule.id;

/** Practice quiz for Phishing. Ordered from easy to hard. */
export const phishingPracticeQuestions = [
  practiceQuestion({
    moduleId,
    number: 1,
    difficulty: "easy",
    prompt:
      "A text says your school-fees invoice is ready and includes a Pay now button. The page uses university colours and a familiar logo. What should you trust?",
    options: [
      "The logo and colours, because a fake page cannot copy them",
      "The web address, checked against a session you started from lasu.edu.ng",
      "The deadline in the text, because a short deadline means the bursary sent it",
      "The class WhatsApp group, because a group message is an official notice",
    ],
    correctIndex: 1,
    explanation:
      "Phishing pages copy colours and logos. The address is the part that matters. Start a real session yourself from lasu.edu.ng, and do not rely on the button in the message.",
  }),
  practiceQuestion({
    moduleId,
    number: 2,
    difficulty: "easy",
    prompt: "Which of these is the university's own site?",
    options: [
      "bursary-lasu.com",
      "lasu.edu.ng.login-secure.com",
      "A page you opened yourself whose address ends with lasu.edu.ng",
      "Any address that contains the letters l-a-s-u",
    ],
    correctIndex: 2,
    explanation:
      "A lookalike uses a different ending, an extra word, or hides lasu.edu.ng in a longer address. The real site ends with lasu.edu.ng.",
  }),
  practiceQuestion({
    moduleId,
    number: 3,
    difficulty: "easy",
    prompt:
      "You opened a fees page from a chat. Before it shows an invoice you recognise, it asks for your card PIN. What should you do?",
    options: [
      "Leave the page without entering the PIN",
      "Enter the PIN so the invoice can load, then check the amount",
      "Send the PIN to your course rep so they can confirm the page",
      "Pay a small amount first to see whether the page is real",
    ],
    correctIndex: 0,
    explanation:
      "A page you opened from a chat should not ask for your card PIN, BVN, or a one-time code before it shows an invoice you recognise. Leave it.",
  }),
  practiceQuestion({
    moduleId,
    number: 4,
    difficulty: "medium",
    prompt:
      "A WhatsApp message congratulates you on a grant. It includes a logo, a long reference number, and a processing fee that must be paid before the money can be released. What is the safest reading?",
    options: [
      "The logo and reference number show the award is real",
      "Pay the fee, because grants often have a small release charge",
      "Send a photo of your ID first, and pay only if they reply",
      "A real award does not ask you to pay a fee before the money is released",
    ],
    correctIndex: 3,
    explanation:
      "The request is the clue. Polite English and a letterhead are easy to copy. Confirm the offer with a phone number or page you looked up yourself, not the number under the logo.",
  }),
  practiceQuestion({
    moduleId,
    number: 5,
    difficulty: "medium",
    prompt:
      'The same scholarship chat asks you to reply with your BVN "for verification". Why should you stop?',
    options: [
      "A BVN is only unsafe when you read it out on a phone call",
      "A real award does not collect your BVN on WhatsApp",
      "You should send the BVN only if the chat also includes a PDF letter",
      "A BVN is public, so the only risk is the processing fee",
    ],
    correctIndex: 1,
    explanation:
      "A scholarship scam often asks for a processing fee, your BVN, a photo of your ID, or a one-time code. None of those belong in the chat.",
  }),
  practiceQuestion({
    moduleId,
    number: 6,
    difficulty: "medium",
    prompt:
      'An email shows the name "LASU Bursary", but the address is a personal mailbox. What does the display name tell you?',
    options: [
      "The bursary sent it, because the name matches the office",
      "The message is safe if it does not contain a link",
      "Nothing reliable. The name can be set to anything while the address is unrelated",
      "It is safe if a course mate has already paid from the same email",
    ],
    correctIndex: 2,
    explanation:
      "The display name can say LASU Bursary while the address is a personal mailbox or another domain. Read the address, then do the task from the official site without their link.",
  }),
  practiceQuestion({
    moduleId,
    number: 7,
    difficulty: "medium",
    prompt:
      "A message says your portal closes in 30 minutes unless you open its link. What is that line for?",
    options: [
      "To rush you so you skip checking the deadline on lasu.edu.ng or with your department",
      "To prove the sender works in the university, because only staff know the closing time",
      "To give you the official closing time, which you should follow at once",
      "To show the link is optional and the portal will stay open anyway",
    ],
    correctIndex: 0,
    explanation:
      "A line like that is there to stop you reaching the check. A real deadline can still be confirmed on lasu.edu.ng or with your department.",
  }),
  practiceQuestion({
    moduleId,
    number: 8,
    difficulty: "hard",
    prompt:
      "A course mate forwards a fees link into the group and says they already used it. How should you treat that forward?",
    options: [
      "Open it, because a course mate would not send a fake link on purpose",
      "Pay if several people say the page loaded for them",
      "Reply with your password so the course mate can check the invoice for you",
      "Give it the same check as any other link. Someone can forward a fake without knowing",
    ],
    correctIndex: 3,
    explanation:
      "A forwarded message still needs a check of who is asking and whether the address matches. If it fails, do not reply, tap, or forward it. Tell the course rep and delete it.",
  }),
  practiceQuestion({
    moduleId,
    number: 9,
    difficulty: "hard",
    prompt:
      "You already typed your student-portal password into a page you opened from a text. You also use that password for your email. What should you do next?",
    options: [
      "Wait to see whether money leaves your account before you change anything",
      "Change it on the real portal and on your email, then anywhere else you copied it",
      "Send the password to ICT so they can see whether the page stored it",
      "Keep the password, but use it only on the student portal from now on",
    ],
    correctIndex: 1,
    explanation:
      "If you signed in on a page you opened from a chat or a text, change that password on the real site. Change it on every other account that used it, especially email, because resets for the others arrive there.",
  }),
  practiceQuestion({
    moduleId,
    number: 10,
    difficulty: "hard",
    prompt:
      'A WhatsApp chat uses a LASU logo as its photo and the saved name "Bursary Help". The message is formal and asks you to pay a new account. Why is that not enough to trust it?',
    options: [
      "It is enough, because a saved name means the number belongs to the university",
      "It is enough if the photo matches a logo you have seen on a campus flyer",
      "The name and photo are chosen by whoever holds the number. A saved name only means someone stored it",
      "It is enough when the message is written in formal English and includes a reference number",
    ],
    correctIndex: 2,
    explanation:
      "On WhatsApp, the name and photo are chosen by the account holder. Formal wording is easy to copy. Confirm a payment on a channel you looked up yourself, not from the logo in the chat.",
  }),
];
