import type { ScamCardsScenario } from "@/types/scenario";

/** Practice cards for Spot an AI scam. Names, numbers, and profiles are fictional. */
export const spotAiScamScenarios = [
  {
    id: "spot-ai-scam-generated",
    moduleId: "spot-ai-scam",
    type: "scam-cards",
    title: "Spot the AI-generated scam",
    prompt:
      "Each card is a message, a profile, or a voice-note transcript. Choose Real or Scam. The tells are explained after you choose.",
    cards: [
      {
        id: "spot-ai-scam-bursary-notice",
        kind: "message",
        title: "Bursary notice in the class group",
        body: `
From: LASU Bursary Desk
WhatsApp · Class of 2026 · Today, 2:05 pm

Good afternoon. Following a reconciliation of outstanding charges, each Computer Science student must pay a faculty levy of ₦15,000 before 6 pm today. The student portal is under maintenance, so pay by transfer.

Account name: Adewale Bursary Support
Account number: 0127845639
Bank: Keystone

Do not discuss this in the group. Send payment proof only to this chat.
https://lasu-bursary-pay.com/levy
        `.trim(),
        verdict: "scam",
        feedback:
          "The writing is tidy, and tidy writing is no longer proof. The tells are a new account in a person's name, a deadline tonight, a portal you are told not to use, a link that is not lasu.edu.ng, and an instruction to keep the notice secret. Ask where it was published outside the chat, and open the portal yourself before you transfer.",
      },
      {
        id: "spot-ai-scam-lab-note",
        kind: "message",
        title: "Note about the lab move",
        body: `
From: Tunde · CSC (saved contact)
WhatsApp · Today, 4:12 pm

adaeze lab moved to block b. same time. bring the printed practical sheet from yesterday.
        `.trim(),
        verdict: "genuine",
        feedback:
          "The note is rough, and it comes from a number already saved as a course mate. It continues a practical you already knew about. It does not ask for money, a code, a password, or secrecy. Judge the request and the channel, not the spelling. You can still confirm in person at the lab.",
      },
      {
        id: "spot-ai-scam-scholarship-profile",
        kind: "profile",
        title: "Scholarship desk profile",
        body: `
Display name: LASU Scholarship Desk
Handle: @lasu_scholarship_official
Joined: this week
Followers: 14
Bio: Official awards desk. Send your matric number, BVN, and a photo of your ID to verify eligibility. Winners are paid tonight. DM only. Do not use the school website.
        `.trim(),
        verdict: "scam",
        feedback:
          "The name says official. The profile does not. It was created this week, almost nobody follows it, and it asks for your BVN and a photo of your ID. It also tells you to skip the school website and to act tonight. Confirm an award on lasu.edu.ng, which you type yourself. Do not send an ID or a BVN into a direct message.",
      },
      {
        id: "spot-ai-scam-department-profile",
        kind: "profile",
        title: "Department profile",
        body: `
Display name: Computer Science, LASU
Handle: @csc.lasu
Bio: Timetables and seminar dates for the department.
Pinned post: CSC 401 seminar is now Thursday, 2 pm, Room 204. The same notice is on the department board.
        `.trim(),
        verdict: "genuine",
        feedback:
          "This profile is polished, and polish is not the tell. The post changes a room and a time. It does not ask you to pay, to send a code, or to share an ID, and it points you to a notice board you can walk to. If a later post adds a new account number, treat that post as a new message and check it outside this profile.",
      },
      {
        id: "spot-ai-scam-hospital-voice",
        kind: "voice-note",
        title: "Voice note about a hospital bill",
        body: `
0:21 · WhatsApp · new number, not saved

Adaeze, this is your mum. I lost my phone. I am borrowing a friend's line. Please send ₦40,000 now to my friend Kunle so I can sort the hospital. Account 2044198831, name Kunle Adeyemi. Do not call my old number. It is dead. Do it before they close.
        `.trim(),
        verdict: "scam",
        feedback:
          "A voice can be copied from a short clip, and you will not always hear a mistake. The tells are the new unsaved number, the lost-phone story, payment to a third person, and the instruction not to call the number you already have. Hang up, then call Mum on the number saved in your phone. Take the answer only on that line.",
      },
      {
        id: "spot-ai-scam-levy-voice",
        kind: "voice-note",
        title: "Voice note about a departmental levy",
        body: `
0:16 · WhatsApp · number not in your contacts

This is Dr Okeke. There is a departmental levy of ₦8,500. Pay tonight or you will not sit the test. Account name: Okeke Project. Account number: 0091223344. I will explain in class. Do not call the department. The lines are down. Reply in this chat that you have paid.
        `.trim(),
        verdict: "scam",
        feedback:
          "A familiar voice asking for a levy tonight is still the payment pattern. The account is in a person's name, you are told the office lines are down, and a reply in this same chat is not confirmation. Leave the chat and call the number already saved for Dr Okeke, or walk to the department. You do not have to prove the audio was generated.",
      },
      {
        id: "spot-ai-scam-fee-receipt",
        kind: "message",
        title: "Picture of a fee receipt",
        body: `
From: unknown number
WhatsApp · Today, 9:44 am

Your school fees are settled. See the bank alert. Do not check the portal until tomorrow. It has not refreshed.

Picture, described in words:
GTBank alert
Account: ****4491
Amount: ₦186,500
Narration: LASU school fees
Status: Successful
Time: 09:41
        `.trim(),
        verdict: "scam",
        feedback:
          "The same tools that write text can draw a receipt or a transfer screenshot. A picture of a payment is not the payment. The records that count are the alert in your own bank app and the status on the portal you open from lasu.edu.ng. Being told not to check until tomorrow is a tell.",
      },
      {
        id: "spot-ai-scam-bread-voice",
        kind: "voice-note",
        title: "Voice note about buying bread",
        body: `
0:09 · WhatsApp · saved contact "Mum"

Adaeze, I am passing the gate. Should I buy bread on the way? Reply when you see this.
        `.trim(),
        verdict: "genuine",
        feedback:
          "This note is on the number already saved as Mum, and the request is ordinary. It does not ask for money, a code, or a new account. A familiar voice is not proof by itself. Here you did not have to trust the voice: the phone already knows this contact. If a later note from a new number asks you to pay, call this saved number before you send anything.",
      },
    ],
  },
] as const satisfies readonly ScamCardsScenario[];
