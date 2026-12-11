import type { Module } from "@/types/module";

export const spotAiScamModule = {
  id: "spot-ai-scam",
  title: "Spot an AI scam",
  description:
    "Treat a polished notice, a familiar voice note, or a video as something you still have to verify.",
  kind: "core",
  label: "Module 5",
  icon: "bot",
  order: 5,
  lessons: [
    {
      id: "spot-ai-scam-polished-messages",
      moduleId: "spot-ai-scam",
      order: 1,
      title: "A polished message is not proof",
      estimatedMinutes: 4,
      content: `
Tools that write text can produce a bursary notice, a scholarship letter, or a WhatsApp message in a lecturer's style in a few seconds. Correct grammar and a formal tone used to suggest a message was genuine. They no longer do.

Read the action the message wants.

- Pay a new account, or pay outside the portal you normally use
- Send an OTP, your BVN, or a password
- Open a link, or keep the request secret from the class
- Act before you can visit the office

A tidy paragraph that asks for any of these can still be a scam. A short, roughly typed note from a number you know, about something you already discussed, can be real. Judge the request and the channel, not the spelling.

The same tools can draw a receipt, an admission letter, or a screenshot of a transfer. A picture of a payment is not the payment. The alert in your own bank app, and the status on the portal you opened from lasu.edu.ng, are the records that count.

If a group admin posts a notice that looks finished and includes a new account number, ask where it was published outside the chat. Wait for that answer before you transfer.
      `.trim(),
    },
    {
      id: "spot-ai-scam-cloned-voice",
      moduleId: "spot-ai-scam",
      order: 2,
      title: "Cloned voices and fake videos",
      estimatedMinutes: 4,
      content: `
A voice note or a short video can be made to sound and look like someone you know. The person making it may only need a clip from a status, a lecture, or another public video. Media built to imitate a real person is called a deepfake.

The story is written so you will not check. A lecturer's voice says a levy must be paid tonight and they will explain in class. A relative's voice says they have lost their phone and you should send money to "a friend". The voice can be convincing. The request still arrives in a chat or a call you did not start.

You will not always hear a mistake in the audio. Do not depend on catching one.

## What to do instead

- Leave the chat or hang up, then call the person on the number already saved in your phone.
- Ask something a stranger would not know, and take the answer only on that saved number. A reply in the suspicious chat is not confirmation.
- Refuse a payment, an OTP, or a BVN request that arrives as a voice note. A real person can ask again in person, or from their known line.

If the saved number does not connect and the new message is urgent, wait. Speak to a family member or your course rep. Urgency plus a new account is the pattern, including when the voice sounds familiar.
      `.trim(),
    },
    {
      id: "spot-ai-scam-confirm-elsewhere",
      moduleId: "spot-ai-scam",
      order: 3,
      title: "Confirm on a channel you already trust",
      estimatedMinutes: 4,
      content: `
You cannot always tell whether a message, a voice, or a video was generated. You can still choose the next step. Move the check to a channel the sender does not control.

1. Stop. Do not tap, pay, or reply with a code while you are unsure.
2. Open the official place yourself. Type lasu.edu.ng, open your bank's own app, or go to the department. Skip the link, the contact card, and the call button inside the message.
3. Confirm the amount, the account name, and the reason. If they do not match, or the account is in a person's name when you expected the university, stop.
4. Act only on the details you confirmed outside the original chat.

Use the same order when a friend sounds slightly unlike themselves. Their account may have been taken over, and the replies may not be theirs. Continue on a call to the saved number, or in person.

When you have confirmed a message was fake, warn the group in one line and delete it. Reporting the chat in WhatsApp helps the next student. You do not have to prove that AI wrote it. A request that fails this check is enough reason to refuse.
      `.trim(),
    },
  ],
} as const satisfies Module;
