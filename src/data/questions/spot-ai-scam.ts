import { spotAiScamModule } from "@/data/spot-ai-scam";
import { practiceQuestion } from "@/data/questions/build";

const moduleId = spotAiScamModule.id;

/** Practice quiz for Spot an AI scam. Ordered from easy to hard. */
export const spotAiScamPracticeQuestions = [
  practiceQuestion({
    moduleId,
    number: 1,
    difficulty: "easy",
    prompt:
      "A bursary notice in your class group is well written and formal. What does that writing quality tell you about whether the notice is genuine?",
    options: [
      "It is genuine, because a scam would have spelling errors",
      "It is genuine if it uses a formal tone and a letterhead",
      "Nothing reliable. Tools can produce a tidy notice in a lecturer's style in seconds",
      "It is genuine if it is longer than a normal WhatsApp message",
    ],
    correctIndex: 2,
    explanation:
      "Correct grammar and a formal tone used to suggest a message was genuine. They no longer do. Tools can write a bursary notice or a scholarship letter quickly.",
  }),
  practiceQuestion({
    moduleId,
    number: 2,
    difficulty: "easy",
    prompt: "What should you judge when a polished message asks you to act?",
    options: [
      "The spelling. A rough note is always a scam, and a tidy one is always real",
      "The request and the channel, not the spelling",
      "The number of paragraphs. More paragraphs mean the office sent it",
      "Whether the message congratulates you. Congratulations are always real",
    ],
    correctIndex: 1,
    explanation:
      "Judge the request and the channel, not the spelling. A tidy paragraph that asks you to pay a new account, send a code, or keep a secret can still be a scam. A short note from a number you know can be real.",
  }),
  practiceQuestion({
    moduleId,
    number: 3,
    difficulty: "easy",
    prompt:
      "Someone sends a picture of a transfer receipt and says your school fees are paid. What record actually counts?",
    options: [
      "The picture, if the amount and the date look right",
      "A screenshot of a receipt drawn to look like your bank",
      "The alert in your own bank app, and the status on the portal you opened from lasu.edu.ng",
      "A voice note that describes the same picture",
    ],
    correctIndex: 2,
    explanation:
      "The same tools that write text can draw a receipt, an admission letter, or a screenshot of a transfer. A picture of a payment is not the payment.",
  }),
  practiceQuestion({
    moduleId,
    number: 4,
    difficulty: "medium",
    prompt:
      "A voice note sounds like your lecturer and says a levy must be paid tonight. Why can the voice not settle the question?",
    options: [
      "A voice note is always live, so it cannot be copied",
      "Someone may only need a short public clip to imitate a person. That imitation is a deepfake",
      "Voices can be copied only from a studio recording, not from a lecture or a status",
      "If the voice uses your name, the note was recorded by that person",
    ],
    correctIndex: 1,
    explanation:
      "A voice note or a short video can be made to sound and look like someone you know, using a clip from a status, a lecture, or another public video. Media built to imitate a real person is a deepfake.",
  }),
  practiceQuestion({
    moduleId,
    number: 5,
    difficulty: "medium",
    prompt:
      "You listen twice and cannot hear a mistake in the voice note. What should you conclude?",
    options: [
      "The note is genuine, because a fake always has a glitch you can hear",
      "You will not always hear a mistake. Do not depend on catching one",
      "Play it to the class group. If nobody hears a glitch, pay",
      "The note is genuine if the background noise sounds like a corridor",
    ],
    correctIndex: 1,
    explanation:
      "You will not always hear a mistake in the audio. Do not depend on catching one. Confirm on a number already saved in your phone.",
  }),
  practiceQuestion({
    moduleId,
    number: 6,
    difficulty: "medium",
    prompt:
      "The voice note asks you to reply in that same chat to prove you checked. Why is that reply not confirmation?",
    options: [
      "A reply in the suspicious chat can be answered by the same sender. Call the number already saved for that person",
      "A reply is confirmation if they repeat your name",
      "A reply is confirmation if they send the account number a second time",
      "A reply is confirmation if the voice note is under 30 seconds",
    ],
    correctIndex: 0,
    explanation:
      "Leave the chat or hang up, then call the person on the number already saved in your phone. Ask something a stranger would not know, and take the answer only on that saved number.",
  }),
  practiceQuestion({
    moduleId,
    number: 7,
    difficulty: "medium",
    prompt:
      "A group admin posts a finished notice with a new account number for school fees. What should you wait for before you transfer?",
    options: [
      "Nothing. An admin post is already the official channel",
      "A second copy of the same notice inside the same chat",
      "An answer about where the notice was published outside the chat",
      "More reactions on the post",
    ],
    correctIndex: 2,
    explanation:
      "If a group admin posts a notice that looks finished and includes a new account number, ask where it was published outside the chat. Wait for that answer before you transfer.",
  }),
  practiceQuestion({
    moduleId,
    number: 8,
    difficulty: "hard",
    prompt:
      "A message, a voice note, or a video is asking you to pay a new account. You cannot tell whether it was generated. What order of checks should you use?",
    options: [
      "Pay first if the amount is small, then open lasu.edu.ng",
      "Stop, open the official place yourself, confirm the amount and the account name, and act only on those details",
      "Tap the contact card in the message, then pay if the call connects",
      "Reply with a code so the sender knows you are checking",
    ],
    correctIndex: 1,
    explanation:
      "You cannot always tell whether something was generated. Stop, then open the official place yourself: type lasu.edu.ng, open your bank's own app, or go to the department. Skip the link and the call button inside the message. Act only on details you confirmed outside the original chat.",
  }),
  practiceQuestion({
    moduleId,
    number: 9,
    difficulty: "hard",
    prompt:
      "A friend sounds slightly unlike themselves and asks you to send money to a new account from their usual chat. What might have happened, and how do you continue?",
    options: [
      "Their writing style changed, so the account is safe",
      "Their account may have been taken over. Continue on a call to the saved number, or in person",
      "Keep replying in the chat and ask them to confirm the account there",
      "Send the money, then call, so the transfer is not delayed",
    ],
    correctIndex: 1,
    explanation:
      "Their account may have been taken over, and the replies may not be theirs. Continue on a call to the saved number, or in person. Do not treat a reply in the suspicious chat as proof.",
  }),
  practiceQuestion({
    moduleId,
    number: 10,
    difficulty: "hard",
    prompt:
      "You have confirmed a group message was a fake payment request. Someone asks you to prove that AI wrote it before the group can be warned. What is enough?",
    options: [
      "You must prove which tool wrote it, or the warning does not count",
      "A request that fails the check is enough. Warn the group in one line, delete it, and report the chat",
      "Leave it in the group so people can decide from the grammar",
      "Forward it to another group first, then delete the original",
    ],
    correctIndex: 1,
    explanation:
      "You do not have to prove that AI wrote it. A request that fails the check is enough reason to refuse. Warn the group in one line, delete it, and report the chat in WhatsApp.",
  }),
];
