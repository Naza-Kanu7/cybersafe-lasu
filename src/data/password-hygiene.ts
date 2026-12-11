import type { Module } from "@/types/module";

export const passwordHygieneModule = {
  id: "password-hygiene",
  title: "Password hygiene",
  description:
    "Make passwords that are harder to guess, stop reusing them, and keep one-time codes and your BVN to yourself.",
  kind: "core",
  label: "Module 2",
  icon: "key",
  order: 2,
  lessons: [
    {
      id: "password-hygiene-reused-passwords",
      moduleId: "password-hygiene",
      order: 1,
      title: "Why reused passwords fail",
      estimatedMinutes: 4,
      content: `
A password protects an account when it is hard to guess and used in one place. Many student passwords fail both tests. They are a name plus a year, a matric number, "Lasu@123", or the same word on the student portal, Gmail, and a bank app.

When a fake fees page or a leaked list takes one of those passwords, the others fall with it. Attackers try the stolen password on every service they can find. Reused passwords are what make that work.

## Build a password that is not about you

- Leave out your name, matric number, phone number, and birth year.
- Leave out the word "lasu" and patterns such as qwerty or 123456.
- Use a different password for email, your bank, and the student portal. Email matters most, because password resets for the others arrive there.

On a shared laptop in a cyber cafe, leave "remember password" unticked and sign out before you stand up. A browser that has saved the login will offer it to the next person who sits down.

If a service tells you a password appeared in a breach, change it there and on any other account where you copied it.
      `.trim(),
    },
    {
      id: "password-hygiene-passphrase",
      moduleId: "password-hygiene",
      order: 2,
      title: "Build a passphrase",
      estimatedMinutes: 4,
      content: `
Length does more than a single clever symbol. A passphrase is four or more words you choose at random, not a sentence someone could guess from your profile. A long set of unrelated words is harder to guess than a short name with a year and an "@" sign.

Use a different passphrase for each important account.

## Ways to keep them without reusing one password

- Use a password manager and protect it with one master passphrase you can remember. The manager stores the rest.
- If you are not using a manager yet, write the passphrases in a notebook you keep at home. Keep that list out of WhatsApp, a notes app that syncs to every device, and screenshots in your gallery.

Skip phrases built from your hostel, your fellowship, or a line everyone in your class already knows, with a digit on the end. Those are common guesses.

On your own phone, show the password while you type so you can see the words you meant. On a shared screen, hide it before you turn the laptop around.

Change a passphrase when you typed it into a page you do not trust, when someone else learned it, or when the service says it was exposed. A strong passphrase that is unique to that account does not need changing on a schedule.
      `.trim(),
    },
    {
      id: "password-hygiene-otp-and-bvn",
      moduleId: "password-hygiene",
      order: 3,
      title: "Keep OTPs and your BVN private",
      estimatedMinutes: 4,
      content: `
A one-time password, or OTP, is a short code a service sends to check that the person signing in has your phone or your authenticator app. It is the key for those few minutes. Anyone you read it to can enter the account while the code still works.

Your BVN is the 11-digit Bank Verification Number that links your bank accounts to you. It does not prove you are a student, and it is not something to send in a chat. With your name, phone number, and BVN, a stranger can try to open an account, take a loan, or recover a login in your name.

A LASU office, a scholarship, an internship, or a caller who says they are from your bank does not need you to dictate an OTP or your BVN. Your bank asks for your BVN inside its own app or in a branch, not through a link in WhatsApp. A code that arrives while someone is waiting on the phone is the moment to hang up.

## Keep these to yourself

- Do not read an OTP into a call, a chat, or a form you opened from a message.
- Do not send your BVN, NIN, card PIN, or a photo of your card.
- When a bank or portal offers an authenticator app, prefer that to a code by SMS. An SMS code can be taken if someone moves your phone number onto their SIM.

If you have already shared a code, open the real app, change the password, and sign out other sessions if the service lists them. If you have shared your BVN and an account or loan appears that you did not open, contact your bank and keep the chat as a record.
      `.trim(),
    },
  ],
} as const satisfies Module;
