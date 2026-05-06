import { google } from "googleapis";
import { env } from "../../config/env.js";
import { decrypt, sha256 } from "../../lib/crypto.js";
import { prisma } from "../../lib/prisma.js";
import { categorize } from "./categorizer.js";

const amountRegex = /(?:INR|Rs\.?|₹)\s?([0-9,]+(?:\.[0-9]{1,2})?)/i;

export function parseFinancialEmail(email: { id: string; from: string; subject: string; snippet: string; date?: Date }) {
  const text = `${email.from} ${email.subject} ${email.snippet}`;
  const amount = Number(amountRegex.exec(text)?.[1]?.replace(/,/g, "") ?? 0);
  if (!amount) return null;

  const isCredit = /salary|credited|refund|cashback/i.test(text) && !/spent|debited|paid/i.test(text);
  const merchant =
    /(?:from|at|to|on)\s+([A-Z][A-Za-z0-9 .&'-]{2,36})/.exec(text)?.[1]?.trim() ??
    email.from.split("<")[0].trim() ??
    "Unknown merchant";

  return {
    amount,
    merchant,
    category: categorize(text),
    direction: isCredit ? "credit" : "debit",
    timestamp: email.date ?? new Date(),
    source: "gmail" as const,
    confidence: 0.78,
    rawHash: sha256(text)
  };
}

export async function syncGmail(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (!user.encryptedGoogleToken) return { imported: 0 };

  const oauth2 = new google.auth.OAuth2(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET, env.GOOGLE_REDIRECT_URI);
  oauth2.setCredentials(JSON.parse(decrypt(user.encryptedGoogleToken)));
  const gmail = google.gmail({ version: "v1", auth: oauth2 });
  const list = await gmail.users.messages.list({
    userId: "me",
    q: 'newer_than:90d (transaction OR debited OR credited OR invoice OR receipt OR subscription OR salary)',
    maxResults: 50
  });

  let imported = 0;
  for (const item of list.data.messages ?? []) {
    if (!item.id) continue;
    const exists = await prisma.parsedEmail.findUnique({ where: { userId_gmailId: { userId, gmailId: item.id } } });
    if (exists) continue;
    const message = await gmail.users.messages.get({ userId: "me", id: item.id, format: "metadata" });
    const headers = message.data.payload?.headers ?? [];
    const subject = headers.find((h) => h.name?.toLowerCase() === "subject")?.value ?? "";
    const from = headers.find((h) => h.name?.toLowerCase() === "from")?.value ?? "";
    const parsed = parseFinancialEmail({ id: item.id, from, subject, snippet: message.data.snippet ?? "" });
    await prisma.parsedEmail.create({
      data: { userId, gmailId: item.id, sender: from, subjectHash: sha256(subject), parsedType: parsed ? "transaction" : "ignored", rawSnippet: message.data.snippet }
    });
    if (!parsed) continue;
    await prisma.transaction.create({ data: { userId, ...parsed } });
    imported += 1;
  }
  return { imported };
}
