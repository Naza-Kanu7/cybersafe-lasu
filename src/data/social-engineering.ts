import type { Module } from "@/types/module";

export const socialEngineeringModule = {
  id: "social-engineering",
  title: "Social engineering",
  description:
    "Notice when a fake lecturer, ICT message, or internship contact uses urgency so you will pay or share a code.",
  kind: "core",
  label: "Module 4",
  icon: "lock",
  order: 4,
  lessons: [
    {
      id: "social-engineering-pressure",
      moduleId: "social-engineering",
      order: 1,
      title: "Pressure from someone who sounds official",
      estimatedMinutes: 4,
      content: `
Social engineering is a trick aimed at a person. The message may contain no strange link. It uses trust, fear, or hurry so you will pay, share a code, or skip the check you would normally make.

The stories students hear are specific. School fees are about to lock the portal. A scholarship place will be given to someone else within the hour. ICT will delete your email tonight. A departmental due must be paid before the class can enter the hall. The details change. The push is the same: decide now, and use the account number in this chat.

A real office can explain the same request on a channel you already use. That might be the department office, a notice on lasu.edu.ng, or a phone number you looked up, rather than the number that called you.

## Pause when you hear these

- "Do not tell the course rep."
- "I am using a friend's line."
- "The official account is down, so pay this personal account."
- "Read me the code so I can fix it for you."

Someone may offer to sort your fees or register a course, then ask you to sign in while they watch, or to forward the OTP that arrives. They can explain the steps. You can complete them yourself on the official site.
      `.trim(),
    },
    {
      id: "social-engineering-fake-staff",
      moduleId: "social-engineering",
      order: 2,
      title: "Fake lecturer and ICT messages",
      estimatedMinutes: 4,
      content: `
A fake lecturer or ICT message often arrives on WhatsApp from a number you have not saved. The photo may be the lecturer's real picture, copied from a department page or a flyer. The text is polite and precise: your name, your course, a project deadline, or a levy for practicals.

ICT versions mention your student email, the Wi-Fi, or the portal. They say the account will be closed unless you reply with a code, open a link, or send your password so they can "migrate" you. An ICT desk can reset an account without your password, and without you reading an OTP aloud.

## Confirm it outside the chat

- Ask the lecturer in class, or call the number already saved for them. Do not reply on the new number that messaged you.
- Ask the course rep whether the due was announced in person. An account number that exists only in one chat is a reason to stop.
- For an ICT claim, use the ICT office or the contact published on lasu.edu.ng. Ignore the link inside the warning.

Doing nothing until you have confirmed the message is safer than paying a personal account or handing over a code. Those are difficult to reverse. A missed fake deadline is not.
      `.trim(),
    },
    {
      id: "social-engineering-fake-internships",
      moduleId: "social-engineering",
      order: 3,
      title: "Internship offers that ask you to pay",
      estimatedMinutes: 4,
      content: `
Fake internship offers promise a placement, a stipend, or a direct route into a company. They then ask you to pay, or to hand over identity details, before anyone has hired you.

The message may name a bank, a technology firm, or an oil company, and say you were shortlisted from your department. The next line is a fee for a form, an ID card, a medical test, or training, payable to a personal account. Another version asks for your BVN "so payroll can be set up", or a scan of your ID, before any interview you can verify.

A real employer can interview you and send an offer from a company address you can check. Payroll details come after you have accepted, on the company's own form. The offer does not depend on a fee to hold your place, and it does not need your BVN in WhatsApp.

## Before you pay or upload an ID

- Find the company yourself and use the phone number or email on its website. Do not rely on a reply inside the same chat.
- Ask your department whether that firm invited students.
- Treat a request for money, a BVN, or an OTP as a stop, even when the logo looks right.

If you have already paid, contact your bank quickly and keep the chat. Report the chat in WhatsApp, and tell your course mates so the same offer is not passed around the group.
      `.trim(),
    },
  ],
} as const satisfies Module;
