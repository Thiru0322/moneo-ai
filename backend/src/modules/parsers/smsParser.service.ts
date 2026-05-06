import { z } from "zod";
import { categorize } from "./categorizer.js";
import { sha256 } from "../../lib/crypto.js";

const smsSchema = z.object({
  sender: z.string(),
  body: z.string(),
  receivedAt: z.string().datetime().optional()
});

export const smsImportSchema = z.object({
  messages: z.array(smsSchema).max(500)
});

const amountRegex = /(?:INR|Rs\.?|₹)\s?([0-9,]+(?:\.[0-9]{1,2})?)/i;
const debitRegex = /debited|spent|paid|purchase|txn|withdrawn/i;
const creditRegex = /credited|received|deposited|salary/i;
const merchantRegexes = [
  /(?:at|to|on)\s+([A-Z0-9 .&'-]{3,40})(?:\s+on|\s+via|\.|$)/i,
  /UPI\/(?:P2M|P2A)\/[^/]+\/([^/]+)/i
];

export function parseSmsMessage(input: z.infer<typeof smsSchema>) {
  const amount = Number(amountRegex.exec(input.body)?.[1]?.replace(/,/g, "") ?? 0);
  if (!amount) return null;

  const direction = creditRegex.test(input.body) && !debitRegex.test(input.body) ? "credit" : "debit";
  const merchant = merchantRegexes
    .map((regex) => regex.exec(input.body)?.[1]?.trim())
    .find(Boolean) ?? (direction === "credit" ? "Salary credit" : "Unknown merchant");

  return {
    amount,
    merchant,
    category: categorize(`${merchant} ${input.body}`),
    direction,
    timestamp: input.receivedAt ? new Date(input.receivedAt) : new Date(),
    source: "sms" as const,
    confidence: merchant === "Unknown merchant" ? 0.62 : 0.86,
    rawHash: sha256(`${input.sender}:${input.body}`)
  };
}
