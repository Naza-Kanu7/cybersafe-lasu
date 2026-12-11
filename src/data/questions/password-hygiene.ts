import { passwordHygieneModule } from "@/data/password-hygiene";
import { practiceQuestion } from "@/data/questions/build";

const moduleId = passwordHygieneModule.id;

/** Practice quiz for Password hygiene. Ordered from easy to hard. */
export const passwordHygienePracticeQuestions = [
  practiceQuestion({
    moduleId,
    number: 1,
    difficulty: "easy",
    prompt:
      "You use the same password on the student portal, Gmail, and your bank app. A fake fees page collects it. Why are the other accounts at risk?",
    options: [
      "They are not. A password stolen from one page works only on that page",
      "Attackers try the stolen password on every service they can find",
      "Only the bank is at risk, because portals do not store passwords",
      "The other accounts are safe until you receive an SMS from each of them",
    ],
    correctIndex: 1,
    explanation:
      "Reused passwords are what make a single stolen login spread. Attackers try that password on other services, including email and banking.",
  }),
  practiceQuestion({
    moduleId,
    number: 2,
    difficulty: "easy",
    prompt: "Which password is a poor choice for your student portal?",
    options: [
      "Four unrelated words you have not posted anywhere",
      "A long passphrase stored only in a manager on your phone",
      "Your first name, your birth year, and the word lasu",
      "A passphrase you use for the portal and nowhere else",
    ],
    correctIndex: 2,
    explanation:
      "Leave out your name, matric number, phone number, birth year, and the word lasu. Those are common guesses, and a short name with a year is weaker than a long set of unrelated words.",
  }),
  practiceQuestion({
    moduleId,
    number: 3,
    difficulty: "easy",
    prompt:
      "You can keep only one password truly unique while you set the others up. Which account should get it first?",
    options: [
      "A forum you rarely open",
      "Your email, because password resets for your other accounts arrive there",
      "The campus Wi-Fi guest page",
      "A quiz site a course mate recommended",
    ],
    correctIndex: 1,
    explanation:
      "Use a different password for email, your bank, and the student portal. Email matters most, because a reset for the others is sent there.",
  }),
  practiceQuestion({
    moduleId,
    number: 4,
    difficulty: "medium",
    prompt: "What is a passphrase you can rely on?",
    options: [
      "Your hostel name, your fellowship, and a digit on the end",
      "A sentence from your profile, such as your department and matric number",
      "Four or more unrelated words you choose at random, not a line people already know",
      "A short name with an @ sign, because the symbol makes the length unimportant",
    ],
    correctIndex: 2,
    explanation:
      "Length does more than one clever symbol. A passphrase is four or more random words, not a sentence someone could guess from your profile or a line everyone in class knows.",
  }),
  practiceQuestion({
    moduleId,
    number: 5,
    difficulty: "medium",
    prompt:
      "You are not using a password manager yet. Where should you keep the passphrases?",
    options: [
      "In a notebook you keep at home",
      "In a WhatsApp chat with yourself",
      "In a notes app that syncs to every device you sign into",
      "As screenshots in your photo gallery",
    ],
    correctIndex: 0,
    explanation:
      "A notebook kept at home is a reasonable stopgap. Keep the list out of WhatsApp, a notes app that syncs everywhere, and screenshots in your gallery.",
  }),
  practiceQuestion({
    moduleId,
    number: 6,
    difficulty: "medium",
    prompt:
      "You are signing in on a shared laptop in a cyber cafe. What should you do before you leave the seat?",
    options: [
      "Tick remember password so you can sign in faster next week",
      "Leave the portal open so the page does not log you out",
      "Leave remember password unticked, and sign out before you stand up",
      "Save the password in the cafe browser, then clear only the history",
    ],
    correctIndex: 2,
    explanation:
      "A browser that has saved the login will offer it to the next person who sits down. Leave remember password unticked and sign out before you stand up.",
  }),
  practiceQuestion({
    moduleId,
    number: 7,
    difficulty: "medium",
    prompt:
      "Your bank sends a one-time code while a caller, who says they work for the bank, is waiting for you to read it out. What should you do?",
    options: [
      "Read the code. A caller who knows your name is already inside the bank",
      "Read it only if they also ask for your BVN",
      "Hang up. Anyone you read the code to can enter the account while it still works",
      "Forward the code to a friend so they can check whether the caller is real",
    ],
    correctIndex: 2,
    explanation:
      "An OTP is the key for those few minutes. A bank does not need you to dictate it. A code that arrives while someone is waiting on the phone is the moment to hang up.",
  }),
  practiceQuestion({
    moduleId,
    number: 8,
    difficulty: "hard",
    prompt:
      "An internship chat asks for your BVN so they can confirm you are a LASU student and set up payroll. What is wrong with that request?",
    options: [
      "Nothing, if you have already attended an interview you booked yourself",
      "Your BVN proves you are a student, so the scholarship office is the right place to send it",
      "Your bank asks for your BVN inside its own app or in a branch, not through WhatsApp, and a BVN does not prove you are a student",
      "Send the BVN and refuse only the one-time code",
    ],
    correctIndex: 2,
    explanation:
      "Your BVN links your bank accounts to you. It does not prove you are a student. With your name, phone number, and BVN, a stranger can try to open an account, take a loan, or recover a login. Do not send it in a chat.",
  }),
  practiceQuestion({
    moduleId,
    number: 9,
    difficulty: "hard",
    prompt:
      "Your bank offers both SMS codes and an authenticator app. Why prefer the app?",
    options: [
      "SMS codes are always fake, so any text with numbers should be deleted",
      "An SMS code can be taken if someone moves your phone number onto their SIM",
      "An authenticator app sends a copy of the code to your email, which is easier to share",
      "The app lets a caller read the code for you, which SMS cannot do",
    ],
    correctIndex: 1,
    explanation:
      "When a bank or portal offers an authenticator app, prefer that to a code by SMS. An SMS code can be taken if someone moves your number onto their SIM.",
  }),
  practiceQuestion({
    moduleId,
    number: 10,
    difficulty: "hard",
    prompt:
      "You have a long passphrase used only for your email. When do you need to change it?",
    options: [
      "Every 30 days, even if nobody else has seen it and no service has reported a breach",
      "When you typed it into a page you do not trust, when someone else learned it, or when the service says it was exposed",
      "Only when you also change the password on a forum that uses a different passphrase",
      "Never. A strong passphrase stays valid even after you read it out to a caller",
    ],
    correctIndex: 1,
    explanation:
      "A strong passphrase that is unique to that account does not need changing on a schedule. Change it when you typed it into a page you do not trust, when someone else learned it, or when the service says it was exposed.",
  }),
];
