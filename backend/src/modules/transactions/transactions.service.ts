import type { TransactionDto } from "@moneo/contracts";
import type { Transaction } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { sha256 } from "../../lib/crypto.js";
import { parseSmsMessage, smsImportSchema } from "../parsers/smsParser.service.js";
import { detectRecurringPayments } from "../parsers/subscriptionDetector.service.js";
import { listTransactions } from "./transactions.repository.js";

export function toTransactionDto(tx: Transaction): TransactionDto {
  return {
    id: tx.id,
    amount: Number(tx.amount),
    merchant: tx.merchant,
    category: tx.category,
    source: tx.source,
    timestamp: tx.timestamp.toISOString(),
    recurring: tx.recurring,
    confidence: tx.confidence,
    direction: tx.direction
  };
}

export async function getTransactions(userId: string) {
  return (await listTransactions(userId)).map(toTransactionDto);
}

export async function importSms(userId: string, input: unknown) {
  const body = smsImportSchema.parse(input);
  const parsed = body.messages.map(parseSmsMessage).filter((tx) => tx !== null);
  let imported = 0;
  for (const tx of parsed) {
    const exists = await prisma.parsedSms.findUnique({ where: { userId_messageHash: { userId, messageHash: tx.rawHash } } });
    if (exists) continue;
    await prisma.parsedSms.create({
      data: { userId, messageHash: tx.rawHash, sender: "sms", parsedType: "transaction" }
    });
    await prisma.transaction.create({ data: { userId, ...tx } });
    imported += 1;
  }
  await detectRecurringPayments(userId);
  await prisma.analyticsEvent.create({ data: { userId, name: "sms_import_completed", metadata: { imported, seen: body.messages.length, batchHash: sha256(JSON.stringify(body.messages)) } } });
  return { imported };
}
