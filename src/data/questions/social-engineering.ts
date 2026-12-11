import { socialEngineeringModule } from "@/data/social-engineering";
import { practiceQuestion } from "@/data/questions/build";

const moduleId = socialEngineeringModule.id;

/** Practice quiz for Social engineering. Ordered from easy to hard. */
export const socialEngineeringPracticeQuestions = [
  practiceQuestion({
    moduleId,
    number: 1,
    difficulty: "easy",
    prompt:
      "A message contains no strange link. It tells you to pay a personal account tonight or your portal will lock. What is this an example of?",
    options: [
      "A notice you can trust, because there is no link to inspect",
      "Social engineering: pressure and trust used so you will pay or skip a check",
      "A phishing page, which always depends on a fake website",
      "A deepfake, which always includes a video",
    ],
    correctIndex: 1,
    explanation:
      "Social engineering is a trick aimed at a person. The message may contain no strange link. It uses trust, fear, or hurry so you will pay, share a code, or skip the check you would normally make.",
  }),
  practiceQuestion({
    moduleId,
    number: 2,
    difficulty: "easy",
    prompt: "Which line is a reason to pause before you pay or share a code?",
    options: [
      "A notice you opened yourself on lasu.edu.ng",
      "A course rep repeating a due that was also announced in class",
      '"The official account is down, so pay this personal account."',
      "Your bank's own app asking you to sign in on a screen you opened",
    ],
    correctIndex: 2,
    explanation:
      "Pause when you hear that the official account is down and you should pay a personal one, that you should not tell the course rep, that the caller is on a friend's line, or that you should read out a code.",
  }),
  practiceQuestion({
    moduleId,
    number: 3,
    difficulty: "easy",
    prompt:
      "Someone offers to sort your school fees, then asks you to sign in on your phone while they watch and to forward the OTP that arrives. What should you do?",
    options: [
      "Hand them the phone. They can only help if they see the code",
      "Forward the OTP and keep the password to yourself",
      "Complete the steps yourself on the official site. They can explain. They do not need your login",
      "Sign in on their laptop if they promise to log out afterwards",
    ],
    correctIndex: 2,
    explanation:
      "Someone may offer to sort your fees or register a course, then ask you to sign in while they watch or to forward the OTP. They can explain the steps. You can complete them yourself on the official site.",
  }),
  practiceQuestion({
    moduleId,
    number: 4,
    difficulty: "medium",
    prompt:
      "A WhatsApp number you have not saved uses your lecturer's real photo and asks for a levy for practicals. How do you confirm it?",
    options: [
      "Reply on that new number and ask them to send the account again",
      "Ask the lecturer in class, or call the number already saved for them",
      "Pay, then show the receipt in class so the lecturer can explain",
      "Trust it, because the photo matches a picture on the department page",
    ],
    correctIndex: 1,
    explanation:
      "The photo may be copied from a department page or a flyer. Ask the lecturer in class, or call the number already saved for them. Do not reply on the new number that messaged you.",
  }),
  practiceQuestion({
    moduleId,
    number: 5,
    difficulty: "medium",
    prompt:
      "The course rep says a due was never announced in person. The only place the account number appears is one WhatsApp chat. What should you do?",
    options: [
      "Pay it, because a private chat is how departments collect dues",
      "Treat an account number that exists only in that chat as a reason to stop",
      "Forward the chat to the whole group so more people can pay quickly",
      "Send half the amount to test the account",
    ],
    correctIndex: 1,
    explanation:
      "Ask the course rep whether the due was announced in person. An account number that exists only in one chat is a reason to stop.",
  }),
  practiceQuestion({
    moduleId,
    number: 6,
    difficulty: "medium",
    prompt:
      'A message says ICT will close your student email tonight unless you send your password so they can "migrate" you. Can the ICT desk reset an account without that password?',
    options: [
      "No. ICT can reset an email only if you send the current password",
      "No. You must also read the OTP aloud or the reset will fail",
      "Yes. An ICT desk can reset an account without your password and without you reading an OTP aloud",
      "Yes, but only if you send the password and the OTP together",
    ],
    correctIndex: 2,
    explanation:
      "ICT versions mention your student email, the Wi-Fi, or the portal, then ask for a code, a link, or your password. An ICT desk can reset an account without your password and without you reading an OTP aloud.",
  }),
  practiceQuestion({
    moduleId,
    number: 7,
    difficulty: "medium",
    prompt:
      "You cannot reach the office until morning. The chat says a personal account must be paid tonight or you will miss a deadline. What is the safer choice?",
    options: [
      "Pay the personal account so you are not the only one who waited",
      "Send the OTP now and pay in the morning",
      "Do nothing until you have confirmed the message. A missed fake deadline is easier to recover from than a payment or a code",
      "Pay from a friend's account so yours stays safe",
    ],
    correctIndex: 2,
    explanation:
      "Doing nothing until you have confirmed the message is safer than paying a personal account or handing over a code. Those are difficult to reverse. A missed fake deadline is not.",
  }),
  practiceQuestion({
    moduleId,
    number: 8,
    difficulty: "hard",
    prompt:
      "A message says you were shortlisted for an internship at a well-known company. It asks for a fee for an ID card and a medical test, payable to a personal account, before any interview you can verify. What does a real offer not do?",
    options: [
      "It does not ask for a fee to hold your place, and it does not need your BVN in WhatsApp",
      "It always starts with a fee, then an interview",
      "It asks you to pay a course mate who is already on the placement",
      "It collects your BVN in the first chat so payroll can be prepared",
    ],
    correctIndex: 0,
    explanation:
      "A real employer can interview you and send an offer from a company address you can check. The offer does not depend on a fee to hold your place, and it does not need your BVN in WhatsApp.",
  }),
  practiceQuestion({
    moduleId,
    number: 9,
    difficulty: "hard",
    prompt:
      'The internship chat says payroll cannot be set up without your BVN, and there is still no interview you can confirm. They also want a scan of your ID. What is the right stop?',
    options: [
      "Send the ID scan, and send the BVN only after they reply",
      "Send the BVN, because payroll always comes before an interview",
      "Treat the request for money, a BVN, or an OTP as a stop, even when the logo looks right",
      "Send both, then ask your department afterwards",
    ],
    correctIndex: 2,
    explanation:
      "Payroll details come after you have accepted, on the company's own form. A request for money, a BVN, or an OTP is a stop, even when the logo looks right.",
  }),
  practiceQuestion({
    moduleId,
    number: 10,
    difficulty: "hard",
    prompt:
      "You want to check whether that company actually invited students from your department. Which check is sound?",
    options: [
      "Reply in the same chat and trust the answer, because they have the logo",
      "Find the company yourself and use the phone number or email on its website, and ask your department whether that firm invited students",
      "Pay the form fee first, since a refund is easy if the department has not heard of it",
      "Ask only the person who forwarded the chat, and do not contact the company",
    ],
    correctIndex: 1,
    explanation:
      "Find the company yourself and use the phone number or email on its website. Do not rely on a reply inside the same chat. Ask your department whether that firm invited students.",
  }),
];
