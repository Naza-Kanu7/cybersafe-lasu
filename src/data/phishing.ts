import type { Module } from "@/types/module";

export const phishingModule = {
  id: "phishing",
  title: "Phishing",
  description:
    "Recognise fake fees pages, scholarship chats, and links that try to take your login or your money.",
  kind: "core",
  label: "Module 1",
  icon: "mail",
  order: 1,
  lessons: [
    {
      id: "phishing-fake-fees-links",
      moduleId: "phishing",
      order: 1,
      title: "Fake school-fees links",
      estimatedMinutes: 4,
      content: `
Phishing is a message that pretends to come from a school, a bank, or another service you trust. The aim is to make you open a link, sign in, or pay the wrong account.

A common version for LASU students is a school-fees message. It says your invoice is ready, a deadline is today, or a late charge has been added. A button reads "Pay now" or "Open student portal". It may arrive by email, SMS, or a class WhatsApp group.

The page can copy the colours and logo of a real portal. The address is the part that matters. Start a real session yourself from lasu.edu.ng. A lookalike uses a different ending, an extra word, or the university name buried in a longer address, such as bursary-lasu.com or lasu.edu.ng.login-secure.com.

## Before you type a password or send money

- Press and hold the link on your phone, or hover on a laptop, and read the full address.
- Check that the address ends with lasu.edu.ng. A site that only starts with those letters, or hides them in the middle, is a different site.
- Leave the page if it asks for your card PIN, your BVN, or a one-time code before it shows an invoice you recognise.

If you already signed in on a page you opened from a chat or a text, change that password on the real site. Change it anywhere else you used the same password.
      `.trim(),
    },
    {
      id: "phishing-whatsapp-scholarships",
      moduleId: "phishing",
      order: 2,
      title: "Scholarship messages on WhatsApp",
      estimatedMinutes: 4,
      content: `
A scholarship scam on WhatsApp usually opens with congratulations. You have been "selected" for a grant, a state bursary, or a company award. The sender may attach a logo, a long reference number, and a deadline of a few hours.

The next step is something a real award does not need in a chat: a processing fee, your BVN "for verification", a photo of your ID, or a code that has just arrived on your phone. The sender may already be in a large student group, or they message you after you posted your matric number.

The request is the clue. Polite English and a letterhead are easy to copy.

## What a real award does not do

- It does not ask you to pay a fee before the money can be released.
- It does not collect your BVN, card details, or a one-time code on WhatsApp.
- A PDF or picture in the chat is not proof that the offer exists.

Confirm the offer with the scholarship office, the bursary, or the organisation named in the message. Use a phone number or page you looked up yourself, not the number written under the logo. If that organisation's own site does not list the offer, leave the chat and do not forward it.
      `.trim(),
    },
    {
      id: "phishing-check-sender-and-link",
      moduleId: "phishing",
      order: 3,
      title: "Read the sender, then the link",
      estimatedMinutes: 4,
      content: `
The display name on an email can say "LASU Bursary" while the address is a personal mailbox or an unrelated domain. On WhatsApp, the name and the photo are chosen by whoever holds that number. A saved name only means the number was stored on a phone, not that the university sent the message.

Use the same short check whenever someone asks for money or a login.

1. Who is asking, and were you expecting them today?
2. What do they want: a password, a code, a fee, or a new account number?
3. Does the address match the organisation, character by character?
4. Can you do the same task by opening the official site, or by visiting the office, without their link?

A line such as "your portal closes in 30 minutes" or "reply now or your admission lapses" is there to stop you reaching step 4. A real deadline can still be confirmed on lasu.edu.ng or with your department.

A forwarded message needs the same check. A course mate can pass on a fake link without knowing it is fake. If the message fails the check, do not reply, tap, or forward it. Tell your course rep so the group can be warned, then delete it.
      `.trim(),
    },
  ],
} as const satisfies Module;
